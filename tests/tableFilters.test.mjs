import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const source = await readFile(new URL('../src/components/TableFilters/filterRows.ts', import.meta.url), 'utf8');
const { filterRows } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
const rows = [{ id: 1, status: 'Pending', companies: ['Hamoud', 'Beko'], date: '2026-12-16T09:00:00', rating: 4 }, { id: 2, status: 'Completed', companies: ['Beko'], date: '2026-12-15T09:00:00', rating: 5 }, { id: 3, status: 'Pending', companies: [], date: '', rating: null }];
const fields = [{ key: 'state', value: row => row.status }, { key: 'company', value: row => row.companies }, { key: 'from', type: 'date-from', value: row => row.date }, { key: 'to', type: 'date-to', value: row => row.date }, { key: 'rating', type: 'minimum', value: row => row.rating }];
test('filters combine with AND and match a technician linked to several companies', () => {
  assert.deepEqual(filterRows(rows, fields, {state:'Pending',company:'Beko'}).map(row => row.id), [1]);
  assert.deepEqual(filterRows(rows, fields, {}).map(row => row.id), [1,2,3]);
});
test('date boundaries include the full selected day and exclude missing dates', () => {
  assert.deepEqual(filterRows(rows, fields, {from:'2026-12-16',to:'2026-12-16'}).map(row => row.id), [1]);
});
test('minimum rating excludes unknown ratings', () => {
  assert.deepEqual(filterRows(rows, fields, {rating:'4.5'}).map(row => row.id), [2]);
});
