# MARKETING COMMAND CENTER — Architecture V2 (Master Architecture Alignment)

Versión 2.0 · 18 dic 2026 · Modo planificación y solo lectura. No se creó ningún repositorio, base de datos, despliegue ni suscripción, y no se tocó el website.

Este documento **complementa** (no reemplaza) a:
- `MARKETING_COMMAND_CENTER_ARCHITECTURE.md` (v0.2): auditoría del ecosistema, stack, seguridad, sitemap, skills, Playbook G0–G5.
- `MASTER_AUDIT_2026-12-18/ERIK_TECHNICAL_ARCHITECTURE.md` §10: análisis del código de listings y opciones de fuente única.
- `MASTER_AUDIT_2026-12-18/ERIK_CONTENT_OS_INTEGRATION_GAP.md`: inventario de Content OS (Nexum).

Lo nuevo aquí: arquitectura consolidada, decisión de capa de datos (Supabase desde el MVP), estrategia de importación y sincronización de listings, integración de Content OS en el modelo del MCC, y el mecanismo técnico para invocar las 10 skills desde el portal.

---

## 1. Arquitectura consolidada

| Bloque | Qué es | Estado hoy (verificado 18 dic) | Rol en la arquitectura objetivo |
|---|---|---|---|
| **Website público** (`www.erikdavidg.com`) | HTML estático + funciones Vercel (`api/chat`, `api/pagos`, `api/manual-acceso`) | En producción, proyecto Vercel `erikdg` | Sigue siendo la vitrina pública. Pasa a **leer** los datos de listings de un registro estructurado (§3). |
| **Marketing Command Center** (`command.erikdavidg.com`) | Portal privado Next.js con login Google | Solo documentación + prototipo v0.2 | Interfaz de gestión: listings, calendario, campañas, assets, aprobaciones, email, leads, analytics. |
| **Capa de datos compartida** | Supabase (Postgres + RLS + Storage opcional) | No existe | **Fuente central del MCC desde el MVP** (§2). El website no la consulta en tiempo real; la sincronización va por eventos. |
| **AI Marketing Engine** | Coordinador + 10 skills en Claude (claude.ai) | 10/10 instaladas | Sigue operando en Claude. El portal lo invoca por API en fases (§5). |
| **Brand Core V1.0** | Documento rector de identidad | Aprobado (16 dic) | Fuente de tokens visuales del MCC y de reglas para las skills. |
| **Content OS (Nexum)** | Plantilla Next.js de analytics orgánico de Instagram | Laboratorio local, sin claves | Se **porta por partes** al MCC como módulo Content Intelligence (§4). |
| **Email Engine** | Resend | Cuenta Free, **dominio `news.erikdavidg.com` VERIFIED** (18 dic), 0 claves API, 0 webhooks | Motor principal de email del MCC (`MARKETING_COMMAND_CENTER_EMAIL_ENGINE.md`). |
| **CRM / WhatsApp** | — | CRM de Erik desconocido; WhatsApp = enlace `wa.me` | Módulo Leads en Supabase; WhatsApp Business API solo con aprobación (Fase 05). |
| **Analytics y Seller Reports** | — | Vercel Analytics sin activar; Meta sin acceso | Métricas en Supabase, informes por listing generados con la skill 06. |

```mermaid
flowchart LR
  subgraph Público
    WEB[Website erikdavidg.com<br/>HTML estático]
  end
  subgraph Repo["GitHub MerakiKolors/Erikdg"]
    REG[data/listings/*.json<br/>+ assets/<id>/manifest.json]
  end
  subgraph MCC["command.erikdavidg.com (Next.js)"]
    UI[Portal: Listings · Calendar · Campaigns · Studio · Email · Leads · Analytics · Approvals · Agents]
    API[Server Actions / Route Handlers]
    WH[/webhooks: github · resend · (meta)/]
  end
  DB[(Supabase Postgres + RLS)]
  SH[Google Sheets<br/>vistas/exports]
  DR[Google Drive<br/>Asset Library]
  CL[Claude API<br/>Skills API + Managed Agents]
  RS[Resend]
  IG[Instagram Graph API<br/>Meta Marketing API]

  REG -- build --> WEB
  REG -- push webhook --> WH
  WH --> API --> DB
  UI <--> API
  API <--> CL
  API <--> RS
  API --> SH
  API <--> DR
  API <--> IG
  WEB -- eventos de conversión --> API
```

Principio: **cada dato maestro tiene un solo dueño**.

| Dato | Dueño (fuente de verdad) | Copias permitidas |
|---|---|---|
| Hechos publicados del listing (precio, estado, sqft, MLS, fotos publicadas) | `data/listings/<id>.json` en el repo (revisado por PR) | Supabase `listings` (espejo sincronizado, con `source_commit`) |
| Datos operativos (campañas, calendario, piezas, aprobaciones, tareas, actividad) | Supabase | Exportes a Sheets (solo lectura) |
| Contactos, leads, eventos de email | Supabase (RLS) | Ninguna. Nunca en Sheets ni en el repo |
| Archivos originales (fotos RAW, videos, PDFs) | Google Drive de Erik (Asset Library) | Referencia `drive_file_id` en Supabase; versiones web en el repo |
| Identidad visual y reglas | Brand Core V1.0 | Tokens en el código del MCC |
| Métricas de plataformas | Meta / Instagram / Resend (origen) | Snapshots diarios en Supabase |

---

## 2. Capa de datos: Supabase desde el MVP (reconsideración de D-05)

La v0.2 recomendaba un Google Sheet maestro para el MVP y Supabase solo para datos personales. Con el alcance actual (Email Engine prioritario, sincronización de listings, Content OS, registro de agentes) eso crea **dos bases maestras** en paralelo. Nueva recomendación: **Supabase como fuente central desde el MVP**; Sheets queda como herramienta complementaria (vistas, exportes, carga masiva revisada) y Drive como biblioteca documental.

| Criterio | Google Sheet maestro | Supabase desde el MVP |
|---|---|---|
| Datos personales (contactos, leads) | No apto: obligaba a tener Supabase igual | Apto, con Row Level Security |
| Duplicidad de datos maestros | Alta: Sheet + Supabase + repo | Baja: Supabase + repo (con dueños separados) |
| Integridad (claves únicas, relaciones, upsert idempotente) | Débil: sin restricciones, filas editables a mano | Fuerte: `unique(listing_id)`, `unique(mls_id)`, claves foráneas, transacciones |
| Webhooks y eventos (GitHub, Resend, Meta) | Cuotas de la API de Sheets, sin transacciones | Nativo |
| Registro de auditoría y aprobaciones ligadas a versión | Manual | Tablas `approvals`, `activity_log` inmutables (solo insert) |
| Content OS (ya usa Supabase) | Incompatible | Compatible (se reescribe su esquema dentro del nuestro) |
| Facilidad para Erik de editar a mano | Muy alta | Media: se edita en el portal; Sheets como vista/exporte |
| Costo | US$0 | Free en desarrollo; **Pro US$25/mes** con datos reales (el plan Free pausa el proyecto tras 1 semana sin actividad y no tiene backups diarios) |
| Compatibilidad con la infraestructura existente | Cuenta de servicio de Google | Integración oficial con Vercel (variables inyectadas en el proyecto); región `us-east-1` igual que Resend |
| Riesgo de dependencia | Bajo | Bajo: es Postgres estándar, exportable con `pg_dump` |

**Recomendación (nueva D-05):** Supabase Pro en la organización de Erik (titular Erik, Meraki Kolors como miembro), un proyecto `erik-mcc-prod` y uno `erik-mcc-dev` (Free) para previews. Sheets: solo exportes generados y una hoja de carga revisada. Drive: Asset Library.

Esquema mínimo (detalle en `MARKETING_COMMAND_CENTER_DATA_MODEL.md` §Supabase V2): `listings`, `listing_versions`, `listing_events`, `assets`, `campaigns`, `pieces`, `calendar_items`, `approvals`, `email_*` (ya definidas), `contacts`, `leads`, `metrics_daily`, `content_posts`, `content_insights`, `agent_runs`, `activity_log`, `users_roles`.

---

## 3. Sincronización Website → Marketing Engine

### 3.1 Lo que hay hoy (verificado en `main`, 18 dic)
- Cada listing es una página HTML escrita a mano. El dato estructurado más cercano es `assets/assistant-catalog.json` → `residences[]` (**6 residencias**: Aria 3002A, 3301, 3407, 2204, PH5503, OTM 3901), con `name`, `alsoCalled`, `development`, `area`, `operation`, `page` y `facts[]` **en texto libre** (precios, sqft y conflictos dentro de frases).
- Un cambio de precio toca muchos archivos (3901: 21 archivos, commit `2fb2665`).

### 3.2 Estrategias comparadas

| | **A. Importación inicial desde el catálogo JSON** | **B. Fuente compartida en Supabase** |
|---|---|---|
| Cómo | Script de una sola vez que lee `assistant-catalog.json` + las páginas HTML, propone `data/listings/<id>.json` por listing y los carga en Supabase | El website y el MCC leen y escriben la misma tabla `listings` |
| Ventajas | Rápido, sin tocar producción; reutiliza el catálogo; deja un informe de conflictos (precio 3002A, sqft PH5503) para que Erik decida | Un solo lugar de edición desde el portal; listo para MLS |
| Inconvenientes | `facts[]` es texto libre: la extracción necesita revisión humana; no resuelve la sincronización futura por sí sola | El website estático tendría que leer la base en build o en tiempo real: más riesgo para producción, SEO y disponibilidad; edición sin PR = sin revisión previa |
| Riesgo para el website | Ninguno (solo lectura) | Alto si el website consulta en vivo |
| Veredicto | **Paso 1** (ya) | **Destino a medio plazo**, en forma híbrida (abajo) |

> **Actualización 18 dic (D-17, Alix):** el website conserva la gestión del inventario y el portal solo lee. Las etapas 2 y 3 siguientes quedan **descartadas**; la etapa 1 se reemplaza por la lectura de las páginas publicadas. Diseño vigente: `MARKETING_COMMAND_CENTER_LISTINGS_SYNC.md`.

### 3.3 Recomendación original (sustituida): híbrido en tres etapas

1. **Importación inicial (Fase 03, solo lectura del website).** Script `import-listings` → genera un borrador de `data/listings/<id>.json` por listing + `import-report.md` con cada campo, su fuente (catálogo / HTML / MLS) y los conflictos. Erik valida. Se carga en Supabase como `listings` con `listing_version = 1`.
2. **Registro en el repo como fuente de publicación (Fase 03b, requiere aprobación de Erik porque toca el website).** El build del website genera tarjetas, precios, JSON-LD `RealEstateListing`, `assistant-catalog.json`, sitemap y `llms.txt` desde `data/listings/*.json`. Webhook de GitHub (`push` a `main`) → `/api/webhooks/github` del MCC → upsert en Supabase + `listing_events`. Cron diario de conciliación como respaldo.
3. **Edición desde el portal (Fase 05).** El MCC escribe el cambio de un listing como **PR automático** al repo (GitHub App con permiso solo sobre `data/listings/**`). Erik aprueba el PR = aprobación de datos; el merge publica. Así el portal edita, el repo sigue siendo la fuente de publicación y no hay dos maestros.

### 3.4 Reglas de la sincronización

| Necesidad | Mecanismo |
|---|---|
| ID estable | `listing_id` = slug canónico (`brickell-flatiron-ph5503`, `one-thousand-museum-3901`, `aria-reserve-3002a`…), inmutable. `mls_id` único secundario. Campos alineados con RESO (`ListingId`, `ListPrice`, `StandardStatus`, `LivingArea`) |
| Alta automática | Evento `created` cuando aparece un JSON nuevo → ficha en el MCC en G0 + tareas para 02 (estrategia) y 08 (compliance) + carpeta en la Asset Library |
| Cambios de precio, descripción, estado, imágenes, documentos | Diff por campo entre `listing_versions` → eventos `price_changed`, `status_changed`, `facts_changed`, `assets_added/removed`, `docs_changed` |
| Inconsistencias | Página HTML sin JSON o JSON sin página → `orphan`; precio en HTML distinto del JSON → `drift`; MLS distinto → `mls_conflict`. Todo va a una bandeja "Requiere verificación" (regla del proyecto: detener y mostrar la discrepancia) |
| Duplicidades | Upsert por `listing_id`; idempotencia con `delivery_id` de GitHub + `commit_sha`; `event_key = listing_id + campo + commit_sha` único |
| Vínculos | `campaigns.listing_id`, `pieces.listing_id`, `assets.listing_id`, `leads.listing_id`, `metrics_daily.listing_id`, `content_posts.listing_id` (FK) |
| Propuestas de marketing | `created` → brief (02); `price_changed` → piezas "New price" en borrador (03) + aviso a la campaña activa (05 solo borrador); `status_changed` a pending/sold → propuesta de pausar anuncios (la pausa la ejecuta Erik) |
| Aprobaciones humanas | Cada aprobación guarda `listing_version` y `asset_version`. Si cambia un campo del que depende una pieza, la aprobación **caduca** y la pieza vuelve a revisión. Ningún evento publica, envía ni gasta |
| MLS futuro | Adaptador `lib/integrations/mls` (RESO Web API / IDX vía Parsiani o Miami Realtors: **Información insuficiente** sobre proveedor y costo). Escribe en `mls_snapshot`, nunca sobrescribe; genera `mls_conflict` |

---

## 4. Integración de Content OS (Nexum)

Se conservan las funciones útiles y se **reescriben** dentro del MCC. No se usa su esquema SQL, sus páginas mock ni su despliegue sin login.

| Función de Nexum | Destino en el MCC | Adaptación necesaria |
|---|---|---|
| Dashboard | Módulo **Analytics → Orgánico** | Mismo stack (Next.js, Recharts); tokens Brand Core; detrás del login Google y roles |
| Lectura de Instagram (`instagramClient`, demographics) | `lib/integrations/instagram` | Incluir **carruseles e imágenes** (hoy solo reels); métricas `views`, `total_interactions`; subir la versión de Graph API (v21.0 caduca el 21 ene 2027); token en Vercel, nunca en el cliente; caché en Supabase, no en `/tmp` |
| Analytics orgánico | Tablas `content_posts` y `metrics_daily` | Cada publicación se enlaza a `listing_id` y `piece_id` (para medir la pieza aprobada, no solo "un reel") |
| Comparación de contenidos (delta vs promedio) | Vista "Comparar" en Analytics | Comparar reel vs carrusel vs historia y orgánico vs pagado (pagado viene de Meta Marketing API o CSV de Ads Manager) |
| Content Intelligence (insights) | Tabla `content_insights` generada por la skill 06 (`campaign-analytics`) | Las conclusiones las firma la skill, con fuente; no un modelo de terceros sin control |
| Transcripción y análisis audiovisual (Groq Whisper + Llama) | Opcional, **a pedido**, Fase 05 | Idioma inglés/español automático; evaluar Claude (visión) frente a Groq por privacidad (los videos salen a un tercero); nunca automático para todo |
| Chat RAG | No en el MVP | Duplica al coordinador en Claude con memoria del proyecto |

Seguridad: solo la clave `anon` en el cliente; la `service_role` únicamente en el servidor; RLS por rol (admin, creative_director, viewer); ningún token de Instagram o Meta en el navegador.

---

## 5. Cómo invocar las 10 skills desde el portal

**Punto clave:** las skills instaladas en claude.ai **no** están disponibles para una aplicación externa. Viven en la cuenta de claude.ai de Erik y solo las cargan las conversaciones de Claude. Para usarlas desde el MCC hay que **subir el mismo SKILL.md a la API de Claude** (Claude Console / Claude Platform, organización separada de claude.ai y con facturación por uso).

### 5.1 Modos de operación

| Modo | Cómo funciona | Quién inicia | Qué hace falta | Cuándo |
|---|---|---|---|---|
| **1. Manual en Claude (hoy)** | Erik o Alix piden la tarea en el proyecto de Claude; el coordinador usa las skills; el resultado se sube a `/mnt/project-files` | Persona | Nada nuevo | Ya funciona. Sigue siendo el modo principal en el MVP |
| **1b. Manual asistido por el portal** | El portal muestra un botón "Preparar en Claude" que copia un brief estructurado (listing, versión, objetivo) para pegar en el proyecto; el resultado se registra en el MCC | Persona | Solo el portal | Fase 03 (sin costo de API) |
| **2. Integración por API** | El MCC llama a la **Claude API** (Messages API) con `container.skills` = las skills personalizadas subidas por la **Skills API** (`/v1/skills`, GA, versionadas) y la herramienta de ejecución de código. Una llamada = una tarea acotada (p. ej. "verificar claims de esta pieza" con 08) | Persona desde el portal | Organización en Claude Console, clave `ANTHROPIC_API_KEY` en Vercel (servidor), skills subidas, presupuesto | Fase 04 |
| **3. Workflows programados** | **Managed Agents – scheduled deployments**: un agente con las skills adjuntas corre por cron (p. ej. lunes 9:00 America/New_York: informe semanal por listing con 06). Alternativa simple: Vercel Cron que llama a la Messages API | Reloj | Agente definido (archivo versionado sincronizado con `ant apply`), entorno, presupuesto por sesión | Fase 04–05 |
| **4. Agentes autónomos** | Managed Agents con herramientas del MCC (MCP propio o herramientas personalizadas) que encadenan pasos: evento `price_changed` → 02 → 03 → 08 → deja piezas en "pendiente de Alix" | Evento | Lo anterior + permisos por herramienta (`always_ask` en todo lo que publique, envíe o gaste) | Fase 05, solo tras medir los modos 2 y 3 |

### 5.2 Mecanismo técnico que hay que implementar

1. **Organización en Claude Console** a nombre de Erik (separada de claude.ai), con límite de gasto mensual. Decisión D-18.
2. **Publicar las skills en la API**: subir cada carpeta `skills-erik-david/NN-*/SKILL.md` con la Skills API (crea `skill_id` y versiones). La fuente de verdad de las skills pasa a ser **el repo** (carpeta `.claude/skills/<nombre>/` en un repo privado del motor), y desde ahí se suben a claude.ai (tarjeta de skills) y a la API, para que no diverjan. Alternativa sin subida: montar ese repo en la sesión de Managed Agents, que descubre `.claude/skills/*` al iniciar.
3. **Agentes definidos como archivos versionados** (`agents/<nombre>/agent.md`, `environment.yaml`), sincronizados con `ant apply`; el MCC solo guarda los IDs y crea sesiones.
4. **Herramientas que el agente puede usar**: un servidor MCP propio del MCC (o herramientas personalizadas) con operaciones **de borrador**: `get_listing`, `create_piece_draft`, `request_approval`, `log_activity`. Ninguna herramienta publica, envía, activa anuncios ni gasta. Las de Meta y Resend que crean borradores quedan en `always_ask`.
5. **Registro**: tabla `agent_runs` (skill, modo, entrada, versión de skill, `listing_version`, tokens, costo, duración, estado, error) + `activity_log` inmutable + `approvals`. Cada salida de un agente entra en el MCC como **borrador** en G1–G3 y necesita la aprobación humana del protocolo G0–G5.
6. **Seguridad**: claves solo en el servidor (Vercel), presupuestos por sesión, Managed Agents con red limitada a los hosts necesarios, sin acceso al Drive completo ni al Sheet de credenciales.

### 5.3 Costos de referencia (lista, verificados en la documentación de la API, 18 dic)

| Concepto | Precio |
|---|---|
| Claude Opus 5.5 | US$4 / 1M tokens de entrada · US$20 / 1M de salida |
| Claude Sonnet 5.5 | US$2 / US$10 |
| Claude Haiku 5.5 | US$0,10 / US$0,50 |
| Managed Agents: tiempo de sesión | US$0,08 por hora de ejecución + tokens |
| Búsqueda web | US$10 por 1.000 búsquedas |

Estimación orientativa: un informe semanal por listing con Sonnet 5.5 (≈50k tokens de entrada, 5k de salida) ≈ US$0,15; 5 listings × 4 semanas ≈ **US$3/mes**. Revisión de claims de una pieza (08) ≈ US$0,02–0,05. Hay que validar con pruebas reales antes de fijar presupuesto (regla del Brand Core: las estimaciones se validan).

---

## 6. Qué NO cambia
- Website público y su despliegue: sin cambios hasta que Erik apruebe la etapa 2 de §3.3 (rama + preview + PR).
- Las 10 skills: no se duplican; la API usa el mismo SKILL.md.
- Campañas comerciales (PH5503, OTM 3901, Aria): siguen en paralelo en Claude, sin esperar al portal.
- Mailchimp y Grove: sin tocar.
