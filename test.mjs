import test from 'node:test';
import assert from 'node:assert/strict';
import {createDraft, missingValue, recipient} from './form-utils.js';

test('all form intents produce a correctly localized encoded draft to the approved address', () => {
  for (const locale of ['ru', 'en']) for (const page of ['demo', 'pilot', 'quote']) {
    const email = 'a+tag@company.example';
    const task = 'VMs & KaaS?\nЗадача №1 + 20%';
    const draft = createDraft(locale, page, [['name', ' Ada '], ['email', email], ['task', task], ['services', '']], {name:'Name',email:'Email',task:'Task'});
    const url = new URL(draft.href);
    assert.equal(url.protocol, 'mailto:');
    assert.equal(url.pathname, recipient);
    assert.equal(url.searchParams.get('body'), `Name: Ada\n\nEmail: ${email}\n\nTask: ${task}`);
    assert.equal(url.searchParams.get('subject'), draft.subject);
    assert.equal([...url.searchParams].length, 2);
    assert.ok(!url.searchParams.get('body').includes('services'));
    assert.ok(draft.subject.includes('KeyStack'));
  }
});
test('draft rejects unknown pages and locales', () => {
  assert.throws(() => createDraft('fr', 'demo', [], {}));
  assert.throws(() => createDraft('ru', 'unknown', [], {}));
});
test('required text fields reject whitespace and missing values', () => {
  for (const value of ['', '  ', '\t\n', undefined, null]) assert.equal(missingValue(value), true);
  for (const value of ['Ada', ' Компания ', '1']) assert.equal(missingValue(value), false);
});
