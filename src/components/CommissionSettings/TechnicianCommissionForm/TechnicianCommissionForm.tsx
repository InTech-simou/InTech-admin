import type { ChangeEvent } from 'react';
import type { TechnicianCommission } from '../types';
import { CommissionHistory } from '../CommissionHistory';

type Props = { summary: TechnicianCommission; mode: 'automatic' | 'manual'; percentage: string; disabled: boolean; onModeChange: (mode: 'automatic' | 'manual') => void; onPercentageChange: (value: string) => void };

export function TechnicianCommissionForm(props: Props) {
  const { summary, mode, percentage, disabled, onModeChange, onPercentageChange } = props;
  const handleModeChange = (event: ChangeEvent<HTMLSelectElement>) => onModeChange(event.target.value as 'automatic' | 'manual');
  const handlePercentageChange = (event: ChangeEvent<HTMLInputElement>) => onPercentageChange(event.target.value);

  return <div className="commission-fields">
    <dl className="commission-summary"><div><dt>Taux actuellement enregistré</dt><dd>{summary.effective_percentage}%</dd></div><div><dt>Réparations terminées hors SAV</dt><dd>{summary.completed_repairs}</dd></div></dl>
    <label>Mode de commission<select value={mode} onChange={handleModeChange} disabled={disabled}><option value="automatic">Automatique — selon les paliers</option><option value="manual">Manuel — taux personnalisé</option></select></label>
    {mode === 'manual' ? <label>Part INTECH pour ce technicien (%)<input type="number" min="0" max="100" step="0.01" value={percentage} onChange={handlePercentageChange} disabled={disabled} required /><small>Ce taux remplace les paliers jusqu’au retour en mode automatique.</small></label> : <p className="commission-help">Le taux automatique actuel est de <strong>{summary.automatic_percentage}%</strong>. Il suit les paliers définis dans Réglages → Commissions.</p>}
    {summary.pending_breakdowns > 0 && <p className="commission-warning">{summary.pending_breakdowns} réparation(s) sans coût de main-d’œuvre enregistré : aucune commission déduite pour ces dossiers.</p>}
    <CommissionHistory entries={summary.recent_commissions} />
  </div>;
}
