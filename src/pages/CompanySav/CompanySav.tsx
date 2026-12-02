import { useEffect, useState, type ChangeEvent } from 'react';
import { apiRequest } from '../../config/api';
import type { ScreenPageProps } from '../../types/page';
import './company-sav.css';

type Company = { id: number; name: string };
type Placement = {
  id: number;
  shop_name: string;
  shop_phone_number: string;
  placed_at: string;
  device: { brand: string; model_number: string; serial_number: string };
  coverage: { is_enabled: boolean; status: string };
};

const statusLabels: Record<string, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspendue',
  CONVENTION_ENDED: 'Convention terminée',
  PRE_ACTIVATION: 'En attente',
  NO_COVERAGE: 'À vérifier',
};

export function CompanySav(props: ScreenPageProps) {
  const { base, token, query } = props;
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyId, setCompanyId] = useState<number | null>(null);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const loadCompanies = async () => {
      try {
        const result = await apiRequest<{ data: Company[] }>(base, token, '/admin/sav-companies');
        if (!active) return;
        setCompanies(result.data);
        setCompanyId(current => current ?? result.data[0]?.id ?? null);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'Chargement impossible.');
      }
    };
    void loadCompanies();
    return () => { active = false; };
  }, [base, token]);

  useEffect(() => {
    let active = true;
    if (companyId === null) { setPlacements([]); setLoading(false); return; }
    setLoading(true);
    const loadPlacements = async () => {
      try {
        const result = await apiRequest<{ data: Placement[] }>(base, token, `/admin/sav-companies/${companyId}/device-placements`);
        if (active) { setPlacements(result.data); setError(null); }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'Chargement impossible.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadPlacements();
    return () => { active = false; };
  }, [base, token, companyId]);

  const handleCompanyChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setCompanyId(Number(event.target.value));
  };

  const handleToggle = async (placement: Placement) => {
    if (companyId === null || busyId !== null || placement.coverage.status === 'NO_COVERAGE') return;
    setBusyId(placement.id);
    setError(null);
    try {
      const result = await apiRequest<{ data: Placement['coverage'] }>(base, token,
        `/admin/sav-companies/${companyId}/device-sales/${placement.id}/coverage`, {
          method: 'PATCH',
          body: JSON.stringify({ is_enabled: !placement.coverage.is_enabled }),
        });
      setPlacements(current => current.map(item => item.id === placement.id
        ? { ...item, coverage: result.data } : item));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Modification impossible.');
    } finally {
      setBusyId(null);
    }
  };

  const visible = placements.filter(item => [item.shop_name, item.device.brand, item.device.model_number, item.device.serial_number]
    .join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase()));

  return (
    <section className="company-sav">
      <div className="company-sav-toolbar">
        <div>
          <h2>Appareils placés en magasin</h2>
          <p>La couverture SAV commence dès le placement. La convention de l’entreprise reste nécessaire.</p>
        </div>
        <label className="company-sav-selector">Entreprise
          <select value={companyId ?? ''} onChange={handleCompanyChange} disabled={companies.length === 0}>
            {companies.map(company => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
        </label>
      </div>
      {error && <div className="company-sav-error" role="alert">{error}</div>}
      {loading ? <p>Chargement des appareils…</p> : visible.length === 0 ? <p>Aucun appareil placé pour cette entreprise.</p> : (
        <div className="company-sav-table-wrap">
          <table className="company-sav-table">
            <thead><tr><th>Appareil</th><th>Magasin</th><th>Placement</th><th>Couverture SAV</th><th>Action</th></tr></thead>
            <tbody>{visible.map(item => <tr key={item.id}>
              <td><strong>{item.device.brand} {item.device.model_number}</strong><small>N° série : {item.device.serial_number}</small></td>
              <td><strong>{item.shop_name}</strong><small>{item.shop_phone_number}</small></td>
              <td>{new Date(item.placed_at).toLocaleDateString('fr-DZ')}</td>
              <td><span className={`company-sav-status ${item.coverage.status === 'ACTIVE' ? 'is-active' : ''}`}>{statusLabels[item.coverage.status] ?? item.coverage.status}</span></td>
              <td><button type="button" onClick={() => void handleToggle(item)} disabled={busyId !== null || item.coverage.status === 'NO_COVERAGE' || item.coverage.status === 'CONVENTION_ENDED'}>
                {busyId === item.id ? 'Enregistrement…' : item.coverage.is_enabled ? 'Suspendre' : 'Réactiver'}
              </button></td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
