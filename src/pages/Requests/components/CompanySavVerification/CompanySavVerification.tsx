import { useEffect, useState } from 'react';
import { apiRequest } from '../../../../config/api';
import { formatAvailability } from '../../../../lib/availability';
import { AvailabilitySlots } from '../AvailabilitySlots';
import type { ApiRecord } from '../../../../types';
import './company-sav-verification.css';

type Props = {
  base: string;
  token: string;
  request: ApiRecord;
  onVerified: () => void;
};

export function CompanySavVerification(props: Props) {
  const { base, token, request, onVerified } = props;
  const sav = request.sav_company_request || {};
  const [name, setName] = useState(String(sav.contact_name || ''));
  const [phone, setPhone] = useState(String(sav.contact_phone || ''));
  const [address, setAddress] = useState(String(sav.address || ''));
  const [details, setDetails] = useState(String(sav.details || ''));
  const [preferredAvailability, setPreferredAvailability] = useState(formatAvailability(sav.preferred_availability));
  const [kind, setKind] = useState(String(sav.service_kind || 'repair'));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const verify = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setMessage('Nom, téléphone et adresse sont obligatoires.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await apiRequest(base, token, `/admin/company-sav-requests/${sav.id}/verify`, {
        method: 'POST',
        body: JSON.stringify({ contact_name: name.trim(), contact_phone: phone.trim(), address: address.trim(), details: details.trim(), preferred_availability: preferredAvailability.trim(), service_kind: kind }),
      });
      onVerified();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'La vérification a échoué.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    setName(String(sav.contact_name || ''));
    setPhone(String(sav.contact_phone || ''));
    setAddress(String(sav.address || ''));
    setDetails(String(sav.details || ''));
    setPreferredAvailability(formatAvailability(sav.preferred_availability));
    setKind(String(sav.service_kind || 'repair'));
  }, [sav.id]);

  return <section className="request-detail-section">
    <div className="request-detail-section-head"><h3>Appel de vérification · SAV entreprise</h3></div>
    <p className="request-detail-hint">Le QR indique seulement l’entreprise. Confirmez avec le client l’appareil, le lieu et le type d’intervention avant la suite du dossier.</p>
    <div className="request-detail-grid">
      <div className="request-detail-value"><span>Entreprise</span><b>{request.sav_company?.name || '—'}</b></div>
      <div className="request-detail-value"><span>Appareil déclaré</span><b>{sav.device_product?.name_fr || '—'}</b></div>
      <div className="request-detail-value"><span>État</span><b>{sav.verification_status === 'VERIFIED' ? 'Vérifiée' : 'À appeler'}</b></div>
      <AvailabilitySlots label="Créneau souhaité" value={sav.preferred_availability} fallback="À confirmer par téléphone" />
    </div>
    {sav.verification_status === 'NEEDS_CLIENT_CALL' && <div className="company-sav-verify-form">
      <label>Nom du contact<input value={name} onChange={event => setName(event.target.value)} /></label>
      <label>Téléphone<input value={phone} onChange={event => setPhone(event.target.value)} /></label>
      <label>Adresse<input value={address} onChange={event => setAddress(event.target.value)} /></label>
      <label>Intervention<select value={kind} onChange={event => setKind(event.target.value)}><option value="repair">Réparation</option><option value="installation">Installation</option></select></label>
      <label>Précisions<textarea value={details} onChange={event => setDetails(event.target.value)} rows={3} /></label>
      <label>Créneau souhaité<textarea value={preferredAvailability} onChange={event => setPreferredAvailability(event.target.value)} rows={2} /></label>
      {message && <p role="alert" className="request-detail-error">{message}</p>}
      <button type="button" className="button primary" onClick={verify} disabled={busy}>{busy ? 'Enregistrement…' : 'Confirmer après l’appel'}</button>
    </div>}
    {sav.verification_status === 'VERIFIED' && !sav.technician_id && <p className="request-detail-hint">Demande vérifiée. Assignez maintenant un technicien lié à cette entreprise.</p>}
  </section>;
}
