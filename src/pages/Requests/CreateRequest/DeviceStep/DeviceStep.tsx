import { useState, type ChangeEvent, type MouseEvent } from 'react';
import { Gallery } from 'iconsax-react';
import { normalizeApiBase } from '../../../../config/api';
import type { ApiRecord } from '../../../../types';
import { clientSymptoms, type RequestValues } from '../model';
type Props={values:RequestValues;devices:ApiRecord[];base:string;onChange:(patch:Partial<RequestValues>)=>void};
export function DeviceStep(props:Props){
 const {values,devices,base,onChange}=props;
 const [query,setQuery]=useState('');
 const handleQuery=(event:ChangeEvent<HTMLInputElement>)=>setQuery(event.target.value);
 const handleChoose=(event:MouseEvent<HTMLButtonElement>)=>onChange({deviceKey:event.currentTarget.dataset.device||'',symptoms:[],description:''});
 const handleSymptom=(event:ChangeEvent<HTMLInputElement>)=>onChange({symptoms:event.target.checked?[...values.symptoms,event.target.value]:values.symptoms.filter(id=>id!==event.target.value)});
 const handleDescription=(event:ChangeEvent<HTMLTextAreaElement>)=>onChange({description:event.target.value});
 const imageUrl=(image:unknown)=>{if(typeof image!=='string')return '';try{return new URL(image,`${normalizeApiBase(base)}/`).toString();}catch{return '';}};
 const active=devices.filter(device=>device.is_active!==false&&device.device_key&&device.catalog_scope!=='company_sav'&&!device.sav_company_id);
 const shown=active.filter(device=>String(device.name_fr||device.device_key).toLowerCase().includes(query.toLowerCase()));
 const symptoms=values.deviceKey?clientSymptoms(values.deviceKey):[];
 return <><div className="create-request-intro"><h3>Appareil et symptômes</h3><p>Décrivez ce que constate le client. Le technicien établira ensuite son diagnostic.</p></div><label className="create-request-field">Rechercher un appareil<input value={query} onChange={handleQuery} placeholder="Nom de l’appareil…"/></label><div className="create-request-devices">{shown.map(device=>{const image=device.image_url||device.image;const uri=imageUrl(image);return <button key={device.id||device.device_key} type="button" data-device={device.device_key} onClick={handleChoose} aria-pressed={values.deviceKey===device.device_key} className={values.deviceKey===device.device_key?'selected':''}><span className="create-request-device-media">{uri?<img src={uri} alt=""/>:<Gallery size={30}/>}</span><strong>{device.name_fr||device.name_ar||device.device_key}</strong></button>;})}</div>{!shown.length&&<p role="status">Aucun appareil correspondant.</p>}{!!symptoms.length&&<div className="create-request-issues"><h4>Symptômes constatés</h4><div>{symptoms.map(symptom=><label key={symptom.id}><input type="checkbox" value={symptom.id} checked={values.symptoms.includes(symptom.id)} onChange={handleSymptom}/><span>{symptom.label}</span></label>)}</div></div>}<label className="create-request-field">Description du besoin<textarea rows={3} maxLength={3000} value={values.description} onChange={handleDescription} placeholder="Précisez les symptômes, leur fréquence ou une information utile…"/><small>Choisissez au moins un symptôme ou renseignez une description.</small></label></>;
}
