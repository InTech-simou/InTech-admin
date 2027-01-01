type Props = { identity: { evidence_type?: string; nameplate_image_url?: string; internal_reference?: string; internal_model_reference?: string; model_number?: string; serial_number?: string } };
export function DeviceEvidenceDetails(props: Props) {
  const { identity } = props;
  if (!identity.evidence_type) return null;
  return <div style={{ marginTop: 16 }}>
    <h4>Identification de l’appareil</h4>
    {identity.evidence_type === 'NAMEPLATE_PHOTO' && identity.nameplate_image_url ? <div className="request-media-grid"><a href={identity.nameplate_image_url} target="_blank" rel="noopener noreferrer"><img src={identity.nameplate_image_url} alt="Plaque signalétique de l’appareil" loading="lazy" /></a></div> : <><p>Appareil sans plaque signalétique</p><div className="request-detail-grid"><div className="request-detail-value"><span>Référence INTECH</span><b>{identity.internal_reference || '—'}</b></div><div className="request-detail-value"><span>Référence modèle interne</span><b>{identity.internal_model_reference || '—'}</b></div></div><p className="request-detail-hint">Ces références internes ne sont pas les numéros du fabricant.</p></>}
    <p className="request-detail-hint">L’identification ne prouve ni la propriété de l’appareil ni la validité d’une garantie.</p>
  </div>;
}
