import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const source = await readFile(new URL('../src/pages/Requests/components/RequestDetails/RequestExtraCharges/model.ts', import.meta.url), 'utf8');
const { readExtraCharges, chargePhotoUrl, chargeReasonLabel, chargeAmountLabel, chargeApproval } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);

test('current charges retain their own photo, amount and approval state', () => {
  const rows = readExtraCharges([{ id: 1, description: 'Produit', reason: 'product', amount: '500.00', photo_url: 'https://api.intechome.com/storage/a.jpg', approval_status: 'accepted', is_current: true }, { id: 2, amount: 200, photo_path: 'b.jpg', is_current: true }, { id: 3, is_current: false }, null]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].photo_url, 'https://api.intechome.com/storage/a.jpg');
  assert.equal(rows[1].photo_path, 'b.jpg');
  assert.equal(chargeApproval(rows[0].approval_status).label, 'Accepté');
  assert.deepEqual(readExtraCharges(null), []);
});
test('relative photos resolve against API origin rather than the dashboard or API prefix', () => {
  for (const photo_path of ['extra-charges/a.jpg', '/storage/extra-charges/a.jpg', 'storage/extra-charges/a.jpg']) {
    assert.equal(chargePhotoUrl('https://api.intechome.com/api', { photo_path }), 'https://api.intechome.com/storage/extra-charges/a.jpg');
  }
  assert.equal(chargePhotoUrl('http://127.0.0.1:8000', { photo_url: 'http://127.0.0.1:8000/storage/a.jpg' }), 'http://127.0.0.1:8000/storage/a.jpg');
});
test('missing and unsafe photo links are not rendered as active image links', () => {
  for (const photo_url of [null, '', 'javascript:alert(1)', 'data:image/svg+xml,test', '//outside.example/a.jpg']) assert.equal(chargePhotoUrl('https://api.intechome.com', { photo_url }), null);
  assert.equal(chargePhotoUrl('invalid', { photo_path: 'a.jpg' }), null);
});
test('human labels handle every charge type, status and missing or zero amounts', () => {
  for (const reason of ['part', 'product', 'extra_travel', 'labor', 'other']) assert.notEqual(chargeReasonLabel(reason), reason);
  assert.equal(chargeReasonLabel('future_code'), 'Autre frais');
  assert.equal(chargeApproval('pending').label, 'En attente');
  assert.equal(chargeApproval('rejected').label, 'Refusé');
  assert.equal(chargeAmountLabel(0), '0 DA');
  assert.equal(chargeAmountLabel('invalid'), 'Montant non renseigné');
});
