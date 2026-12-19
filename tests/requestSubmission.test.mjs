import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const source = await readFile(new URL('../src/lib/requestSubmission/requestSubmission.ts', import.meta.url), 'utf8');
const { createSubmissionTracker } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
const store = () => { const data = new Map(); return { getItem: key => data.get(key) || null, setItem: (key, value) => data.set(key, value), values: () => [...data.values()] }; };
const payload = { city: 'Private address', client_id: '123', problem: 'Cooling' };
const photo = value => new File([value], 'photo.jpg', { type: 'image/jpeg', lastModified: 123 });

test('uncertain retry and browser-session restore reuse the exact key without persisting form data', async () => {
  const storage = store();
  const tracker = createSubmissionTracker('api:admin-1', storage);
  const first = await tracker.prepare(payload, [photo('private-photo')]);
  const retry = await tracker.prepare({ problem: 'Cooling', client_id: '123', city: 'Private address' }, [photo('private-photo')]);
  const restored = await createSubmissionTracker('api:admin-1', storage).prepare(payload, [photo('private-photo')]);
  assert.equal(retry.key, first.key); assert.equal(restored.key, first.key);
  const saved = storage.values().join('');
  for (const text of ['Private address', 'private-photo', 'client_id', 'photo.jpg']) assert.ok(!saved.includes(text));
});
test('changed fields or actual photo contents use a different intent', async () => {
  const tracker = createSubmissionTracker('api:admin-1', store());
  const first = await tracker.prepare(payload, [photo('abc')]);
  assert.notEqual((await tracker.prepare({ ...payload, city: 'Another address' }, [photo('abc')])).key, first.key);
  assert.notEqual((await tracker.prepare(payload, [photo('xyz')])).key, first.key);
});
test('known success clears the attempt so an intentional later request gets a new key', async () => {
  const storage = store(); const tracker = createSubmissionTracker('api:admin-1', storage);
  const first = await tracker.prepare(payload, []); first.confirm();
  assert.notEqual((await createSubmissionTracker('api:admin-1', storage).prepare(payload, [])).key, first.key);
});
test('accounts and API environments never reuse another scope’s attempt', async () => {
  const storage = store(); const first = await createSubmissionTracker('api:admin-1', storage).prepare(payload, []);
  assert.notEqual((await createSubmissionTracker('api:admin-2', storage).prepare(payload, [])).key, first.key);
  assert.notEqual((await createSubmissionTracker('other-api:admin-1', storage).prepare(payload, [])).key, first.key);
});
test('blocked or corrupt session storage does not prevent in-memory retry', async () => {
  const storage = { getItem: () => '{invalid', setItem: () => { throw new Error('blocked'); } };
  const tracker = createSubmissionTracker('api:admin-1', storage);
  const first = await tracker.prepare(payload, []);
  assert.equal((await tracker.prepare(payload, [])).key, first.key);
});
