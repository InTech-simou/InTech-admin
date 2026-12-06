import { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, CloseCircle, Profile2User, TickCircle, Warning2 } from 'iconsax-react';
import { apiRequest } from '../../../config/api';
import type { Company } from '../types';

type Technician = {
  id: number;
  sav_company_id: number | null;
  sav_companies?: { id: number; name: string }[];
  active_domicile_count?: number;
  active_ac_count?: number;
  active_sav_count?: number;
  user?: { first_name?: string; last_name?: string; phone_number?: string };
};

type Props = {
  base: string;
  token: string | null;
  company?: Pick<Company, 'id' | 'name'>;
  technician?: { id: number; name: string; companyId?: number };
  onClose: () => void;
  onChanged: () => void;
};

const nameOf = (technician: Technician) => [technician.user?.first_name, technician.user?.last_name].filter(Boolean).join(' ') || `Technicien #${technician.id}`;
const activeCount = (technician: Technician) => (technician.active_domicile_count ?? 0) + (technician.active_ac_count ?? 0) + (technician.active_sav_count ?? 0);
const messageOf = (reason: unknown) => reason instanceof Error ? reason.message : 'Action impossible.';

export function CompanyTechnicianLinkDrawer(props: Props) {
  const { base, token, company, technician, onClose, onChanged } = props;
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyId, setCompanyId] = useState(company?.id ?? technician?.companyId ?? 0);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(technician?.id ?? null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isLinked = (item: Technician) => item.sav_companies?.length
    ? item.sav_companies.some(link => link.id === companyId)
    : item.sav_company_id === companyId;
  const hasLinks = (item: Technician) => Boolean(item.sav_companies?.length || item.sav_company_id);
  const cannotLink = (item: Technician) => !hasLinks(item) && activeCount(item) > 0;
  const linked = useMemo(() => technicians.filter(isLinked), [technicians, companyId]);
  const available = useMemo(() => technicians.filter(item => !isLinked(item)), [technicians, companyId]);
  const chosen = technicians.find(item => item.id === selectedId);

  const loadTechnicians = useCallback(async () => {
    if (!companyId) { setTechnicians([]); return; }
    setLoading(true); setError('');
    try {
      const response = await apiRequest<{ technicians: Technician[] }>(base, token, `/admin/sav-companies/${companyId}/technicians`);
      setTechnicians(response.technicians);
    } catch (reason) { setError(messageOf(reason)); }
    finally { setLoading(false); }
  }, [base, token, companyId]);

  useEffect(() => { void loadTechnicians(); }, [loadTechnicians]);
  useEffect(() => {
    if (company) return;
    void apiRequest<{ data: Company[] }>(base, token, '/admin/sav-companies')
      .then(response => setCompanies(response.data))
      .catch(reason => setError(messageOf(reason)));
  }, [base, token, company]);

  const handleCompanyChange = (id: number) => { setCompanyId(id); setSelectedId(technician?.id ?? null); };
  const handleLink = async () => {
    if (!companyId || !chosen || isLinked(chosen) || cannotLink(chosen)) return;
    setBusy(true); setError('');
    try {
      await apiRequest(base, token, `/admin/sav-companies/${companyId}/technicians`, { method: 'POST', body: JSON.stringify({ technician_id: chosen.id }) });
      await loadTechnicians(); onChanged();
    } catch (reason) { setError(messageOf(reason)); }
    finally { setBusy(false); }
  };
  const handleUnlink = async (id: number) => {
    setBusy(true); setError('');
    try {
      await apiRequest(base, token, `/admin/sav-companies/${companyId}/technicians/${id}`, { method: 'DELETE' });
      await loadTechnicians(); onChanged();
    } catch (reason) { setError(messageOf(reason)); }
    finally { setBusy(false); }
  };

  return <div className="mutation-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
    <section className="mutation-drawer company-technician-drawer" role="dialog" aria-modal="true" aria-label="Gérer les techniciens d’entreprise">
      <div className="mutation-head"><div><span className="eyebrow">SAV ENTREPRISES</span><h2>{technician ? 'Lier un technicien à une entreprise' : `Techniciens de ${company?.name}`}</h2></div><button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><CloseCircle size={19} /></button></div>
      <div className="company-technician-drawer-body">
        {technician && <div className="company-technician-identity"><Profile2User size={20} /><strong>{technician.name}</strong></div>}
        {!company && <label className="company-technician-field">Entreprise<select value={companyId} onChange={event => handleCompanyChange(Number(event.target.value))}><option value={0}>Choisir une entreprise</option>{companies.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
        {companyId > 0 && <>
          <p className="company-technician-help">Un technicien peut être lié à plusieurs entreprises. Il reçoit uniquement les demandes SAV des entreprises auxquelles il est lié. Pour une première liaison, ses réparations INTECH en cours doivent être terminées ou réassignées.</p>
          {loading ? <p className="company-technician-help">Chargement des techniciens…</p> : <>
            {linked.length > 0 && <div className="company-technician-section"><h3>Déjà liés · {linked.length}</h3>{linked.map(item => <div className="company-technician-row" key={item.id}><Profile2User size={18} /><span><strong>{nameOf(item)}</strong><small>{item.user?.phone_number || `#${item.id}`}</small></span><button type="button" className="button subtle" disabled={busy} onClick={() => void handleUnlink(item.id)}>Retirer</button></div>)}</div>}
            {technician && !chosen && <div className="company-technician-warning"><Warning2 size={18} /><span>Ce profil ne peut pas être lié ici. Il doit être approuvé, actif et de type technicien partenaire.</span></div>}
            {chosen && !isLinked(chosen) && cannotLink(chosen) && <div className="company-technician-warning"><Briefcase size={18} /><span>{activeCount(chosen)} réparation(s) en cours. Terminez ou réassignez ces demandes avant la première liaison.</span></div>}
            {technician && chosen && <p className="company-technician-help">Entreprises liées : {chosen.sav_companies?.map(item => item.name).join(', ') || 'Aucune'}</p>}
            {!technician && <div className="company-technician-section"><h3>Techniciens à ajouter</h3>{available.length ? <div className="company-technician-list">{available.map(item => <button type="button" className={`company-technician-choice ${selectedId === item.id ? 'is-selected' : ''}`} key={item.id} disabled={busy || cannotLink(item)} onClick={() => setSelectedId(item.id)}><Profile2User size={18} /><span><strong>{nameOf(item)}</strong><small>{cannotLink(item) ? `${activeCount(item)} réparation(s) en cours · à terminer avant la première liaison` : item.sav_companies?.length ? `Déjà lié à ${item.sav_companies.map(link => link.name).join(', ')}` : item.user?.phone_number || `#${item.id}`}</small></span>{selectedId === item.id && <TickCircle size={18} />}</button>)}</div> : <p className="company-technician-help">Aucun technicien partenaire à ajouter.</p>}</div>}
          </>}
        </>}
        {error && <p className="technician-kpi-error" role="alert">{error}</p>}
      </div>
      <div className="mutation-actions"><button type="button" className="button subtle" onClick={onClose} disabled={busy}>Fermer</button><button type="button" className="button primary" onClick={() => void handleLink()} disabled={busy || loading || !companyId || !chosen || isLinked(chosen) || cannotLink(chosen)}>{busy ? 'Enregistrement…' : 'Lier à l’entreprise'}</button></div>
    </section>
  </div>;
}
