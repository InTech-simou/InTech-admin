import { useState, type ChangeEvent } from 'react';
import type { ApiRecord } from '../../../../types';
import type { RequestValues } from '../model';
type Props={values:RequestValues;clients:ApiRecord[];loading:boolean;error:string;onRetry:()=>void;onChange:(patch:Partial<RequestValues>)=>void};
export const clientName=(client:ApiRecord)=>[client.first_name,client.last_name].filter(Boolean).join(' ');
export function ClientStep(props:Props){
 const {values,clients,loading,error,onRetry,onChange}=props;
 const [query,setQuery]=useState('');
 const handleQuery=(event:ChangeEvent<HTMLInputElement>)=>setQuery(event.target.value);
 const handleChoose=(event:ChangeEvent<HTMLSelectElement>)=>{const client=clients.find(item=>String(item.id)===event.target.value);onChange({clientId:event.target.value,contactName:client?clientName(client):'',contactPhone:String(client?.phone_number||'')});};
 const handleField=(event:ChangeEvent<HTMLInputElement>)=>onChange({[event.target.name]:event.target.value});
 const shown=clients.filter(client=>String(client.id)===values.clientId||`${clientName(client)} ${client.phone_number||''}`.toLowerCase().includes(query.toLowerCase()));
 return <><div className="create-request-intro"><h3>Client et contact sur place</h3><p>La demande sera enregistrée dans le compte choisi. Le contact peut être une autre personne sur place.</p></div>{loading?<p role="status">Chargement des clients…</p>:error?<div className="api-error" role="alert"><p>{error}</p><button type="button" className="button subtle" onClick={onRetry}>Réessayer</button></div>:<><label className="create-request-field">Rechercher le client<input value={query} onChange={handleQuery} placeholder="Nom ou téléphone…"/></label><label className="create-request-field">Compte client *<select value={values.clientId} onChange={handleChoose}><option value="">Sélectionner un client…</option>{shown.map(client=><option key={client.id} value={client.id}>{clientName(client)} · {client.phone_number||client.email||'Sans téléphone'}</option>)}</select></label>{!clients.length&&<p>Aucun compte client. Créez-le d’abord dans Clients.</p>}</>}<div className="create-request-two"><label className="create-request-field">Nom du contact *<input name="contactName" maxLength={255} value={values.contactName} onChange={handleField}/></label><label className="create-request-field">Téléphone du contact *<input name="contactPhone" maxLength={20} inputMode="tel" value={values.contactPhone} onChange={handleField} placeholder="Ex. 0770000000"/></label></div></>;
}
