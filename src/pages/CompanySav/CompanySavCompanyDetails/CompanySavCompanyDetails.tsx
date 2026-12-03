import { useCallback, useEffect, useMemo, useState } from 'react';
import { Add, Briefcase, Calendar, CloseCircle, Edit2, Setting2, TickCircle } from 'iconsax-react';
import { apiRequest } from '../../../config/api';
import { MutationDrawer, type MutationField } from '../../../components/MutationDrawer';
import { showToast } from '../../../components/ToastCenter/ToastCenter';
import type { Company, CompanyDeviceChoice, Convention } from '../types';
import { CompanySavQr } from '../CompanySavQr';
import { CompanySavTechnicians } from '../CompanySavTechnicians';

type Props = { base: string; token: string | null; company: Company; editOnOpen: boolean; onClose: () => void };
type Editor = 'company' | 'logo' | 'convention' | 'device-create' | 'device-edit' | 'device-image';
const today = () => new Date().toISOString().slice(0, 10);
const errorLabel = (reason: unknown) => reason instanceof Error ? reason.message : 'Action impossible.';
const dateLabel = (value: string | null) => value ? new Date(value).toLocaleDateString('fr-DZ') : '—';

export function CompanySavCompanyDetails(props: Props) {
  const { base, token, company, editOnOpen, onClose } = props;
  const [devices, setDevices] = useState<CompanyDeviceChoice[]>([]);
  const [conventions, setConventions] = useState<Convention[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<number | null>(null);
  const [editor, setEditor] = useState<Editor | null>(editOnOpen ? 'company' : null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [companyName, setCompanyName] = useState(company.name);
  const [logoUrl, setLogoUrl] = useState(company.logo_url ?? '');
  const activeConvention = conventions.find(item => item.is_in_force);
  const selectedDevice = devices.find(item => item.id === selectedDeviceId);
  const activeDeviceCount = useMemo(() => devices.filter(item => item.is_active).length, [devices]);
  const initials = companyName.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'E';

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
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape' && !editor && !confirmEnd) onClose(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editor, confirmEnd, onClose]);
  const openEditor = (next: Editor) => { setFormError(''); setEditor(next); };
  const closeEditor = () => { if (!busy) setEditor(null); };
  const editDevice = (id: number) => { setSelectedDeviceId(id); openEditor('device-edit'); };
  const editDeviceImage = (id: number) => { setSelectedDeviceId(id); openEditor('device-image'); };
  const handleSubmit = async (values: Record<string, unknown>) => {
    if (!editor || busy) return;
    setBusy(true); setFormError('');
    try {
      if (editor === 'company') {
        await apiRequest(base, token, `/admin/sav-companies/${company.id}`, { method: 'PATCH', body: JSON.stringify({ name: values.name }) });
        setCompanyName(String(values.name));
      } else if (editor === 'logo') {
        if (!(values.logo instanceof File)) { setFormError('Sélectionnez un logo.'); return; }
        const body = new FormData();
        body.append('logo', values.logo);
        const response = await apiRequest<{ data: Company }>(base, token, `/admin/sav-companies/${company.id}/logo`, { method: 'POST', body });
        setLogoUrl(response.data.logo_url ?? '');
      } else if (editor === 'convention') {
        await apiRequest(base, token, `/admin/sav-companies/${company.id}/conventions`, { method: 'POST', body: JSON.stringify({ starts_at: values.starts_at, ends_at: values.ends_at || null }) });
      } else if (editor === 'device-create') {
        await apiRequest(base, token, `/admin/sav-companies/${company.id}/device-products`, { method: 'POST', body: JSON.stringify(values) });
      } else if (editor === 'device-edit' && selectedDeviceId) {
        await apiRequest(base, token, `/admin/sav-companies/${company.id}/device-products/${selectedDeviceId}`, { method: 'PATCH', body: JSON.stringify(values) });
      } else if (editor === 'device-image' && selectedDeviceId) {
        if (!(values.image instanceof File)) { setFormError('Sélectionnez une photo de l’appareil.'); return; }
        const body = new FormData();
        body.append('image', values.image);
        await apiRequest(base, token, `/admin/sav-companies/${company.id}/device-products/${selectedDeviceId}/image`, { method: 'POST', body });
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
    : editor === 'logo' ? [{ name: 'logo', label: 'Logo de l’entreprise', type: 'file', required: true, help: 'PNG, JPG ou WebP · 2 Mo maximum' }]
    : editor === 'device-image' ? [{ name: 'image', label: 'Photo de l’appareil', type: 'file', required: true, help: 'PNG, JPG ou WebP · 4 Mo maximum' }]
    : editor === 'convention' ? [{ name: 'starts_at', label: 'Début', type: 'date', required: true }, { name: 'ends_at', label: 'Fin', type: 'date', help: 'Laissez vide si la convention n’a pas de date de fin.' }]
      : [
        { name: 'name_fr', label: 'Type d’appareil (français)', required: true, placeholder: 'Ex. Réfrigérateur vitrine' },
        { name: 'name_ar', label: 'Type d’appareil (arabe)', required: true },
        { name: 'brand', label: 'Marque', required: true, placeholder: 'Ex. Coca-Cola' },
        { name: 'model_number', label: 'Modèle ou référence', help: 'Facultatif : le numéro de série de chaque appareil sera relevé pendant la réparation.' },
        { name: 'description_fr', label: 'Description (français)', type: 'textarea' },
        { name: 'description_ar', label: 'Description (arabe)', type: 'textarea' },
        { name: 'is_active', label: 'Disponible dans le parcours SAV de cette entreprise', type: 'checkbox' },
      ];
  const initialValues = editor === 'company' ? { name: companyName }
    : editor === 'logo' ? { logo: null }
    : editor === 'device-image' ? { image: null }
    : editor === 'convention' ? { starts_at: today(), ends_at: '' }
      : editor === 'device-edit' ? { name_fr: selectedDevice?.name_fr ?? '', name_ar: selectedDevice?.name_ar ?? '', brand: selectedDevice?.brand ?? '', model_number: selectedDevice?.model_number ?? '', description_fr: selectedDevice?.description_fr ?? '', description_ar: selectedDevice?.description_ar ?? '', is_active: selectedDevice?.is_active ?? true }
        : { name_fr: '', name_ar: '', brand: companyName, model_number: '', description_fr: '', description_ar: '', is_active: true };

  return <div className="mutation-overlay technician-profile-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="mutation-drawer technician-profile-drawer company-sav-profile-drawer" role="dialog" aria-modal="true" aria-label={`Fiche de ${companyName}`}>
      <header className="technician-profile-top"><div><span className="technician-profile-kicker">SAV ENTREPRISES / ACTIVITÉ</span><h2>Fiche entreprise</h2></div><button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><CloseCircle size={20} /></button></header>
      <div className="technician-profile-body">

        <div className="technician-profile-hero"><div className="technician-profile-avatar company-sav-avatar">{logoUrl ? <img src={logoUrl} alt={`Logo ${companyName}`} /> : initials}</div><div className="technician-profile-identity"><h3>{companyName}</h3><p>Entreprise partenaire · #{company.id}</p><span className={`technician-profile-status ${activeConvention ? 'is-active' : ''}`}><i />{activeConvention ? 'Convention active' : 'Sans convention active'}</span></div></div>
        {loading && <p className="technician-kpi-loading">Chargement des informations…</p>}
        {error && <p className="technician-kpi-error" role="alert">{error}</p>}
        <div className="technician-profile-stats company-sav-profile-stats"><div><Briefcase size={17} /><strong>{devices.length}</strong><span>Choix d’appareils SAV</span></div><div><TickCircle size={17} /><strong>{activeDeviceCount}</strong><span>Choix actifs</span></div><div><Calendar size={17} /><strong>{company.service_requests_count ?? 0}</strong><span>Total des demandes SAV</span></div></div>
        <section className="technician-profile-section"><div className="company-sav-section-title"><h4><Calendar size={16} /> Convention INTECH</h4><button type="button" className="company-sav-section-action" onClick={() => activeConvention ? setConfirmEnd(true) : openEditor('convention')}>{activeConvention ? 'Terminer' : 'Créer une convention'}</button></div><div className="technician-profile-facts"><div><span>Statut</span><b>{activeConvention ? 'Active' : 'Aucune convention active'}</b></div><div><span>Début</span><b>{dateLabel(activeConvention?.starts_at ?? null)}</b></div><div><span>Fin prévue</span><b>{dateLabel(activeConvention?.ends_at ?? null)}</b></div></div></section>
        <section className="technician-profile-section"><CompanySavQr companyName={companyName} code={company.public_code} /></section>
        <CompanySavTechnicians base={base} token={token} companyId={company.id} companyName={companyName} />
        <section className="technician-profile-section"><div className="company-sav-section-title"><h4><Setting2 size={16} /> Appareils SAV</h4><button type="button" className="company-sav-section-action" onClick={() => openEditor('device-create')}><Add size={15} /> Ajouter</button></div><p className="company-sav-section-help">Ces choix appartiennent uniquement au parcours de réclamation de {companyName}. Le technicien relève le numéro de série pendant la réparation.</p><div className="company-sav-device-list">{devices.length ? devices.map(device => <div className="company-sav-device-row" key={device.id}><div className="company-sav-device-photo">{device.image_url ? <img src={device.image_url} alt={device.name_fr} /> : <span>—</span>}</div><div><strong>{device.name_fr}</strong><small>{device.brand}{device.model_number ? ` · ${device.model_number}` : ''} · {device.name_ar}</small>{device.description_fr && <small>{device.description_fr}</small>}</div><span className={`technician-profile-status ${device.is_active ? 'is-active' : ''}`}><i />{device.is_active ? 'Actif' : 'Inactif'}</span><button type="button" className="company-sav-photo-action" onClick={() => editDeviceImage(device.id)}>{device.image_url ? 'Photo' : 'Ajouter photo'}</button><button type="button" className="icon-button" aria-label={`Modifier ${device.name_fr}`} onClick={() => editDevice(device.id)}><Edit2 size={17} /></button></div>) : <p className="company-sav-empty">Aucun appareil SAV configuré.</p>}</div></section>
        <section className="technician-profile-section"><div className="company-sav-section-title"><h4><Briefcase size={16} /> Entreprise</h4><div className="company-sav-section-links"><button type="button" className="company-sav-section-action" onClick={() => openEditor('logo')}>{logoUrl ? 'Changer le logo' : 'Ajouter un logo'}</button><button type="button" className="company-sav-section-action" onClick={() => openEditor('company')}>Modifier le nom</button></div></div><div className="technician-profile-facts"><div><span>Nom</span><b>{companyName}</b></div><div><span>Identifiant</span><b>#{company.id}</b></div></div></section>
      </div>
    </section>
    {editor && <MutationDrawer title={editor === 'company' ? 'entreprise' : editor === 'logo' ? 'logo de l’entreprise' : editor === 'device-image' ? 'photo de l’appareil' : editor === 'convention' ? 'convention' : 'appareil SAV'} mode={editor === 'company' || editor === 'logo' || editor === 'device-edit' || editor === 'device-image' ? 'edit' : 'create'} fields={fields} initialValues={initialValues} busy={busy} error={formError} onClose={closeEditor} onSubmit={handleSubmit} />}
    {confirmEnd && <div className="mutation-overlay" role="presentation"><section className="mutation-drawer company-sav-confirm" role="dialog" aria-modal="true" aria-label="Terminer la convention"><div className="mutation-head"><div><span className="eyebrow">COUVERTURE SAV</span><h2>Terminer la convention ?</h2></div></div><p>Les réparations de {companyName} ne seront plus couvertes par cette convention.</p><div className="mutation-actions"><button className="button subtle" type="button" onClick={() => setConfirmEnd(false)} disabled={busy}>Annuler</button><button className="button danger" type="button" onClick={handleEnd} disabled={busy}>Terminer la convention</button></div></section></div>}
  </div>;
}
