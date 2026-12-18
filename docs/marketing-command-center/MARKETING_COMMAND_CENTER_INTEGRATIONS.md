# MARKETING COMMAND CENTER — Integrations

Versión 0.2 (Resend agregado) · Verificación de solo lectura del 18 dic 2026 (03:58–04:30 UTC). Nada se conectó, instaló ni configuró.

## 1. Regla de lectura

Cada servicio tiene **dos estados distintos**:

- **Desde Claude**: lo que las skills pueden hacer hoy en una conversación (conectores MCP de claude.ai).
- **Desde la app**: lo que el Marketing Command Center, corriendo en Vercel, puede hacer con credenciales propias de servidor.

Un conector MCP instalado en Claude **no** queda disponible para la app. Cada integración de la app necesita su adaptador (`lib/integrations/<servicio>`), su credencial en variables de entorno y su prueba.

Clasificación: `CONNECTED & VERIFIED` · `CONNECTED BUT LIMITED` · `AUTHORIZATION REQUIRED` · `REQUIRES DEVELOPMENT` · `NOT AVAILABLE` · `BLOCKED`.

## 2. Matriz de integraciones y bloqueantes

| Servicio | Desde Claude (hoy) | Evidencia | Desde la app | Qué necesita la app | Fase | Costo adicional |
|---|---|---|---|---|---|---|
| **Claude AI (skills)** | CONNECTED & VERIFIED | ListSkills: 10/10 skills propias habilitadas | NOT AVAILABLE (las skills no corren en Vercel) | Opcional Fase 04: Claude API o triggers programados de Claude Code | 04 | Claude API por uso (a evaluar) |
| **Meta Ads (MCP oficial)** | AUTHORIZATION REQUIRED + BLOCKED | Hoy el conector rechazó la sesión: hay que volver a iniciar sesión en claude.ai. El 16 dic solo veía la cuenta …6810 (excluida por Erik), 0 páginas, 0 Instagram | REQUIRES DEVELOPMENT | App de Meta en el Business Manager de Erik, usuario de sistema con `ads_read` (y `ads_management` solo para borradores), acceso a la página e IG de Erik, cuenta publicitaria en USD con pago, categoría Housing | 04 | 0 (API gratuita); inversión publicitaria aparte |
| **Metricool** | AUTHORIZATION REQUIRED | Conector disponible en el directorio, **no instalado** (`not_installed`) | REQUIRES DEVELOPMENT | El MCP funciona en cualquier plan (incluido Free, máx. 20 posts/mes); **la API para la app requiere plan Advanced o Custom** | 04 | Según plan Metricool (pendiente de cotizar) |
| **Canva Pro** | CONNECTED BUT LIMITED | Conector conectado; 0 brand kits | REQUIRES DEVELOPMENT (Canva Connect API, OAuth) | Solo si se quiere ver/exportar diseños desde la app; en MVP basta enlazar URLs de Canva | 04+ | 0 con el plan actual (verificar plan) |
| **Higgsfield** | CONNECTED & VERIFIED | Conector completo; plan Starter, **25,5 créditos** (verificado hoy) | NOT AVAILABLE en MVP | Se sigue usando desde Claude (`creative-ai-video`); la app solo registra prompts y resultados | — | Créditos según uso, aprobación de Erik |
| **Gemini Pro / Nano Banana** | NOT AVAILABLE (sin conector) | Sin conector Gemini/AI Studio/Vertex; uso manual en la app Gemini (AI Pro) | REQUIRES DEVELOPMENT (Gemini API, facturación aparte de AI Pro) | Solo si se automatiza; hoy se registra como asset con `ai_tool = Gemini` | 04+ | API por uso |
| **HyperFrames** | NOT AVAILABLE | No hay conector ni herramienta verificable | NOT AVAILABLE | Reevaluar cuando esté disponible | — | — |
| **FFmpeg** | CONNECTED & VERIFIED | ffmpeg 6.1.1 en el contenedor de Claude | NOT AVAILABLE en Vercel Functions (no recomendado) | La edición sigue en Claude; la app registra versiones | — | 0 |
| **Google Drive** | CONNECTED & VERIFIED | Búsqueda en la cuenta Google de Erik OK; edición permitida en archivos de Erik | REQUIRES DEVELOPMENT | Proyecto de Google Cloud de Erik, Drive API, cuenta de servicio con acceso solo a la carpeta raíz de la Asset Library | 03 | 0 |
| **Google Sheets** | CONNECTED & VERIFIED | Sheets de Erik visibles ("Registro de pagos", "Erik Showings") | REQUIRES DEVELOPMENT | Sheets API + la misma cuenta de servicio, editora solo del Sheet maestro | 03 | 0 |
| **Resend (motor principal de email)** | AUTHORIZATION REQUIRED | Cuenta creada por Erik (18 dic). Conector oficial (MCP, ~85 herramientas) **pendiente de autorizar** (hay un conector personalizado con conexión incompleta). Sin código ni clave en Vercel. DNS en GoDaddy, DMARC p=reject ya existente | REQUIRES DEVELOPMENT | Cuenta de Erik, subdominio verificado (SPF/DKIM/DMARC), API key de envío en Vercel, webhook firmado (Svix), Supabase para contactos y eventos. Paso a paso en `_EMAIL_ENGINE.md` | 03b | Free (1.000 contactos) → Marketing Pro desde US$40/mes |
| **Mailchimp** (existente, complementario) | CONNECTED BUT LIMITED | Conector conectado; usado en jun–jul 2026 (envíos a ~5.455 suscriptores según avisos en Gmail). Plantillas actuales usan etiquetas de Mailchimp | NOT AVAILABLE (sin integración prevista) | Evaluación posterior; posible exportación de la lista solo con consentimiento confirmado | — | Plan actual |
| **Grove** (existente, complementario) | NOT AVAILABLE | Sin conector. Las notas internas de las plantillas de 3901 (17 dic) dicen que esa campaña para brokers se configura en Grove (el GIF de cabecera ya está allí). Falta saber qué cuenta es y qué listas tiene | NOT AVAILABLE | Evaluación posterior | — | — |
| **WhatsApp Business** | NOT AVAILABLE | Sin conector; no verificable sin la página de Facebook de Erik | REQUIRES DEVELOPMENT (WhatsApp Business Platform / Cloud API vía Meta) | Número de WhatsApp Business conectado a la página; webhook en la app para registrar conversaciones como leads | 05 | Conversaciones según tarifa de Meta |
| **Website erikdavidg.com** | CONNECTED & VERIFIED (repo) | Repo clonado; eventos `listing_open`, `contact_handoff`, `viewing_request_handoff` en `assets/site-conversion.js`; `metaPixelId` vacío | REQUIRES DEVELOPMENT | Lectura de eventos (Vercel Web Analytics custom events o endpoint propio) — **Web Analytics figura sin activar en el proyecto** (verificar) | 03–05 | Web Analytics incluido/Plus US$10/mes |
| **GitHub** | CONNECTED & VERIFIED | Acceso a `MerakiKolors/Erikdg` (único repo en el alcance) | CONNECTED & VERIFIED (deploy vía Vercel) | Repo nuevo privado para la app (decisión D-03) o carpeta en el repo actual | 02–03 | 0 |
| **Vercel** | CONNECTED & VERIFIED | Equipo Meraki Kolors; proyecto `erikdg` READY; plan del equipo no legible | CONNECTED & VERIFIED | Proyecto nuevo `erik-command-center`, variables de entorno, subdominio | 02–03 | Ver ROADMAP §costos |
| Supabase | NOT AVAILABLE (no se usa) | — | REQUIRES DEVELOPMENT | Solo en Fase 05 si se cumplen los criterios del DATA_MODEL §6 | 05 | Free (2 proyectos, pausa tras 1 semana inactivo) o Pro desde US$25/mes |

## 3. Bloqueantes y a qué afectan

| Bloqueante | Afecta solo a | No afecta a |
|---|---|---|
| Acceso de Meta (sesión del conector caducada + activos de Erik no compartidos + cuenta USD + pago) | Campaign Manager en vivo, presupuesto ejecutado, Analytics pagado, WhatsApp | Arquitectura, modelo de datos, prototipo, Listings, Calendar, Creative Studio, Approvals, Library |
| Metricool no instalado y plan sin API | Programación orgánica desde la app y métricas orgánicas | Calendario editorial (se planifica igual en el MCC) |
| Proyecto de Google Cloud + cuenta de servicio | MVP real (lectura/escritura del Sheet desde la app) | Prototipo (usa datos semilla) |
| Precio de Aria 3002A en conflicto | Onboarding comercial de 3002A | Resto de listings |
| Resend: autorizar el conector, crear dominio news.erikdavidg.com y agregar 3 registros en GoDaddy | Envíos reales de email | Diseño, plantillas, previews y aprobaciones del módulo Email |
| Consentimiento de las listas existentes sin confirmar | Importar contactos | Resto del módulo Email |

## 4. Diseño de adaptadores

```ts
// lib/integrations/types.ts
export type IntegrationStatus =
  | 'CONNECTED_VERIFIED' | 'CONNECTED_LIMITED' | 'AUTH_REQUIRED'
  | 'REQUIRES_DEVELOPMENT' | 'NOT_AVAILABLE' | 'BLOCKED';

export interface IntegrationAdapter<TRead, TDraft = never> {
  id: string;                         // 'meta-ads', 'metricool', 'sheets'…
  status(): Promise<{ status: IntegrationStatus; checkedAt: string; detail: string }>;
  read(params: unknown): Promise<{ data: TRead; dataStatus: 'verified' | 'pending_sync' | 'not_available' }>;
  draft?(payload: TDraft): Promise<{ externalId: string; state: 'DRAFT' | 'PAUSED' }>;
  // No existe publish()/activate() en el adaptador: activar es una acción aparte,
  // solo admin, con aprobación registrada y confirmación por nombre (Fase 04).
}
```

- Cada adaptador falla en aislamiento y devuelve `not_available` en lugar de lanzar errores al dashboard.
- La página `/integrations` llama a `status()` de todos y escribe el resultado en `INTEGRATIONS.last_verified_at`.
- Variables de entorno previstas (solo nombres): `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_KEY`, `MARKETING_HUB_SHEET_ID`, `ASSET_LIBRARY_ROOT_ID`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `META_SYSTEM_USER_TOKEN`, `META_AD_ACCOUNT_ID`, `METRICOOL_API_TOKEN`, `METRICOOL_BLOG_ID`, `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `WHATSAPP_VERIFY_TOKEN`.

## 5. Meta: reglas vigentes para publicidad de vivienda (verificadas hoy en developers.facebook.com)

Para anunciantes en EE. UU. o anuncios dirigidos a EE. UU. con categoría especial Housing:
- Edad fija 18–65+; sin segmentación por género; sin códigos postales.
- Ubicación con radio mínimo alrededor de ciudad/dirección; radios menores se rechazan.
- Sin Lookalike; sin exclusiones de segmentación detallada; sin opciones relacionadas con clases protegidas; sin Saved Audiences ni Targeting Expansion.
- El MCC valida la configuración de campañas `Paid` contra estas reglas antes de permitir `Compliance Review`. La skill `re-compliance-guardian` debe reverificar la política antes de cada lanzamiento.

## 6. Pruebas pendientes antes de declarar "funcional"

| Integración | Prueba mínima que debe pasar |
|---|---|
| Sheets | Leer LISTINGS de `MARKETING HUB · DEV`, escribir 1 fila en ACTIVITY_LOG, verificar `schema_version` |
| Drive | Listar la carpeta del listing y devolver miniaturas sin exponer el ID de carpeta al cliente |
| Auth | Correo fuera de la lista blanca recibe 403; Alix no puede cambiar presupuesto |
| Meta | `ads_read` de la cuenta de Erik devuelve campañas; crear un borrador en estado PAUSED en una cuenta de prueba |
| Metricool | Leer posts programados; crear un post "for review" (no publicado) |
| Resend | Dominio en estado Verified; webhook de prueba firmado se guarda una vez y uno sin firma recibe 401; prueba interna recibida en Gmail y móvil con enlace de baja funcional |
