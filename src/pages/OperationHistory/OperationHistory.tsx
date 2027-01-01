import { useEffect, useRef, useState } from 'react';
import { CustomTable } from '../../components/CustomTable';
import { TableFilters, type FilterField, type FilterValues } from '../../components/TableFilters';
import { apiRequest } from '../../config/api';
import type { ApiRow } from '../../types';
import type { ScreenPageProps } from '../../types/page';

type Operation = { id: number; operation_id: string; actor_id: number | null; actor_type: string | null; method: string; route: string; resource_ids: Record<string, unknown>; status: number; duration_ms: number; created_at: string };
type Page = { data: Operation[]; current_page: number; last_page: number; total: number };
type HistoryState = { scope: string; items: Operation[]; page: number; last: number; total: number; snapshot?: number };
const fields: FilterField[] = [
  { key: 'method', label: 'Opération', options: ['POST', 'PATCH', 'PUT', 'DELETE', 'GET'].map(value => ({ value, label: value })), value: () => '' },
  { key: 'result', label: 'Résultat', options: [{ value: 'success', label: 'Réussite' }, { value: 'error', label: 'Erreur ou refus' }], value: () => '' },
  { key: 'actor_id', label: 'Identifiant du compte', type: 'minimum', value: () => '' },
  { key: 'from', label: 'Depuis le', type: 'date-from', value: () => '' },
  { key: 'to', label: 'Jusqu’au', type: 'date-to', value: () => '' },
];
const columns = [
  { key: 'Date', label: 'DATE' }, { key: 'Compte', label: 'COMPTE' },
  { key: 'Opération', label: 'OPÉRATION' }, { key: 'Route', label: 'ROUTE API' },
  { key: 'Dossiers', label: 'DOSSIERS' }, { key: 'Résultat', label: 'RÉSULTAT' },
  { key: 'Durée', label: 'DURÉE' }, { key: 'Suivi', label: 'ID DE SUIVI' },
];

export function OperationHistory(props: ScreenPageProps) {
  const { base, token, query } = props;
  const [filters, setFilters] = useState<FilterValues>({});
  const [history, setHistory] = useState<HistoryState | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const requestVersion = useRef(0);
  const scope = JSON.stringify([base, token, query.trim(), filters]);
  const current = history?.scope === scope ? history : null;
  const rows: ApiRow[] = (current?.items || []).map(item => ({
    _id: item.id, Date: new Date(item.created_at).toLocaleString('fr-DZ', { timeZone: 'Africa/Algiers' }),
    Compte: item.actor_id ? `#${item.actor_id} · ${item.actor_type || 'compte'}` : 'Non authentifié',
    Opération: item.method, Route: item.route || '—',
    Dossiers: Object.entries(item.resource_ids || {}).map(([key, value]) => `${key}: ${value}`).join(', ') || '—',
    Résultat: `${item.status < 400 ? 'Réussite' : 'Erreur / refus'} · ${item.status}`,
    Durée: `${item.duration_ms} ms`, Suivi: item.operation_id,
  }));
  const load = async (append = false) => {
    controller.current?.abort();
    const abort = new AbortController(); controller.current = abort;
    const version = ++requestVersion.current;
    setBusy(true); setError('');
    try {
      const params = new URLSearchParams({ per_page: '100', page: String(append && current ? current.page + 1 : 1) });
      if (query.trim()) params.set('search', query.trim());
      Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
      if (append && current?.snapshot) params.set('max_id', String(current.snapshot));
      const result = await apiRequest<Page>(base, token, `/admin/operation-history?${params}`, { signal: abort.signal });
      if (version !== requestVersion.current || abort.signal.aborted) return;
      setHistory({ scope, items: append && current ? [...current.items, ...result.data] : result.data, page: result.current_page, last: result.last_page, total: result.total, snapshot: append ? current?.snapshot : result.data[0]?.id });
    } catch (reason) {
      if (version === requestVersion.current && !abort.signal.aborted) setError(reason instanceof Error ? reason.message : 'Historique indisponible.');
    } finally { if (version === requestVersion.current) setBusy(false); }
  };
  const handleRefresh = () => setReload(value => value + 1);
  const handleMore = () => { if (!busy) void load(true); };
  const handleApply = (values: FilterValues) => setFilters(values);
  useEffect(() => {
    void load();
    return () => { controller.current?.abort(); requestVersion.current += 1; };
  }, [scope, reload]);

  return <>
    <p className="table-filter-help">Opérations enregistrées à partir de l’activation de cet historique. Les consultations réussies ne sont pas journalisées. Les valeurs des formulaires et les mots de passe ne sont pas conservés ici.</p>
    <CustomTable columns={columns} rows={rows} total={current?.total || 0} allRowsLoaded={!!current && current.page === current.last} rowClick={false}
      loading={busy} error={error} onRefresh={handleRefresh} emptyMessage="Aucune opération pour ces critères."
      toolbarActions={<TableFilters rows={[]} fields={fields} values={filters} onApply={handleApply} serverSide />} />
    {current && current.page < current.last && <div className="mutation-actions"><span>{current.items.length} sur {current.total} opérations chargées. L’export contient les lignes chargées.</span><button className="button subtle" disabled={busy} onClick={handleMore}>Charger 100 opérations supplémentaires</button></div>}
  </>;
}
