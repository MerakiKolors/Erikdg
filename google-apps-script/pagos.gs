/**
 * Registro de pagos · Erik David
 *
 * Va pegado en la hoja "Registro de pagos · Erik David":
 * Extensiones → Apps Script. Pasos completos en google-apps-script/LEEME-pagos.md.
 *
 * La hoja ya trae las pestañas "Pagos", "Resumen" y "Config" (oculta, con la
 * clave secreta en B1). Solo hay que publicar este script:
 *   Implementar → Nueva implementación → Aplicación web
 *   (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario).
 * La URL /exec va en Vercel como PAGOS_SCRIPT_URL.
 *
 * configurar() solo hace falta para montar una hoja nueva desde cero.
 */

// Hoja de Google con los pagos (sirve también si el script no está dentro de la hoja).
var ID_LIBRO = '1iUzk_MJwZmRyTSgiNymJQYXda_CJ4ZJtNM5YdqOg-DI';
var HOJA = 'Pagos';
var RESUMEN = 'Resumen';
var PROPIEDAD_SECRETA = 'PAGOS_SECRET';
var ENCABEZADOS = [
  'ID', 'Fecha de pago', 'Beneficiario', 'Tipo', 'Proyecto', 'Concepto', 'Monto (USD)',
  'Método de pago', 'Nº comprobante', 'Estado', 'Notas', 'Registrado por', 'Fecha de registro'
];
var COL_ESTADO = 10; // J

function configurar() {
  var libro = libro_();
  var hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA, 0);
  if (hoja.getLastRow() === 0) hoja.appendRow(ENCABEZADOS);
  hoja.getRange(1, 1, 1, ENCABEZADOS.length)
    .setFontWeight('bold').setBackground('#000000').setFontColor('#FFFFFF');
  hoja.setFrozenRows(1);
  hoja.getRange('B:B').setNumberFormat('yyyy-mm-dd');
  hoja.getRange('G:G').setNumberFormat('$#,##0.00');
  hoja.getRange('M:M').setNumberFormat('yyyy-mm-dd hh:mm');
  hoja.getRange('A:A').setNumberFormat('@');
  hoja.getRange('I:I').setNumberFormat('@');

  var reglas = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Pendiente')
      .setBackground('#FFF4D6').setRanges([hoja.getRange('J2:J')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Anulado')
      .setFontColor('#9A968F').setStrikethrough(true).setRanges([hoja.getRange('J2:J')]).build()
  ];
  hoja.setConditionalFormatRules(reglas);

  var resumen = libro.getSheetByName(RESUMEN) || libro.insertSheet(RESUMEN);
  resumen.clear();
  var bloques = [
    ['A1', 'Pagado por beneficiario',
      "=QUERY(Pagos!A:M, \"select C, sum(G), count(A) where J = 'Pagado' group by C order by sum(G) desc label C 'Beneficiario', sum(G) 'Total USD', count(A) 'Pagos'\", 1)"],
    ['E1', 'Pagado por proyecto',
      "=QUERY(Pagos!A:M, \"select E, sum(G), count(A) where J = 'Pagado' group by E order by sum(G) desc label E 'Proyecto', sum(G) 'Total USD', count(A) 'Pagos'\", 1)"],
    ['I1', 'Pagado por mes',
      "=QUERY(Pagos!A:M, \"select year(B), month(B)+1, sum(G) where J = 'Pagado' and B is not null group by year(B), month(B)+1 order by year(B) desc, month(B)+1 desc label year(B) 'Año', month(B)+1 'Mes', sum(G) 'Total USD'\", 1)"],
    ['M1', 'Pendiente por beneficiario',
      "=QUERY(Pagos!A:M, \"select C, sum(G), count(A) where J = 'Pendiente' group by C order by sum(G) desc label C 'Beneficiario', sum(G) 'Pendiente USD', count(A) 'Pagos'\", 1)"]
  ];
  bloques.forEach(function (b) {
    var celda = resumen.getRange(b[0]);
    celda.setValue(b[1]).setFontWeight('bold');
    celda.offset(1, 0).setFormula(b[2]);
  });
  resumen.getRange('B:B').setNumberFormat('$#,##0.00');
  resumen.getRange('F:F').setNumberFormat('$#,##0.00');
  resumen.getRange('K:K').setNumberFormat('$#,##0.00');
  resumen.getRange('N:N').setNumberFormat('$#,##0.00');

  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty(PROPIEDAD_SECRETA)) {
    props.setProperty(PROPIEDAD_SECRETA, (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  }
  Logger.log('PAGOS_SCRIPT_SECRET = ' + props.getProperty(PROPIEDAD_SECRETA));
}

function libro_() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(ID_LIBRO);
}

function doGet() {
  return responder({ ok: true, servicio: 'registro-de-pagos' });
}

function doPost(e) {
  var datos;
  try {
    datos = JSON.parse(e.postData.contents);
  } catch (err) {
    return responder({ ok: false, error: 'json' });
  }
  var secreto = secreto_();
  if (!secreto || datos.secret !== secreto) return responder({ ok: false, error: 'unauthorized' });

  try {
    if (datos.action === 'list') return responder({ ok: true, pagos: listar() });
    if (datos.action === 'create') return responder({ ok: true, pago: crear(datos.pago) });
    if (datos.action === 'status') return responder({ ok: true, pago: cambiarEstado(datos.id, datos.estado) });
    return responder({ ok: false, error: 'Acción desconocida.' });
  } catch (err) {
    return responder({ ok: false, error: String(err && err.message || err) });
  }
}

// La clave secreta está en la pestaña oculta "Config" (celda B1);
// si no existe, se usa la propiedad del script que crea configurar().
function secreto_() {
  var config = libro_().getSheetByName('Config');
  var valor = config ? String(config.getRange('B1').getValue() || '').trim() : '';
  return valor || PropertiesService.getScriptProperties().getProperty(PROPIEDAD_SECRETA);
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

function hoja_() {
  var hoja = libro_().getSheetByName(HOJA);
  if (!hoja) throw new Error('Falta la pestaña "Pagos". Ejecuta configurar() en Apps Script.');
  return hoja;
}

// Evita que un texto que empiece por = + - @ se interprete como fórmula.
function textoSeguro_(valor) {
  var t = String(valor == null ? '' : valor);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function fechaTexto_(valor, formato) {
  if (valor instanceof Date) return Utilities.formatDate(valor, libro_().getSpreadsheetTimeZone(), formato);
  return String(valor || '');
}

function filaAObjeto_(fila) {
  return {
    id: String(fila[0]),
    fecha: fechaTexto_(fila[1], 'yyyy-MM-dd'),
    beneficiario: String(fila[2]),
    tipo: String(fila[3]),
    proyecto: String(fila[4]),
    concepto: String(fila[5]),
    monto: Number(fila[6]) || 0,
    metodo: String(fila[7]),
    comprobante: String(fila[8]),
    estado: String(fila[9]),
    notas: String(fila[10]),
    registradoPor: String(fila[11]),
    registrado: fechaTexto_(fila[12], "yyyy-MM-dd'T'HH:mm")
  };
}

function listar() {
  var hoja = hoja_();
  var ultima = hoja.getLastRow();
  if (ultima < 2) return [];
  return hoja.getRange(2, 1, ultima - 1, ENCABEZADOS.length).getValues()
    .filter(function (fila) { return fila[0] !== ''; })
    .map(filaAObjeto_);
}

function crear(pago) {
  if (!pago || !/^\d{4}-\d{2}-\d{2}$/.test(pago.fecha)) throw new Error('Fecha no válida.');
  var monto = Number(pago.monto);
  if (!(monto > 0)) throw new Error('Monto no válido.');
  var partes = pago.fecha.split('-');
  // A mediodía: así el día no cambia aunque el script y la hoja tengan zonas horarias distintas.
  var fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]), 12);

  var cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(20000);
  try {
    var hoja = hoja_();
    var ultima = hoja.getLastRow();
    var maximo = 0;
    if (ultima >= 2) {
      hoja.getRange(2, 1, ultima - 1, 1).getValues().forEach(function (f) {
        var n = Number(String(f[0]).replace(/^P-/, ''));
        if (n > maximo) maximo = n;
      });
    }
    var id = 'P-' + ('0000' + (maximo + 1)).slice(-4);
    var fila = [
      id, fecha, textoSeguro_(pago.beneficiario), textoSeguro_(pago.tipo), textoSeguro_(pago.proyecto),
      textoSeguro_(pago.concepto), monto, textoSeguro_(pago.metodo), textoSeguro_(pago.comprobante),
      textoSeguro_(pago.estado || 'Pagado'), textoSeguro_(pago.notas), textoSeguro_(pago.registradoPor), new Date()
    ];
    hoja.appendRow(fila);
    // Se relee la fila para devolver lo que quedó guardado en la hoja.
    return filaAObjeto_(hoja.getRange(hoja.getLastRow(), 1, 1, ENCABEZADOS.length).getValues()[0]);
  } finally {
    cerrojo.releaseLock();
  }
}

function cambiarEstado(id, estado) {
  if (['Pagado', 'Pendiente', 'Anulado'].indexOf(estado) < 0) throw new Error('Estado no válido.');
  var hoja = hoja_();
  var ultima = hoja.getLastRow();
  if (ultima < 2) throw new Error('No hay pagos.');
  var ids = hoja.getRange(2, 1, ultima - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      hoja.getRange(i + 2, COL_ESTADO).setValue(estado);
      return filaAObjeto_(hoja.getRange(i + 2, 1, 1, ENCABEZADOS.length).getValues()[0]);
    }
  }
  throw new Error('No encontré el pago ' + id + '.');
}
