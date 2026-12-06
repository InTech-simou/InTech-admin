import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Monitor, People, TickCircle } from 'iconsax-react';
import { apiRequest } from '../../config/api';
import type { ScreenPageProps } from '../../types/page';
import './company-home.css';

type Overview = { total_requests: number; completed_requests: number; device_products: number; technicians: number; recent_requests: { id: number; sav_company_request?: { reference_code?: string; device_product?: { name_fr?: string } }; created_at?: string }[] };

export function CompanyHome(props: ScreenPageProps) {
  const { base, token, user } = props;
  const navigate = useNavigate();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try { const response = await apiRequest<{ data: Overview }>(base, token, '/admin/company-portal/overview'); setOverview(response.data); setError(''); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Chargement impossible.'); }
    finally { setLoading(false); }
  }, [base, token]);
  useEffect(() => { void load(); }, [load]);

  const cards = [
    { label: 'Demandes SAV', value: overview?.total_requests ?? 0, icon: Activity, path: '/company-requests' },
    { label: 'Réparations terminées', value: overview?.completed_requests ?? 0, icon: TickCircle, path: '/company-requests' },
    { label: 'Appareils', value: overview?.device_products ?? 0, icon: Monitor, path: '/company-devices' },
    { label: 'Techniciens liés', value: overview?.technicians ?? 0, icon: People, path: '/company-technicians' },
  ];
  return <section className="company-home">
    <div className="company-home-intro"><div><span>ESPACE ENTREPRISE</span><h2>Bonjour, {user.sav_company?.name || 'votre équipe'}</h2><p>Suivez votre activité SAV et les ressources liées à vos appareils.</p></div>{user.sav_company?.logo_url && <img src={user.sav_company.logo_url} alt="Logo de l’entreprise" />}</div>
    {error && <div className="api-error" role="alert">{error} <button type="button" onClick={() => void load()}>Réessayer</button></div>}
    {loading ? <p>Chargement du tableau de bord…</p> : <>
      <div className="company-home-stats">{cards.map(card => <button type="button" key={card.label} onClick={() => navigate(card.path)}><span className="company-home-stat-icon"><card.icon size={20} /></span><strong>{card.value}</strong><small>{card.label}</small></button>)}</div>
      <div className="company-home-recent"><div><h3>Demandes récentes</h3><button type="button" onClick={() => navigate('/company-requests')}>Voir toutes les demandes</button></div>
        {overview?.recent_requests.length ? <ul>{overview.recent_requests.map(request => <li key={request.id}><span><strong>{request.sav_company_request?.reference_code || `#${request.id}`}</strong><small>{request.sav_company_request?.device_product?.name_fr || 'Appareil SAV'}</small></span><small>{request.created_at ? new Date(request.created_at).toLocaleDateString('fr-DZ') : '—'}</small></li>)}</ul> : <p>Aucune demande SAV pour le moment.</p>}
      </div>
    </>}
  </section>;
}
