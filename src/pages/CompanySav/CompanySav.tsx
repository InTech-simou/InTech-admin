import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { apiRequest } from '../../config/api';
import { CustomTable } from '../../components/CustomTable';
import { MutationDrawer, type MutationField } from '../../components/MutationDrawer';
import { showToast } from '../../components/ToastCenter/ToastCenter';
import type { ApiRow } from '../../types';
import type { ScreenPageProps } from '../../types/page';
import { CompanySavDetails } from './CompanySavDetails';
import type { Company, Convention, Placement } from './types';
import { coverageLabels } from './types';
import './company-sav.css';

type Editor = 'company-create' | 'company-edit' | 'convention-create' | 'placement-create' | 'placement-edit';
type StatusFilter = 'all' | 'ACTIVE' | 'SUSPENDED' | 'CONVENTION_ENDED';
type FormValues = Record<string, unknown>;
const today = () => new Date().toISOString().slice(0, 10);
const dateLabel = (value: string | null) => value ? new Date(value).toLocaleDateString('fr-DZ') : '—';
const errorLabel = (reason: unknown) => reason instanceof Error ? reason.message : 'Action impossible.';

export function CompanySav(props: ScreenPageProps) {
  const { base, token, query } = props;
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyId, setCompanyId] = useState<number | null>(null);
  const [conventions, setConventions] = useState<Convention[]>([]);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [claimCode, setClaimCode] = useState('');
  const [confirmEnd, setConfirmEnd] = useState(false);
  const company = companies.find(item => item.id === companyId);
  const activeConvention = conventions.find(item => item.is_in_force);
  const selected = placements.find(item => item.id === selectedId) ?? null;

  const loadCompanies = useCallback(async () => {
    try {
      const response = await apiRequest<{ data: Company[] }>(base, token, '/admin/sav-companies');
      setCompanies(response.data);
      setCompanyId(current => response.data.some(item => item.id === current) ? current : response.data[0]?.id ?? null);
      setError('');
    } catch (reason) { setError(errorLabel(reason)); }
  }, [base, token]);
  const loadCompanyData = useCallback(async () => {
    if (companyId === null) { setPlacements([]); setConventions([]); setLoading(false); return; }
    setLoading(true);
    try {
      const [devices, agreements] = await Promise.all([
        apiRequest<{ data: Placement[] }>(base, token, `/admin/sav-companies/${companyId}/device-placements`),
        apiRequest<{ data: Convention[] }>(base, token, `/admin/sav-companies/${companyId}/conventions`),
      ]);
      setPlacements(devices.data); setConventions(agreements.data); setError('');
    } catch (reason) { setError(errorLabel(reason)); }
    finally { setLoading(false); }
  }, [base, token, companyId]);
  useEffect(() => { void loadCompanies(); }, [loadCompanies]);
  useEffect(() => { void loadCompanyData(); }, [loadCompanyData]);

  const visible = useMemo(() => placements.filter(item => {
    const text = [item.device.brand, item.device.model_number, item.device.serial_number, item.shop_name, item.shop_phone_number].join(' ').toLocaleLowerCase();
    return (statusFilter === 'all' || item.coverage.status === statusFilter) && text.includes(query.toLocaleLowerCase());
  }), [placements, statusFilter, query]);
  const rows = useMemo<ApiRow[]>(() => visible.map(item => ({
    ID: item.id, Appareil: `${item.device.brand} ${item.device.model_number}`, 'N° série': item.device.serial_number,
    Magasin: item.shop_name, Téléphone: item.shop_phone_number, Placement: dateLabel(item.placed_at),
    Couverture: coverageLabels[item.coverage.status] ?? item.coverage.status,
  })), [visible]);

  const handleCompanyChange = (event: ChangeEvent<HTMLSelectElement>) => { setCompanyId(Number(event.target.value)); setSelectedId(null); setClaimCode(''); };
  const handleFilterChange = (event: ChangeEvent<HTMLSelectElement>) => setStatusFilter(event.target.value as StatusFilter);
  const openEditor = (next: Editor) => { setFormError(''); setEditor(next); };
  const closeEditor = () => { if (!busy) setEditor(null); };
  const selectRow = (row: ApiRow) => { setClaimCode(''); setSelectedId(Number(row.ID)); };
  const editRow = (row: ApiRow) => { setSelectedId(Number(row.ID)); openEditor('placement-edit'); };
  const closeDetails = () => { setSelectedId(null); setClaimCode(''); };

  const handleToggle = async (placement: Placement) => {
    if (companyId === null || busy || placement.coverage.status === 'CONVENTION_ENDED') return;
    setBusy(true);
    try {
      await apiRequest(base, token, `/admin/sav-companies/${companyId}/device-sales/${placement.id}/coverage`, {
        method: 'PATCH', body: JSON.stringify({ is_enabled: !placement.coverage.is_enabled }),
      });
      await loadCompanyData();
      showToast({ tone: 'success', title: placement.coverage.is_enabled ? 'Couverture suspendue' : 'Couverture réactivée' });
    } catch (reason) { setError(errorLabel(reason)); }
    finally { setBusy(false); }
  };
  const handleEndConvention = async () => {
    if (!companyId || !activeConvention || busy) return;
    setBusy(true);
    try {
      await apiRequest(base, token, `/admin/sav-companies/${companyId}/conventions/${activeConvention.id}/end`, { method: 'PATCH' });
      await loadCompanyData(); setConfirmEnd(false); showToast({ tone: 'success', title: 'Convention terminée' });
    } catch (reason) { setError(errorLabel(reason)); }
    finally { setBusy(false); }
  };
  const handleSubmit = async (values: FormValues) => {
    if (!editor || busy) return;
    setBusy(true); setFormError('');
    try {
      if (editor === 'company-create') {
        const response = await apiRequest<{ data: Company }>(base, token, '/admin/sav-companies', { method: 'POST', body: JSON.stringify({ name: String(values.name).trim() }) });
        await loadCompanies(); setCompanyId(response.data.id);
      } else if (editor === 'company-edit' && companyId) {
        await apiRequest(base, token, `/admin/sav-companies/${companyId}`, { method: 'PATCH', body: JSON.stringify({ name: String(values.name).trim() }) }); await loadCompanies();
      } else if (editor === 'convention-create' && companyId) {
        await apiRequest(base, token, `/admin/sav-companies/${companyId}/conventions`, { method: 'POST', body: JSON.stringify({ starts_at: values.starts_at, ends_at: values.ends_at || null }) }); await loadCompanyData();
      } else if (editor === 'placement-create' && companyId) {
        const response = await apiRequest<{ data: { id: number }; claim_code: string }>(base, token, `/admin/sav-companies/${companyId}/device-placements`, { method: 'POST', body: JSON.stringify(values) });
        await loadCompanyData(); setSelectedId(response.data.id); setClaimCode(response.claim_code);
      } else if (editor === 'placement-edit' && companyId && selectedId) {
        await apiRequest(base, token, `/admin/sav-companies/${companyId}/device-placements/${selectedId}`, { method: 'PATCH', body: JSON.stringify({ shop_name: values.shop_name, shop_phone_number: values.shop_phone_number, terms: values.terms }) }); await loadCompanyData();
      }
      setEditor(null); showToast({ tone: 'success', title: 'Enregistré avec succès' });
    } catch (reason) { setFormError(errorLabel(reason)); }
    finally { setBusy(false); }
  };

  const fields: MutationField[] = editor === 'company-create' || editor === 'company-edit'
    ? [{ name: 'name', label: 'Nom de l’entreprise', required: true }]
    : editor === 'convention-create'
      ? [{ name: 'starts_at', label: 'Début de la convention', type: 'date', required: true }, { name: 'ends_at', label: 'Fin de la convention', type: 'date', help: 'Laissez vide si la convention n’a pas de date de fin.' }]
      : editor === 'placement-edit'
        ? [{ name: 'shop_name', label: 'Nom du magasin', required: true }, { name: 'shop_phone_number', label: 'Téléphone du magasin', required: true, help: 'Un changement de numéro lié à un compte demande une vérification.' }, { name: 'terms', label: 'Conditions SAV', type: 'textarea' }]
        : [{ name: 'brand', label: 'Marque', required: true }, { name: 'model_number', label: 'Modèle', required: true }, { name: 'serial_number', label: 'Numéro de série', required: true, help: 'Identifie cet appareil. Non modifiable après placement.' }, { name: 'shop_name', label: 'Nom du magasin', required: true }, { name: 'shop_phone_number', label: 'Téléphone du magasin', required: true }, { name: 'placed_at', label: 'Date du placement', type: 'date', required: true }, { name: 'terms', label: 'Conditions SAV', type: 'textarea' }];
  const initialValues: FormValues = editor === 'company-edit' ? { name: company?.name ?? '' }
    : editor === 'convention-create' ? { starts_at: today(), ends_at: '' }
      : editor === 'placement-create' ? { brand: '', model_number: '', serial_number: '', shop_name: '', shop_phone_number: '', placed_at: today(), terms: '' }
        : editor === 'placement-edit' ? { shop_name: selected?.shop_name ?? '', shop_phone_number: selected?.shop_phone_number ?? '', terms: selected?.coverage.terms ?? '' } : { name: '' };

  return <section className="company-sav">
    <div className="company-sav-intro"><div><h2>SAV des entreprises</h2><p>Suivez les appareils confiés aux magasins et leur couverture par convention.</p></div><button className="button subtle" type="button" onClick={() => openEditor('company-create')}>+ Ajouter une entreprise</button></div>
    <div className="company-sav-controls">
      <label>Entreprise<select value={companyId ?? ''} onChange={handleCompanyChange} disabled={!companies.length}><option value="" disabled>Sélectionner…</option>{companies.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Couverture<select value={statusFilter} onChange={handleFilterChange}><option value="all">Tous les statuts</option><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspendue</option><option value="CONVENTION_ENDED">Convention terminée</option></select></label>
      <div className="company-sav-convention"><span>Convention</span><strong className={activeConvention ? 'is-active' : ''}>{activeConvention ? 'Active' : 'Aucune convention active'}</strong><small>{activeConvention ? `Depuis le ${dateLabel(activeConvention.starts_at)}${activeConvention.ends_at ? ` · fin le ${dateLabel(activeConvention.ends_at)}` : ''}` : 'Créez une convention avant de placer un appareil.'}</small></div>
      <div className="company-sav-control-actions">{company && <button className="button subtle" type="button" onClick={() => openEditor('company-edit')}>Modifier l’entreprise</button>}{company && (activeConvention ? <button className="button subtle" type="button" onClick={() => setConfirmEnd(true)} disabled={busy}>Terminer la convention</button> : <button className="button subtle" type="button" onClick={() => openEditor('convention-create')}>Créer une convention</button>)}</div>
    </div>
    {error && <div className="company-sav-error" role="alert">{error}</div>}
    <CustomTable columns={[{ key: 'Appareil', label: 'Appareil' }, { key: 'N° série', label: 'N° série' }, { key: 'Magasin', label: 'Magasin' }, { key: 'Téléphone', label: 'Téléphone' }, { key: 'Placement', label: 'Placement' }, { key: 'Couverture', label: 'Couverture', pill: true }]} rows={rows} onRefresh={loadCompanyData} onSelect={selectRow} onEdit={editRow} onCreate={activeConvention ? () => openEditor('placement-create') : undefined} loading={loading} emptyMessage={company ? 'Aucun appareil ne correspond à votre recherche.' : 'Ajoutez une entreprise pour commencer.'} viewLabel="Voir le placement et la couverture" />
    {!activeConvention && company && <p className="company-sav-hint">Le placement d’un appareil sera disponible après la création d’une convention active.</p>}
    {selected && !editor && <CompanySavDetails placement={selected} companyName={company?.name ?? ''} claimCode={claimCode} busy={busy} onClose={closeDetails} onEdit={() => openEditor('placement-edit')} onToggle={() => void handleToggle(selected)} />}
    {editor && <MutationDrawer title={editor.startsWith('company') ? 'entreprise' : editor === 'convention-create' ? 'convention' : 'placement d’appareil'} mode={editor.endsWith('create') ? 'create' : 'edit'} fields={fields} initialValues={initialValues} busy={busy} error={formError} onClose={closeEditor} onSubmit={handleSubmit} />}
    {confirmEnd && <div className="mutation-overlay" role="presentation"><section className="mutation-drawer company-sav-confirm" role="dialog" aria-modal="true" aria-label="Terminer la convention"><div className="mutation-head"><div><span className="eyebrow">COUVERTURE SAV</span><h2>Terminer la convention ?</h2></div></div><p>Les appareils de {company?.name} ne seront plus couverts par cette convention. Cette action ne peut pas être annulée.</p><div className="mutation-actions"><button className="button subtle" type="button" onClick={() => setConfirmEnd(false)} disabled={busy}>Annuler</button><button className="button danger" type="button" onClick={handleEndConvention} disabled={busy}>{busy ? 'Enregistrement…' : 'Terminer la convention'}</button></div></section></div>}
  </section>;
}
