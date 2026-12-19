import type { ChangeEvent } from 'react';
import type { WeeklyHours } from '../types';
type Props = { value: WeeklyHours; disabled: boolean; onChange: (value: WeeklyHours) => void };
const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
export function WeeklyHoursRow(props: Props) {
  const { value, disabled, onChange } = props;
  const label = DAYS[value.day];
  const handleOpen = (event: ChangeEvent<HTMLInputElement>) => onChange({ ...value, open: event.target.checked });
  const handleStart = (event: ChangeEvent<HTMLInputElement>) => onChange({ ...value, start: event.target.value });
  const handleEnd = (event: ChangeEvent<HTMLInputElement>) => onChange({ ...value, end: event.target.value });
  return <div className="calendar-week-row"><label className="calendar-open"><input type="checkbox" checked={value.open} onChange={handleOpen} disabled={disabled} /><span>{label}</span></label><label className="calendar-time"><span className="sr-only">Début — {label}</span><input type="time" value={value.start} onChange={handleStart} disabled={disabled || !value.open} aria-label={`Début — ${label}`} required={value.open} /></label><span className="calendar-to">à</span><label className="calendar-time"><span className="sr-only">Fin — {label}</span><input type="time" value={value.end} onChange={handleEnd} disabled={disabled || !value.open} aria-label={`Fin — ${label}`} required={value.open} /></label></div>;
}
