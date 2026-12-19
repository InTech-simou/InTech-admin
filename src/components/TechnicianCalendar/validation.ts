import type { DayOff, WeeklyHours } from './types';
const validTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
export function validCalendar(hours: WeeklyHours[], off: DayOff[]): boolean {
  return hours.length === 7 && new Set(hours.map(day => day.day)).size === 7 && hours.every(day => Number.isInteger(day.day) && day.day >= 0 && day.day <= 6 && (!day.open || (validTime(day.start) && validTime(day.end) && day.end > day.start))) && off.length <= 100 && off.every(day => validDate(day.from_date) && validDate(day.to_date) && day.to_date >= day.from_date && (day.note?.length ?? 0) <= 255);
}
export function calendarDate(date: string): string { return new Date(`${date}T12:00:00+01:00`).toLocaleDateString('fr-DZ', { dateStyle: 'medium', timeZone: 'Africa/Algiers' }); }
