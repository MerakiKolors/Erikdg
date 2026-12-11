# Registro de pagos: cómo conectarlo con Google Sheets

Página privada: **https://erikdavidg.com/pagos-k4r9/** (no aparece en el menú ni en Google y pide clave).

```
Página /pagos-k4r9/  →  /api/pagos (Vercel, comprueba la clave)  →  Apps Script  →  Google Sheet
```

La URL de la hoja y su clave secreta solo viven en Vercel; el navegador nunca las ve.

## 1. Crear la hoja (2 min)

1. En Google Drive, con la cuenta que será dueña de los datos (por ejemplo la de Erik), crea una hoja nueva: **"Registro de pagos · Erik David"**.
2. Menú **Extensiones → Apps Script**.
3. Borra el código de ejemplo y pega todo el contenido de `google-apps-script/pagos.gs`. Guarda (icono de disco).
4. Arriba, en el selector de funciones, elige **configurar** y pulsa **Ejecutar**.
   - Google pedirá permisos: *Revisar permisos → elige la cuenta → Configuración avanzada → Ir a (no seguro) → Permitir*. Es normal en scripts propios.
5. Abre **Registro de ejecución** (abajo): verás una línea `PAGOS_SCRIPT_SECRET = …`. Copia ese valor.
   La hoja ya tendrá las pestañas **Pagos** y **Resumen** (totales por beneficiario, por proyecto, por mes y pendientes).

## 2. Publicar el script como aplicación web (1 min)

1. En Apps Script: **Implementar → Nueva implementación**.
2. Tipo (engranaje): **Aplicación web**.
3. *Ejecutar como*: **Yo**. *Quién tiene acceso*: **Cualquier usuario**.
   (Es seguro: sin la clave secreta el script rechaza cualquier petición.)
4. **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).

## 3. Poner las claves en Vercel (1 min)

Vercel → proyecto de la web → **Settings → Environment Variables** (entorno *Production*):

| Variable | Valor |
|---|---|
| `PAGOS_PASSWORD` | La clave que usaréis Erik y tú para entrar a la página |
| `PAGOS_SCRIPT_URL` | La URL `/exec` del paso 2 |
| `PAGOS_SCRIPT_SECRET` | El valor `PAGOS_SCRIPT_SECRET` del paso 1 |

Después, **Deployments → … → Redeploy** para que se apliquen.

## 4. Probar

Abre `/pagos-k4r9/`, entra con la clave, registra un pago de prueba y comprueba que aparece en la pestaña **Pagos**. Luego puedes marcarlo como **Anulado** desde el historial.

## Uso diario

- **Estado**: *Pagado*, *Pendiente* (comprometido, aún sin pagar) o *Anulado* (error; sigue en la hoja tachado, no se borra).
- **Nº comprobante**: si se repite uno ya registrado, la página avisa antes de guardar.
- La hoja puede editarse a mano (corregir una nota, un nombre…). No cambies el orden de las columnas ni la columna **ID**.

## Cambios futuros

- **Cambiar la clave de acceso**: cambia `PAGOS_PASSWORD` en Vercel y redespliega. Se cierran todas las sesiones.
- **Cambiar el código del script**: pega la versión nueva y luego **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: nueva → Implementar**. Así la URL `/exec` sigue siendo la misma.
- **Cambiar la clave secreta**: en Apps Script, *Configuración del proyecto → Propiedades del script*, borra `PAGOS_SECRET`, vuelve a ejecutar `configurar()` y copia el nuevo valor en Vercel.
- **Listas** (tipos, conceptos, métodos de pago): están en `lib/pagos.js` → `OPCIONES`.
