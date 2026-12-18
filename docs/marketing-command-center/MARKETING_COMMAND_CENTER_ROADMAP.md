# MARKETING COMMAND CENTER — Roadmap, infraestructura y costos

Versión 0.2 · 18 dic 2026 (Email Engine Resend priorizado) · Estado: PROPUESTA.
Regla de prioridad: **las campañas activas (PH5503, OTM 3901) van primero.** El desarrollo del MCC nunca retrasa un lanzamiento.

## 1. Fases

### Fase 01 — Discovery & Architecture ✅ (esta entrega)
Auditoría, arquitectura, diagrama, sitemap, modelo de datos, Sheet maestro, matrices de skills e integraciones, costos, roadmap, decisiones.

### Fase 02 — UX/UI Prototype (iniciada en esta entrega)
- Prototipo navegable de alta fidelidad (HTML autónomo) con: Executive Dashboard, Listings + ficha, Calendar, Campaign Manager, Creative Studio, Approval Center, AI Agents, Integration Status. Datos reales del website/proyecto; cifras de rendimiento marcadas como **No disponible** o **Placeholder**.
- Revisión de Alix (dirección visual) y Erik (jerarquía y contenido).
- Salida: prototipo v2 con cambios + especificación de componentes.
- **Criterio de salida:** Alix aprueba la dirección visual; Erik aprueba navegación y módulos del MVP.

### Fase 03 — MVP (estimado 3–4 semanas de trabajo efectivo tras aprobación)
1. Repo/proyecto nuevo, Next.js + TS + Tailwind con tokens del Brand Core.
2. Auth Google con lista blanca y roles; middleware; cabeceras de seguridad.
3. Sheet maestro (DEV y PROD) creado en la cuenta de Erik con el esquema v1; cuenta de servicio con acceso mínimo.
4. Listings (lectura/edición con fuente y verificación), Calendar (mes/semana/lista), Campaign registry, Asset Library (Drive), Approval Center con historial inmutable, Activity Log.
5. Importación (no regeneración) de PH5503 y OTM 3901: assets, copies, versiones y aprobaciones ya existentes.
6. Deploy en Preview protegido → revisión → producción en `command.erikdavidg.com` solo con aprobación de Erik.
- **Criterio de salida:** Erik y Alix operan una semana real del calendario de PH5503/OTM 3901 en el MCC sin usar hojas paralelas.

### Fase 03b — Email Marketing Engine (Resend) · prioritario
Corre en paralelo al MVP en cuanto existan la cuenta de Resend y el dominio verificado (pasos E1–E3 de Erik). Pasos B1–B12 en `_EMAIL_ENGINE.md`: Supabase, adaptador Resend, webhook firmado, importación de las 4 plantillas existentes, contactos/segmentos por tipo, aprobaciones, control de frecuencia en el calendario, pruebas internas, métricas y costo. **Sin envíos reales ni importación de contactos hasta la aprobación de Erik.**
- **Criterio de salida:** prueba interna aprobada y primer blast real autorizado por Erik a un segmento pequeño con consentimiento confirmado.

### Fase 04 — Automation
- Meta Ads (lectura de campañas y gasto; borradores Housing en PAUSED; nunca activación automática).
- Metricool (planificación, envío "for review", métricas orgánicas) con Meta Business Suite como alternativa.
- Email: automatizaciones de Resend (secuencias) y orquestación con skills; Mailchimp/Grove solo si la evaluación posterior lo justifica.
- Sincronización de métricas (cron de Vercel cada 6–24 h) con `data_status`.
- Orquestación de skills: evaluar Claude API o triggers programados de Claude Code que escriban en el Sheet (decisión D-09).

### Fase 05 — Intelligence & Reporting
- Lead Management con Supabase (datos personales fuera de Sheets), WhatsApp Business webhook, formularios del website.
- Seller Reports exportables (PDF con marca), alertas (fatiga de audiencia, presupuesto, datos vencidos), historial de rendimiento por listing, recomendaciones supervisadas de `campaign-analytics`.

## 2. Hitos propuestos (sujetos a aprobación y a que las campañas no se vean afectadas)

| Hito | Contenido | Depende de |
|---|---|---|
| H1 | Fase 01 + prototipo v1 entregados | — (hoy) |
| H2 | Prototipo v2 aprobado por Alix y Erik | Revisión |
| H3 | Decisiones D-01 a D-08 cerradas | Erik |
| H4 | Sheet DEV + auth + Listings funcionando en Preview | H3, proyecto de Google Cloud |
| H5 | MVP completo en Preview; importación PH5503/OTM 3901 | H4 |
| H6 | MVP en producción (subdominio privado) | Aprobación de Erik |
| H7 | Meta lectura + borradores | Activos Meta de Erik compartidos |
| H5b | Email Engine: dominio verificado, plantillas importadas, prueba interna aprobada | Pasos E1–E4 de Erik |
| H5c | Primer blast real con Resend | Aprobación de Erik + consentimiento de la lista |
| H8 | Metricool | Plan Metricool con API |
| H9 | Leads + Seller Reports | Supabase aprobado |

## 3. Infraestructura y costos estimados (USD/mes)

Precios verificados el 18 dic 2026 en las páginas oficiales; impuestos aparte.

| Concepto | Escenario MVP (Fases 02–03) | Escenario completo (Fases 04–05) | Nota |
|---|---|---|---|
| Vercel Pro | US$20 plataforma (incluye 1 asiento que despliega + US$20 de crédito de uso). Asientos adicionales que despliegan US$20 c/u; **asientos Viewer gratis** | Igual; uso esperado dentro del crédito | El plan actual del equipo Meraki Kolors no es legible por el conector. Si ya es Pro, el proyecto nuevo **no** suma costo base. |
| Dominio | 0 (subdominio de erikdavidg.com) | 0 | |
| Google Sheets / Drive API | 0 | 0 | Cuotas gratuitas suficientes con caché |
| Google Cloud project | 0 | 0 | Solo para la cuenta de servicio |
| Auth (Auth.js + Google) | 0 | 0 | |
| Supabase | — | 0 (Free: 2 proyectos, se pausa tras 1 semana sin actividad) o US$25 (Pro, recomendado para producción con leads) | Solo si D-07 lo aprueba |
| Metricool | 0 (MCP desde Claude funciona incluso en Free, máx. 20 posts/mes) | Plan **Advanced o Custom** para API desde la app: Información insuficiente sobre precio vigente (cotizar) | |
| Meta Marketing API / WhatsApp | 0 (API) | WhatsApp: por conversación según tarifa de Meta | Inversión publicitaria aparte (USD 150 por campaña piloto ya aprobados) |
| Resend | 0 (Free: 1.000 contactos marketing; 3.000 correos/mes transaccional) | Marketing Pro desde US$40/mes (5.000 contactos); ~5.455 contactos requieren el tramo siguiente (cotizar) | No contratar sin decisión |
| Supabase (email) | 0 (Free en desarrollo) | US$25 (Pro) con contactos reales | Adelantado por el Email Engine |
| Mailchimp / Grove | Plan actual de Erik | Plan actual | Sistemas existentes; no se amplían |
| Claude API (orquestación) | 0 | Por uso, a estimar con pruebas reales | Opcional, D-09 |
| Vercel Web Analytics Plus | 0 | US$10 opcional | |
| **Total incremental estimado** | **US$0–20** | **US$85–150 + tramo de contactos Resend + Metricool + WhatsApp** | Sin contrataciones hasta aprobación |

## 4. Riesgos

| Riesgo | Mitigación |
|---|---|
| Doble fuente de verdad (web vs Sheet) | El MCC muestra discrepancias; Erik confirma; la web se actualiza por separado y con aprobación |
| Cuotas de Sheets API | Caché por etiquetas, escrituras por lote |
| Ediciones manuales que rompen columnas | `schema_version`, pestañas protegidas, validación al leer |
| Confundir skills con servicios | AI Agent Control Center muestra "estado declarado" y última ejecución registrada, no "en ejecución" |
| Acciones irreversibles (activar ads, publicar) | No existen en MVP; en Fase 04 requieren admin + aprobación registrada + confirmación por nombre |
| Titularidad de la infraestructura (equipo de la agencia) | Decisión D-04 antes del MVP |
| Desvío de foco de campañas activas | Las tareas de campaña siempre tienen prioridad; el MCC avanza en paralelo |

---

## 5. Ajustes V2 (18 dic, Master Architecture Alignment)

Las fases se mantienen; cambia el contenido de algunas. Las campañas comerciales siguen en paralelo en Claude y no esperan al portal.

| Fase | Cambio V2 |
|---|---|
| 03 — MVP | Supabase en lugar del Sheet maestro (D-05/D-20). Nuevo: **importación inicial de listings** desde `assistant-catalog.json` + HTML con informe de conflictos (D-17 etapa 1, solo lectura del website). Modo "Preparar en Claude" (skills en manual asistido). |
| 03b — Email Engine | Dominio ya verificado (paso E3 cumplido). Siguiente: proyecto del MCC, clave restringida (E-D08), webhook Svix, tablas `email_*`. |
| 03c — Registro de listings (nuevo) | `data/listings/*.json` como fuente de publicación del website + webhook GitHub → Supabase. **Toca el website**: rama, preview y aprobación de Erik antes del merge. |
| 04 — Automation | Organización en Claude Console (D-18), skills subidas por la Skills API desde el repo, modo API por skill con registro en `agent_runs`. Lector de Instagram portado de Content OS (D-19). |
| 05 — Intelligence | Workflows programados con Managed Agents (informes por listing), Content Intelligence, transcripción opcional, edición de listings desde el portal vía PR, adaptador MLS (si hay proveedor). Agentes autónomos solo tras medir. |

### Costos V2 adicionales (USD/mes, lista)

| Servicio | Desarrollo | Con datos reales |
|---|---|---|
| Supabase | 0 (Free) | 25 (Pro) |
| Claude API (Console) | 0 | ~3–15 según uso, con límite de gasto (D-18) |
| Managed Agents | 0 | US$0,08 por hora de sesión + tokens (incluido en la línea anterior) |
| Resend | 0 (Free) | 0 hasta superar 1.000 contactos; luego Marketing Pro desde 40 |
