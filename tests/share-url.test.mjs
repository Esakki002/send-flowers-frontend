import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

// Compile only the existing utility with the project's TypeScript dependency.
const source = await readFile(new URL('../src/utils/url.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
});
globalThis.window = { location: { origin: 'https://example.test' } };
const { resolveProperShareUrl } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('duplicate recipient-name cards preserve distinct backend IDs', () => {
  const first = resolveProperShareUrl('https://previous.example/alexander', 'alexander');
  const second = resolveProperShareUrl('https://previous.example/alexander-ab12', 'alexander-ab12');
  assert.equal(first, 'https://example.test/alexander');
  assert.equal(second, 'https://example.test/alexander-ab12');
  assert.notEqual(first, second);
});

test('Tamil and long IDs are encoded, never regenerated from names', () => {
  const id = 'அன்பானவர்-ab12';
  assert.equal(resolveProperShareUrl(undefined, id), `https://example.test/${encodeURIComponent(id)}`);
  assert.equal(resolveProperShareUrl(undefined, 'a-long-card-identifier'), 'https://example.test/a-long-card-identifier');
});

test('legacy backend URLs retain exact card identity on active origin', () => {
  assert.equal(resolveProperShareUrl('https://old.example/c/alexander-ab12?old=1'), 'https://example.test/alexander-ab12');
  assert.equal(resolveProperShareUrl(undefined, '/c/alexander-ab12'), 'https://example.test/alexander-ab12');
});

test('no backend identifier must not create a guessed card link', () => {
  assert.equal(resolveProperShareUrl(), '');
  assert.equal(resolveProperShareUrl('https://old.example/'), '');
});
