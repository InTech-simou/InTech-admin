import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const source = await readFile(new URL('../src/pages/Requests/components/RequestDetails/history.ts', import.meta.url), 'utf8');
const { requestHistory } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);

test('uses the Laravel status_histories relation with real journey timestamps', () => {
  const events = [{status:'Assigned',changed_at:'2026-12-31T10:00:00Z'}, {status:'On the Way',changed_at:'2026-12-31T10:05:00Z'}, {status:'Arrived',changed_at:'2026-12-31T10:20:00Z'}];
  assert.deepEqual(requestHistory({status_histories:events},{}), events);
});
test('keeps compatibility with legacy responses and ignores empty or invalid relations', () => {
  const events = [{status:'Completed',created_at:'2026-12-31T11:00:00Z'}];
  assert.deepEqual(requestHistory({status_histories:[],status_history:events},{}), events);
  assert.deepEqual(requestHistory({status_histories:[null,4,[]]}, {history:events}), events);
  assert.deepEqual(requestHistory({}, {status_histories:events}), events);
  assert.deepEqual(requestHistory({}, {}), []);
});
