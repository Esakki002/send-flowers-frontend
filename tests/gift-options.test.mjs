import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
const source = await readFile(new URL('../src/utils/giftOptions.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const u = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('local date/time becomes a UTC instant and validates the future bounds', () => {
  const now = new Date('2026-12-25T01:00:00Z').getTime();
  const future = new Date(now + 2*60*60*1000);
  assert.equal(u.unlockDateToIso(u.localDateTimeValue(future), now), future.toISOString());
  assert.throws(() => u.unlockDateToIso(u.localDateTimeValue(new Date(now)),now));
  assert.throws(() => u.unlockDateToIso(u.localDateTimeValue(new Date(now+366*86400000)),now));
  assert.throws(() => u.unlockDateToIso('2026-02-30T12:00',now));
  assert.throws(() => u.unlockDateToIso('',now));
});
test('JPEG byte count uses decoded size, rejects other formats and malformed base64', () => {
  assert.equal(u.decodedJpegBytes('data:image/jpeg;base64,YQ=='),1);
  assert.equal(u.decodedJpegBytes('data:image/jpeg;base64,YWI='),2);
  assert.equal(u.decodedJpegBytes('data:image/jpeg;base64,YWJj'),3);
  assert.equal(u.decodedJpegBytes('data:image/png;base64,YQ=='),Infinity);
  assert.equal(u.decodedJpegBytes('data:image/jpeg;base64,abcd$=!'),Infinity);
  assert.equal(u.MAX_PHOTO_BYTES,100000);
});
