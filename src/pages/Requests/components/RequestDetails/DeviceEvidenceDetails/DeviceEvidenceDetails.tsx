type DeviceIdentity = {evidence_type?:string;nameplate_image_url?:string;internal_reference?:string;internal_model_reference?:string};
type Unit = {unit_index:number;btu?:number|null;device_identity?:DeviceIdentity|null};
type Props = {identity?:DeviceIdentity|null;units?:Unit[]};
export function DeviceEvidenceDetails(props:Props) {
  const {identity,units} = props;
  const saved=units?.filter(unit=>unit.device_identity?.evidence_type).sort((a,b)=>a.unit_index-b.unit_index) || [];
  const entries=saved.length ? saved : identity?.evidence_type ? [{unit_index:0,device_identity:identity}] : [];
  if (!entries.length) return null;
  return <section style={{marginTop:16}}>
    <h4>Identification {entries.length>1 ? 'des appareils' : 'de l’appareil'}</h4>
    {entries.map(unit=><DeviceUnitEvidence key={unit.unit_index} identity={unit.device_identity!}
      label={entries.length>1 ? `Unité ${unit.unit_index+1}${'btu' in unit && unit.btu ? ` · ${Number(unit.btu).toLocaleString('fr-FR')} BTU` : ''}` : undefined} />)}
    <p className="request-detail-hint">L’identification ne prouve ni la propriété de l’appareil ni la validité d’une garantie.</p>
  </section>;
}
type UnitProps = {identity:DeviceIdentity;label?:string};
function DeviceUnitEvidence(props:UnitProps) {
  const {identity,label} = props;
  return <div style={{paddingBlock:12}}>
    {label && <h5 style={{marginBottom:12}}>{label}</h5>}
    {identity.evidence_type === 'NAMEPLATE_PHOTO' ? identity.nameplate_image_url ?
      <div className="request-media-grid"><a href={identity.nameplate_image_url} target="_blank" rel="noopener noreferrer"><img src={identity.nameplate_image_url} alt={`Plaque signalétique${label ? ` — ${label}` : ''}`} loading="lazy" /></a></div> :
      <p>Photo de la plaque indisponible</p> : <>
      <p>Appareil sans plaque signalétique</p><div className="request-detail-grid">
        <div className="request-detail-value"><span>Référence INTECH</span><b>{identity.internal_reference || '—'}</b></div>
        <div className="request-detail-value"><span>Référence modèle interne</span><b>{identity.internal_model_reference || '—'}</b></div>
      </div><p className="request-detail-hint">Ces références internes ne sont pas les numéros du fabricant.</p>
    </>}
  </div>;
}
