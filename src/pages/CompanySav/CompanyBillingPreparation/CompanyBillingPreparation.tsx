import { BillingDraftEditor } from './BillingDraftEditor';
import type { BillingDraft, Expense } from './types';
import { useCallback, useEffect, useState } from 'react';
import { CloseCircle, Refresh2 } from 'iconsax-react';
import { apiRequest } from '../../../config/api';
import type { Company } from '../types';
import './company-billing-preparation.css';

type SuppliedPart = { id: number; fr: string; quantity: number };
type BillingItem = {
  request_id: number;
  reference_code: string;
  completed_at: string | null;
  invoice_status: string | null;
  billing_draft: BillingDraft | null;
  device: string | null;
  model_number: string | null;
  serial_number: string | null;
  work: Array<{ id: number; fr: string; ar?: string }>;
  technician: string;
  company_supplied_parts: SuppliedPart[];
  technician_expenses: Expense[];
  declared_expenses_total_da: number;
};
type BillingResponse = { data: BillingItem[]; meta: { current_page: number; last_page: number; total: number } };
type CompanyBillingPreparationProps = { base: string; token: string | null; company: Company; onClose: () => void };
const money = (amount: number) => `${Number(amount).toLocaleString('fr-DZ')} DA`;

export function CompanyBillingPreparation(props: CompanyBillingPreparationProps) {
  const { base, token, company, onClose } = props;
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<BillingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiRequest<BillingResponse>(base, token, `/admin/sav-companies/${company.id}/billing-preparation?page=${page}`);
      setResult(response);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, [base, token, company.id, page]);

  const handleSaved = (requestId: number, draft: BillingDraft) => setResult(current => current ? { ...current, data: current.data.map(item => item.request_id === requestId ? { ...item, billing_draft: draft } : item) } : current);
  useEffect(() => { void load(); }, [load]);

  return <div className="mutation-overlay technician-profile-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="mutation-drawer technician-profile-drawer company-billing-drawer" role="dialog" aria-modal="true" aria-label={`Préparation de facturation de ${company.name}`}>
      <header className="technician-profile-top">
        <div><span className="technician-profile-kicker">SAV ENTREPRISES / INTECH</span><h2>Préparation de facturation</h2></div>
        <button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><CloseCircle size={20} /></button>
      </header>
      <div className="technician-profile-body company-billing-body">
        <div className="company-billing-intro"><div><strong>{company.name}</strong><p>Réparations terminées et frais déclarés par les techniciens. Ces montants ne constituent pas encore une facture.</p></div><button type="button" onClick={() => void load()} disabled={loading} aria-label="Actualiser les réparations"><Refresh2 size={17} /></button></div>
        {loading && <p className="company-billing-state">Chargement des réparations…</p>}
        {error && <p className="company-billing-error" role="alert">{error}</p>}
        {!loading && !error && result?.data.length === 0 && <p className="company-billing-state">Aucune réparation terminée pour cette entreprise.</p>}
        {!loading && !error && result?.data.map(item => <article className="company-billing-item" key={item.request_id}>
          <div className="company-billing-item-head"><div><strong>{item.reference_code}</strong><span>{item.device || 'Appareil non renseigné'}{item.model_number ? ` · ${item.model_number}` : ''}</span></div><span className="company-billing-total"><small>Frais déclarés</small>{money(item.declared_expenses_total_da)}</span></div>
          <div className="company-billing-meta"><span>Terminée le {item.completed_at ? new Date(item.completed_at).toLocaleDateString('fr-DZ') : '—'}</span><span>Technicien : {item.technician || '—'}</span><span>N° série : {item.serial_number || 'Non renseigné'}</span></div>
          <details><summary>Voir les pièces et frais</summary>
            <div className="company-billing-detail"><strong>Travaux enregistrés</strong>{item.work?.length ? item.work.map((work, index) => <p key={`${work.id}-${index}`}>{work.fr || work.ar}</p>) : <p>Aucune prestation enregistrée.</p>}</div>
            <div className="company-billing-detail"><strong>Pièces fournies par l’entreprise</strong>{item.company_supplied_parts.length ? item.company_supplied_parts.map((part, index) => <p key={`${part.id}-${index}`}>{part.fr} × {part.quantity} <span>Prix non déclaré</span></p>) : <p>Aucune pièce enregistrée.</p>}</div>
            <div className="company-billing-detail"><strong>Achats et frais du technicien</strong>{item.technician_expenses.length ? item.technician_expenses.map((expense, index) => <p key={index}>{expense.description}{expense.kind === 'part' ? ` × ${expense.quantity}` : ''}<span>{money(expense.amount_da)}</span></p>) : <p>Aucun frais déclaré.</p>}</div>
          </details>
          <details><summary>{item.billing_draft ? 'Modifier le brouillon interne' : 'Préparer un brouillon interne'}</summary><BillingDraftEditor base={base} token={token} companyId={company.id} requestId={item.request_id} expenses={item.technician_expenses} initial={item.billing_draft} onSaved={draft => handleSaved(item.request_id, draft)} /></details>
        </article>)}
        {(result?.meta.last_page ?? 1) > 1 && <nav className="company-billing-pages" aria-label="Pages de réparations"><button type="button" disabled={loading || page <= 1} onClick={() => setPage(value => value - 1)}>Précédent</button><span>{page} / {result?.meta.last_page}</span><button type="button" disabled={loading || page >= (result?.meta.last_page ?? 1)} onClick={() => setPage(value => value + 1)}>Suivant</button></nav>}
      </div>
    </section>
  </div>;
}
