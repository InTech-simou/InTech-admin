import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Save2, Refresh2 } from 'iconsax-react';
import { apiRequest } from '../../../../config/api';
import type { BillingDraft, Expense } from '../types';
import { draftTotals } from './model';
import './billing-draft-editor.css';

type Props = { base: string; token: string | null; companyId: number; requestId: number; expenses: Expense[]; initial: BillingDraft | null; onSaved: (draft: BillingDraft) => void };
const money = (value: number) => `${value.toLocaleString('fr-DZ')} DA`;

export function BillingDraftEditor(props: Props) {
  const { base, token, companyId, requestId, expenses, initial, onSaved } = props;
  const [fee, setFee] = useState(initial?.service_amount_da == null ? '' : String(initial.service_amount_da));
  const [included, setIncluded] = useState(initial?.expenses.filter(item => item.included).map(item => item.source_index) || []);
  const [notes, setNotes] = useState(initial?.internal_notes || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const submitting = useRef(false);
  const totals = draftTotals(fee, expenses, included);
  const handleFee = (event: ChangeEvent<HTMLInputElement>) => { setFee(event.target.value); setSaved(false); setDirty(true); };
  const handleNotes = (event: ChangeEvent<HTMLTextAreaElement>) => { setNotes(event.target.value); setSaved(false); setDirty(true); };
  const handleExpense = (event: ChangeEvent<HTMLInputElement>) => {
    const index = Number(event.target.value);
    setIncluded(current => event.target.checked ? [...new Set([...current, index])] : current.filter(value => value !== index));
    setSaved(false); setDirty(true);
  };
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting.current || !totals.valid) return;
    submitting.current = true; setBusy(true); setError(''); setSaved(false);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await apiRequest<{ draft: BillingDraft }>(base, token, `/admin/sav-companies/${companyId}/requests/${requestId}/billing-draft`, {
        method: 'PUT', signal: controller.signal,
        body: JSON.stringify({ version: initial?.version || 0, service_amount_da: totals.amount, included_expense_indexes: included, internal_notes: notes.trim() || null }),
      });
      onSaved(response.draft); setSaved(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Enregistrement impossible. Réessayez sans modifier les valeurs.'); }
    finally { window.clearTimeout(timer); submitting.current = false; setBusy(false); }
  };
  useEffect(() => {
    setFee(initial?.service_amount_da == null ? '' : String(initial.service_amount_da));
    setIncluded(initial?.expenses.filter(item => item.included).map(item => item.source_index) || []);
    setNotes(initial?.internal_notes || '');
    setDirty(false);
  }, [initial]);

  return <form className="sav-billing-draft" onSubmit={handleSubmit}>
    <p className="sav-billing-draft-help">Préparation interne INTECH. Aucun envoi à l’entreprise, aucune facture émise et aucun paiement enregistré.</p>
    <fieldset disabled={busy}>
      <label className="sav-billing-draft-field"><span>Montant de prestation convenu (DA)</span><input type="number" min="0" max="10000000" step="1" value={fee} onChange={handleFee} placeholder="À renseigner" /><small>Laissez vide si le montant n’est pas encore convenu. Saisissez 0 uniquement si la prestation est gratuite.</small></label>
      <div><p className="sav-billing-draft-label">Frais du technicien à inclure</p>{expenses.length ? expenses.map((item, index) => <label className="sav-billing-expense" key={index}>
        <input type="checkbox" value={index} checked={included.includes(index)} onChange={handleExpense}/>
        <span>{item.description}<small>{item.quantity} unité(s) · montant total de la ligne</small></span><strong>{money(item.amount_da)}</strong>
      </label>) : <p className="sav-billing-draft-help">Aucun achat ou frais déclaré.</p>}</div>
      <label className="sav-billing-draft-field"><span>Note interne (facultatif)</span><textarea rows={2} maxLength={2000} value={notes} onChange={handleNotes}/></label>
    </fieldset>
    <dl className="sav-billing-draft-totals"><div><dt>Frais retenus</dt><dd>{money(totals.expensesTotal)}</dd></div><div><dt>Total de préparation</dt><dd>{totals.total == null ? 'À compléter' : money(totals.total)}</dd></div></dl>
    <p className="sav-billing-draft-help">Pièces fournies par l’entreprise : aucun prix ajouté. Taxes et facture définitive non configurées.</p>
    {!totals.valid && <p className="api-error" role="alert">Saisissez un montant entier positif ou nul, jusqu’à 10 000 000 DA.</p>}
    {error && <p className="api-error" role="alert">{error}</p>}
    <div className="sav-billing-draft-actions"><span role="status">{dirty ? 'Modifications non enregistrées' : saved ? 'Brouillon enregistré.' : initial ? `Brouillon enregistré · version ${initial.version}` : 'Aucun brouillon enregistré'}</span><button className="button primary" type="submit" disabled={busy || !totals.valid}>{busy ? <Refresh2 size={16} className="spin"/> : <Save2 size={16}/ >}{busy ? 'Enregistrement…' : 'Enregistrer le brouillon'}</button></div>
  </form>;
}
