# MARKETING COMMAND CENTER — Decisions

Versión 0.5 · 18 dic 2026 (respuestas de Alix al cuestionario de 20 puntos). La v0.2 queda en `_archivo_v0.2/`. **Donde §0 y las tablas de §1–§2 difieran, manda §0.** Registro vivo: cada decisión se marca con fecha, quién decidió y la opción elegida. Nada se implementa fuera de lo aprobado.

Responsables: **Erik** = aprobación comercial, gasto, cuentas y producción. **Alix** = dirección creativa.

## 0. Respuestas del 18 dic (Alix, dirección creativa, desde la cuenta de Erik)

Se conservan los identificadores del cuestionario. "Pendiente Erik" = gasto, titularidad o tema comercial que solo Erik confirma.

| Nº · ID | Decisión registrada | Estado | Pendiente de Erik |
|---|---|---|---|
| 1 · D-16 Meta | Erik compartirá su página de Facebook, Instagram y cuenta publicitaria en USD. La invitación no ha llegado. Verificar destinatario, estado y activos asignados. Alternativa: acceso como socio con el ID del portafolio comercial de Alix. La reautenticación del conector Meta en Claude es un paso técnico aparte | En curso | Enviar o reenviar la invitación (o aprobar el acceso como socio) e indicar a qué correo/portafolio |
| 2 · Historia OTM 3901 | Alix envía el video a Erik para confirmar el corte sin baños y la expresión exacta "approximately 4,600 sq ft" | Pendiente | Visto bueno del metraje y del corte final |
| 3 · D-12 Aria 3002A | Se retira la pregunta genérica de precio. Se registra **US$2,950,000** como precio publicado en la web (ficha de Erik, leída el 18 dic, "Negociable", MLS A12086703). El MLS público **A12130527** (listado el 1 dic 2026 por Parsiani) muestra **US$2,850,000**. Discrepancias concretas: precio y número MLS | Discrepancia registrada | Resolver cuál es el precio vigente y el MLS activo **antes** de cualquier anuncio nuevo con precio |
| 4 · D-01 / D-02 | Portal independiente en Next.js en `command.erikdavidg.com` | **Decidida** | — |
| 5 · D-03 | Repositorio nuevo y privado para el portal | **Decidida** (no creado todavía) | — |
| 6 · D-04 | Google Cloud, Claude Console y Resend a nombre de Erik. Resend ya creado con su Gmail. Claude Console se abrirá con el correo de Erik. Supabase: plan decidido (Free); titular de la organización por constatar al configurarla | **Decidida** salvo titular Supabase | Confirmar titular de la organización de Supabase |
| 7 · D-05 / D-20 | Supabase como capa de datos, **empezando en Free**. El plan de pago (US$25/mes) se evalúa cuando haya una necesidad concreta. Consecuencia a vigilar: el plan Free pausa el proyecto tras 7 días sin actividad y no tiene backups diarios | **Decidida** (Free) | Decisión futura sobre el plan Pro |
| 8 · D-06 | Inicio de sesión con Google para cuentas autorizadas. Roles: Erik titular y aprobación comercial; Alix administra contenido, campañas y calendario y dirige la revisión creativa | **Decidida** | — |
| 9 · D-07 | Una ficha por contacto en Supabase: origen, permisos de envío, bajas, propiedades de interés, interacciones y próximo seguimiento. **Fase 1: Mailchimp para blasts; Resend para avisos operativos** | Propuesta | Dónde registra hoy los leads (¿CRM?) y cuál será la ficha principal. **Confirmar el cambio de rol de Resend** (ver nota 1) |
| 10 · D-17 | El website conserva la gestión del inventario; el portal **solo lee** altas, cambios y retiradas. Descartada la migración de listings al portal. Diseño en `MARKETING_COMMAND_CENTER_LISTINGS_SYNC.md` | **Decidida** | — |
| 11 · D-18 | API de Claude en la cuenta de Erik. Propuesta: primera prueba con US$20 en créditos, **recarga automática desactivada**. Cualquier tope mensual se acuerda y verifica aparte. La suscripción de Alix es independiente | Propuesta de gasto | Aprobar los US$20 de prueba y, más adelante, el tope mensual |
| 12 · D-19 | Adaptar de Nexum el flujo por listing (brief, referencias, archivos, borradores de reel/carrusel/email, revisión, calendario) y documentar qué se reutiliza y qué se adapta (LISTINGS_SYNC §5) | **Decidida** | — |
| 13 · D-13 | Programar publicaciones y envíos en America/New_York y mostrar "hora de Miami" al elegir y confirmar | **Decidida** | — |
| 14 · D-15 | Documentación en una rama con PR abierto para revisión, **sin merge** | **Decidida** (PR abierto) | Revisar el PR |
| 15 · D-11 | Proponer Bitwarden con Erik como titular y cuentas individuales; tras su aprobación, comprobar acceso y recuperación antes de retirar las credenciales del Sheet | Propuesta | Aprobar Bitwarden (plan y titular) |
| 16 · MLS / IDX | No conectado al website. El piloto consume las fichas publicadas | Pendiente | Identificar proveedor MLS/IDX o contacto del brokerage |
| 17 · E-D04 | Mailchimp y una lista reducida de Grove ya se usaron (Alix recuerda ~107 contactos en Grove: verificar). Confirmar por lista procedencia, consentimiento y bajas antes de importar | Pendiente | Confirmar procedencia y consentimiento por lista |
| 18 · E-D05 | Propuesta de Alix: un blast por listing cada dos semanas | Propuesta | Aprobar la frecuencia y el máximo por destinatario cuando coincidan campañas |
| 19 · E-D07 | Fase 1: aperturas registradas. Fase 2: clics | **Decidida** | — |
| 20 · D-08 | Portal en negro, blanco y dorado como acento, con fotografía de las propiedades y jerarquía clara para unidad, pieza y estado. En OTM 3901 el concepto aprobado es habitar una obra de arquitectura; el video final depende del punto 2 | **Decidida** (Alix) | — |

**Nota 1 (discrepancia para Erik).** El 18 dic Erik indicó que Resend es "nuestro motor principal de email marketing" (D-14). El punto 9 propone, para la fase 1, mantener Mailchimp para los blasts y usar Resend para avisos operativos. Las dos cosas pueden convivir (Resend sigue siendo el motor del portal y asume los blasts en una fase 2), pero cambia el alcance de la fase 1: **Erik debe confirmarlo**. Mientras tanto no se migra ni se envía nada.

**Nota 2.** El dominio `news.erikdavidg.com` ya está verificado en Resend; su uso en la fase 1 se limita a avisos operativos si Erik confirma la nota 1.

## 1. Decisiones de arquitectura (D-01 a D-20)

| ID | Decisión | Propuesta recomendada | Alternativas | Consecuencias de la recomendación | Aprueba | Estado |
|---|---|---|---|---|---|---|
| D-01 | Estructura de la app | App separada en subdominio privado `command.erikdavidg.com` | Ruta privada dentro del website | El website no se toca para construir el portal; despliegues y fallos aislados; un proyecto Vercel más | Erik | Pendiente |
| D-02 | Stack | Next.js (App Router) + TypeScript + Tailwind con tokens del Brand Core, en Vercel | HTML estático + funciones (como pagos) | Mismo stack que Content OS (se puede portar código); requiere build y dependencias | Erik | Pendiente |
| D-03 | Repositorio | Repo nuevo y privado (p. ej. `MerakiKolors/erik-command-center`), con la carpeta `.claude/skills/` como fuente de las 10 skills | Carpeta dentro de `Erikdg` | Separa web y portal; hay que darle acceso a Claude cuando se cree | Erik | Pendiente |
| D-04 | Titularidad de la infraestructura | Equipo Vercel Meraki Kolors por ahora; Supabase, Google Cloud, Claude Console, Resend y Drive **a nombre de Erik**, con Meraki Kolors como miembro | Equipo Vercel propio de Erik | Los datos siempre son de Erik; si cambia de agencia, transfiere el proyecto Vercel y conserva el resto | Erik | Pendiente |
| D-05 | Fuente de datos del MVP | **Cambia (V2): Supabase como fuente central desde el MVP**; Sheets solo como exportes y carga revisada; Drive como biblioteca | Google Sheet maestro (recomendación v0.2) | Un solo maestro operativo; RLS para datos personales; US$25/mes en Pro con datos reales; Erik edita en el portal, no en una hoja | Erik | Pendiente (reemplaza la v0.2) |
| D-06 | Autenticación | Google Sign-In con lista blanca y roles (Erik admin, Alix creative_director, viewer) | Clave compartida | Cada aprobación queda firmada por persona; hay que crear un cliente OAuth en Google Cloud de Erik | Erik | Pendiente |
| D-07 | Datos personales (leads y contactos) | Solo en Supabase con RLS; nunca en Sheets, repo ni memoria de Claude | Sheets / CRM existente | Cumple la regla de privacidad; si Erik ya usa un CRM, se integra por API en vez de duplicar | Erik | Pendiente · **Información insuficiente**: ¿qué CRM usa Erik? |
| D-08 | Dirección visual del portal | Fondo oscuro cálido, crema, dorado #C89733, Baskervville + Montserrat (licencias confirmadas) | Futura (licencia pendiente), modo claro | Coherente con el Brand Core sin comprar fuentes | **Alix** + Erik | Pendiente |
| D-09 | Orquestación de agentes desde el portal | Fases: manual (hoy) → API con Skills API (Fase 04) → programados con Managed Agents (Fase 04–05) → autónomos solo tras medir; nada publica, envía ni gasta sin aprobación | Solo uso manual en Claude | Requiere organización en Claude Console y presupuesto de API (D-18); detalle en ARCHITECTURE_V2 §5 | Erik | Pendiente |
| D-10 | Distribución orgánica | Metricool (conector ya conectado en Claude; marca aún sin redes vinculadas) con Meta Business Suite como alternativa | Solo Meta Business Suite | Programación centralizada; la API de Metricool desde el portal requiere plan Advanced | Erik | Pendiente |
| D-11 | Credenciales en Drive | Mover el contenido del Sheet "Credentials Manager Erik" a un gestor de contraseñas; el MCC nunca tendrá acceso a ese archivo | Dejarlo como está | Reduce el riesgo de exposición | Erik | Pendiente (seguridad) |
| D-12 | Precio vigente de Aria Reserve 3002A | Erik confirma el precio actual (US$2,950,000 o US$3,290,000) y si sigue disponible | — | Hasta entonces 3002A queda en "Requiere verificación" y no entra en campañas ni en la importación como dato aprobado | Erik | Pendiente |
| D-13 | Zona horaria de programación | Programar en America/New_York (mercado Miami) y mostrar también America/Santiago | Solo Santiago | Evita errores de horario en publicaciones y emails | Erik | Pendiente |
| D-14 | Plataforma de email | Resend es el motor principal; Mailchimp y Grove quedan como sistemas existentes | — | — | Erik | **Resuelta 18 dic** |
| D-15 | Commit de la documentación | Guardar los documentos en la rama `claude/project-thread-jfczpa` del repo y abrir un PR sin merge | Solo archivos del proyecto | Historial versionado; no toca producción | Erik | Pendiente |
| D-16 | Acceso de Meta | Volver a iniciar sesión en el conector Meta Ads y compartir página, IG y cuenta publicitaria en USD de Erik con permisos mínimos | — | Desbloquea Campaign Manager y la lectura de anuncios; sin esto, el pagado se mide por CSV | Erik | Pendiente |
| D-17 | Fuente de datos de listings | Importación inicial desde `assistant-catalog.json` + HTML con informe de conflictos → registro `data/listings/<id>.json` en el repo como fuente de publicación → espejo en Supabase por webhook → edición desde el portal vía PR | Supabase como fuente directa del website | El website sigue estático (SEO y estabilidad); cada cambio de precio pasa por un PR aprobado; la etapa 2 **toca el website** y necesita rama + preview + OK | Erik | Nueva · pendiente |
| D-18 | Cuenta de API de Claude | Organización en Claude Console a nombre de Erik, con límite de gasto mensual (propuesta inicial US$20) y las 10 skills subidas por la Skills API desde el repo | Seguir solo en modo manual | Habilita los modos 2–4 de D-09; costo variable por uso (estimado US$3–15/mes en el uso previsto, a validar) | Erik | Nueva · pendiente (gasto) |
| D-19 | Content OS (Nexum) | Portar al MCC solo lector de Instagram, dashboard, comparación e insights; transcripción opcional a pedido; descartar esquema, mocks y despliegue sin login | Usar Nexum tal cual / descartarlo | Sin segundo dashboard ni segundo esquema; requiere token de Instagram de Erik (Fase 04) | Erik | Nueva · pendiente |
| D-20 | Supabase: plan y región | Pro (US$25/mes) en `us-east-1` desde el primer dato real; Free solo para desarrollo | Free en producción | Sin pausas por inactividad y con backups diarios | Erik | Nueva · pendiente (gasto) |

## 2. Decisiones del Email Engine

| ID | Decisión | Propuesta recomendada | Alternativas | Consecuencias | Aprueba | Estado |
|---|---|---|---|---|---|---|
| E-D01 | Remitente de marketing | Subdominio `news.erikdavidg.com` | Dominio raíz | Protege el correo diario de Workspace | Erik | **Resuelta 18 dic**: dominio creado y **VERIFIED** en Resend |
| E-D02 | Plan de Resend | Seguir en Free (100/día, 3.000/mes, 1.000 contactos); pasar a Marketing Pro solo antes del primer envío real a más de 1.000 contactos | Contratar ya | Sin costo hasta el primer envío masivo | Erik | Vigente (Free) |
| E-D03 | Proveedor DNS | GoDaddy | — | Registros agregados el 18 dic | Erik | **Resuelta** |
| E-D04 | Contactos existentes (Mailchimp ~5.455, Grove) | No importar hasta confirmar origen y consentimiento; marcar `legacy_unverified`; si se aprueba, campaña de reconfirmación | Importar todo | Protege la reputación del dominio nuevo; la lista inicial será más pequeña | Erik | Pendiente |
| E-D05 | Frecuencia | Máx. 1 envío por contacto cada 7 días y 4 al mes; 72 h entre piezas del mismo listing | Otra | Menos bajas y quejas | Erik | Pendiente |
| E-D06 | Conector Resend en Claude | Conector oficial autorizado (solo borradores, pruebas internas y reportes) | — | Ya operativo; conviene quitar el conector "resend" personalizado incompleto | Erik | **Resuelta 18 dic** (falta quitar el duplicado) |
| E-D07 | Seguimiento de aperturas y clics | Activar aperturas; clics solo con subdominio de tracking propio cuando se envíe | Activar ambos ya / ninguno | Estadísticas sin perjudicar la entregabilidad | Erik | Nueva · pendiente |
| E-D08 | Clave API de Resend | Crearla solo cuando exista el proyecto del MCC: permiso "sending_access" restringido a `news.erikdavidg.com`, pegada directo en Vercel por Erik | Clave de acceso total | Mínimo privilegio; nunca pasa por el chat | Erik | Nueva · pendiente |

## 3. Decisiones ya tomadas (heredadas, se respetan)

| Fecha | Decisión | Fuente |
|---|---|---|
| 16 dic | No usar la cuenta publicitaria …6810; no crear cuentas ni tocar pagos; campañas Housing en borrador hasta aprobación final | Erik |
| 16 dic | Brand Core V1.0 aprobado; solo fuentes con licencia confirmada | Erik |
| 16 dic | El Pixel no bloquea campañas a WhatsApp; separar clic de contacto / lead real y solicitud de visita / visita confirmada | Erik |
| 17 dic | 10/10 skills instaladas; no duplicar | Verificado |
| 17 dic | OTM 3901: presupuesto USD 150 aprobado; "$500,000 price adjustment"; baños omitidos | Erik |
| 18 dic | Resend es el motor principal de email; no contratar, migrar ni enviar en esta fase | Erik |
| 18 dic | Arquitectura consolidada: MCC + AI Marketing Engine + Content OS integrado + Brand Core + website + Email Engine + CRM/WhatsApp/Analytics; website y MCC como apps independientes con capa de datos compartida; no reconstruir ni duplicar | Erik (Master Architecture Alignment) |

## 4. Registro de cambios

| Fecha | Cambio |
|---|---|
| 18 dic 2026 | v0.1 creada (Fase 01) |
| 18 dic 2026 | v0.2: Email Marketing Engine (E-D01…E-D06) |
| 18 dic 2026 | v0.3: auditoría DNS (GoDaddy, DMARC p=reject), E-D03 resuelta |
| 18 dic 2026 | v0.5: §0 con las 20 respuestas de Alix; D-12 pasa a discrepancia concreta (US$2,950,000 web vs US$2,850,000 MLS A12130527); D-17 = solo lectura del website; Supabase Free; nota 1 sobre el rol de Resend en fase 1 |
| 18 dic 2026 | v0.4: tabla completa con alternativas y consecuencias; D-05 cambia a Supabase; nuevas D-17…D-20, E-D07, E-D08; E-D01 y E-D06 resueltas |
