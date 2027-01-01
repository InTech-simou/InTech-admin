import { useEffect, useState } from 'react';
import { ExportSquare } from 'iconsax-react';
import { chargeAmountLabel, chargeApproval, chargePhotoUrl, chargeReasonLabel, type ExtraCharge } from './model';
import './request-extra-charges.css';

type ChargeRowProps = { base: string; charge: ExtraCharge };
type RequestExtraChargesProps = { base: string; charges: ExtraCharge[] };

function ChargeRow(props: ChargeRowProps) {
  const { base, charge } = props;
  const src = chargePhotoUrl(base, charge);
  const reason = chargeReasonLabel(charge.reason);
  const approval = chargeApproval(charge.approval_status);
  const [photoFailed, setPhotoFailed] = useState(false);
  const handlePhotoError = () => setPhotoFailed(true);

  useEffect(() => { setPhotoFailed(false); }, [src]);

  return <li className="request-extra-charge">
    <div className="request-extra-charge-copy">
      <div className="request-extra-charge-heading"><strong>{reason}</strong><b>{chargeAmountLabel(charge.amount)}</b></div>
      <p>{charge.description || 'Description non renseignée'}</p>
      <span className={`request-extra-charge-status ${approval.tone}`}>{approval.label}</span>
      {!src && <small>Aucune photo jointe</small>}
    </div>
    {src && <a className="request-extra-charge-photo" href={src} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir la photo du frais : ${charge.description || reason} (nouvel onglet)`}>
      {photoFailed ? <span className="request-extra-charge-photo-error">Photo indisponible</span> : <img src={src} alt={`Justificatif : ${charge.description || reason}`} loading="lazy" onError={handlePhotoError} />}
      <span>Voir la photo <ExportSquare size={12} aria-hidden="true" /></span>
    </a>}
  </li>;
}

export function RequestExtraCharges(props: RequestExtraChargesProps) {
  const { base, charges } = props;
  return <ul className="request-extra-charges">{charges.map(charge => <ChargeRow key={charge.id} base={base} charge={charge} />)}</ul>;
}
