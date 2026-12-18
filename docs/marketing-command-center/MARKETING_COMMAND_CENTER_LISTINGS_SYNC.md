# MARKETING COMMAND CENTER — Lectura de listings desde el website

Versión 1.0 · 18 dic 2026 · Solo documentación y propuesta técnica. Reemplaza la recomendación de "registro JSON en el repo como fuente" (ARCHITECTURE_V2 §3.3, etapas 2 y 3) por la decisión de Alix del 18 dic (D-17): **el website conserva la gestión del inventario, el portal solo lee**, y se descarta migrar los listings al portal.

## 1. Qué alimenta hoy las fichas públicas (verificado en `MerakiKolors/Erikdg`, rama `main`, commit `547779c`)

**No hay base de datos, CMS ni JSON maestro.** Cada unidad es HTML escrito a mano en el repo, y Vercel publica cada `push` a `main` en `www.erikdavidg.com`.

Hay tres lugares donde el dato de una unidad está en forma legible por máquina:

| Fuente | Dónde | Qué trae | Uso en el portal |
|---|---|---|---|
| **Tarjetas de unidad** `article.listing-card[data-listing]` | `signature-collection.html` (contiene las **6** unidades), repetidas en `index.html`, páginas de desarrollo y fichas | `data-listing` (clave corta: `3002`, `3301`, `3407`, `2204`, `ph5503`, `3901`), `data-market` (`buy`/`rent`), `data-neighborhood`, `data-kind`, `data-bedrooms`, `data-price` (entero en USD, ausente en alquiler), estado visible (`.listing-status`: "En venta / For sale"), URL de la ficha (`h3 a[href]`), fotos (`.listing-media[data-photos]`), resumen (`.listing-facts`) | **Inventario**: altas, retiradas, precio y disponibilidad |
| **Ficha de detalle** | Una página por unidad: `aria-reserve-3002.html`, `aria-reserve-3301.html`, `aria-reserve-3407.html`, `aria-reserve-2204.html`, `brickell-flatiron-ph5503.html`, `one-thousand-museum-3901.html` | Precio de venta con etiqueta, estado, número MLS, metraje, dormitorios, baños, planos, documentos; JSON-LD `WebPage` con la URL canónica | **Detalle y trazabilidad** de cada brief |
| `assets/assistant-catalog.json` → `residences[]` | Repo | 6 residencias con `name`, `alsoCalled`, `development`, `area`, `operation`, `page`, `facts[]` en texto libre (incluye conflictos documentados) | Contexto y alias; **no** como fuente de precio (es texto libre y se mantiene a mano) |

Observación: un mismo precio está repetido en muchas páginas (el cambio de 3901 tocó 21 archivos, commit `2fb2665`). El portal debe leer **una** página canónica para cada dato y tratar las demás como copias que se comparan.

## 2. Cómo leerla (sin cambiar el website)

| Pieza | Propuesta |
|---|---|
| Qué se lee | La **versión publicada** (lo que ve el público): `https://www.erikdavidg.com/signature-collection.html` como índice de inventario y la ficha de cada unidad para el detalle. Opcional: el mismo archivo en GitHub por `commit_sha` para auditoría |
| Qué dispara la lectura | 1) Webhook de Vercel `deployment.succeeded` del proyecto `erikdg` en producción (el portal recibe el `deployment_id` y el `commit_sha`). 2) Cron diario de conciliación (Vercel Cron, 07:00 America/New_York). 3) Botón "Releer ahora" en el portal |
| Lector | `lib/integrations/website-listings` en el portal: descarga, extrae con selectores fijos, valida con un esquema y guarda un snapshot. Solo GET a páginas públicas. **Nunca escribe en el repo ni en Vercel** |
| Contrato | Los selectores (`.listing-card[data-listing]`, `data-price`, `.listing-status`, `h3 a[href]`) quedan documentados como contrato con el equipo web. Una prueba automática avisa si un cambio de diseño los rompe |
| Si la lectura falla | Se conserva el último dato conocido con su fecha y la unidad pasa a "Pendiente de verificar". No se borra ni se retira nada por un fallo |

### Cómo distinguir unidades del mismo edificio

- **Identificador estable (`listing_id`)** = slug de la URL de la ficha sin `.html`: `aria-reserve-3002`, `aria-reserve-3301`, `aria-reserve-3407`, `aria-reserve-2204`, `brickell-flatiron-ph5503`, `one-thousand-museum-3901`. Nunca el nombre del edificio.
- `data-listing` (`3002`, `ph5503`…) se guarda como **alias** del sitio; el MLS como clave **secundaria** (puede cambiar si la unidad se vuelve a publicar, como en 3002A).
- Si la URL de una ficha cambia, el portal la trata como "posible renombre" y pide confirmación antes de unirla a la unidad existente. No crea un duplicado.
- Las páginas de edificio (`aria-reserve.html`, `brickell-flatiron.html`) son desarrollos, no unidades: se registran como `development` y agrupan las unidades.

### Qué se guarda en el portal (Supabase)

`listings` (una fila por `listing_id`, último dato conocido), `listing_snapshots` (cada lectura: `fetched_at`, `source_url`, `deployment_id`, `commit_sha`, valores leídos, hash), `listing_events` (`created`, `price_changed`, `availability_changed`, `withdrawn`, `source_unavailable`, `discrepancy`) y `listing_discrepancies` (campo, valor A con fuente y fecha, valor B con fuente y fecha, estado de revisión). Las URLs y el flujo editorial del website no cambian.

## 3. Prueba de aceptación con Aria Reserve 3002A

Datos de partida (leídos el 18 dic 2026):

| Fuente | Valor |
|---|---|
| Ficha de Erik, `https://www.erikdavidg.com/aria-reserve-3002.html` | "Precio de venta US$2.950.000 · Negociable", estado "En venta", MLS **A12086703** |
| Tarjeta en `signature-collection.html` | `data-listing="3002"`, `data-price="2950000"`, "En venta" |
| Publicación MLS **A12130527** (zilbert.com, 725 NE 24th St, unidad 3002A) | "Asking Price $2,850,000", "Listed Dec 1, 2026", "Listed by Parsiani Real Estate" |

| Caso | Dado | Cuando | Entonces |
|---|---|---|---|
| **Alta** | El portal no tiene 3002A | Se publica el deploy que contiene su tarjeta y su ficha | Aparece `aria-reserve-3002` con URL, estado "En venta" y precio publicado US$2,950,000, en estado G0, con el botón "Preparar campaña". Nadie la carga a mano |
| **Cambio** | 3002A tiene un borrador de carrusel con precio y un email programado | La web pasa a otro precio o a "Bajo contrato" | Se actualiza la **misma** fila; queda un evento `price_changed` / `availability_changed`; el borrador y el email programado quedan marcados "Requiere revisión" y **no salen** hasta que se aprueben de nuevo |
| **Retirada** | 3002A tiene envíos pendientes | La tarjeta y la ficha desaparecen en dos lecturas seguidas de un deploy exitoso (o la ficha muestra "Retirada") | La unidad pasa a `withdrawn`, se conserva todo su historial y se **detienen** sus envíos y publicaciones pendientes |
| **Fallo temporal** | La web no responde o el lector no encuentra las tarjetas | En cualquier lectura | Se conserva el último dato con su fecha ("leído el 18 dic 2026 08:40 hora de Miami"), la unidad queda "Pendiente de verificar" y **no** se marca como retirada |
| **Trazabilidad** | Se genera un brief de 3002A | Al abrirlo | Muestra la URL de origen y la fecha de lectura de cada dato comercial |
| **Discrepancia** | La web dice US$2,950,000 y MLS A12086703; el MLS público A12130527 dice US$2,850,000 | Al leer ambas fuentes | Se registran **dos** discrepancias (precio y número MLS) para revisión humana. El precio publicado en la web queda registrado con fecha y URL. Ningún anuncio nuevo con precio sale hasta que Erik resuelva esta discrepancia concreta |

## 4. MLS / IDX

Independiente de esta integración. Hoy no está conectado al website. El piloto consume las fichas ya publicadas. Cuando Erik identifique al proveedor o al contacto de su brokerage, el MLS se suma como **segunda fuente de comparación** (nunca sobrescribe la web) y alimenta `listing_discrepancies`.

## 5. Flujo de trabajo por listing (adaptado de Content OS / Nexum)

El portal guarda el trabajo de marketing de cada unidad: brief → referencias → archivos → borradores (reel, carrusel, email) → revisión (Alix creativa, Erik comercial) → calendario → historial.

| Componente de Nexum (según la evaluación del 18 dic) | Reutilizable | Requiere adaptación |
|---|---|---|
| Estructura Next.js + shadcn/ui + Recharts | Sí, como base de UI | Tokens negro/blanco/dorado del Brand Core; rutas por unidad (`/listings/[listing_id]/…`) |
| Lector de Instagram y métricas | Sí | Incluir carruseles; enlazar cada publicación a `listing_id` y pieza |
| Cliente Supabase | Sí (patrón) | Esquema propio del portal; RLS; sin `service_role` en el cliente |
| Comandos `/crear-plan` y `/implementar` | Como patrón de trabajo | — |
| Brief, referencias, borradores, revisión y calendario por listing | **No existen en Nexum** | Se construyen con el modelo de datos del portal (`pieces`, `approvals`, `calendar_items`) |
| Esquema SQL, páginas de prueba, despliegue sin login | No | — |

**Pendiente de inspección**: el inventario archivo por archivo de Nexum requiere acceso de lectura a `content-os-plantilla.zip` (en el iMac). Esta tabla se basa en la evaluación de solo lectura del 18 dic.
