# MARKETING COMMAND CENTER — Data Model & Google Sheet maestro

Versión 0.2 · 18 dic 2026 (v0.2: entidades de email en Supabase) · Estado: PROPUESTA (no se ha creado ningún Sheet).

## 1. Principios

1. **Una sola fuente de verdad por dato.** El Sheet maestro es la verdad operativa del MVP. El website sigue siendo la verdad pública; cuando difieran, el MCC muestra la discrepancia (no la resuelve solo).
2. **IDs estables y legibles**, generados por el servidor, nunca reutilizados: `LST-0001`, `CMP-0001`, `CNT-0001`, `AST-0001`, `APR-0001`, `EML-0001`, `LEAD-0001`, `MET-0001`, `BUD-0001`, `AGT-01`, `INT-01`, `LOG-000001`.
3. **Cada dato comercial lleva fuente, fecha y responsable** (`*_source`, `*_verified_at`, `*_verified_by`).
4. **Columnas comunes en todas las pestañas:** `id`, `created_at` (ISO 8601 UTC), `created_by` (email), `updated_at`, `updated_by`, `status`, `notes`, `archived` (TRUE/FALSE). Nunca se borran filas: se archivan.
5. **Relaciones por ID** (clave foránea en columna `*_id`; listas múltiples separadas por `|`).
6. **Fila 1 = encabezados en snake_case inglés** (contrato con el código); fila 2 congelada con descripción en español. Datos desde la fila 3.
7. **Sin datos personales en Sheets** salvo nombre y canal del lead en el MVP; teléfono/email de leads solo cuando exista Supabase (Fase 05) — decisión D-07.

## 2. Diagrama entidad-relación

```mermaid
erDiagram
  LISTINGS ||--o{ CAMPAIGNS : tiene
  LISTINGS ||--o{ CONTENT_CALENDAR : programa
  LISTINGS ||--o{ CREATIVE_ASSETS : posee
  LISTINGS ||--o{ EMAIL_MARKETING : envia
  LISTINGS ||--o{ LEADS : genera
  CAMPAIGNS ||--o{ CREATIVE_ASSETS : usa
  CAMPAIGNS ||--o{ CONTENT_CALENDAR : incluye
  CAMPAIGNS ||--o{ ANALYTICS : mide
  CAMPAIGNS ||--o{ BUDGETS : asigna
  CAMPAIGNS ||--o{ LEADS : origina
  CREATIVE_ASSETS ||--o{ APPROVALS : revisa
  CONTENT_CALENDAR ||--o{ APPROVALS : revisa
  CAMPAIGNS ||--o{ APPROVALS : revisa
  EMAIL_MARKETING ||--o{ APPROVALS : revisa
  AGENTS ||--o{ CREATIVE_ASSETS : produce
  INTEGRATIONS ||--o{ ANALYTICS : sincroniza
  ACTIVITY_LOG }o--|| SETTINGS : "usuario"
```

## 3. Estados globales

**Approval / producción** (Approval Center, compartidos por contenido, assets, campañas y emails):
`Draft` → `In Production` → `Creative Review` → (`Changes Requested` ↺) → `Compliance Review` → `Approved` → `Ready to Schedule` → `Scheduled` → `Published` / `Active Campaign` → `Completed` → `Archived`; `Blocked` desde cualquier estado (con `blocked_reason`).

Transiciones permitidas (validadas en servidor):

| Desde | Hacia | Quién |
|---|---|---|
| Draft | In Production | admin, creative_director, skill |
| In Production | Creative Review | creative_director, skill (registrado) |
| Creative Review | Changes Requested / Compliance Review | **creative_director** |
| Compliance Review | Approved / Changes Requested | **admin** tras check de `re-compliance-guardian` |
| Approved | Ready to Schedule | admin |
| Ready to Schedule | Scheduled | **admin** (Fase 04, acción explícita) |
| Scheduled | Published / Active Campaign | sistema (sincronización) o admin |
| Cualquiera | Blocked | admin, creative_director |
| Published / Active Campaign | Completed → Archived | admin |

**Estado comercial del listing:** `Coming Soon`, `Active`, `Price Adjusted`, `Under Contract`, `Pending`, `Sold`, `Rented`, `Withdrawn`, `Expired`, `Off Market`.

**Estado de dato (para métricas):** `verified`, `pending_sync`, `not_available`, `placeholder`, `estimate`.

## 4. Pestañas del Google Sheet maestro "MARKETING HUB · Erik David"

Tipos: `id`, `text`, `long_text`, `enum`, `enum[]`, `number`, `currency_usd`, `percent`, `date` (YYYY-MM-DD), `datetime` (ISO UTC), `url`, `email`, `bool`, `fk(TAB)`.

### 4.1 LISTINGS

| Columna | Tipo | Validación / notas |
|---|---|---|
| id | id `LST-####` | único |
| building | text | p. ej. "Brickell Flatiron" |
| unit | text | "PH5503" |
| display_name | text | "Brickell Flatiron PH5503" (único → evita duplicados) |
| address | text | dirección publicada |
| neighborhood | enum | Brickell, Downtown, Edgewater, Miami Beach, Design District, … |
| operation | enum | Sale, Rent |
| commercial_status | enum | ver §3 |
| current_price | currency_usd | **solo precio aprobado por Erik** |
| current_price_source | text | "Website + MLS", "Correo Erik 17-12" |
| current_price_verified_at / _by | date / email | obligatorio si hay precio |
| previous_price | currency_usd | opcional |
| price_history | long_text | JSON `[{date, from, to, source}]` (o pestaña futura) |
| mls_id | text | regex `^A\d{8}$` |
| bedrooms / bathrooms_full / bathrooms_half | number | vacío = no verificado (OTM: baños omitidos) |
| interior_sqft / terrace_sqft | number | con `sqft_source` y `sqft_conflicts` |
| sqft_source | text | |
| sqft_conflicts | long_text | p. ej. "Plano 2,211 · Declaración 2,086" |
| hoa_monthly | currency_usd | |
| verified_features | long_text | lista con fuente por línea |
| competitive_differentiators | long_text | solo verificables |
| target_audience | long_text | de `luxury-re-strategist` |
| strategic_angle | text | |
| primary_cta | enum | WhatsApp, Private Showing, Instant Form, Website |
| website_url | url | |
| virtual_tour_url | url | YouTube / Matterport |
| drive_folder_id | text | carpeta del listing en la Asset Library |
| hero_asset_id | fk(CREATIVE_ASSETS) | foto real para miniatura |
| seller_name | text | opcional; visible solo para admin |
| seller_report_cadence | enum | Weekly, Biweekly, Monthly, None |
| onboarding_step | number 1–15 | paso del Playbook |
| next_action / next_action_due | text / date | |
| data_alerts | long_text | discrepancias abiertas |
| + columnas comunes | | |

### 4.2 CAMPAIGNS

| Columna | Tipo | Validación |
|---|---|---|
| id | `CMP-####` | |
| listing_id | fk(LISTINGS) | obligatorio |
| name | text | convención `CMP02 · OTM3901 · New Price` |
| type | enum | Paid, Organic, Email, Mixed |
| objective | enum | Leads, Messages (WhatsApp), Traffic, Awareness, Engagement |
| main_message / value_proposition | long_text | |
| audience | long_text | respeta Housing (sin edad/género/zip; radio mínimo) |
| channels | enum[] | Meta Feed, Reels, Stories, Instagram organic, Facebook organic, Email, Website |
| special_ad_category | enum | Housing, None (Paid en EE. UU. ⇒ Housing obligatorio) |
| budget_approved_usd | currency_usd | solo Erik |
| budget_approved_at / _by | datetime / email | |
| start_date / end_date | date | |
| creative_asset_ids | fk[](CREATIVE_ASSETS) | |
| copy_primary / headline / description | long_text | o enlace al `.md` de copy |
| cta | enum | Send WhatsApp message, Learn more, Contact us, Book now |
| platform_config | long_text | JSON (ubicaciones, optimización, destino) |
| meta_campaign_id / meta_adset_ids / meta_ad_ids | text | vacío hasta que exista en Meta |
| status | enum | Approval states |
| results_summary | long_text | |
| optimization_log | long_text | JSON `[{date, change, reason, approved_by}]` |

### 4.3 CONTENT_CALENDAR

id `CNT-####` · listing_id · campaign_id (opcional) · channel (enum: Instagram, Facebook, Meta Ads, Email, Website, Stories) · format (enum: Reel, Carousel, Story, Static Post, Email Blast, Website Update, Flyer) · title · scheduled_at (datetime, zona America/New_York por defecto, mostrada también en America/Santiago) · owner (email) · copy (long_text) · asset_ids (fk[]) · audience (text) · cta (enum) · approval_status (enum) · approval_id (fk) · external_post_id (Metricool/Meta) · published_url · audience_fatigue_flag (bool calculado: misma audiencia/listing < 72 h) · commercial_date (bool: fecha comercial relevante) · comunes.

### 4.4 CREATIVE_ASSETS

id `AST-####` · listing_id · campaign_id · asset_type (enum: Original Photo, Approved Photo, Virtual Staging, Digitally Enhanced, Developer Rendering, Raw Video, Final Video, Carousel Slide, Story, Flyer, Email Graphic, Floor Plan, Brand) · file_name · drive_file_id · drive_url · repo_path · project_files_path · version (text `v1`, `v2`, `FINAL`) · parent_asset_id (fk: versión anterior o fuente) · source_asset_ids (fk[]) · ai_modified (bool) · ai_tool (enum: None, Higgsfield, Gemini/Nano Banana, Photoshop, ffmpeg, Canva) · prompt (long_text) · disclosure_label (enum: None, "Virtually staged", "Digitally enhanced twilight", "Developer rendering", "AI-assisted edit") · usage_rights (enum: Owned, Licensed, Developer – reference only, Unconfirmed) · rights_owner · rights_expiry · format_spec (text "1080x1350") · producing_skill (fk AGENTS) · approval_status · approved_version_hash (sha256 del archivo aprobado) · comunes.

Regla: un asset con `usage_rights = Unconfirmed` o `ai_modified = TRUE` sin `disclosure_label` **no puede** pasar a Approved.

### 4.5 APPROVALS

id `APR-####` · entity_type (enum: Content, Asset, Campaign, Email, Listing Data, Budget) · entity_id · version (text) · file_hash · stage (enum: Creative, Compliance, Commercial, Budget) · requested_by · requested_at · reviewer_role (enum: creative_director, admin) · decision (enum: Pending, Approved, Changes Requested, Rejected) · decided_by (email) · decided_at · comments (long_text) · compliance_checklist (JSON del guardian) · comunes.

Cada decisión es **una fila nueva** (historial inmutable). El estado vigente de una entidad = última fila por `entity_id` y `stage`.

### 4.6 EMAIL_MARKETING (resumen sin datos personales)

La información operativa del email (contactos, segmentos, plantillas, cola de envío, eventos, supresión, aprobaciones, analítica y uso) vive en **Supabase**; ver `MARKETING_COMMAND_CENTER_EMAIL_ENGINE.md` §4. Esta pestaña solo guarda una fila de resumen por campaña para el calendario y los reportes.

id `EML-####` · listing_id · campaign_id · platform (enum: Resend, Mailchimp (histórico), Grove (histórico)) · template_name · audience_name · segment · subject · preheader · html_asset_id (fk) · scheduled_at · approval_status · sent_at · recipients · opens · open_rate · clicks · click_rate · unsubscribes · conversions · metrics_status (enum de estado de dato) · last_send_to_segment_at (para control de frecuencia) · comunes.

### 4.7 LEADS (MVP limitado)

id `LEAD-####` · listing_id · source_channel (enum: WhatsApp, Meta Instant Form, Website, Email, Referral, Portal, Other) · campaign_id · entry_date · owner · lead_display_name (iniciales o nombre de pila) · status (enum: New, Contacted, Qualified, Showing Requested, Showing Confirmed, Offer, Closed Won, Closed Lost, Nurture) · last_contact_at · next_follow_up_at · info_requested (bool) · showing_requested_at · showing_confirmed_at · offer_amount · notes · **contact_ref** (ID en el CRM/Supabase; nunca teléfono ni email en el Sheet) · comunes.

Regla de Erik aplicada: clic de contacto ≠ lead real; solicitud de visita ≠ visita confirmada (columnas separadas).

### 4.8 ANALYTICS

id `MET-####` · date · listing_id · campaign_id · channel · source (enum: Meta Ads, Metricool, Mailchimp, Vercel Analytics, Manual) · spend_usd · reach · impressions · frequency · clicks · ctr · cpc · leads · cpl · website_visits · info_requests · showing_requests · showing_confirmed · data_status (enum de estado de dato) · synced_at · comunes.

Métricas derivadas (CTR, CPC, CPL, frecuencia) se calculan en el servidor a partir de las brutas; si falta un dato bruto, la derivada es `not_available`, nunca 0.

### 4.9 BUDGETS

id `BUD-####` · campaign_id · listing_id · approved_amount_usd · approved_by · approved_at · period_start / period_end · daily_cap_usd · spent_to_date_usd · spent_source (Meta / manual) · spent_synced_at · remaining_usd (calc) · change_log (JSON) · comunes. Ningún cambio de presupuesto sin `approved_by = admin`.

### 4.10 AGENTS

id `AGT-##` · specialty (las 10 de Erik) · skill_name (`erik-brand-guardian`, …) · installed (bool) · version_label · brand_core_ref (bool) · modules (enum[]) · tools (text: Higgsfield, Meta MCP, Canva…) · permissions (text) · last_run_at · last_run_summary · blockers · history_ref (filtro en ACTIVITY_LOG) · comunes.

### 4.11 INTEGRATIONS

id `INT-##` · service · access_from_claude (enum de clasificación) · access_from_app (enum de clasificación) · auth_method · owner_account · scopes · last_verified_at · last_verified_by · blockers · monthly_cost_usd · cost_status (Included, Paid, Unknown, Free) · env_var_names (solo nombres, nunca valores) · comunes.

Clasificación: `CONNECTED & VERIFIED`, `CONNECTED BUT LIMITED`, `AUTHORIZATION REQUIRED`, `REQUIRES DEVELOPMENT`, `NOT AVAILABLE`, `BLOCKED`.

### 4.12 ACTIVITY_LOG (solo agregar)

id `LOG-######` · timestamp · actor (email o `skill:<nombre>` o `system`) · action (enum: create, update, status_change, approve, request_changes, sync, export, login) · entity_type · entity_id · summary · before_json (recortado) · after_json (recortado) · ip_hash.

### 4.13 SETTINGS

Pares clave/valor y listas: `allowed_users` (email, rol, idioma), `enums` (una fila por lista cerrada), `timezone_default = America/New_York`, `display_timezones = America/New_York|America/Santiago`, `brand_tokens`, `frequency_cap_hours = 72`, `disclosure_labels`, `sheet_schema_version = 1`.

## 5. Validaciones en el Sheet (además del servidor)

- Validación de datos de Google Sheets con listas desde `SETTINGS.enums` para todas las columnas `enum`.
- Formato condicional: precio sin `verified_by` en rojo; `usage_rights = Unconfirmed` en ámbar; `Blocked` en gris.
- Pestañas protegidas: `ACTIVITY_LOG` y `APPROVALS` solo editables por la cuenta de servicio (y el propietario).
- `schema_version` en SETTINGS; el servidor se niega a escribir si no coincide (evita corromper el Sheet tras ediciones manuales de columnas).

## 6. Cuándo pasar de Sheets a base de datos

**Email ya cumple el criterio 1** (contactos con email): contacts, segments, email_templates, email_campaigns, send_queue, delivery_events, suppressions, email_approvals, email_analytics y email_usage nacen en Supabase.

Migrar a Supabase (Postgres + RLS) el resto si ocurre **cualquiera**:
1. Se guardan datos personales de leads (teléfono, email, conversaciones).
2. Más de ~5 usuarios concurrentes o escrituras frecuentes desde sincronizaciones automáticas (Meta/Metricool cada hora).
3. ANALYTICS supera ~50.000 filas o las consultas por período tardan > 2 s.
4. Se necesita auditoría con integridad garantizada (no editable a mano).

Para evitar dos fuentes de verdad: al migrar una pestaña, el Sheet pasa a ser **exportación de solo lectura** de esa pestaña, no fuente.

## 7. Datos semilla para el MVP (verificados, con alertas)

| id | display_name | current_price | mls_id | commercial_status | data_alerts |
|---|---|---|---|---|---|
| LST-0001 | Brickell Flatiron PH5503 | 2,800,000 | A12063389 | Active | sqft 2,076 aprobado; plano 2,211; declaración 2,086 |
| LST-0002 | One Thousand Museum 3901 | 6,500,000 (prev. 6,999,999) | A12115422 | Price Adjusted | baños sin conciliar; 4,635 vs 4,600 sq ft |
| LST-0003 | Aria Reserve 3002A | **Información insuficiente** (2,950,000 vs 3,290,000) | A12086703 | Por confirmar | cesión de contrato; disponibilidad sin confirmar |
| LST-0004 | Aria Reserve 3301 | 3,700,000 | A12118739 | Active | áreas MLS vs planos genéricos |
| LST-0005 | Aria Reserve 3407 | 2,989,000 | A12122111 | Active | áreas plano Line 07 vs Matrix |

Precios = los publicados en el website (fuente pública). `current_price_verified_by` queda vacío hasta que Erik confirme cada uno en el MCC.

---

## 8. Supabase V2: fuente central desde el MVP (18 dic, Master Architecture Alignment)

Esta sección **reemplaza** el criterio de §6 ("cuándo pasar de Sheets a base de datos"): con D-05 v0.4, las entidades de §4 nacen como tablas de Postgres en Supabase. Las pestañas del Sheet de §4 quedan como **definición de columnas** y como formato de los exportes (Sheets = vista, no maestro). La v0.2 completa está en `_archivo_v0.2/`.

### 8.1 Tablas

| Tabla | Clave / unicidad | Dueño del dato | Notas |
|---|---|---|---|
| `listings` | `listing_id` (slug, PK), `mls_id` único | Repo `data/listings/*.json` (espejo) | Campos RESO: `list_price`, `standard_status`, `living_area_sqft`, `beds`, `baths` (+ `baths_publish`), `area_sources` (jsonb), `claims_approved[]`, `claims_forbidden[]`, `source_commit` |
| `listing_versions` | (`listing_id`, `version`) | MCC | Snapshot completo + hash por grupo de campos (precio, hechos, assets) |
| `listing_events` | `event_key` único (`listing_id`+campo+`commit_sha`) | MCC | `created`, `price_changed`, `status_changed`, `facts_changed`, `assets_added`, `assets_removed`, `docs_changed`, `orphan`, `drift`, `mls_conflict` |
| `assets` | `asset_id`; (`listing_id`, `hash`) único | Drive (original) + repo (web) | `treatment` (real / virtually_staged / digital_twilight / developer_rendering / ai_generated), `required_disclosure`, `rights`, `drive_file_id`, `version` |
| `campaigns`, `pieces`, `calendar_items`, `budgets` | IDs de §2 | MCC | FK a `listing_id`; `pieces.depends_on` (campos del listing que la pieza usa) |
| `approvals` | `approval_id` | MCC | `role` (erik_commercial / alix_creative), `listing_version`, `asset_version`, `status`, `expired_by_event` |
| `email_*` | ver `_EMAIL_ENGINE.md` §4 | MCC | Ya definidas |
| `contacts`, `leads` | `contact_id`; email único normalizado | MCC (PII, RLS estricta) | Separar `contact_click` / `lead_real` / `viewing_request` / `viewing_confirmed` |
| `content_posts`, `content_insights` | (`platform`, `external_id`) único | Instagram / Meta (origen) | Portado de Content OS; FK a `listing_id`, `piece_id` |
| `metrics_daily` | (`source`, `entity_id`, `date`) único | Plataformas (origen) | Snapshots diarios |
| `agent_runs` | `run_id` | MCC | skill, modo (manual / api / scheduled / autonomous), versión de skill, `listing_version`, tokens, costo, estado, error |
| `activity_log` | `log_id` | MCC | Solo insert (sin update ni delete por política) |
| `users_roles` | email | Erik | admin / creative_director / viewer |

### 8.2 Seguridad
- RLS activada en todas las tablas; política por rol leída de `users_roles`.
- La clave `service_role` solo en el servidor (Vercel); el navegador usa la sesión del usuario.
- `contacts` y `leads`: solo admin; Alix ve agregados.
- Backups diarios (plan Pro) y exportación semanal a Drive de Erik.
