// Private payments log (registro de pagos) for Erik David.
// The page lives at /pagos-k4r9/ and talks only to /api/pagos.
// /api/pagos checks the shared password and forwards to a Google Apps Script
// web app bound to the Google Sheet, so the Sheet URL and its secret never
// reach the browser. Only Web APIs here so it runs on Vercel and in server.mjs.

export const PAGOS_COOKIE = 'edg_pagos';
export const PAGOS_COOKIE_PATH = '/api/pagos';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export const OPCIONES = {
  tipos: ['Agencia / diseño', 'Developer', 'Partner', 'Freelancer', 'Proveedor', 'Otro'],
  conceptos: ['Anticipo', 'Pago parcial', 'Pago final', 'Honorarios', 'Comisión', 'Mensualidad / retainer', 'Reembolso de gastos', 'Otro'],
  metodos: ['Wise', 'Zelle', 'Transferencia (ACH)', 'Wire', 'PayPal', 'Tarjeta de crédito', 'Cheque', 'Efectivo', 'Cripto', 'Otro'],
  estados: ['Pagado', 'Pendiente', 'Anulado'],
};

export function pagosConfig(env = globalThis.process?.env ?? {}) {
  return {
    password: (env.PAGOS_PASSWORD || '').trim(),
    scriptUrl: (env.PAGOS_SCRIPT_URL || '').trim(),
    scriptSecret: (env.PAGOS_SCRIPT_SECRET || '').trim(),
  };
}

const encoder = new TextEncoder();

async function hmacHex(key, message) {
  const cryptoKey = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(message));
  return [...new Uint8Array(signature)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Changing PAGOS_PASSWORD in Vercel signs everyone out.
export function pagosSessionToken(password) {
  return hmacHex(password, 'edg-pagos-session-v1');
}

function sameString(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function readCookie(cookieHeader, name) {
  for (const part of (cookieHeader || '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return '';
}

async function hasSession(request, password) {
  if (!password) return false;
  return sameString(readCookie(request.headers.get('cookie'), PAGOS_COOKIE), await pagosSessionToken(password));
}

function cookie(value, maxAge, secure) {
  return `${PAGOS_COOKIE}=${value}; Path=${PAGOS_COOKIE_PATH}; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', ...headers },
  });
}

function text(value, max) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '';
}

// Checks and cleans one payment sent by the form.
export function validatePago(input) {
  const p = input && typeof input === 'object' ? input : {};
  const pago = {
    fecha: text(p.fecha, 10),
    beneficiario: text(p.beneficiario, 120),
    tipo: text(p.tipo, 60),
    proyecto: text(p.proyecto, 120),
    concepto: text(p.concepto, 60),
    monto: typeof p.monto === 'number' ? p.monto : Number(String(p.monto ?? '').replace(/[$,\s]/g, '')),
    metodo: text(p.metodo, 60),
    comprobante: text(p.comprobante, 80),
    estado: text(p.estado, 20) || 'Pagado',
    notas: typeof p.notas === 'string' ? p.notas.trim().slice(0, 1000) : '',
    registradoPor: text(p.registradoPor, 60),
  };
  const errores = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pago.fecha) || Number.isNaN(Date.parse(`${pago.fecha}T12:00:00Z`))) errores.fecha = 'Elige la fecha del pago.';
  if (!pago.beneficiario) errores.beneficiario = 'Escribe a quién se le pagó.';
  if (!OPCIONES.tipos.includes(pago.tipo)) errores.tipo = 'Elige el tipo de beneficiario.';
  if (!pago.proyecto) errores.proyecto = 'Escribe el proyecto.';
  if (!OPCIONES.conceptos.includes(pago.concepto)) errores.concepto = 'Elige el concepto.';
  if (!Number.isFinite(pago.monto) || pago.monto <= 0 || pago.monto > 10_000_000) errores.monto = 'Escribe un monto mayor que 0.';
  if (!OPCIONES.metodos.includes(pago.metodo)) errores.metodo = 'Elige el método de pago.';
  if (!OPCIONES.estados.includes(pago.estado)) errores.estado = 'Elige el estado.';
  if (!pago.registradoPor) errores.registradoPor = 'Escribe quién registra el pago.';
  pago.monto = Math.round(pago.monto * 100) / 100;
  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, pago };
}

async function callScript(config, payload, fetchImpl) {
  const response = await fetchImpl(config.scriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, secret: config.scriptSecret }),
    redirect: 'follow',
  });
  const raw = await response.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`La hoja respondió algo inesperado (HTTP ${response.status}).`);
  }
  if (!data || data.ok !== true) throw new Error(data?.error === 'unauthorized' ? 'La clave secreta de la hoja no coincide.' : (data?.error || 'La hoja no aceptó la petición.'));
  return data;
}

// GET  /api/pagos                       → { pagos, opciones }   (needs session)
// POST /api/pagos {accion:'entrar', clave}
// POST /api/pagos {accion:'salir'}
// POST /api/pagos {accion:'crear', pago}                       (needs session)
// POST /api/pagos {accion:'estado', id, estado}                (needs session)
export async function handlePagos(request, { config = pagosConfig(), secure = true, fetchImpl = fetch } = {}) {
  if (!config.password || !config.scriptUrl || !config.scriptSecret) {
    return json({ ok: false, error: 'config', mensaje: 'El registro de pagos todavía no está configurado en Vercel.' }, 503);
  }

  if (request.method === 'GET') {
    if (!(await hasSession(request, config.password))) return json({ ok: false, error: 'auth' }, 401);
    try {
      const data = await callScript(config, { action: 'list' }, fetchImpl);
      return json({ ok: true, pagos: data.pagos || [], opciones: OPCIONES });
    } catch (error) {
      return json({ ok: false, error: 'sheet', mensaje: error.message }, 502);
    }
  }

  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405, { Allow: 'GET, POST' });
  // JSON only: a plain cross-site form cannot send this content type.
  if (!(request.headers.get('content-type') || '').includes('application/json')) return json({ ok: false, error: 'content-type' }, 415);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'json' }, 400);
  }
  const accion = body?.accion;

  if (accion === 'entrar') {
    const candidate = typeof body.clave === 'string' ? body.clave : '';
    const [a, b] = await Promise.all([pagosSessionToken(candidate), pagosSessionToken(config.password)]);
    if (candidate && sameString(a, b)) {
      return json({ ok: true }, 200, { 'Set-Cookie': cookie(b, COOKIE_MAX_AGE, secure) });
    }
    await new Promise(r => setTimeout(r, 700)); // slow down guessing
    return json({ ok: false, error: 'clave', mensaje: 'La clave no es correcta.' }, 401);
  }

  if (accion === 'salir') return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, secure) });

  if (!(await hasSession(request, config.password))) return json({ ok: false, error: 'auth' }, 401);

  try {
    if (accion === 'crear') {
      const result = validatePago(body.pago);
      if (!result.ok) return json({ ok: false, error: 'validacion', errores: result.errores }, 422);
      const data = await callScript(config, { action: 'create', pago: result.pago }, fetchImpl);
      return json({ ok: true, pago: data.pago });
    }
    if (accion === 'estado') {
      const id = text(body.id, 20);
      const estado = text(body.estado, 20);
      if (!/^P-\d+$/.test(id) || !OPCIONES.estados.includes(estado)) return json({ ok: false, error: 'validacion' }, 422);
      const data = await callScript(config, { action: 'status', id, estado }, fetchImpl);
      return json({ ok: true, pago: data.pago });
    }
  } catch (error) {
    return json({ ok: false, error: 'sheet', mensaje: error.message }, 502);
  }

  return json({ ok: false, error: 'accion' }, 400);
}
