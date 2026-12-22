// The Private List: vista previa del formulario, solo lectura.
// No hay campos, casillas ni envío: todo es texto. No guarda datos ni llama a ningún servicio.
const UI = {
  en: {
    status: 'Preview only · Registration opens soon',
    intro: 'This is how the form will look. You can’t sign up yet, and this form doesn’t collect any information.',
    name: 'Name', email: 'Email', profile: 'I’m a…', agent: 'Real estate agent', client: 'Client',
    phone: 'Phone', optional: '(optional)', hint: 'We’ll only text you if you choose text messages below.',
    draft: 'Draft for review · Not in effect',
    emailTitle: 'Email', smsTitle: 'Text messages (optional)',
    emailConsent: 'I agree to receive marketing emails from Erik David with Parsiani Real Estate about exclusive listings, price adjustments and Miami real estate opportunities. I can unsubscribe at any time using the link in any email. See the Privacy Policy and Terms.',
    smsConsent: 'I agree to receive recurring marketing text messages from Erik David with Parsiani Real Estate about Miami real estate opportunities at the phone number I provide, including messages sent using an automated system. Up to 4 messages per month. Message and data rates may apply. Reply STOP to unsubscribe or HELP for help. Consent is not required to join the list or to buy, rent or receive any other service. See the Privacy Policy and Terms.',
    submit: 'Join the Private List', soon: 'Registration opens soon.', contact: 'To speak with Erik now, write to', close: 'Close'
  },
  es: {
    status: 'Vista previa · Próximamente',
    intro: 'Así se verá el formulario. Todavía no es posible inscribirse y este formulario no recoge ningún dato.',
    name: 'Nombre', email: 'Email', profile: 'Soy…', agent: 'Agente inmobiliario', client: 'Cliente',
    phone: 'Teléfono', optional: '(opcional)', hint: 'Solo te enviaremos SMS si lo eliges más abajo.',
    draft: 'Borrador en revisión · Aún no vigente',
    emailTitle: 'Email', smsTitle: 'Mensajes de texto (opcional)',
    emailConsent: 'Acepto recibir correos comerciales de Erik David con Parsiani Real Estate sobre propiedades exclusivas, ajustes de precio y oportunidades inmobiliarias en Miami. Puedo darme de baja en cualquier momento con el enlace incluido en cada correo. Consulta la Política de privacidad y los Términos.',
    smsConsent: 'Acepto recibir mensajes de texto comerciales periódicos de Erik David con Parsiani Real Estate sobre oportunidades inmobiliarias en Miami en el teléfono que indico, incluidos mensajes enviados con un sistema automatizado. Hasta 4 mensajes al mes. Pueden aplicarse cargos por mensajes y datos. Responde STOP para darte de baja o HELP para obtener ayuda. Este consentimiento no es necesario para unirte a la lista ni para comprar, alquilar o recibir cualquier otro servicio. Consulta la Política de privacidad y los Términos.',
    submit: 'Unirme a la lista', soon: 'El registro abrirá próximamente.', contact: 'Para hablar con Erik ahora, escribe a', close: 'Cerrar'
  }
};
const HASH = '#private-list-join';
let dialog;

function render() {
  const locale = (document.documentElement.lang || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  const t = UI[locale];
  const field = (label, extra = '') => `<div class="pl-field"><p class="pl-label">${label}</p><div class="pl-line" aria-hidden="true"></div>${extra}</div>`;
  const consent = (title, text) => `<div class="pl-consent"><span class="pl-box" aria-hidden="true"></span><div><strong>${title}</strong><p>${text}</p></div></div>`;
  dialog.lang = locale;
  dialog.innerHTML = `<figure class="pl-dialog-photo"><img src="assets/private-list/terrace-day-mobile-crop-1080.webp" alt=""><figcaption lang="en">View from PH5503 · Virtually staged and digitally altered</figcaption></figure>
<div class="pl-panel"><button type="button" class="pl-close" aria-label="${t.close}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
<h2 class="pl-form-title" id="pl-form-title" lang="en" tabindex="-1" autofocus>The Private List</h2>
<p class="pl-status" id="pl-status">${t.status}</p><p class="pl-intro">${t.intro}</p>
${field(t.name)}${field(t.email)}
<div class="pl-field"><p class="pl-label">${t.profile}</p><div class="pl-options"><span>${t.agent}</span><span>${t.client}</span></div></div>
${field(`${t.phone} <span class="pl-optional">${t.optional}</span>`, `<p class="pl-hint">${t.hint}</p>`)}
<div class="pl-consents"><p class="pl-draft">${t.draft}</p>${consent(t.emailTitle, t.emailConsent)}${consent(t.smsTitle, t.smsConsent)}</div>
<button type="button" class="pl-cta" disabled aria-describedby="pl-soon"><span>${t.submit}</span></button>
<p class="pl-soon" id="pl-soon">${t.soon}</p>
<p class="pl-contact">${t.contact} <a href="mailto:erik@erikdavidg.com">erik@erikdavidg.com</a>.</p></div>`;
  dialog.querySelector('.pl-close').addEventListener('click', () => dialog.close());
}

function open() {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'pl-dialog';
    dialog.setAttribute('data-no-translate', '');
    dialog.setAttribute('aria-labelledby', 'pl-form-title');
    dialog.setAttribute('aria-describedby', 'pl-status');
    // Cierra al pulsar fuera del panel; en móvil ocupa toda la pantalla y solo cierra la X.
    dialog.addEventListener('click', event => {
      const box = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.documentElement.style.overflow = '';
      if (location.hash === HASH) {
        history.replaceState(history.state, '', '#private-list');
        document.getElementById('private-list')?.scrollIntoView();
      }
    });
    document.body.append(dialog);
  }
  if (dialog.open) return;
  render();
  document.documentElement.style.overflow = 'hidden';
  dialog.showModal();
  dialog.scrollTop = 0;
}

// En captura y sin propagar: el botón abre la vista previa, así que no debe contarse como un contacto por correo.
addEventListener('click', event => {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!event.target.closest?.('[data-private-list]')) return;
  event.preventDefault();
  event.stopPropagation();
  open();
}, true);
for (const trigger of document.querySelectorAll('[data-private-list]')) trigger.setAttribute('aria-haspopup', 'dialog');

// Enlace directo a la vista previa: /#private-list-join
const openFromHash = () => { if (location.hash === HASH) open(); };
addEventListener('hashchange', openFromHash);
openFromHash();
