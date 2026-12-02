import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../config/api';
import { CustomTable } from '../../components/CustomTable';
import { MutationDrawer } from '../../components/MutationDrawer';
import type { ApiRow } from '../../types';
import type { ScreenPageProps } from '../../types/page';
import { CompanySavCompanyDetails } from './CompanySavCompanyDetails';
import type { Company } from './types';
import './company-sav.css';

const errorLabel = (reason: unknown) => reason instanceof Error ? reason.message : 'Chargement impossible.';

export function CompanySav(props: ScreenPageProps) {
  const { base, token, query } = props;
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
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
    .map(company => ({ ID: company.id, Entreprise: company.name, 'Appareils SAV': company.device_products_count ?? 0 })), [companies, query]);

  const handleSelect = (row: ApiRow) => setSelectedId(Number(row.ID));
  const handleBack = () => { setSelectedId(null); void loadCompanies(); };
  const handleCreate = () => { setFormError(''); setCreating(true); };
  const handleClose = () => { if (!busy) setCreating(false); };
  const handleSubmit = async (values: Record<string, unknown>) => {
    setBusy(true); setFormError('');
    try {
      const response = await apiRequest<{ data: Company }>(base, token, '/admin/sav-companies', { method: 'POST', body: JSON.stringify({ name: String(values.name).trim() }) });
      await loadCompanies(); setCreating(false); setSelectedId(response.data.id);
    } catch (reason) { setFormError(errorLabel(reason)); }
    finally { setBusy(false); }
  };

  if (selected) return <CompanySavCompanyDetails base={base} token={token} company={selected} onBack={handleBack} />;

  return <section className="company-sav">
    <div className="company-sav-intro"><p>Chaque entreprise possède sa convention et sa propre liste d’appareils pour les demandes SAV.</p><button className="button primary" type="button" onClick={handleCreate}>Ajouter une entreprise</button></div>
    <CustomTable columns={[{ key: 'Entreprise', label: 'Entreprise' }, { key: 'Appareils SAV', label: 'Appareils SAV' }]} rows={rows} onRefresh={loadCompanies} onSelect={handleSelect} loading={loading} error={error} emptyMessage="Aucune entreprise enregistrée." viewLabel="Voir la fiche entreprise" />
    {creating && <MutationDrawer title="entreprise" mode="create" fields={[{ name: 'name', label: 'Nom de l’entreprise', required: true }]} initialValues={{ name: '' }} busy={busy} error={formError} onClose={handleClose} onSubmit={handleSubmit} />}
  </section>;
}
