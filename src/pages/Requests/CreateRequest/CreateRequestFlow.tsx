import { createSubmissionTracker } from '../../../lib/requestSubmission';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type MouseEvent } from 'react';
import { ArrowLeft2, ArrowRight2, CloseCircle, Refresh, TickCircle } from 'iconsax-react';
import { apiRequest } from '../../../config/api';
import { collectPages } from '../../../lib/pagination';
import { showToast } from '../../../components/ToastCenter/ToastCenter';
import type { ApiRecord } from '../../../types';
import { RequestLocationFields } from '../RequestLocationFields';
import { ServiceStep } from './ServiceStep';
import { DeviceStep } from './DeviceStep';
import { AcDetails } from './AcDetails';
import { ClientStep } from './ClientStep';
import { PhotoField } from './PhotoField';
import { ReviewStep } from './ReviewStep';
import { initialRequestValues, maxRequestPhotos, requestPayload, stepError, type RequestValues } from './model';
import '../create-request.css';

type Props={base:string;token:string;adminId:string;devices:ApiRecord[];onClose:()=>void;onCreated:()=>void};
const steps=['Service','Détails','Client','Confirmation'];
export function CreateRequestFlow(props:Props){
 const {base,token,adminId,devices,onClose,onCreated}=props;
 const onCloseRef=useRef(onClose);onCloseRef.current=onClose;
 const dialogRef=useRef<HTMLElement>(null);
 const contentRef=useRef<HTMLDivElement>(null);
 const submitting=useRef(false);
 const tracker=useRef<ReturnType<typeof createSubmissionTracker> | null>(null);
 if(!tracker.current){let store:Storage|undefined;try{if(adminId)store=window.sessionStorage;}catch{}tracker.current=createSubmissionTracker(JSON.stringify([base,adminId]),store);}
 const [step,setStep]=useState(0);
 const [values,setValues]=useState<RequestValues>(initialRequestValues);
 const [photos,setPhotos]=useState<File[]>([]);
 const [clients,setClients]=useState<ApiRecord[]>([]);
 const [clientsLoading,setClientsLoading]=useState(true);
 const [clientsError,setClientsError]=useState('');
 const [reload,setReload]=useState(0);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const maxPhotos=maxRequestPhotos(values);
 const currentError=stepError(step,values);
 const canContinue=!busy&&!currentError&&(step!==1||photos.length<=maxPhotos)&&(step!==2||!clientsLoading&&!clientsError&&clients.some(client=>String(client.id)===values.clientId));
 const handlePatch=(patch:Partial<RequestValues>)=>{setValues(current=>({...current,...patch}));setError('');};
 const handleRetryClients=()=>setReload(current=>current+1);
 const handleClose=()=>{if(!submitting.current)onClose();};
 const handleBackdrop=(event:MouseEvent<HTMLDivElement>)=>{if(event.target===event.currentTarget)handleClose();};
 const handleBack=()=>{if(submitting.current)return;if(step>0){setStep(current=>current-1);setError('');}else onClose();};
 const handlePromo=(event:ChangeEvent<HTMLInputElement>)=>handlePatch({promoCode:event.target.value});
 const handleSubmit=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();if(submitting.current)return;
  if(!canContinue){setError(currentError||'Vérifiez les champs requis et les photos.');return;}
  if(step<3){setStep(current=>current+1);setError('');return;}
  const invalid=[0,1,2,3].map(index=>({index,error:stepError(index,values)})).find(item=>item.error);
  if(invalid){setStep(invalid.index);setError(invalid.error);return;}
  if(!clients.some(client=>String(client.id)===values.clientId)){setStep(2);setError('Sélectionnez un compte client valide.');return;}
  if(values.service==='domicile'&&!devices.some(device=>device.device_key===values.deviceKey&&device.is_active!==false&&device.catalog_scope!=='company_sav'&&!device.sav_company_id)){setStep(1);setError('Choisissez un appareil disponible.');return;}
  if(photos.length>maxPhotos){setStep(1);setError(`Retirez les photos en trop (${maxPhotos} maximum).`);return;}
  const body=new FormData();Object.entries(requestPayload(values)).forEach(([key,value])=>body.append(key,value));photos.forEach(file=>body.append('images[]',file,file.name));
  submitting.current=true;setBusy(true);setError('');
  const controller=new AbortController();const timeout=window.setTimeout(()=>controller.abort(),120000);
  try{const attempt=await tracker.current!.prepare(requestPayload(values),photos);await apiRequest(base,token,'/admin/requests',{method:'POST',body,signal:controller.signal,headers:{'Idempotency-Key':attempt.key}});showToast({tone:'success',title:'Demande créée',description:'La demande attend une assignation dans le dashboard.'});onCreated();attempt.confirm();}
  catch(cause){setError((cause instanceof Error?cause.message:'Création impossible.')+' Réessayez sans modifier les champs pour reprendre la même tentative.');}
  finally{window.clearTimeout(timeout);submitting.current=false;setBusy(false);}
 };
 useEffect(()=>{
  let active=true;const controller=new AbortController();setClientsLoading(true);setClientsError('');
  void collectPages('/admin/clients?per_page=100','clients',path=>apiRequest<ApiRecord>(base,token,path,{signal:controller.signal})).then(result=>{if(active)setClients(result.clients as ApiRecord[]);}).catch(cause=>{if(active)setClientsError(cause instanceof Error?cause.message:'Liste des clients indisponible.');}).finally(()=>{if(active)setClientsLoading(false);});
  return ()=>{active=false;controller.abort();};
 },[base,token,reload]);
 useEffect(()=>{contentRef.current?.scrollTo({top:0});},[step]);
 useEffect(()=>{
  const previous=document.activeElement as HTMLElement|null;const overflow=document.body.style.overflow;document.body.style.overflow='hidden';dialogRef.current?.focus();
  const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!submitting.current){onCloseRef.current();return;}if(event.key!=='Tab')return;const controls=Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select,textarea,summary')||[]);const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&(document.activeElement===first||document.activeElement===dialogRef.current)){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}};
  window.addEventListener('keydown',onKey);return ()=>{document.body.style.overflow=overflow;window.removeEventListener('keydown',onKey);previous?.focus();};
 },[]);
 return <div className="mutation-overlay create-request-overlay" onMouseDown={handleBackdrop}><section ref={dialogRef} tabIndex={-1} className="mutation-drawer create-request-drawer" role="dialog" aria-modal="true" aria-label="Créer une demande"><header className="create-request-head"><h2>Créer une demande</h2><button type="button" className="icon-button" onClick={handleClose} disabled={busy} aria-label="Fermer la création"><CloseCircle size={21}/></button></header><div className="create-request-progress">{steps.map((label,index)=><div key={label} aria-current={step===index?'step':undefined} className={step===index?'current':step>index?'done':''}><i>{step>index?<TickCircle size={15}/>:index+1}</i><span>{label}</span></div>)}</div><form onSubmit={handleSubmit} className="create-request-form" noValidate><div ref={contentRef} className="create-request-content">
 {step===0&&<ServiceStep values={values} onChange={handlePatch}/>}
 {step===1&&<>{values.service==='domicile'?<DeviceStep values={values} devices={devices} base={base} onChange={handlePatch}/>:<AcDetails values={values} onChange={handlePatch}/>}<PhotoField files={photos} max={maxPhotos} onChange={setPhotos} onError={setError}/>{photos.length>maxPhotos&&<p className="api-error" role="alert">Retirez les photos en trop : {maxPhotos} maximum pour cette demande.</p>}</>}
 {step===2&&<ClientStep values={values} clients={clients} loading={clientsLoading} error={clientsError} onRetry={handleRetryClients} onChange={handlePatch}/>}
 {step===3&&<><div className="create-request-intro"><h3>Lieu et confirmation</h3><p>Placez le point exact du rendez-vous avant de confirmer.</p></div><RequestLocationFields latitude={values.latitude} longitude={values.longitude} province={values.province} city={values.city} date={values.date} timeFrom={values.timeFrom} timeTo={values.timeTo} onChange={handlePatch}/>{values.service==='domicile'&&<label className="create-request-field">Code promo (facultatif)<input value={values.promoCode} onChange={handlePromo} maxLength={50}/></label>}<ReviewStep values={values} devices={devices} clients={clients} photoCount={photos.length}/></>}
 {!!error&&<div className="api-error" role="alert">{error}</div>}
 </div><footer className="create-request-actions"><button type="button" className="button subtle" onClick={handleBack} disabled={busy}><ArrowLeft2 size={16}/>{step?'Retour':'Annuler'}</button><button type="submit" className="button primary" disabled={!canContinue}>{busy?<Refresh className="spin" size={16}/>:step===3?<TickCircle size={16}/>:<ArrowRight2 size={16}/ >}{busy?'Création…':step===3?'Créer la demande':'Continuer'}</button></footer></form></section></div>;
}
