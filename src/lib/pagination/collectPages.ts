type Page = Record<string, unknown> & { meta?: { current_page?: number; last_page?: number; total?: number } };
type RecordItem = Record<string, unknown>;

/** Collect only pages from the supplied authorized endpoint. Never follow response-provided URLs. */
export async function collectPages<T extends Page>(path: string, listKey: string, fetchPage: (path: string) => Promise<T>): Promise<T> {
  const first = await fetchPage(path);
  if (!Array.isArray(first[listKey])) throw new Error('La liste reçue est invalide. Actualisez cette page.');
  const rows = [...first[listKey] as RecordItem[]];
  const lastPage = first.meta?.last_page ?? 1;
  if (!Number.isSafeInteger(lastPage) || lastPage < 1 || lastPage > 10000) throw new Error('Pagination invalide. Actualisez cette page.');
  const expected = first.meta?.total;
  const [endpoint, query = ''] = path.split('?');
  for (let page = 2; page <= lastPage; page++) {
    const params = new URLSearchParams(query);
    params.set('page', String(page));
    const result = await fetchPage(`${endpoint}?${params}`);
    if (!Array.isArray(result[listKey]) || result.meta?.current_page !== page || result.meta?.last_page !== lastPage || result.meta?.total !== expected) {
      throw new Error('Les données ont changé pendant le chargement. Actualisez pour obtenir la liste complète.');
    }
    rows.push(...result[listKey] as RecordItem[]);
  }
  const ids = rows.map(row => row.id).filter(id => id != null);
  if (new Set(ids).size !== ids.length || expected != null && rows.length !== expected) {
    throw new Error('La liste complète n’a pas pu être chargée. Actualisez avant de filtrer ou exporter.');
  }
  return { ...first, [listKey]: rows, meta: { ...first.meta, loaded_all: true, total: expected ?? rows.length } };
}
