# MARKETING COMMAND CENTER — Architecture

Versión 0.2 · Fase 01 Discovery & Architecture · 18 dic 2026 (v0.2: Resend como motor principal de email)
Estado: **PROPUESTA — pendiente de aprobación de Erik** (arquitectura y presupuesto) y de Alix (dirección visual).
Documentos hermanos: `_DATA_MODEL.md`, `_INTEGRATIONS.md`, `_ROADMAP.md`, `_DECISIONS.md`, `_EMAIL_ENGINE.md`.

---

## 0. Resumen ejecutivo

- El Marketing Command Center (MCC) es la **interfaz operativa** del AI Marketing Engine existente. No crea agentes nuevos: registra, ordena y aprueba el trabajo que producen las 10 skills ya instaladas, y lee/escribe datos autorizados de Google Sheets, Drive y (más adelante) Meta y Metricool.
- **Recomendación: opción B** — aplicación separada (Next.js + TypeScript) en su propio proyecto de Vercel y subdominio privado (propuesta: `command.erikdavidg.com`). El website público queda intacto.
- **Fuente de verdad del MVP: un Google Sheet maestro propiedad de la cuenta de Google de Erik**, leído y escrito solo desde el servidor (cuenta de servicio con acceso únicamente a ese Sheet). Leads con datos personales se mueven a una base de datos (Supabase) en la Fase 05, no antes.
- **Autenticación por persona** (Google Sign-In con lista blanca: Erik y Alix) en lugar de la clave compartida del sistema de pagos, porque el Approval Center necesita registrar *quién* aprobó *qué versión*.
- **Email Marketing Engine propio sobre Resend** como componente prioritario (detalle y paso a paso en `_EMAIL_ENGINE.md`). Contactos y eventos de envío en Supabase desde el primer envío real; Mailchimp y Grove quedan como sistemas existentes sin integrar.
- Meta Ads es un bloqueante **solo** para Campaign Manager en vivo y Analytics pagado. Todo lo demás avanza.

---

## 1. Auditoría del ecosistema existente (verificada 18 dic 2026, solo lectura)

### 1.1 Repositorio `MerakiKolors/Erikdg`

| Hallazgo | Detalle verificado |
|---|---|
| Tipo de proyecto | Website estático en HTML/CSS/JS **sin framework** (`framework: null` en Vercel), con funciones serverless en `api/` y Routing Middleware (`middleware.js`). |
| Runtime | Node ≥ 22 (`package.json`), única dependencia `ai` (Vercel AI SDK) para el asistente `api/chat.js`. Vercel usa Node 26.x. |
| Funciones existentes | `api/chat.js` (asistente con AI Gateway), `api/manual-acceso.js` + `lib/manual-auth.js` (manual de marca con clave), `api/pagos.js` + `lib/pagos.js` (registro de pagos). |
| Datos de listings | No hay base de datos. La información vive en cada página `*.html` y en `assets/assistant-catalog.json` (catálogo con hechos y conflictos documentados por residencia). |
| Rama | Trabajo en `main`; rama de desarrollo asignada a este hilo: `claude/project-thread-jfczpa` (sin commits todavía). |
| Secretos | `.env.example` declara `AI_GATEWAY_API_KEY`, `MANUAL_PASSWORD`, `PAGOS_PASSWORD`, `PAGOS_SCRIPT_URL`, `PAGOS_SCRIPT_SECRET`; `.env*` está en `.gitignore`. Correcto. |
| Archivos de trabajo en raíz | PNG de pruebas, prompts `.txt`, `backups/`, `.DS_Store` publicados junto al sitio (no es un problema de seguridad grave, pero conviene limpiarlos en otra tarea con aprobación). |

### 1.2 Sistema de pagos (referencia de arquitectura — NO se modifica)

Patrón en `lib/pagos.js` + `google-apps-script/pagos.gs`:

1. Página privada en ruta ofuscada `/pagos-k4r9/` con `noindex`, `no-store`, `no-referrer`.
2. Clave compartida → cookie HMAC `HttpOnly; SameSite=Strict; Secure`, comparación en tiempo constante, retardo ante clave incorrecta.
3. El navegador solo habla con `/api/pagos`; la función reenvía a una **Web App de Apps Script** ligada al Sheet con un secreto. La URL del Sheet nunca llega al cliente.
4. Validación de cada campo en el servidor con listas cerradas (`OPCIONES`).
5. Sheet "Registro de pagos · Erik David" en el Drive de Erik (verificado vía conector).

**Qué reutilizamos:** proxy de servidor, validación con listas cerradas, cabeceras `noindex/no-store`, cookies `HttpOnly`, secretos en variables de entorno, el Sheet como almacenamiento propiedad de Erik.
**Qué cambiamos para el MCC:** identidad por persona (no clave compartida), roles, registro de actividad y acceso directo a la Sheets API con cuenta de servicio (Apps Script tiene cuotas y latencia de 1–3 s por llamada que no escalan a 13 pestañas relacionadas).

### 1.3 Infraestructura Vercel

- Equipo **Meraki Kolors** (`team_6INxueeY7KvrTF5n7job0RKk`). Proyectos: `erikdg` (website, dominios `erikdavidg.com` y `www`), `alix-chavez-web`, `sandbox-desktops`, `gravenca-brand-guides`.
- `erikdg`: último deploy de producción READY; Vercel Authentication activa en previews (`all_except_custom_domains`); **Web Analytics aparece sin activar** en la configuración del proyecto (`enabledAt: null`) aunque `site-conversion.js` lo invoca → verificar en Fase 03 (skill `website-seo-tracking`).
- El plan del equipo (Hobby/Pro) **no se puede leer** con el conector: Información insuficiente. La instrucción indica "Vercel Pro como infraestructura prevista".
- Observación de titularidad: el website vive en el equipo de la agencia, no en una cuenta de Erik. Ver decisión D-04.

### 1.4 Google Workspace de Erik (conector Drive/Sheets)

- El conector accede a la cuenta Google de Erik (dominio `erikdavidg.com`). Verificado: "Registro de pagos · Erik David", "Erik Showings" (Sheet), checklists de venta/alquiler Parsiani, "Transaction Presets Map & Handoff Playbook v0.1", carpeta compartida "Video Brickell Flatiron" (propiedad de la agencia) con los MP4 Branded/UnBranded de PH5503.
- **No se encontró** en Drive ninguna estructura de "Digital Asset Library" ni un Sheet de marketing: se crea desde cero (con aprobación).
- **Hallazgo de seguridad:** existe un Sheet llamado "Credentials Manager Erik". No se abrió. Recomendación: las credenciales no deberían vivir en un Sheet; el MCC **nunca** debe tener acceso a ese archivo (la cuenta de servicio solo verá el Sheet maestro). Ver D-11.

### 1.5 Documentos del motor (Brand Core, Playbook, campañas)

| Recurso | Dónde | Estado |
|---|---|---|
| Brand Core V1.0 | Artifact `FTcJuKQCAv2xGfYzmqYsqm` | Aprobado por Erik (16 dic). Fuentes con licencia confirmada: Montserrat, Baskervville, Playfair (OFL). Futura pendiente de licencia. |
| Manual de identidad | `manual-de-marca/` (repo, protegido) + manual Wix | Base de la marca; #C89733 dorado. |
| Playbook de 15 pasos | Instrucción maestra de Erik (este hilo) + protocolo G0–G5 (`skills-erik-david/01-PROTOCOLO-Y-SOP.md`) | Se integra como flujo obligatorio por listing (§6). |
| Campaña 01 PH5503 | `/mnt/project-files/PH5503_META_ADS_FINAL/` | FINAL entregado 16 dic; pendiente licencia de música, WhatsApp, zona, pago, fechas. |
| Campaña 02 OTM 3901 | `/mnt/project-files/OTM3901/OTM3901_META_ADS_FINAL/` + orgánico v3 | Presupuesto USD 150 aprobado; pendiente OK creativo de Alix. |
| Plantillas maestras | `/mnt/project-files/plantillas-maestras/` | Propuesta 1 pendiente de revisión. |

Estas piezas se **referencian** en el MCC (ruta + versión + aprobación), no se regeneran.

### 1.6 Skills instaladas (ListSkills, 18 dic)

Las 10 skills propias están instaladas y habilitadas (`anthropic-skills:` prefijo). Ninguna tiene campo `version` en el frontmatter: la versión efectiva es "instalación 17 dic 2026, documento rector Brand Core V1.0" (tres de ellas aún sin esa línea: `lead-management`, `website-seo-tracking`, `marketing-ops-coordinator`). Detalle y matriz en §5.

### 1.7 Inventario inicial de listings (fuente: website + `assistant-catalog.json`)

| Listing | Precio publicado | MLS | Estado web | Alertas |
|---|---|---|---|---|
| Brickell Flatiron PH5503 | US$2,800,000 | A12063389 | En venta | sqft: 2,076 (aprobado) vs plano 2,211 vs declaración 2,086. |
| One Thousand Museum 3901 | US$6,500,000 (antes 6,999,999) | A12115422 | En venta | Baños omitidos en ads hasta conciliar; 4,635 vs 4,600 sq ft. |
| Aria Reserve 3002A | **Conflicto**: US$2,950,000 vs US$3,290,000 (histórico) | A12086703 | En venta (cesión de contrato) | Precio y disponibilidad sin confirmar. **Bloquea su onboarding comercial.** |
| Aria Reserve 3301 | US$3,700,000 | A12118739 | En venta | Áreas MLS ≠ planos genéricos. |
| Aria Reserve 3407 | US$2,989,000 | A12122111 | En venta | Áreas según plano Line 07 por instrucción del dueño; Matrix difiere. |

Aria Reserve 2204 (alquiler) existe en la web pero no está en el inventario pedido: se deja fuera hasta que Erik lo indique.

---

## 2. Arquitectura recomendada

### 2.1 Opción A vs Opción B

| Criterio | A · Ruta privada dentro del website | B · App separada en subdominio privado |
|---|---|---|
| Mantenimiento | Mezcla un sitio estático sin build con una app React/Next: obliga a introducir un framework y un build en producción del sitio público. | Cada app evoluciona con su propio stack y ciclo de deploy. |
| Seguridad / aislamiento | Un error en la app puede romper o exponer el sitio público; comparten variables de entorno y dominio de cookies. | Fallo aislado; variables de entorno y secretos separados; cookies limitadas al subdominio. |
| Permisos | Quien despliega el sitio despliega la app. | Se puede dar acceso a Alix a la app sin tocar el sitio, y viceversa. |
| Escalabilidad | Limitada por el diseño estático actual. | Libre para crecer a Supabase, colas, cron, etc. |
| Costos | Sin proyecto adicional en Vercel. | Un proyecto más en el mismo equipo: **sin costo base adicional** en Pro (se cobra por uso y asientos, no por proyecto). |
| Riesgo para producción | Alto: cualquier cambio toca `erikdavidg.com`. | Nulo: el sitio público no se modifica. |

**Recomendación: B.** Única dependencia con el website: un registro DNS `command` (lo configura quien administra el dominio, con aprobación) y, a futuro, lectura de eventos de conversión del sitio.

### 2.2 Stack

| Capa | Elección | Motivo |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript + React | Server Components y Server Actions: los datos sensibles nunca pasan por el cliente. |
| Estilos | Tailwind CSS con tokens del Brand Core (negro, crema, dorado #C89733; Montserrat + Baskervville) | Coherente con la marca, sin librerías de componentes genéricas. |
| Auth | Auth.js (NextAuth) con proveedor Google + lista blanca y roles en `SETTINGS` | Identidad individual para aprobaciones; sin contraseñas propias que custodiar. |
| Datos MVP | Google Sheets API (cuenta de servicio con permiso **solo** sobre el Sheet maestro) | Propiedad de Erik, editable a mano, cero costo. |
| Archivos | Google Drive API (lectura de metadatos y miniaturas; escritura solo en carpetas de la Asset Library) | Drive de Erik como repositorio central. |
| Caché | Vercel Runtime Cache / `unstable_cache` con invalidación por etiqueta al escribir | Evita cuotas de la Sheets API (60 lecturas/min/usuario). |
| Integraciones | Adaptadores independientes en `lib/integrations/<servicio>` con interfaz común (`status()`, `read()`, `draft()`) | Un servicio caído no rompe el resto; cada uno se prueba por separado. |
| Hosting | Vercel, equipo existente, proyecto nuevo `erik-command-center` | Infraestructura ya conocida. |
| Base de datos | Supabase Postgres con RLS: **contactos y eventos de email desde la Fase 03b**; leads y métricas históricas en Fase 05 | Datos personales fuera de Sheets; concurrencia real. |
| Email | **Resend** (Broadcasts, Contacts, Segments, Templates, Webhooks) vía SDK oficial en el servidor | Motor propio elegido por Erik; Mailchimp/Grove solo como sistemas existentes. |

### 2.3 Diagrama de componentes e integraciones

```mermaid
flowchart LR
  subgraph Usuarios
    E[Erik · Admin / aprobación comercial]
    A[Alix · Dirección creativa]
  end

  subgraph Vercel["Vercel · proyecto erik-command-center (command.erikdavidg.com)"]
    UI[Next.js UI<br/>Server Components]
    MW[Middleware<br/>sesión + rol]
    SA[Server Actions / Route Handlers<br/>validación Zod + permisos]
    LOG[Activity logger]
    subgraph Adapters["lib/integrations (adaptadores)"]
      GS[Sheets adapter]
      GD[Drive adapter]
      MA[Meta Ads adapter · Fase 04]
      MC[Metricool adapter · Fase 04]
      EM[Resend adapter · Fase 03b]
      WA[WhatsApp adapter · Fase 05]
    end
  end

  subgraph Google["Google Workspace de Erik"]
    SHEET[(Sheet maestro<br/>MARKETING HUB)]
    DRIVE[(Drive · Digital Asset Library)]
  end

  subgraph Externos
    META[Meta Marketing API<br/>Housing · borrador]
    METRI[Metricool API]
    MAIL[Resend API<br/>Broadcasts · Contacts · Webhooks]
    SUPA[(Supabase<br/>contactos · eventos email)]
    WAB[WhatsApp Business Platform]
    WEB[erikdavidg.com<br/>eventos de conversión]
  end

  subgraph Claude["Claude (fuera de la app)"]
    SK[10 skills del AI Marketing Engine]
    MCP[Conectores MCP de Claude]
  end

  E & A --> MW --> UI --> SA
  SA --> LOG --> GS
  SA --> GS --> SHEET
  SA --> GD --> DRIVE
  MA -.token de sistema Meta.-> META
  MC -.API key.-> METRI
  EM -.API key solo servidor.-> MAIL
  MAIL -.webhooks firmados.-> SA
  SA --> SUPA
  WA -.webhook.-> WAB
  WEB -.eventos.-> SA
  SK -- "produce piezas y registros<br/>(vía conectores Drive/Sheets)" --> SHEET
  SK --> DRIVE
  MCP -. "NO se usan desde Vercel" .-> Vercel
```

**Regla clave:** un conector MCP instalado en Claude (Meta Ads, Metricool, Canva, Higgsfield) **no** funciona desde Vercel. La app usa APIs propias con credenciales de servidor; Claude sigue usando sus MCP. Los dos mundos se encuentran en el Sheet maestro y en Drive.

### 2.4 Cómo trabajan juntos Claude y la app

1. Erik o Alix crean una tarea en el MCC (p. ej., "Carrusel orgánico OTM 3901 v4").
2. La tarea aparece en `APPROVALS`/`CREATIVE_ASSETS` con estado `Draft` y la skill responsable.
3. En Claude, la skill correspondiente produce la pieza, la sube a Drive y actualiza la fila (vía conector de Sheets) a `Creative Review` con la versión.
4. Alix aprueba o pide cambios en el MCC → Erik da la aprobación comercial → estado `Approved` con usuario, fecha y versión exacta.
5. Solo entonces una acción explícita de Erik ("Programar" / "Crear borrador en Meta") habilita la siguiente operación.

---

## 3. Seguridad

| Control | Implementación |
|---|---|
| Autenticación | Google Sign-In; solo correos en `SETTINGS.allowed_users`. Sesión JWT cifrada `HttpOnly; Secure; SameSite=Lax`, 8 h. |
| Roles | `admin` (Erik), `creative_director` (Alix), `viewer` (futuro: seller o asistente, solo reportes). Permisos evaluados en el servidor en cada acción. |
| Rutas privadas | Middleware bloquea todo salvo `/login`; cabeceras `noindex, nofollow`, `no-store`, `Referrer-Policy: no-referrer`; Vercel Deployment Protection en previews. |
| Mínimo privilegio | La cuenta de servicio solo es editora del Sheet maestro y de la carpeta raíz de la Asset Library. No ve el resto del Drive (incluido "Credentials Manager Erik"). |
| Secretos | Solo en variables de entorno de Vercel (separadas Development / Preview / Production). Nada en GitHub ni en el frontend. |
| Validación | Esquemas Zod por pestaña; listas cerradas para estados y canales; tamaños máximos. |
| Registro de actividad | Cada escritura agrega una fila en `ACTIVITY_LOG` (usuario, acción, entidad, antes/después resumido). Solo agregar, nunca editar. |
| Acciones irreversibles | Activar campaña, aumentar presupuesto, programar o publicar: **no existen como botones en Fases 02–03**. En Fase 04 requieren rol `admin`, confirmación con el nombre de la campaña y aprobación registrada de la versión. |
| Datos personales | Leads fuera de Sheets desde la Fase 05 (Supabase con RLS); en el MVP solo contadores agregados. |
| Meta | Token de usuario de sistema del Business Manager de Erik; nunca cuentas personales. Cuenta …6810 excluida (decisión de Erik, 16 dic). |
| Dev vs prod | Sheet de pruebas separado (`MARKETING HUB · DEV`) para Preview; el de producción solo en Production. |

---

## 4. Sitemap completo

```
/login
/                                Executive Dashboard
/listings                        Listings (tabla + tarjetas)
/listings/[listingId]            Ficha integral
   ├─ resumen · datos verificados (fuente/fecha/responsable)
   ├─ precio e historial de ajustes
   ├─ estrategia (ángulo, audiencia, CTA)
   ├─ assets (originales · intervenidos · video · flyers · carruseles)
   ├─ campañas
   ├─ aprobaciones
   └─ próximas acciones
/calendar                        Marketing Calendar (?view=month|week|list|listing|channel)
/campaigns                       Campaign Manager
/campaigns/[campaignId]          Detalle: brief, creatividades, copies, setup, resultados, optimizaciones
/studio                          Creative Studio (piezas por estado y formato)
/studio/[assetId]                Pieza: versiones, prompts, fuentes, pruebas, final
/library                         Digital Asset Library (árbol Drive + metadatos y derechos)
/social                          Social Media (planificación orgánica; Metricool en Fase 04)
/email                           Email Marketing Manager (Resend · Fase 03b)
/email/campaigns/[id]            Campaña: plantilla, asuntos/preheaders, segmentos, previews, prueba, aprobación, programación
/email/templates                 Plantillas maestras e importadas
/email/contacts                  Contactos (tipo: Agent, Buyer, Investor, Seller) y segmentos
/email/suppression               Bajas, rebotes y quejas
/email/usage                     Consumo y costo
/leads                           Lead Management (Fase 05)
/analytics                       Analytics
/analytics/reports/[listingId]   Seller Report exportable (PDF)
/approvals                       Approval Center (bandeja por rol)
/agents                          AI Agent Control Center (skills y conectores)
/integrations                    Integration Status
/settings                        Usuarios, roles, listas, idioma (EN/ES)
/activity                        Registro de actividad
```

Navegación lateral: Overview · Listings · Calendar · Campaigns · Creative Studio · Library · Social · Email · Leads · Analytics · Approvals · AI Agents · Integrations · Settings.

---

## 5. Matriz de skills y responsabilidades

Skills verificadas con ListSkills (18 dic 2026). "Especialidad" = nombre pedido por Erik.

| # | Especialidad | Skill instalada | Versión efectiva | Módulos que opera | Puede hacer desde Claude | No hace |
|---|---|---|---|---|---|---|
| 1 | Brand Guardian | `erik-brand-guardian` | 17 dic · Brand Core V1.0 | Creative Studio, Approval Center (check previo a Creative Review) | Revisar piezas contra Brand Core | Aprobar (lo hace Alix) |
| 2 | Marketing Strategist | `luxury-re-strategist` | 17 dic · Brand Core V1.0 | Listings (ángulo, audiencia, CTA), Campaign Manager (mensaje) | Brief estratégico por listing | Inventar datos o comparativos sin fuente |
| 3 | Content Producer | `listing-content-producer` | 17 dic · Brand Core V1.0 | Creative Studio, Calendar, Social, Email | Carruseles, reels, stories, flyers, email blasts | Rediseñar piezas aprobadas |
| 4 | Creative AI & Video | `creative-ai-video` | 17 dic · Brand Core V1.0 | Creative Studio, Library (marcado de intervenidas) | Higgsfield, Nano Banana, ffmpeg | Generar imágenes que falseen la propiedad |
| 5 | Campaign Analytics | `campaign-analytics` | 17 dic · Brand Core V1.0 | Analytics, Seller Reports, Dashboard | Informes con datos verificables | Presentar estimaciones como reales |
| 6 | Lead Management | `lead-management` | 17 dic · **sin línea Brand Core** | Leads | Diseño del flujo y cualificación | Automatizar mensajes sin autorización |
| 7 | Website & SEO | `website-seo-tracking` | 17 dic · **sin línea Brand Core** | Listings (enlace web), Analytics (web), Integrations | Auditar SEO, Pixel, eventos | Desplegar cambios en producción |
| 8 | Compliance Guardian | `re-compliance-guardian` | 17 dic · Brand Core V1.0 | Approval Center (estado Compliance Review), Campaign Manager | Claims, avisos, Housing, Florida | Saltar la revisión |
| 9 | Meta Ads Campaign Manager | `meta-ads-campaign-manager` | 17 dic · Brand Core V1.0 | Campaign Manager, Budgets | Estructura Housing en borrador | Activar, aumentar presupuesto |
| 10 | Marketing Operations | `marketing-ops-coordinator` | 17 dic · **sin línea Brand Core** | Calendar, Approvals, Agents, Activity | Orden de trabajo, versiones, calendario | Decidir creatividad o precio |

Responsables humanos por módulo:

| Módulo | Skills | Aprobación creativa | Aprobación comercial |
|---|---|---|---|
| Executive Dashboard | 5, 10 | — | Erik (lectura) |
| Listings | 2, 7, 8 | — | Erik (precio, características) |
| Calendar | 10, 3 | Alix | Erik (publicación) |
| Campaign Manager | 9, 2, 8, 5 | Alix (creatividades) | Erik (presupuesto, activación) |
| Creative Studio | 3, 4, 1 | Alix | Erik |
| Asset Library | 4, 10, 8 | Alix (aprobadas) | — |
| Social Media | 3, 10, 5 | Alix | Erik |
| Email Marketing (Resend) | 2, 3, 1, 8, 6, 5, 10 | Alix | Erik (envío y programación) |
| Lead Management | 6 | — | Erik |
| Analytics & Seller Reports | 5, 7 | — | Erik (envío al seller) |
| Approval Center | 1, 8, 10 | Alix | Erik |
| AI Agent Control Center | 10 | — | Erik |

**Importante:** una skill instalada en Claude **no** es un servicio que corre dentro de la app. El AI Agent Control Center muestra el estado declarado (instalada, versión, última ejecución registrada en `ACTIVITY_LOG`/`AGENTS`), no un proceso vivo. La ejecución automática de agentes desde la app (Fase 04) se evaluará con mecanismos compatibles (p. ej., Claude API con las mismas instrucciones, o triggers programados de Claude Code) y requiere decisión aparte (D-09).

---

## 6. Playbook de Erik como flujo del sistema

Cada listing recorre 15 pasos, representados como checklist en su ficha y como estados en `APPROVALS`:

| Paso | Gate | Skill | Bloquea si falta |
|---|---|---|---|
| 1 Confirmar información comercial | G0 | 8 | Producción |
| 2 Verificar precio y cambios | G0 | 8 + Erik | Producción |
| 3 Mensaje principal | G1 | 2 | Copy |
| 4 Ángulo estratégico | G1 | 2 | Copy |
| 5 Audiencia | G1 | 2 / 9 | Campaña |
| 6 Organizar fotos por nombre de archivo | G2 | 4 / 10 | Producción |
| 7 Seleccionar original aprobado | G2 | 4 / 8 | Producción |
| 8 Un CTA por pieza | G2 | 3 | Revisión |
| 9 Producir | G3 | 3 / 4 | — |
| 10 Prueba consolidada | G3 | 10 | Revisión |
| 11 Aprobación creativa | G4 | Alix | Programar |
| 12 Aprobación comercial | G4 | Erik | Programar |
| 13 Programar / publicar | G5 | 10 / 9 | — |
| 14 Medir | — | 5 | — |
| 15 Informar al seller | — | 5 + Erik | — |

Ajustes de precio: se muestran como hecho comparado con fuente (precio anterior → actual, fecha), nunca como "lowest/best/deal" sin MLS y OK de Erik.

---

## 7. Dirección visual (resumen para el prototipo)

- Luxury Business Intelligence: fondo casi negro cálido (#111110 / #1E1D1B), texto crema (#F0E7D8), dorado único #C89733 para acentos y estados clave, grises cálidos para metadatos.
- Tipografía con licencia confirmada: **Baskervville** (titulares y cifras editoriales) + **Montserrat** (interfaz y datos). Futura queda fuera hasta confirmar licencia.
- Navegación lateral fija, tablas con filetes finos, íconos lineales, pocos bloques; fotografía real de los listings (sin staging en miniaturas sin aviso).
- Bilingüe EN/ES con selector global; desktop primero, móvil con navegación colapsada.
- Estados de dato explícitos: **Verificado**, **Pendiente de sincronización**, **No disponible**, **Placeholder**. Nunca métricas inventadas.
