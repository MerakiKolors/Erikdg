# Registro de pagos: cómo conectarlo con Google Sheets

Página privada: **https://erikdavidg.com/pagos-k4r9/** (no aparece en el menú ni en Google y pide clave).

```
Página /pagos-k4r9/  →  /api/pagos (Vercel, comprueba la clave)  →  Apps Script  →  Google Sheet
```

La URL de la hoja y su clave secreta solo viven en Vercel; el navegador nunca las ve.

## Estado actual

- **Hoja ya creada** en el Drive de erik@erikdavidg.com: *Registro de pagos · Erik David*
  (https://docs.google.com/spreadsheets/d/1iUzk_MJwZmRyTSgiNymJQYXda_CJ4ZJtNM5YdqOg-DI/edit).
  Trae las pestañas **Pagos**, **Resumen** y **Config** (oculta; en B1 está la clave secreta).
- **Vercel** (proyecto `erikdg`) ya tiene `PAGOS_PASSWORD` y `PAGOS_SCRIPT_SECRET`.
- Falta solo `PAGOS_SCRIPT_URL`, que sale del paso siguiente.

## Publicar el script (lo hace el dueño de la hoja, 2 min)

Google no deja crear ni autorizar un Apps Script por API sin la cuenta del dueño, así que este paso es manual:

1. Abre la hoja → menú **Extensiones → Apps Script**.
2. Borra el código de ejemplo, pega todo `google-apps-script/pagos.gs` y guarda (icono de disco).
3. **Implementar → Nueva implementación** → engranaje → **Aplicación web**.
   *Ejecutar como*: **Yo** · *Quién tiene acceso*: **Cualquier usuario** → **Implementar**.
4. Google pedirá permisos: *Autorizar acceso → elige la cuenta → Configuración avanzada → Ir a … (no seguro) → Permitir*. Es normal en scripts propios.
5. Copia la **URL de la aplicación web** (termina en `/exec`) y ponla en Vercel como `PAGOS_SCRIPT_URL` (o pásasela a quien mantiene la web). Después, redesplegar.

## 4. Probar

Abre `/pagos-k4r9/`, entra con la clave, registra un pago de prueba y comprueba que aparece en la pestaña **Pagos**. Luego puedes marcarlo como **Anulado** desde el historial.

## Uso diario

- **Estado**: *Pagado*, *Pendiente* (comprometido, aún sin pagar) o *Anulado* (error; sigue en la hoja tachado, no se borra).
- **Nº comprobante**: si se repite uno ya registrado, la página avisa antes de guardar.
- La hoja puede editarse a mano (corregir una nota, un nombre…). No cambies el orden de las columnas ni la columna **ID**.

## Cambios futuros

- **Cambiar la clave de acceso**: cambia `PAGOS_PASSWORD` en Vercel y redespliega. Se cierran todas las sesiones.
- **Cambiar el código del script**: pega la versión nueva y luego **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: nueva → Implementar**. Así la URL `/exec` sigue siendo la misma.
- **Cambiar la clave secreta**: muestra la pestaña oculta **Config**, cambia el valor de B1 y pon el mismo en Vercel (`PAGOS_SCRIPT_SECRET`).
- **Listas** (tipos, conceptos, métodos de pago): están en `lib/pagos.js` → `OPCIONES`.
