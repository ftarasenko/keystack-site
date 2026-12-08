import {createDraft, missingValue, recipient} from './form-utils.js';

const ru = document.body.dataset.locale === 'ru';
const text = ru ? {
  error: 'Проверьте отмеченные поля.', required: 'Заполните это поле.', invalid: 'Проверьте значение.', email: 'Укажите почту в формате name@company.ru.', number: 'Укажите целое число от 1 до 1 000 000 или оставьте поле пустым.',
  prepared: 'Письмо подготовлено для почтового клиента. Отправьте его самостоятельно. Если клиент не открылся, напишите на sales@itkey.com.', copied: 'Адрес скопирован', fallback: 'Скопируйте адрес вручную: sales@itkey.com'
} : {
  error: 'Check the highlighted fields.', required: 'Complete this field.', invalid: 'Check this value.', email: 'Enter an email address such as name@company.com.', number: 'Enter a whole number from 1 to 1,000,000 or leave blank.',
  prepared: 'Your email draft is ready for your email client. Send it yourself. If your client did not open, write to sales@itkey.com.', copied: 'Email address copied', fallback: 'Copy the address manually: sales@itkey.com'
};

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function setMenu(open) {
  menu?.setAttribute('aria-expanded', String(open));
  menu?.setAttribute('aria-label', open ? menu.dataset.close : menu.dataset.open);
  navigation?.classList.toggle('is-open', open);
}
menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation?.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });
matchMedia('(min-width: 1051px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

const form = document.querySelector('[data-contact-form]');
if (form) {
  form.querySelector('fieldset').disabled = false;
  const status = form.querySelector('.form-status');
  const fields = [...form.querySelectorAll('input,select,textarea')];
  function validate(field) {
    const empty = field.required && missingValue(field.value);
    let error = empty ? text.required : !field.checkValidity() ? field.type === 'email' ? text.email : field.type === 'number' ? text.number : text.invalid : '';
    field.setAttribute('aria-invalid', String(Boolean(error)));
    const help = field.id === 'hypervisors' ? 'hypervisors-help ' : '';
    field.setAttribute('aria-describedby', `${help}${field.id}-error`.trim());
    document.getElementById(`${field.id}-error`).textContent = error;
    return !error;
  }
  fields.forEach(field => field.addEventListener('input', () => { status.textContent = ''; if (field.getAttribute('aria-invalid') === 'true') validate(field); }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const valid = fields.map(validate).every(Boolean);
    if (!valid) { status.textContent = text.error; status.className = 'form-status error'; fields.find(field => field.getAttribute('aria-invalid') === 'true')?.focus(); return; }
    const labels = Object.fromEntries(fields.map(field => [field.name, form.querySelector(`label[for="${field.id}"]`).textContent.replace(/\s*\*|\s*\([^)]*\)/g, '').trim()]));
    const draft = createDraft(document.body.dataset.locale, document.body.dataset.page, [...new FormData(form)], labels);
    status.className = 'form-status success';
    status.textContent = text.prepared;
    window.location.href = draft.href;
  });
}
document.querySelectorAll('[data-copy-email]').forEach(button => button.addEventListener('click', async () => {
  const status = button.parentElement.querySelector('.copy-status');
  try { await navigator.clipboard.writeText(recipient); status.textContent = text.copied; } catch { status.textContent = text.fallback; }
}));
