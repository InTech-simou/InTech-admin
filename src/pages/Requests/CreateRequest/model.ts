import catalog from '../../../data/technicianCatalog.json';
import problems from '../../../data/clientDeviceProblems.json';
export const AC_BTUS = [9000, 12000, 18000, 24000, 30000, 36000, 45000, 60000];
export type RequestValues = {
  service: 'domicile' | 'ac'; offer: 'flexible' | 'warranty'; deviceKey: string; symptoms: string[]; description: string;
  clientId: string; contactName: string; contactPhone: string; latitude: string; longitude: string;
  province: string; city: string; date: string; timeFrom: string; timeTo: string; promoCode: string;
  acService: string; clientType: string; acType: string; housing: 'apartment' | 'villa'; floor: string; notes: string; counts: Record<string, string>;
};
export const initialRequestValues = (): RequestValues => ({ service:'domicile', offer:'flexible', deviceKey:'', symptoms:[], description:'', clientId:'', contactName:'', contactPhone:'', latitude:'', longitude:'', province:'', city:'', date:'', timeFrom:'', timeTo:'', promoCode:'', acService:'1', clientType:'1', acType:'1', housing:'apartment', floor:'', notes:'', counts:{} });
const categories: Record<string,string> = { refrigeration:'appliance_fridge', freezer:'appliance_fridge', 'display-fridge':'appliance_fridge', 'washing-machine':'appliance_washing_machine', dryer:'appliance_washing_machine', dishwasher:'appliance_dishwasher', 'air-conditioner':'appliance_ac', tv:'appliance_tv', oven:'appliance_oven', cooker:'appliance_oven', microwave:'appliance_microwave', 'gas-hob':'appliance_oven', grill:'appliance_oven' };
export function problemCategory(deviceKey: string) {
  const group = catalog.flatMap(domain => domain.groups).find(group => group.devices.some(device => device.id === deviceKey));
  return categories[group?.id || deviceKey] ?? (problems.categories.some(category => category.id === deviceKey) ? deviceKey : 'appliance_small');
}
export const clientSymptoms = (key: string) => problems.categories.find(category => category.id === problemCategory(key))?.issues ?? [];
export const acUnits = (values: RequestValues) => AC_BTUS.filter(btu => Number(values.counts[btu]) > 0).map(btu => ({btu,count:Number(values.counts[btu])}));
export const maxRequestPhotos = (values: RequestValues) => values.service === 'ac' ? Math.min(10, Math.max(1, acUnits(values).reduce((sum,unit) => sum + unit.count,0)) * 2) : 3;
export const normalizeContactPhone = (phone: string) => phone.replace(/[\s()-]/g,'').replace(/^\+?213/,'').replace(/^0/,'');
export const localDate = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; };
function validAppointmentDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}
const validAppointmentTime = (value: string) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
export function stepError(step: number, values: RequestValues): string {
  if (step === 0) return '';
  if (step === 1) {
    if (values.service === 'domicile' && !values.deviceKey) return 'Choisissez un appareil.';
    if (values.service === 'domicile' && !values.symptoms.length && !values.description.trim()) return 'Choisissez un symptôme ou décrivez le besoin.';
    if (values.service === 'ac' && (!acUnits(values).length || Object.values(values.counts).some(count => count !== '' && !/^(?:[0-9]|[1-4][0-9]|50)$/.test(count)))) return 'Indiquez au moins un climatiseur, avec une quantité de 0 à 50 par puissance.';
    if (values.service === 'ac' && values.housing === 'apartment' && values.floor && (!/^\d+$/.test(values.floor) || Number(values.floor)>150)) return 'Indiquez un étage valide.';
    if (values.notes.length>300 || values.description.length>3000) return 'Le texte dépasse la longueur autorisée.';
  }
  if (step === 2 && (!values.clientId || !values.contactName.trim() || !/^[+\d\s()-]+$/.test(values.contactPhone) || !/^\d{9,15}$/.test(normalizeContactPhone(values.contactPhone)))) return 'Choisissez le client et vérifiez le nom et le téléphone du contact.';
  if (step === 3) {
    if (!values.latitude.trim() || !values.longitude.trim() || !Number.isFinite(Number(values.latitude)) || !Number.isFinite(Number(values.longitude)) || Math.abs(Number(values.latitude))>90 || Math.abs(Number(values.longitude))>180) return 'Placez le point exact sur la carte.';
    if (!values.province || !values.city.trim()) return 'Choisissez la wilaya et renseignez l’adresse.';
    if (!validAppointmentDate(values.date) || values.date<localDate() || !validAppointmentTime(values.timeFrom) || !validAppointmentTime(values.timeTo) || values.timeTo<=values.timeFrom) return 'Choisissez une date et un créneau valides.';
  }
  return '';
}
export function requestPayload(values: RequestValues): Record<string,string> {
  const [year,month,day] = values.date.split('-');
  const payload: Record<string,string> = {client_id:values.clientId,reparation_type:values.service,service_type:values.offer,contact_name:values.contactName.trim(),contact_phone_number:normalizeContactPhone(values.contactPhone),latitude:values.latitude,longitude:values.longitude,province:values.province,city:values.city.trim(),availability:JSON.stringify([`${Number(day)}/${Number(month)}/${year} : ${values.timeFrom} - ${values.timeTo}`])};
  if (values.service==='domicile') Object.assign(payload,{device_type:problemCategory(values.deviceKey),device_model:values.deviceKey,problem:JSON.stringify(values.symptoms),problem_description:values.description.trim(),...(values.promoCode.trim()?{promo_code:values.promoCode.trim()}: {})});
  else Object.assign(payload,{ac_service_type:values.acService,client_type:values.clientType,ac_type:values.acType,housing_type:values.housing,floor:values.housing==='apartment'?values.floor:'',units:JSON.stringify(acUnits(values)),quantity:String(acUnits(values).reduce((sum,unit)=>sum+unit.count,0)),notes:values.notes.trim()});
  return payload;
}
