import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

async function loadUtility(name) {
  const source = await readFile(new URL('../src/utils/' + name + '.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}

const { occasionTemplates } = await loadUtility('occasionTemplates');
const { buildWhatsAppShareUrl } = await loadUtility('whatsapp');

test('all seven occasions have distinct editable messages in both languages within the 500-character limit', () => {
  assert.equal(Object.keys(occasionTemplates).length, 7);
  for (const lang of ['en', 'ta']) {
    const messages = Object.values(occasionTemplates).map(x => x.message[lang]);
    assert.equal(new Set(messages).size, 7);
    assert.ok(messages.every(text => text.length > 20 && text.length <= 500));
    if (lang === 'ta') assert.ok(messages.every(text => /[\u0B80-\u0BFF]/u.test(text)));
  }
});

test('WhatsApp preserves the backend card link, and chooses no recipient', () => {
  const shareUrl = 'https://sendflowers.site/rose-abc123';
  for (const lang of ['en', 'ta']) {
    const url = new URL(buildWhatsAppShareUrl(shareUrl, lang));
    assert.equal(url.origin, 'https://wa.me');
    assert.equal(url.pathname, '/');
    assert.equal(url.searchParams.get('text').split('\n').pop(), shareUrl);
    assert.equal([...url.searchParams].length, 1);
  }
});

test('unavailable and unsafe card links have no WhatsApp action', () => {
  for (const value of ['', 'not a URL', 'javascript:alert(1)', 'https://sendflowers.site/', 'https://name:pw@sendflowers.site/card']) {
    assert.equal(buildWhatsAppShareUrl(value, 'en'), '');
  }
});
