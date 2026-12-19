import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../config/api';
import { CustomTable } from '../../components/CustomTable';
import { MutationDrawer } from '../../components/MutationDrawer';
import type { ApiRow } from '../../types';
import type { ScreenPageProps } from '../../types/page';
import { CompanySavCompanyDetails } from './CompanySavCompanyDetails';
import { CompanyTechnicianLinkDrawer } from './CompanyTechnicianLinkDrawer';
import { CompanyAccountsDrawer } from './CompanyAccountsDrawer';
import { CompanyBillingPreparation } from './CompanyBillingPreparation';
import { DocumentText, Profile2User } from 'iconsax-react';
import type { Company } from './types';
import './company-sav.css';

const errorLabel = (reason: unknown) => reason instanceof Error ? reason.message : 'Chargement impossible.';

export function CompanySav(props: ScreenPageProps) {
  const { base, token, query } = props;
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editOnOpen, setEditOnOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [linkCompanyId, setLinkCompanyId] = useState<number | null>(null);
  const [accountsCompanyId, setAccountsCompanyId] = useState<number | null>(null);
  const [billingCompanyId, setBillingCompanyId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const selected = companies.find(item => item.id === selectedId) ?? null;

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiRequest<{ data: Company[] }>(base, token, '/admin/sav-companies');
      setCompanies(response.data);
      setError('');
    } catch (reason) { setError(errorLabel(reason)); }
    finally { setLoading(false); }
  }, [base, token]);

  useEffect(() => { void loadCompanies(); }, [loadCompanies]);

  const rows = useMemo<ApiRow[]>(() => companies
    .filter(company => company.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
    .map(company => ({ ID: company.id, Logo: company.logo_url ?? '', Entreprise: company.name, Techniciens: company.technicians?.length ? company.technicians.map(item => item.name || `#${item.id}`).join(', ') : '—', 'Appareils SAV': company.device_products_count ?? 0, 'Demandes SAV': company.service_requests_count ?? 0 })), [companies, query]);

  const handleSelect = (row: ApiRow) => { setEditOnOpen(false); setSelectedId(Number(row.ID)); };
  const handleEdit = (row: ApiRow) => { setEditOnOpen(true); setSelectedId(Number(row.ID)); };
  const handleCloseDetails = () => { setSelectedId(null); void loadCompanies(); };
  const handleCreate = () => { setFormError(''); setCreating(true); };
  const handleClose = () => { if (!busy) setCreating(false); };
  const handleSubmit = async (values: Record<string, unknown>) => {
    setBusy(true); setFormError('');
    try {
      if (!(values.logo instanceof File)) { setFormError('Ajoutez le logo de l’entreprise.'); return; }
      const body = new FormData();
      body.append('name', String(values.name).trim());
      body.append('logo', values.logo);
      const response = await apiRequest<{ data: Company }>(base, token, '/admin/sav-companies', { method: 'POST', body });
      await loadCompanies(); setCreating(false); setSelectedId(response.data.id);
    } catch (reason) { setFormError(errorLabel(reason)); }
    finally { setBusy(false); }
  };

  return <section className="company-sav">
    <CustomTable columns={[{ key: 'Logo', label: 'LOGO', image: true }, { key: 'Entreprise', label: 'ENTREPRISE' }, { key: 'Techniciens', label: 'TECHNICIENS LIÉS' }, { key: 'Appareils SAV', label: 'APPAREILS SAV' }, { key: 'Demandes SAV', label: 'TOTAL DES DEMANDES SAV' }]} rows={rows} onRefresh={loadCompanies} onSelect={handleSelect} onEdit={handleEdit} onCreate={handleCreate} rowClick={false} loading={loading} error={error} emptyMessage="Aucune entreprise enregistrée." viewLabel="Voir la fiche entreprise" editLabel="Modifier l’entreprise" rowActions={row => <><button type="button" role="menuitem" className="request-assignment-menu-item" onClick={() => setAccountsCompanyId(Number(row.ID))}><Profile2User size={14} /><span>Comptes de l’entreprise</span></button><button type="button" role="menuitem" className="request-assignment-menu-item" onClick={() => setLinkCompanyId(Number(row.ID))}><Profile2User size={14} /><span>Gérer les techniciens</span></button><button type="button" role="menuitem" className="request-assignment-menu-item" onClick={() => setBillingCompanyId(Number(row.ID))}><DocumentText size={14} /><span>Préparation de facturation</span></button></>} />
    {creating && <MutationDrawer title="entreprise" mode="create" fields={[{ name: 'name', label: 'Nom de l’entreprise', required: true }, { name: 'logo', label: 'Logo de l’entreprise', type: 'file', required: true, help: 'PNG, JPG ou WebP · 2 Mo maximum' }]} initialValues={{ name: '', logo: null }} busy={busy} error={formError} onClose={handleClose} onSubmit={handleSubmit} />}
    {selected && <CompanySavCompanyDetails base={base} token={token} company={selected} editOnOpen={editOnOpen} onClose={handleCloseDetails} />}
    {linkCompanyId !== null && <CompanyTechnicianLinkDrawer base={base} token={token} company={companies.find(item => item.id === linkCompanyId)} onClose={() => setLinkCompanyId(null)} onChanged={loadCompanies} />}
    {accountsCompanyId !== null && <CompanyAccountsDrawer base={base} token={token} company={companies.find(item => item.id === accountsCompanyId)} onClose={() => setAccountsCompanyId(null)} />}
    {billingCompanyId !== null && companies.find(item => item.id === billingCompanyId) && <CompanyBillingPreparation base={base} token={token} company={companies.find(item => item.id === billingCompanyId)!} onClose={() => setBillingCompanyId(null)} />}
  </section>;
}
