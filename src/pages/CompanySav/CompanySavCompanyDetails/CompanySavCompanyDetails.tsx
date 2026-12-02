import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../../config/api';
import { CustomTable } from '../../../components/CustomTable';
import { MutationDrawer, type MutationField } from '../../../components/MutationDrawer';
import { showToast } from '../../../components/ToastCenter/ToastCenter';
import type { ApiRow } from '../../../types';
import type { Company, CompanyDeviceChoice, Convention } from '../types';

type Props = { base: string; token: string | null; company: Company; onBack: () => void };
type Editor = 'company' | 'convention' | 'device-create' | 'device-edit';
const today = () => new Date().toISOString().slice(0, 10);
const errorLabel = (reason: unknown) => reason instanceof Error ? reason.message : 'Action impossible.';
const dateLabel = (value: string | null) => value ? new Date(value).toLocaleDateString('fr-DZ') : '—';

export function CompanySavCompanyDetails(props: Props) {
  const { base, token, company, onBack } = props;
  const [devices, setDevices] = useState<CompanyDeviceChoice[]>([]);
  const [conventions, setConventions] = useState<Convention[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<number | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [companyName, setCompanyName] = useState(company.name);
  const activeConvention = conventions.find(item => item.is_in_force);
  const selectedDevice = devices.find(item => item.id === selectedDeviceId);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const [catalog, agreements] = await Promise.all([
        apiRequest<{ data: CompanyDeviceChoice[] }>(base, token, `/admin/sav-companies/${company.id}/device-products`),
        apiRequest<{ data: Convention[] }>(base, token, `/admin/sav-companies/${company.id}/conventions`),
      ]);
      setDevices(catalog.data); setConventions(agreements.data); setError('');
    } catch (reason) { setError(errorLabel(reason)); }
    finally { setLoading(false); }
  }, [base, token, company.id]);
  useEffect(() => { void loadDetails(); }, [loadDetails]);

  const rows = useMemo<ApiRow[]>(() => devices.map(item => ({ ID: item.id, Appareil: item.name_fr, Arabe: item.name_ar, Statut: item.is_active ? 'Actif' : 'Inactif' })), [devices]);
  const openEditor = (next: Editor) => { setFormError(''); setEditor(next); };
  const closeEditor = () => { if (!busy) setEditor(null); };
  const editDevice = (row: ApiRow) => { setSelectedDeviceId(Number(row.ID)); openEditor('device-edit'); };
  const handleSubmit = async (values: Record<string, unknown>) => {
    if (!editor || busy) return;
    setBusy(true); setFormError('');
    try {
      if (editor === 'company') {
        await apiRequest(base, token, `/admin/sav-companies/${company.id}`, { method: 'PATCH', body: JSON.stringify({ name: values.name }) });
        setCompanyName(String(values.name));
      } else if (editor === 'convention') {
        await apiRequest(base, token, `/admin/sav-companies/${company.id}/conventions`, { method: 'POST', body: JSON.stringify({ starts_at: values.starts_at, ends_at: values.ends_at || null }) });
      } else if (editor === 'device-create') {
        await apiRequest(base, token, `/admin/sav-companies/${company.id}/device-products`, { method: 'POST', body: JSON.stringify(values) });
      } else if (editor === 'device-edit' && selectedDeviceId) {
        await apiRequest(base, token, `/admin/sav-companies/${company.id}/device-products/${selectedDeviceId}`, { method: 'PATCH', body: JSON.stringify(values) });
      }
      await loadDetails(); setEditor(null);
      showToast({ tone: 'success', title: 'Enregistré avec succès' });
    } catch (reason) { setFormError(errorLabel(reason)); }
    finally { setBusy(false); }
  };
  const handleEnd = async () => {
    if (!activeConvention || busy) return;
    setBusy(true);
    try {
      await apiRequest(base, token, `/admin/sav-companies/${company.id}/conventions/${activeConvention.id}/end`, { method: 'PATCH' });
      await loadDetails(); setConfirmEnd(false);
      showToast({ tone: 'success', title: 'Convention terminée' });
    } catch (reason) { setError(errorLabel(reason)); }
    finally { setBusy(false); }
  };

  const fields: MutationField[] = editor === 'company' ? [{ name: 'name', label: 'Nom de l’entreprise', required: true }]
    : editor === 'convention' ? [{ name: 'starts_at', label: 'Début', type: 'date', required: true }, { name: 'ends_at', label: 'Fin', type: 'date', help: 'Laissez vide si la convention n’a pas de date de fin.' }]
      : [{ name: 'name_fr', label: 'Nom en français', required: true }, { name: 'name_ar', label: 'Nom en arabe', required: true }, { name: 'is_active', label: 'Disponible dans le parcours SAV de cette entreprise', type: 'checkbox' }];
  const initialValues = editor === 'company' ? { name: companyName }
    : editor === 'convention' ? { starts_at: today(), ends_at: '' }
      : editor === 'device-edit' ? { name_fr: selectedDevice?.name_fr ?? '', name_ar: selectedDevice?.name_ar ?? '', is_active: selectedDevice?.is_active ?? true }
        : { name_fr: '', name_ar: '', is_active: true };

  return <section className="company-sav-company">
    <button className="company-sav-back" type="button" onClick={onBack}>← Toutes les entreprises</button>
    <div className="company-sav-company-head"><div><span>FICHE ENTREPRISE</span><h2>{companyName}</h2><p>Les appareils ci-dessous sont réservés aux demandes SAV de cette entreprise.</p></div><button className="button subtle" type="button" onClick={() => openEditor('company')}>Modifier l’entreprise</button></div>
    <section className="company-sav-agreement"><div><span>CONVENTION INTECH</span><h3>{activeConvention ? 'Convention active' : 'Aucune convention active'}</h3><p>{activeConvention ? `Depuis le ${dateLabel(activeConvention.starts_at)}${activeConvention.ends_at ? ` · jusqu’au ${dateLabel(activeConvention.ends_at)}` : ''}` : 'Une convention active est nécessaire pour couvrir les réparations.'}</p></div><button className="button subtle" type="button" onClick={() => activeConvention ? setConfirmEnd(true) : openEditor('convention')}>{activeConvention ? 'Terminer la convention' : 'Créer une convention'}</button></section>
    <div className="company-sav-section-head"><div><h3>Appareils SAV</h3><p>Choix visibles uniquement dans le parcours de réclamation de {companyName}. Le numéro de série est relevé pendant la réparation.</p></div><button className="button primary" type="button" onClick={() => openEditor('device-create')}>Ajouter un appareil SAV</button></div>
    <CustomTable columns={[{ key: 'Appareil', label: 'Appareil' }, { key: 'Arabe', label: 'Nom arabe' }, { key: 'Statut', label: 'Statut', status: true }]} rows={rows} onRefresh={loadDetails} onEdit={editDevice} loading={loading} error={error} emptyMessage="Aucun appareil configuré pour cette entreprise." editLabel="Modifier cet appareil" />
    {editor && <MutationDrawer title={editor === 'company' ? 'entreprise' : editor === 'convention' ? 'convention' : 'appareil SAV'} mode={editor === 'company' || editor === 'device-edit' ? 'edit' : 'create'} fields={fields} initialValues={initialValues} busy={busy} error={formError} onClose={closeEditor} onSubmit={handleSubmit} />}
    {confirmEnd && <div className="mutation-overlay" role="presentation"><section className="mutation-drawer company-sav-confirm" role="dialog" aria-modal="true" aria-label="Terminer la convention"><div className="mutation-head"><div><span className="eyebrow">COUVERTURE SAV</span><h2>Terminer la convention ?</h2></div></div><p>Les réparations de {companyName} ne seront plus couvertes par cette convention.</p><div className="mutation-actions"><button className="button subtle" type="button" onClick={() => setConfirmEnd(false)} disabled={busy}>Annuler</button><button className="button danger" type="button" onClick={handleEnd} disabled={busy}>Terminer la convention</button></div></section></div>}
  </section>;
}
