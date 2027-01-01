import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { CloseCircle, Refresh } from 'iconsax-react';
import { apiRequest } from '../../config/api';
import { CommissionPolicyForm } from './CommissionPolicyForm';
import { TechnicianCommissionForm } from './TechnicianCommissionForm';
import { commissionNumber, validCommissionTiers, validPercentage } from './validation';
import type { CommissionPolicy, CommissionTarget, TechnicianCommission, TierDraft } from './types';
import './commission-settings.css';

type Props = { base: string; token: string; technician?: CommissionTarget; onClose: () => void; onChanged: () => void };

export function CommissionSettings(props: Props) {
  const { base, token, technician, onClose, onChanged } = props;
  const titleId = useId();
  const dialog = useRef<HTMLElement>(null);
  const technicianId = technician?.id;
  const endpoint = technicianId ? `/admin/technicians/${technicianId}/commission` : '/admin/commission-policy';
  const [record, setRecord] = useState<CommissionPolicy | TechnicianCommission | null>(null);
  const [defaultRate, setDefaultRate] = useState('');
  const [tiers, setTiers] = useState<TierDraft[]>([]);
  const [mode, setMode] = useState<'automatic' | 'manual'>('automatic');
  const [percentage, setPercentage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);
  const summary = record && 'technician_id' in record ? record : null;
  const valid = technicianId ? mode === 'automatic' || validPercentage(percentage) : validCommissionTiers(defaultRate, tiers);

  const applyRecord = (next: CommissionPolicy | TechnicianCommission) => {
    setRecord(next);
    if ('technician_id' in next) { setMode(next.mode); setPercentage(String(next.manual_percentage ?? next.automatic_percentage)); }
    else { setDefaultRate(String(next.default_percentage)); setTiers(next.tiers.map(tier => ({ completed_repairs: String(tier.completed_repairs), percentage: String(tier.percentage) }))); }
  };
  const handleReload = () => { setRecord(null); setError(''); setReload(value => value + 1); };
  const handleBackdrop = (event: MouseEvent<HTMLDivElement>) => { if (!busy && event.target === event.currentTarget) onClose(); };
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!record || !valid || busy) return;
    setBusy(true); setError(''); setNotice('');
    const payload = technicianId
      ? { revision: record.revision, mode, ...(mode === 'manual' ? { percentage: commissionNumber(percentage) } : {}) }
      : { revision: record.revision, default_percentage: commissionNumber(defaultRate), tiers: tiers.map(tier => ({ completed_repairs: commissionNumber(tier.completed_repairs), percentage: commissionNumber(tier.percentage) })) };
    try { const next = await apiRequest<CommissionPolicy | TechnicianCommission>(base, token, endpoint, { method: 'PUT', body: JSON.stringify(payload) }); applyRecord(next); setNotice('Commission enregistrée. Les montants des réparations passées restent inchangés.'); onChanged(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Enregistrement impossible. Réessayez.'); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    const controller = new AbortController();
    void apiRequest<CommissionPolicy | TechnicianCommission>(base, token, endpoint, { signal: controller.signal })
      .then(next => { if (!controller.signal.aborted) applyRecord(next); })
      .catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Chargement impossible.'); });
    return () => controller.abort();
  }, [base, token, endpoint, reload]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; dialog.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose();
      if (event.key !== 'Tab') return;
      const controls = dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled)');
      const first = controls?.[0]; const last = controls?.[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', handleKey); previous?.focus(); };
  }, [onClose, busy]);

  return <div className="mutation-overlay" role="presentation" onMouseDown={handleBackdrop}>
    <section className="mutation-drawer commission-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={dialog}>
      <div className="mutation-head"><div><h2 id={titleId}>{technician ? 'Commission du technicien' : 'Commissions INTECH'}</h2>{technician && <p>{technician.name}</p>}</div><button type="button" className="icon-button" aria-label="Fermer" onClick={onClose} disabled={busy}><CloseCircle size={20} /></button></div>
      <form onSubmit={handleSubmit} className="commission-form">
        <div className="commission-body">
          <p className="commission-rule">Pourcentage sur la main-d’œuvre uniquement. Les pièces, les déplacements et les réparations SAV des entreprises sont exclus.</p>
          {!record && !error && <p role="status">Chargement des commissions…</p>}
          {record && (summary ? <TechnicianCommissionForm summary={summary} mode={mode} percentage={percentage} disabled={busy} onModeChange={setMode} onPercentageChange={setPercentage} /> : <CommissionPolicyForm defaultRate={defaultRate} tiers={tiers} disabled={busy} onDefaultChange={setDefaultRate} onTiersChange={setTiers} />)}
          {record && !valid && <p className="commission-warning">Vérifiez les taux (0 à 100 %, deux décimales) et l’ordre des paliers.</p>}
          {error && <div role="alert" className="api-error"><p>{error}</p><button type="button" className="button subtle" onClick={handleReload} disabled={busy}><Refresh size={15} />Actualiser les réglages</button></div>}
          {notice && <p role="status" className="commission-notice">{notice}</p>}
        </div>
        <div className="mutation-actions"><button type="button" className="button subtle" onClick={onClose} disabled={busy}>Fermer</button><button type="submit" className="button primary" disabled={!record || !valid || busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button></div>
      </form>
    </section>
  </div>;
}
