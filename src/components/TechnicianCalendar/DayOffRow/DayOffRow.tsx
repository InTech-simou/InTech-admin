import { Trash } from 'iconsax-react';
import type { ChangeEvent } from 'react';
import type { DayOff } from '../types';
type Props = { index: number; value: DayOff; disabled: boolean; onChange: (index: number, value: DayOff) => void; onRemove: (index: number) => void };
export function DayOffRow(props: Props) {
  const { index, value, disabled, onChange, onRemove } = props;
  const handleStart = (event: ChangeEvent<HTMLInputElement>) => onChange(index, { ...value, from_date: event.target.value });
  const handleEnd = (event: ChangeEvent<HTMLInputElement>) => onChange(index, { ...value, to_date: event.target.value });
  const handleNote = (event: ChangeEvent<HTMLInputElement>) => onChange(index, { ...value, note: event.target.value });
  const handleRemove = () => onRemove(index);
  return <div className="calendar-day-off"><div className="calendar-date-range"><label>Du<input type="date" value={value.from_date} onChange={handleStart} disabled={disabled} required /></label><label>Au<input type="date" min={value.from_date || undefined} value={value.to_date} onChange={handleEnd} disabled={disabled} required /></label><button type="button" className="icon-button" onClick={handleRemove} disabled={disabled} aria-label={`Supprimer l’absence ${index + 1}`}><Trash size={18} /></button></div><label>Note interne (facultatif)<input type="text" maxLength={255} value={value.note ?? ''} onChange={handleNote} disabled={disabled} placeholder="Congé, formation…" /></label></div>;
}
