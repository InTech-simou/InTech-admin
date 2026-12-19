import type { ChangeEvent, MouseEvent } from 'react';
import { Add, Trash } from 'iconsax-react';
import type { TierDraft } from '../types';

type Props = { defaultRate: string; tiers: TierDraft[]; disabled: boolean; onDefaultChange: (value: string) => void; onTiersChange: (value: TierDraft[]) => void };

export function CommissionPolicyForm(props: Props) {
  const { defaultRate, tiers, disabled, onDefaultChange, onTiersChange } = props;
  const handleDefaultChange = (event: ChangeEvent<HTMLInputElement>) => onDefaultChange(event.target.value);
  const handleAdd = () => onTiersChange([...tiers, { completed_repairs: '', percentage: '' }]);
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const index = Number(event.target.dataset.index);
    const field = event.target.name as keyof TierDraft;
    onTiersChange(tiers.map((tier, position) => position === index ? { ...tier, [field]: event.target.value } : tier));
  };
  const handleRemove = (event: MouseEvent<HTMLButtonElement>) => onTiersChange(tiers.filter((_, index) => index !== Number(event.currentTarget.dataset.index)));

  return <div className="commission-fields">
    <label>Taux de départ INTECH (%)<input type="number" min="0" max="100" step="0.01" value={defaultRate} onChange={handleDefaultChange} disabled={disabled} required /></label>
    <div className="commission-section-heading"><h3>Paliers automatiques</h3><button type="button" className="button subtle" onClick={handleAdd} disabled={disabled || tiers.length >= 30}><Add size={16} />Ajouter un palier</button></div>
    <p className="commission-help">Après le nombre de réparations indiqué, le nouveau taux s’applique aux prochaines réparations. Les seuils augmentent et les taux diminuent.</p>
    {!tiers.length && <p className="commission-empty">Aucun palier défini. Le taux de départ reste appliqué.</p>}
    {tiers.map((tier, index) => <div className="commission-tier" key={index}>
      <label>Réparations terminées<input type="number" min="1" max="1000000" step="1" name="completed_repairs" data-index={index} value={tier.completed_repairs} onChange={handleChange} disabled={disabled} required /></label>
      <label>Part INTECH (%)<input type="number" min="0" max="100" step="0.01" name="percentage" data-index={index} value={tier.percentage} onChange={handleChange} disabled={disabled} required /></label>
      <button type="button" className="icon-button" data-index={index} onClick={handleRemove} disabled={disabled} aria-label={`Supprimer le palier ${index + 1}`}><Trash size={18} /></button>
    </div>)}
  </div>;
}
