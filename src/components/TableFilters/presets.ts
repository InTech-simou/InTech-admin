import type { ApiRecord, ApiRow } from '../../types';
import type { FilterField } from './filterRows';
export function rawRow(row: ApiRow): ApiRecord {
  try { return JSON.parse(String(row._raw || '{}')); } catch { return {}; }
}
const child = (row: ApiRow) => { const raw = rawRow(row); return raw.sav_company_request || raw.domicile_request || raw.ac_request || raw.workshop_request || {}; };
export const requestFilters: FilterField[] = [
  { key: 'priority', label: 'Priorité', value: row => row.Priorité },
  { key: 'status', label: 'État', value: row => row.Statut },
  { key: 'service', label: 'Service', value: row => row.Type },
  { key: 'device', label: 'Appareil', value: row => row.Appareil },
  { key: 'technician', label: 'Technicien', value: row => row.Technicien },
  { key: 'assigned', label: 'Assignation', value: row => child(row).technician_id ? 'assigned' : 'unassigned', options: [{value:'assigned',label:'Assignée'},{value:'unassigned',label:'Non assignée'}] },
  { key: 'company', label: 'Entreprise SAV', value: row => rawRow(row).sav_company?.name },
  { key: 'province', label: 'Wilaya', value: row => child(row).location?.province },
  { key: 'from', label: 'Créée à partir du', type: 'date-from', value: row => rawRow(row).created_at },
  { key: 'to', label: 'Créée jusqu’au', type: 'date-to', value: row => rawRow(row).created_at },
];
export const technicianFilters: FilterField[] = [
  { key: 'status', label: 'État du compte', value: row => row.Statut },
  { key: 'profile', label: 'Profil', value: row => row.Type, options: [{value:'technician',label:'À domicile'},{value:'ac',label:'Climatisation'},{value:'workshop',label:'Atelier'},{value:'electronic',label:'Électronique'}] },
  { key: 'available', label: 'Disponible', value: row => row.Disponible },
  { key: 'company', label: 'Entreprise liée', value: row => { const raw = rawRow(row); return raw.sav_companies?.map((company: ApiRecord) => company.name) ?? (raw.sav_company?.name ? [raw.sav_company.name] : []); } },
  { key: 'points', label: 'Mode de travail', value: row => rawRow(row).is_points_based ? 'points' : 'partner', options: [{value:'points',label:'Avec points'},{value:'partner',label:'Partenaire'}] },
  { key: 'field', label: 'Domaine', value: row => rawRow(row).fields },
  { key: 'province', label: 'Wilaya', value: row => rawRow(row).user?.location?.province },
  { key: 'rating', label: 'Note minimale', type: 'minimum', value: row => rawRow(row).avg_rating },
];
