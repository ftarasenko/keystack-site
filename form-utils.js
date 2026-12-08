export const recipient = 'sales@itkey.com';
export const subjects = {
  ru: {demo: 'Демонстрация KeyStack', pilot: 'Пилот KeyStack', quote: 'Расчёт KeyStack'},
  en: {demo: 'KeyStack demo', pilot: 'KeyStack pilot', quote: 'KeyStack quote'}
};

export function createDraft(locale, page, entries, labels) {
  const subject = subjects[locale]?.[page];
  if (!subject) throw new Error('Unknown contact route');
  const body = entries.filter(([, value]) => String(value).trim()).map(([key, value]) => `${labels[key] || key}: ${String(value).trim()}`).join('\n\n');
  return {subject, body, href: `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`};
}

export function missingValue(value) {
  return !String(value ?? '').trim();
}
