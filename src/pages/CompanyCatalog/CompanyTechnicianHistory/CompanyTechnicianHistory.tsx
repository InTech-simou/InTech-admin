import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../../config/api';
import { CustomTable } from '../../../components/CustomTable';
import type { ApiRow } from '../../../types';
import './company-technician-history.css';

type LinkEvent = {
  id: number;
  technician_id: number;
  performed_by_user_id: number | null;
  action: 'linked' | 'unlinked';
  created_at: string;
  technician_first_name: string | null;
  technician_last_name: string | null;
  actor_first_name: string | null;
  actor_last_name: string | null;
};

type CompanyTechnicianHistoryProps = { base: string; token: string; query: string };
type HistoryResponse = { data: LinkEvent[]; current_page: number; last_page: number; total: number };

export function CompanyTechnicianHistory(props: CompanyTechnicianHistoryProps) {
  const { base, token, query } = props;
  const [page, setPage] = useState(1);
  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiRequest<HistoryResponse>(base, token, `/admin/company-portal/technician-events?page=${page}`);
      setHistory(result);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Historique indisponible.');
    } finally {
      setLoading(false);
    }
  }, [base, token, page]);

  const rows = useMemo<ApiRow[]>(() => (history?.data ?? []).map(event => {
    const technician = [event.technician_first_name, event.technician_last_name].filter(Boolean).join(' ') || `#${event.technician_id}`;
    const actor = [event.actor_first_name, event.actor_last_name].filter(Boolean).join(' ') || (event.performed_by_user_id ? `#${event.performed_by_user_id}` : 'Compte supprimé');
    return {
      _id: event.id,
      Date: new Date(event.created_at).toLocaleString('fr-DZ'),
      Technicien: technician,
      Action: event.action === 'linked' ? 'Lié à l’entreprise' : 'Retiré de l’entreprise',
      'Effectué par': actor,
    };
  }).filter(row => Object.values(row).some(value => String(value).toLocaleLowerCase().includes(query.toLocaleLowerCase()))), [history, query]);

  useEffect(() => { void load(); }, [load]);

  return <section className="company-technician-history" aria-label="Historique des techniciens">
    <h2>Historique des techniciens</h2>
    <p>Qui a lié ou retiré un technicien de votre entreprise.</p>
    <CustomTable columns={[{ key: 'Date', label: 'DATE' }, { key: 'Technicien', label: 'TECHNICIEN' }, { key: 'Action', label: 'ACTION' }, { key: 'Effectué par', label: 'EFFECTUÉ PAR' }]} rows={rows} total={history?.total ?? 0} loading={loading} error={error} onRefresh={load} rowClick={false} emptyMessage="Aucune modification enregistrée pour le moment." />
    {(history?.last_page ?? 1) > 1 && <div className="company-history-pagination">
      <button type="button" disabled={loading || page <= 1} onClick={() => setPage(value => value - 1)}>Précédent</button>
      <span>Page {page} / {history?.last_page}</span>
      <button type="button" disabled={loading || page >= (history?.last_page ?? 1)} onClick={() => setPage(value => value + 1)}>Suivant</button>
    </div>}
  </section>;
}
