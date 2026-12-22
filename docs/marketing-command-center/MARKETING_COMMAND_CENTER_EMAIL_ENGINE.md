# MARKETING COMMAND CENTER — Email Marketing Engine (Resend)

Versión 0.1 · 18 dic 2026 · Estado: PROPUESTA. Nada se contrató, conectó, migró ni envió.
Documento nuevo; complementa ARCHITECTURE, DATA_MODEL, INTEGRATIONS, ROADMAP y DECISIONS (actualizados a v0.2).

---

## 0. Punto de partida verificado

| Qué | Hallazgo (18 dic) |
|---|---|
| Código del motor Resend | **No existe todavía** (confirmado por Erik). No hay nada de Resend en el repo `Erikdg`, en Vercel, en Drive ni en Gmail. |
| Cuenta de Resend | Creada por Erik con su correo (confirmado por Erik, 18 dic). El conector de Claude aún no está autorizado, así que no se pudo leer la cuenta. |
| Plantillas HTML existentes | Sí. En la rama `claude/tender-tesla-5yvabf` del repo (no en `main`): `email-blasts/otm3901-brokers/`, `otm3901-email1-price/`, `otm3901-email2-beach-club/`, `ph5503-price-adjustment.html`, cada una con imágenes, ZIP y vista previa PDF. **Están hechas para Mailchimp** (usan `*|UNSUB|*`, `*|ARCHIVE|*`, `*|CURRENT_YEAR|*`): hay que adaptar esas etiquetas a Resend al importarlas. |
| Envíos anteriores | Mailchimp: avisos de campañas enviadas a ~2.951, ~5.468 y ~5.455 suscriptores (jun–jul 2026). Esa lista **no se migra** en esta fase (decisión E-D04). |
| Grove | Las notas internas de las plantillas de 3901 dicen "CAMPAIGN SETUP (Grove)": la campaña para brokers de 3901 estaba preparada para enviarse desde Grove, con Reply-To de Parsiani. Si ya se envió por Grove, esa audiencia y sus bajas deben respetarse al pasar a Resend. |
| Otros documentos | Drive: "Aria Reserve 3002A · Instrucciones Email Blast – Realtors + Clientes" (sep 2026). |
| Conector Resend para Claude | Existe en el directorio de conectores de claude.ai (MCP oficial, ~85 herramientas: emails, broadcasts, contacts, segments, templates, topics, domains, webhooks). **No instalado.** |
| DNS de erikdavidg.com | Administrado en **GoDaddy** (ns23/ns24.domaincontrol.com). Correo en Google Workspace y DMARC ya estricto (p=reject). Detalle en §7. |

---

## 1. Qué vamos a construir

Un módulo **Email Marketing Manager** dentro del Marketing Command Center que usa **Resend** como motor de envío. Mailchimp y Grove quedan como sistemas existentes, sin integrarlos hasta una evaluación posterior.

Funciones (todas pedidas por Erik):

| Función | Cómo se resuelve |
|---|---|
| Campañas por listing | Tabla `email_campaigns` con `listing_id`; aparecen en la ficha del listing y en el calendario. |
| Importar plantillas HTML existentes | Importador que lee las carpetas `email-blasts/*`, sube imágenes a un almacenamiento público (Vercel Blob o el website) y convierte las etiquetas de Mailchimp a las de Resend. |
| Plantillas maestras | `email_templates` con versión; las nuevas se crean a partir de una maestra aprobada (no se rediseñan las aprobadas). |
| Previews desktop y mobile | Vista previa en iframe a 600 px y 375 px dentro de la app. |
| Contactos y segmentos | Base de datos propia (Supabase) como maestra; Resend recibe los segmentos para enviar. |
| Tipos de contacto | `contact_type`: Agent (broker), Buyer, Investor, Seller, Other. Un contacto puede tener varios. |
| Asuntos y preheaders | Variantes por campaña; cada una pasa por aprobación. |
| Pruebas | "Enviar prueba" solo a direcciones internas de la lista blanca (Erik, Alix). |
| Programar blasts | Solo después de aprobación creativa (Alix) + comercial (Erik) + check de frecuencia; se crea el Broadcast en Resend y se programa. |
| Registro de enviados | `email_sends` + eventos de entrega por webhook. |
| Bajas y supresión | Unsubscribes, rebotes y quejas llegan por webhook y suprimen al contacto en todas las listas; nadie puede reactivarlo a mano sin un nuevo consentimiento registrado. |
| Control de frecuencia | Regla configurable (propuesta: máx. 1 blast por contacto cada 7 días y 4 por mes; 72 h entre piezas del mismo listing en cualquier canal). |
| Estadísticas | Entregados, aperturas, clics, rebotes, quejas, bajas por campaña y por listing (las aperturas son aproximadas por la privacidad de Apple Mail: se marcan así). |
| Reportes por propiedad | Sección email del Seller Report. |
| Consumo y costo | `email_usage` mensual: correos enviados, contactos activos, plan y costo estimado. |

---

## 2. Arquitectura del módulo

```mermaid
flowchart LR
  U[Erik / Alix en el MCC] --> SA[Server Actions<br/>permisos + validación]
  SA --> DB[(Supabase Postgres<br/>contacts · segments · campaigns<br/>templates · send_queue · events<br/>suppressions · approvals · usage)]
  SA -->|"API key solo en servidor"| RS[Resend API<br/>Contacts · Segments · Broadcasts<br/>Templates · Domains]
  RS -->|webhooks firmados Svix| WH[/api/webhooks/resend<br/>verifica firma · idempotente/]
  WH --> DB
  CRON[Vercel Cron<br/>sincroniza métricas y uso] --> RS
  CRON --> DB
  DB --> SHEET[(Google Sheet maestro<br/>solo resumen sin datos personales:<br/>EMAIL_MARKETING)]
  CL[Claude + skills<br/>conector Resend MCP] -. "borradores, segmentación propuesta,<br/>reportes · nunca envía masivo" .-> RS
```

Reglas:
1. **La base de datos propia es la fuente de verdad** de contactos, tipo, consentimiento y supresión. Resend es el sistema de envío. Sincronización en un sentido (DB → Resend) para contactos y segmentos; en el otro (Resend → DB) solo eventos (entregas, aperturas, clics, rebotes, quejas, bajas).
2. **El Sheet maestro no guarda datos personales.** Solo recibe el resumen de cada campaña (sin emails ni nombres).
3. **La clave de Resend vive solo en Vercel** (variable de entorno de servidor). Una clave para producción con permiso de envío limitado al dominio remitente, otra para desarrollo.
4. **Webhooks**: se verifican con la firma Svix (`svix-id`, `svix-timestamp`, `svix-signature`) sobre el cuerpo sin modificar; se rechazan los que tengan más de 5 minutos; se guardan por `svix-id` para que un reenvío no cuente dos veces.
5. **Sin envíos duplicados**: cada envío lleva una clave de idempotencia (`Idempotency-Key`, válida 24 h en Resend) derivada de `campaign_id + version`; además la app bloquea un segundo "Programar" para la misma campaña y versión.
6. **Envío masivo** = Resend **Broadcasts** (Resend gestiona cola, ritmo, programación y enlace de baja). Correos individuales (pruebas, notificaciones internas) = Emails API.
7. **Límite de la API**: 10 peticiones por segundo por equipo; las sincronizaciones van en lotes.

---

## 3. Paso a paso

### Parte A — Lo que tiene que hacer Erik (sin código, ~1 hora más la espera del DNS)

**E1. Crear la cuenta de Resend**
1. Entra en resend.com y regístrate con la cuenta de Google de erikdavidg.com (no con una cuenta personal ni de la agencia), para que la cuenta sea tuya.
2. Activa la verificación en dos pasos en Settings → Security.
3. Quédate en el plan **Free** por ahora (1.000 contactos de marketing; 3.000 correos/mes y 100/día en transaccional). No contrates nada todavía (decisión E-D02).
4. Si Alix o Mikel deben entrar, invítalos desde Settings → Team con su propio correo.

**E2. Decidir el remitente** (decisión E-D01)
- Recomendado: un subdominio solo para marketing, por ejemplo **`news.erikdavidg.com`**, con remitente `Erik David <erik@news.erikdavidg.com>` y respuestas a tu correo habitual.
- Por qué: si un envío masivo recibe quejas, no afecta la reputación del correo diario de tu Google Workspace en `erikdavidg.com`.

**E3. Verificar el dominio en Resend (DNS)**
1. En Resend → Domains → Add domain → escribe `news.erikdavidg.com` → región `us-east-1` (Norteamérica).
2. Resend te muestra 3–4 registros DNS (un TXT de DKIM, un MX y un TXT de SPF para el subdominio de envío).
3. Entra donde se administra el DNS de erikdavidg.com (**GoDaddy**, verificado 18 dic: Mis productos → erikdavidg.com → DNS) y copia esos registros tal cual. No borres ni cambies los registros existentes de Google Workspace ni los del website.
4. Agrega también un registro DMARC si todavía no existe: nombre `_dmarc`, tipo TXT, valor `v=DMARC1; p=none; rua=mailto:tu-correo` (empezar en `p=none` para observar; subir a `quarantine` después de unas semanas sin problemas).
5. Vuelve a Resend y pulsa Verify. La propagación tarda de minutos a 48 h.
6. Cuando diga **Verified**, avísanos. Si quieres, comparte una captura de los registros (sin claves) y los revisamos antes de guardarlos.

**E4. Crear las claves (API keys)** — solo cuando empecemos el desarrollo
1. Resend → API Keys → Create: una llamada `mcc-production` con permiso **Sending access** limitado a `news.erikdavidg.com`, y otra `mcc-development`.
2. **No las pegues en el chat, en un correo, en GitHub ni en un Sheet.** Se cargan directamente en Vercel → proyecto del Command Center → Settings → Environment Variables (`RESEND_API_KEY`), o te pediremos que lo haga quien tenga acceso a ese panel.

**E5. Conectar Resend a Claude (opcional, recomendado)**
- En la configuración de conectores de claude.ai, agrega el conector **Resend** (MCP oficial) y autoriza con tu cuenta. Así Claude podrá preparar borradores de broadcasts, plantillas y segmentaciones y leer estadísticas. La regla se mantiene: Claude no envía ni programa envíos masivos sin tu aprobación.

**E6. Decidir sobre los contactos** (decisión E-D04)
- Indica qué listas existen (Mailchimp ~5.455 suscriptores, otras bases, Grove), de dónde vienen y si esas personas dieron consentimiento para recibir correos de marketing de Erik David. Sin esa confirmación no importamos nada.

### Parte B — Lo que construimos nosotros (desarrollo, después de aprobar)

| Paso | Qué se hace | Resultado verificable |
|---|---|---|
| B1 | Crear el proyecto del Command Center (Next.js + TypeScript) en un repo privado y un proyecto de Vercel separado del website | App vacía con login de Google en una URL de Preview protegida |
| B2 | Crear la base de datos Supabase (Free para desarrollo) con las tablas de §4 y reglas de acceso (RLS) | Tablas creadas; un usuario no autorizado no puede leer contactos |
| B3 | Adaptador `lib/integrations/resend` con el SDK oficial: contactos, segmentos, broadcasts, plantillas, dominios | Lectura del dominio verificado y de los segmentos desde la app |
| B4 | Endpoint `/api/webhooks/resend` con verificación de firma, rechazo de eventos viejos e idempotencia | Un evento de prueba firmado se guarda una sola vez; uno sin firma recibe 401 |
| B5 | Importador de plantillas: lee `email-blasts/*`, sube imágenes, cambia `*|UNSUB|*` por el enlace de baja de Resend, quita `*|ARCHIVE|*` o lo reemplaza por la versión web | Las 4 plantillas existentes se ven igual en el preview desktop y mobile |
| B6 | Pantallas: Campañas, Plantillas, Contactos y Segmentos, Supresión, Estadísticas, Uso y costo | Navegables con datos de prueba (contactos ficticios marcados) |
| B7 | Flujo de aprobación: borrador → Creative Review (Alix) → Compliance Review (skill + Erik) → Approved → Ready to Schedule | Sin las dos aprobaciones, el botón "Programar" no existe |
| B8 | Control de frecuencia y calendario: cada blast aparece en el Marketing Calendar con Meta Ads y orgánico | Al programar un blast que choca con la regla, la app lo bloquea y explica por qué |
| B9 | Envío de prueba a Erik y Alix (solo direcciones internas) | Correo recibido en Gmail y en el móvil; enlaces y baja funcionan |
| B10 | Sincronización de métricas y uso (cron cada 6 h) | Estadísticas con estado "verificado" o "pendiente de sincronización" |
| B11 | Revisión de seguridad y de entregabilidad (SPF/DKIM/DMARC alineados, enlace de baja en un clic, dirección postal en el pie) | Checklist firmado por Erik |
| B12 | Primer envío real: **solo con aprobación explícita de Erik**, a un segmento pequeño y con consentimiento confirmado | Reporte del envío en la ficha del listing |

### Parte C — Cómo trabajan Claude y las skills

| Skill | Qué hace en email |
|---|---|
| Marketing Strategist (`luxury-re-strategist`) | Mensaje, ángulo y audiencia por listing; propone qué tipo de contacto recibe cada pieza |
| Content Producer (`listing-content-producer`) | Selecciona la plantilla maestra, escribe asuntos, preheaders y cuerpo |
| Brand Guardian (`erik-brand-guardian`) | Revisa tipografía, color, firma y cierre contra el Brand Core |
| Compliance Guardian (`re-compliance-guardian`) | Verifica precios, claims, avisos de staging, nombre de la corredora, enlace de baja y dirección postal (CAN-SPAM) |
| Lead Management (`lead-management`) | Clasificación de contactos y respuestas que se vuelven leads |
| Campaign Analytics (`campaign-analytics`) | Reportes por campaña y por propiedad |
| Marketing Operations (`marketing-ops-coordinator`) | Calendario, frecuencia, versiones y aprobaciones |

Claude **puede**: preparar campañas en borrador, seleccionar plantillas, proponer segmentaciones de contactos ya autorizados, enviar pruebas internas y generar reportes.
Claude **no puede**: importar contactos sin consentimiento confirmado, enviar o programar blasts sin la aprobación registrada de Erik, reactivar contactos dados de baja.

---

## 4. Modelo de datos del email (Supabase)

| Tabla | Campos clave | Notas |
|---|---|---|
| `contacts` | id, email (único, minúsculas), first_name, last_name, contact_types (Agent/Buyer/Investor/Seller/Other[]), source, consent_status (opted_in / legacy_unverified / unsubscribed), consent_source, consent_at, language, brokerage (agentes), resend_contact_id, created_at, updated_at | Datos personales: solo aquí, con RLS |
| `segments` | id, name, rule (JSON: tipos, idioma, listing de interés, actividad), resend_segment_id, contact_count, last_synced_at | Segmentos solo sobre contactos `opted_in` |
| `segment_members` | segment_id, contact_id | o vista calculada |
| `email_templates` | id, name, kind (Master/Listing), version, html, text_version, source_path, parent_template_id, approved_version_hash, status | Las existentes se importan con `source_path` del repo |
| `email_campaigns` | id, listing_id (LST-…), campaign_id (CMP-…), name, template_id, segment_ids, subject_variants, preheader_variants, chosen_subject, chosen_preheader, from_name, reply_to, scheduled_at, status (Approval states), resend_broadcast_id, idempotency_key | Visible en el calendario |
| `send_queue` | id, email_campaign_id, version, requested_by, approved_by, frequency_check (JSON), state (pending/blocked/created/scheduled/sent/cancelled), error, created_at | Registro de control: un solo envío por campaña y versión |
| `delivery_events` | id (svix-id), type (sent, delivered, delivery_delayed, bounced, complained, opened, clicked, unsubscribed…), email_id, broadcast_id, contact_id, occurred_at, payload_min | Solo campos necesarios |
| `suppressions` | contact_id, reason (unsubscribed/hard_bounce/complaint/manual), source, at | Siempre gana sobre cualquier segmento |
| `email_approvals` | id, email_campaign_id, version, stage (Creative/Compliance/Commercial), decision, decided_by, decided_at, comments | Igual que APPROVALS del Sheet |
| `email_analytics` | email_campaign_id, recipients, delivered, opens (aprox.), clicks, bounces, complaints, unsubscribes, synced_at, data_status | Se resume en el Sheet sin datos personales |
| `email_usage` | month, emails_sent, marketing_contacts, plan, estimated_cost_usd | Para "consumo y costo" |

---

## 5. Costos de Resend (verificados 18 dic 2026 en resend.com/pricing)

| Plan | Precio | Incluye |
|---|---|---|
| Marketing Free | US$0 | 1.000 contactos, 3 dominios |
| Marketing Pro | desde US$40/mes (5.000 contactos) hasta US$650/mes (150.000) | dominios ilimitados |
| Transactional Free | US$0 | 3.000 correos/mes, 100/día |
| Transactional Pro | US$20/mes (50.000 correos) | sin límite diario |

Con ~5.455 contactos (tamaño de la lista de Mailchimp en julio), el plan Marketing Pro de 5.000 no alcanza: habría que cotizar el siguiente tramo. **No se contrata nada sin decisión de Erik.**

Supabase: Free para desarrollo (se pausa tras una semana sin uso); Pro US$25/mes recomendado cuando haya contactos reales.

---

## 6. Riesgos y controles

| Riesgo | Control |
|---|---|
| Enviar a personas sin consentimiento | Solo `opted_in` entra en segmentos; importación bloqueada hasta E-D04 |
| Dañar la reputación del dominio principal | Subdominio `news.` + DMARC + calentamiento gradual (primeros envíos a segmentos pequeños) |
| Envío duplicado | Idempotency-Key + `send_queue` único por campaña/versión + botón deshabilitado tras programar |
| Saturar a la misma audiencia | Regla de frecuencia y vista conjunta en el calendario |
| Filtración de contactos | Supabase con RLS, nada en el frontend ni en el Sheet, clave de Resend solo en servidor |
| Webhook falso | Firma Svix obligatoria y ventana de 5 minutos |
| Plantillas de Mailchimp con etiquetas incompatibles | Importador las convierte y la vista previa lo verifica antes de aprobar |


## 7. Auditoría de dominio, DNS, claves y Vercel (18 dic 2026, solo lectura)

| Punto | Resultado verificado | Consecuencia |
|---|---|---|
| Nameservers | ns23 y ns24.domaincontrol.com = **GoDaddy** | Los registros de Resend se agregan en GoDaddy (lo hace Erik o quien tenga acceso). E-D03 resuelta. |
| MX raíz | Google Workspace (aspmx.l.google.com y alternos) | No se toca. Resend va en un subdominio para no interferir con el correo de Erik. |
| SPF raíz | `v=spf1 include:dc-aa8e722993._spfm.erikdavidg.com ~all` → `include:_spf.google.com` | No se toca. El SPF de Resend vive en `send.news`, aparte. |
| DKIM Google | `google._domainkey` presente | Sin cambios. |
| DMARC | `v=DMARC1; p=reject; adkim=r; aspf=r; rua=...onsecureserver.net` (sin `sp=`) | **No crear otro DMARC.** El subdominio hereda p=reject: si el DKIM de Resend no está verificado, los correos se rechazan. Por eso no se envía nada hasta ver el dominio en estado Verified. Con alineación relajada, el DKIM de news.erikdavidg.com alinea con erikdavidg.com. |
| Registros de Resend | `resend._domainkey`, `send.erikdavidg.com`, `resend._domainkey.news` = NXDOMAIN | Nada configurado todavía. |
| Claves en Vercel (proyecto erikdg) | Solo variables del sistema de pagos y manual (nombres, sin descifrar). **No hay RESEND_API_KEY.** | La clave irá en el proyecto nuevo del Command Center, no en el website. Recomendación menor: marcar PAGOS_SCRIPT_URL como Sensitive. |
| Dominio en Vercel | erikdavidg.com no pertenece al equipo Meraki Kolors (403) | Vercel no puede editar el DNS; se hace en GoDaddy. |
| "Motor de envío con Mikel" | No hay código en el repo (todas las ramas), Vercel, Drive ni Gmail. Existe: 4 plantillas HTML (rama claude/tender-tesla-5yvabf, email-blasts/), listas en Mailchimp y la campaña de brokers en Grove, y el doc "Aria Reserve 3002A, Instrucciones Email Blast". | Se reutilizan las plantillas (cambiando etiquetas Mailchimp por variables de Resend). Mailchimp y Grove no se tocan. |
| Conector Resend en Claude | Hay un conector personalizado "resend" en estado de conexión incompleta; el oficial del directorio no está instalado. | Erik debe autorizar el conector oficial (tarjeta enviada en el hilo). Sin eso no se puede leer la cuenta ni agregar el dominio. |

### Registros que habrá que agregar en GoDaddy (valores exactos cuando el dominio se cree en Resend)

| Tipo | Host en GoDaddy | Valor | Para qué |
|---|---|---|---|
| TXT | `resend._domainkey.news` | clave DKIM que entrega Resend | DKIM |
| MX | `send.news` | `feedback-smtp.<región>.amazonses.com`, prioridad 10 | rebotes |
| TXT | `send.news` | `v=spf1 include:amazonses.com ~all` | SPF |

No se modifica ni se borra ningún registro existente (MX, SPF, DKIM de Google, DMARC, website).

### Estado en Resend (18 dic 2026, 04:45 UTC, vía MCP oficial)

- Cuenta en plan Free: 100 correos/día, 3.000/mes, 1.000 contactos, 3 dominios, 3 segmentos (existe "General", vacío). 0 claves API, 0 webhooks, 0 envíos.
- Dominio **news.erikdavidg.com** creado (us-east-1, solo envío, recepción desactivada, seguimiento de aperturas y clics desactivado por ahora). Estado: pendiente de DNS.
- Resend pide **4 registros** (no 3): DKIM TXT `resend._domainkey.news`, MX `send.news` → feedback-smtp.us-east-1.amazonses.com (prio 10), TXT `send.news` → `v=spf1 include:amazonses.com ~all`, y CNAME `rsend.news` → send.forge.rmta.net.
- GoDaddy admite configuración en un clic (Domain Connect): el enlace se entregó a Erik en el hilo. No toca registros existentes.
- Pendiente: clave API de envío restringida al dominio (se crea directo en Vercel del proyecto nuevo, nunca en chat), webhook firmado, Supabase.
