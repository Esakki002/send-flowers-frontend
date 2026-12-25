import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/utils/paymentRecovery.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
});
const { retryPaymentVerification, PaymentPendingError, loadPendingPayment, storePendingPayment }
  = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const pending = () => Response.json({detail:'Payment authorized; awaiting capture. Retry verification without paying again.'},{status:409});
const success = () => Response.json({success:true,cardId:'fixture-card',shareUrl:'https://example.test/fixture-card'});
const noWait = async () => {};

test('captured result after authorization-pending retries same request', async () => {
  let attempts = 0;
  const result = await retryPaymentVerification(async () => ++attempts < 3 ? pending() : success(), noWait);
  assert.equal(attempts, 3);
  assert.equal(result.cardId, 'fixture-card');
});
test('temporary server fault and network loss do not create a new order', async () => {
  let attempts = 0;
  const result = await retryPaymentVerification(async () => {
    attempts++;
    if (attempts === 1) throw new Error('offline');
    if (attempts === 2) return Response.json({}, {status:503});
    return success();
  }, noWait);
  assert.equal(attempts, 3);
  assert.equal(result.success, true);
});
test('unconfirmed payment remains pending after bounded tries', async () => {
  let attempts = 0;
  await assert.rejects(retryPaymentVerification(async () => { attempts++; return pending(); }, noWait), PaymentPendingError);
  assert.equal(attempts, 4);
});
test('invalid signature/other conflicts never retried', async () => {
  for (const status of [400,403,409]) {
    let attempts = 0;
    await assert.rejects(retryPaymentVerification(async () => {
      attempts++;
      return Response.json({detail:'Invalid order.'},{status});
    }, noWait), /Invalid order/);
    assert.equal(attempts, 1);
  }
});
test('rate limited request waits for manual retry', async () => {
  let attempts = 0;
  await assert.rejects(retryPaymentVerification(async () => {
    attempts++;
    return Response.json({}, {status:429});
  }, noWait), PaymentPendingError);
  assert.equal(attempts, 1);
});
test('only order and recovery token are persisted', () => {
  let value = null;
  globalThis.localStorage = {
    setItem(key, data) { value = data; },
    getItem() { return value; },
    removeItem() { value = null; }
  };
  storePendingPayment({orderId:'order_fixture',recoveryToken:'fixture-token-that-is-long-enough'});
  assert.deepEqual(loadPendingPayment(), {orderId:'order_fixture',recoveryToken:'fixture-token-that-is-long-enough'});
  storePendingPayment(null);
  assert.equal(loadPendingPayment(), null);
});
