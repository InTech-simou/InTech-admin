import { acUnits, clientSymptoms, type RequestValues } from '../model';
import type { ApiRecord } from '../../../../types';
import { clientName } from '../ClientStep/ClientStep';
type Props={values:RequestValues;devices:ApiRecord[];clients:ApiRecord[];photoCount:number};
export function ReviewStep(props:Props){
 const {values,devices,clients,photoCount}=props;
 const device=devices.find(device=>device.device_key===values.deviceKey);
 const client=clients.find(client=>String(client.id)===values.clientId);
 const symptoms=clientSymptoms(values.deviceKey).filter(item=>values.symptoms.includes(item.id)).map(item=>item.label);
 return <section className="create-request-review"><h4>Vérifiez avant de créer</h4><div><span>Service</span><strong>{values.service==='ac'?`${values.acService==='1'?'Installation':'Nettoyage'} · ${values.clientType==='1'?'Particulier':'Entreprise'}`:values.offer==='warranty'?'Service garanti INTECH':'Réparation flexible'}</strong></div>{values.service==='domicile'?<><div><span>Appareil</span><strong>{device?.name_fr||device?.name_ar||'Non sélectionné'}</strong></div><div><span>Symptômes</span><strong>{symptoms.join(', ')||'Décrits ci-dessous'}</strong></div><div><span>Description</span><strong>{values.description||'—'}</strong></div></>:<div><span>Climatiseurs</span><strong>{acUnits(values).map(unit=>`${unit.count} × ${unit.btu.toLocaleString('fr-DZ')} BTU`).join(', ')}</strong></div>}<div><span>Compte client</span><strong>{client?clientName(client):'Non sélectionné'}</strong></div><div><span>Contact sur place</span><strong>{values.contactName} · {values.contactPhone}</strong></div><div><span>Adresse</span><strong>{values.city||'À renseigner'}</strong></div><div><span>Créneau souhaité</span><strong>{values.date?`${values.date.split('-').reverse().join('/')} · ${values.timeFrom} – ${values.timeTo}`:'À renseigner'}</strong></div><div><span>Photos</span><strong>{photoCount}</strong></div><p>La demande sera visible dans le compte du client et attendra une assignation par INTECH.{values.service==='domicile'&&values.offer==='warranty'?' Les frais de déplacement et diagnostic suivent le tarif de la wilaya.':''}</p></section>;
}
