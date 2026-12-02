import { CloseCircle as X, Copy, Edit2, ShieldTick } from 'iconsax-react';
import { showToast } from '../../../components/ToastCenter/ToastCenter';
import type { Placement } from '../types';
import { coverageLabels } from '../types';

type Props = { placement: Placement; companyName: string; claimCode: string; busy: boolean; onClose: () => void; onEdit: () => void; onToggle: () => void };
const dateLabel = (value: string) => new Date(value).toLocaleDateString('fr-DZ');

export function CompanySavDetails(props: Props) {
  const { placement, companyName, claimCode, busy, onClose, onEdit, onToggle } = props;
  const claimLink = claimCode ? `intech://reparation/warranty/company-device-claim?code=${encodeURIComponent(claimCode)}` : '';
  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(claimLink); showToast({ tone: 'success', title: 'Lien de réclamation copié' }); }
    catch { showToast({ tone: 'error', title: 'Copie impossible', description: 'Sélectionnez le lien et copiez-le manuellement.' }); }
  };
  return <div className="mutation-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="mutation-drawer company-sav-details" role="dialog" aria-modal="true" aria-label="Détails du placement">
      <div className="mutation-head"><div><span className="eyebrow">PLACEMENT EN MAGASIN</span><h2>{placement.device.brand} {placement.device.model_number}</h2></div><button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><X size={19} /></button></div>
      <div className="company-sav-details-body">
        <div className="company-sav-state"><ShieldTick size={20} /><div><small>Couverture SAV</small><strong>{coverageLabels[placement.coverage.status] ?? placement.coverage.status}</strong></div></div>
        <h3>Appareil</h3><dl><div><dt>Marque et modèle</dt><dd>{placement.device.brand} {placement.device.model_number}</dd></div><div><dt>Numéro de série</dt><dd>{placement.device.serial_number}</dd></div><div><dt>Entreprise</dt><dd>{companyName}</dd></div></dl>
        <h3>Magasin</h3><dl><div><dt>Nom</dt><dd>{placement.shop_name}</dd></div><div><dt>Téléphone</dt><dd>{placement.shop_phone_number}</dd></div><div><dt>Date du placement</dt><dd>{dateLabel(placement.placed_at)}</dd></div></dl>
        <h3>Convention et conditions</h3><p>Convention n° {placement.coverage.convention_id ?? '—'}</p><p>{placement.coverage.terms || 'Aucune condition particulière enregistrée.'}</p>
        {claimCode && <div className="company-sav-claim"><strong>Code de réclamation créé</strong><p>Ce lien n’est affiché qu’une fois. Copiez-le pour préparer le QR code de l’appareil.</p><input readOnly value={claimLink} aria-label="Lien de réclamation" onFocus={event => event.target.select()} /><button type="button" className="button subtle" onClick={handleCopy}><Copy size={16} /> Copier le lien</button></div>}
      </div>
      <div className="mutation-actions"><button type="button" className="button subtle" onClick={onEdit}><Edit2 size={16} /> Modifier</button><button type="button" className="button primary" onClick={onToggle} disabled={busy || placement.coverage.status === 'CONVENTION_ENDED' || placement.coverage.status === 'NO_COVERAGE'}>{busy ? 'Enregistrement…' : placement.coverage.is_enabled ? 'Suspendre la couverture' : 'Réactiver la couverture'}</button></div>
    </section>
  </div>;
}
