import { useCallback, useEffect, useMemo, useState } from 'react';
import { Add, Profile2User as Users, Trash } from 'iconsax-react';
import { apiRequest } from '../../../config/api';

type Technician = { id: number; sav_company_id: number | null; user?: { first_name?: string; last_name?: string; phone_number?: string } };
type Props = { base: string; token: string | null; companyId: number; companyName: string };

export function CompanySavTechnicians(props: Props) {
  const { base, token, companyId, companyName } = props;
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const linked = useMemo(() => technicians.filter(item => item.sav_company_id === companyId), [technicians, companyId]);
  const available = useMemo(() => technicians.filter(item => !item.sav_company_id), [technicians]);
  const name = (item: Technician) => [item.user?.first_name, item.user?.last_name].filter(Boolean).join(' ') || `Technicien #${item.id}`;
  const load = useCallback(async () => {
    try {
      const result = await apiRequest<{ technicians: Technician[] }>(base, token, `/admin/sav-companies/${companyId}/technicians`);
      setTechnicians(result.technicians); setError('');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Impossible de charger les techniciens.'); }
  }, [base, token, companyId]);
  useEffect(() => { void load(); }, [load]);
  const handleLink = async () => {
    if (!selected) return;
    setBusy(true); setError('');
    try {
      await apiRequest(base, token, `/admin/sav-companies/${companyId}/technicians`, { method: 'POST', body: JSON.stringify({ technician_id: Number(selected) }) });
      setSelected(''); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Association impossible.'); }
    finally { setBusy(false); }
  };
  const handleUnlink = async (id: number) => {
    setBusy(true); setError('');
    try {
      await apiRequest(base, token, `/admin/sav-companies/${companyId}/technicians/${id}`, { method: 'DELETE' });
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Retrait impossible.'); }
    finally { setBusy(false); }
  };

  return <section className="technician-profile-section">
    <div className="company-sav-section-title"><h4><Users size={16} /> Techniciens de {companyName}</h4><span>{linked.length} lié{linked.length > 1 ? 's' : ''}</span></div>
    <p className="company-sav-section-help">Ces techniciens reçoivent uniquement les demandes SAV de cette entreprise. Créez et approuvez d’abord leur profil dans Techniciens.</p>
    {linked.length ? <div className="company-sav-device-list">{linked.map(item => <div className="company-sav-device-row" key={item.id}><div className="company-sav-device-photo"><Users size={20} /></div><div><strong>{name(item)}</strong><small>{item.user?.phone_number || `#${item.id}`}</small></div><button type="button" className="icon-button" aria-label={`Retirer ${name(item)}`} disabled={busy} onClick={() => handleUnlink(item.id)}><Trash size={17} /></button></div>)}</div> : <p className="company-sav-empty">Aucun technicien lié.</p>}
    <div className="company-sav-technician-add"><select aria-label="Technicien à lier" value={selected} onChange={event => setSelected(event.target.value)}><option value="">Choisir un technicien approuvé</option>{available.map(item => <option key={item.id} value={item.id}>{name(item)} · {item.user?.phone_number}</option>)}</select><button type="button" className="company-sav-section-action" disabled={!selected || busy} onClick={handleLink}><Add size={15} /> Lier</button></div>
    {error && <p className="technician-kpi-error" role="alert">{error}</p>}
  </section>;
}
