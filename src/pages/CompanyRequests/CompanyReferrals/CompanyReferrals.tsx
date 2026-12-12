import { useCallback, useEffect, useMemo, useState } from 'react';
import { Add } from 'iconsax-react';
import { apiRequest } from '../../../config/api';
import { CustomTable } from '../../../components/CustomTable';
import { MutationDrawer } from '../../../components/MutationDrawer';
import type { ApiRow } from '../../../types';
import type { ScreenPageProps } from '../../../types/page';
import './company-referrals.css';

type Referral = { id: number; contact_name: string; contact_phone: string; device_description: string | null; request_details: string | null; status: string; created_at: string };
type ReferralResponse = { data: Referral[]; current_page: number; last_page: number; total: number };
type CompanyReferralsProps = Pick<ScreenPageProps, 'base' | 'token' | 'query'>;

export function CompanyReferrals(props: CompanyReferralsProps) {
  const { base, token, query } = props;
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<ReferralResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiRequest<ReferralResponse>(base, token, `/admin/company-portal/referrals?page=${page}`);
      setResult(response);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, [base, token, page]);

  const rows = useMemo<ApiRow[]>(() => (result?.data ?? []).map(item => ({
    _id: item.id,
    Client: item.contact_name,
    Téléphone: item.contact_phone,
    Appareil: item.device_description || 'À préciser',
    Description: item.request_details || 'À préciser avec le client',
    Statut: item.status === 'AWAITING_CLIENT' ? 'En attente du client' : item.status,
    Créée: new Date(item.created_at).toLocaleDateString('fr-DZ'),
  })).filter(row => Object.values(row).some(value => String(value).toLocaleLowerCase().includes(query.toLocaleLowerCase()))), [result, query]);

  const handleCreate = () => { setFormError(''); setCreating(true); };
  const handleClose = () => { if (!busy) setCreating(false); };
  const handleSubmit = async (values: Record<string, unknown>) => {
    setBusy(true);
    setFormError('');
    try {
      await apiRequest(base, token, '/admin/company-portal/referrals', {
        method: 'POST',
        body: JSON.stringify({
          contact_name: String(values.contact_name ?? '').trim(),
          contact_phone: String(values.contact_phone ?? '').trim(),
          device_description: String(values.device_description ?? '').trim() || null,
          request_details: String(values.request_details ?? '').trim() || null,
        }),
      });
      setCreating(false);
      setPage(1);
      await load();
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : 'Enregistrement impossible.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { void load(); }, [load]);

  return <section className="company-referrals" aria-label="Contacts hors garantie">
    <div className="company-referrals-heading"><div><h2>Contacts hors garantie</h2><p>Préparez la demande avec les coordonnées du client. Il devra vérifier et compléter les détails dans l’application avant qu’une réparation soit créée.</p></div><button className="button primary" type="button" onClick={handleCreate}><Add size={17} />Transmettre un client</button></div>
    <CustomTable columns={[{ key: 'Client', label: 'CLIENT' }, { key: 'Téléphone', label: 'TÉLÉPHONE' }, { key: 'Appareil', label: 'APPAREIL' }, { key: 'Description', label: 'DESCRIPTION' }, { key: 'Statut', label: 'STATUT', status: true }, { key: 'Créée', label: 'CRÉÉE LE' }]} rows={rows} total={result?.total ?? 0} loading={loading} error={error} onRefresh={load} rowClick={false} emptyMessage="Aucun contact hors garantie transmis." />
    {(result?.last_page ?? 1) > 1 && <nav className="company-referrals-pages" aria-label="Pages des contacts"><button type="button" disabled={loading || page <= 1} onClick={() => setPage(value => value - 1)}>Précédent</button><span>{page} / {result?.last_page}</span><button type="button" disabled={loading || page >= (result?.last_page ?? 1)} onClick={() => setPage(value => value + 1)}>Suivant</button></nav>}
    {creating && <MutationDrawer title="contact hors garantie" mode="create" fields={[{ name: 'contact_name', label: 'Nom du client', required: true, placeholder: 'Nom et prénom' }, { name: 'contact_phone', label: 'Numéro de téléphone', required: true, placeholder: '0770 00 00 00', help: 'Ce numéro servira à retrouver la demande lorsque le client ouvrira l’application.' }, { name: 'device_description', label: 'Appareil concerné', placeholder: 'Ex. Réfrigérateur Beko' }, { name: 'request_details', label: 'Motif ou demande', type: 'textarea', placeholder: 'Décrivez brièvement ce que le client souhaite.' }]} initialValues={{ contact_name: '', contact_phone: '', device_description: '', request_details: '' }} busy={busy} error={formError} onClose={handleClose} onSubmit={handleSubmit} />}
  </section>;
}
