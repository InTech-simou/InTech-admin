import { localDate } from '../CreateRequest/model';
import type { ChangeEvent } from 'react';
import { TechnicianLocationPicker } from '../../../components/TechnicianLocationPicker';
import wilayas from '../../../data/wilayas.json';
type Props = { latitude: string; longitude: string; province: string; city: string; date: string; timeFrom: string; timeTo: string; onChange: (values: Partial<Record<'latitude' | 'longitude' | 'province' | 'city' | 'date' | 'timeFrom' | 'timeTo', string>>) => void };
export function RequestLocationFields(props: Props) {
  const { latitude, longitude, province, city, date, timeFrom, timeTo, onChange } = props;
  const handleFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onChange({ [event.target.name]: event.target.value });
  const handlePosition = (lat: number, lng: number) => onChange({ latitude: String(lat), longitude: String(lng) });
  return <>
    <TechnicianLocationPicker latitude={latitude ? Number(latitude) : null} longitude={longitude ? Number(longitude) : null} onChange={handlePosition} title="Adresse d’intervention" description="Zoomez sur l’adresse du client et cliquez pour placer le point exact. Vous pouvez aussi préciser les coordonnées ci-dessous." />
    <details><summary>Coordonnées GPS</summary><div className="create-request-two"><label className="create-request-field">Latitude<input type="number" min="-90" max="90" step="any" value={latitude} name="latitude" onChange={handleFieldChange} /></label><label className="create-request-field">Longitude<input type="number" min="-180" max="180" step="any" value={longitude} name="longitude" onChange={handleFieldChange} /></label></div></details>
    <div className="create-request-two"><label className="create-request-field">Wilaya *<select value={province} name="province" onChange={handleFieldChange} required><option value="">Choisir une wilaya…</option>{wilayas.map(wilaya => <option key={wilaya.id} value={wilaya.id}>{wilaya.code} — {wilaya.name}</option>)}</select></label><label className="create-request-field">Commune et adresse *<input value={city} name="city" onChange={handleFieldChange} placeholder="Commune, rue, bâtiment…" required /></label></div>
    <div className="create-request-two"><label className="create-request-field">Date souhaitée *<input type="date" value={date} min={localDate()} name="date" onChange={handleFieldChange} required /></label><div className="create-request-two"><label className="create-request-field">De *<input type="time" value={timeFrom} name="timeFrom" onChange={handleFieldChange} required /></label><label className="create-request-field">À *<input type="time" value={timeTo} min={timeFrom || undefined} name="timeTo" onChange={handleFieldChange} required /></label></div></div>
  </>;
}
