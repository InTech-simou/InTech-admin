import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const load = async path => import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(await readFile(new URL(path, import.meta.url), 'utf8'))).toString('base64')}`);
const { collectPages } = await load('../src/lib/pagination/collectPages.ts');
const { filterRows } = await load('../src/components/TableFilters/filterRows.ts');
const records = Array.from({ length: 205 }, (_, index) => ({ id: index + 1, group: index >= 200 ? 'last-page' : 'earlier' }));
const pageReply = page => ({ data: records.slice((page - 1) * 100, page * 100), meta: { current_page: page, last_page: 3, total: 205 } });

test('collects every page, so filters include records after the first hundred', async () => {
  const paths = [];
  const result = await collectPages('/admin/clients?per_page=100&search=Test', 'data', async path => {
    paths.push(path);
    return pageReply(Number(new URL(path, 'https://test.invalid').searchParams.get('page') || 1));
  });
  assert.equal(result.data.length, 205);
  assert.equal(result.meta.loaded_all, true);
  assert.equal(filterRows(result.data, [{ key: 'group', value: row => row.group }], { group: 'last-page' }).length, 5);
  assert.deepEqual(paths, ['/admin/clients?per_page=100&search=Test', '/admin/clients?per_page=100&search=Test&page=2', '/admin/clients?per_page=100&search=Test&page=3']);
});
test('fails instead of returning a partial dataset when a later page fails', async () => {
  let call = 0;
  await assert.rejects(collectPages('/admin/clients', 'data', async () => { if (++call === 2) throw new Error('Unavailable'); return pageReply(1); }), /Unavailable/);
});
test('rejects duplicates caused by a moving page boundary', async () => {
  let call = 0;
  await assert.rejects(collectPages('/admin/clients', 'data', async () => { const reply = pageReply(++call); if (call === 2) reply.data[0] = records[99]; return reply; }), /liste complète/);
});
test('rejects changed totals and never follows server-supplied pagination URLs', async () => {
  const paths = [];
  await assert.rejects(collectPages('/admin/company-portal/requests', 'data', async path => {
    paths.push(path);
    return { ...pageReply(paths.length), meta: { ...pageReply(paths.length).meta, total: paths.length === 1 ? 205 : 206 }, next_page_url: 'https://other.invalid/admin/requests' };
  }), /données ont changé/);
  assert.equal(paths[1], '/admin/company-portal/requests?page=2');
});
test('supports non-paginated catalogs and empty datasets', async () => {
  const result = await collectPages('/admin/catalog', 'data', async () => ({ data: [] }));
  assert.equal(result.meta.loaded_all, true);
  assert.equal(result.data.length, 0);
});
