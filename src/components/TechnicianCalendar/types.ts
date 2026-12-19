export type WeeklyHours = { day: number; open: boolean; start: string; end: string };
export type DayOff = { from_date: string; to_date: string; note?: string };
export type CalendarTarget = { id: number; name: string };
export type CalendarRecord = { technician_id: number; timezone: string; revision: number; source: string; weekly_hours: WeeklyHours[]; days_off: DayOff[]; appointments: { request_id: number; request_kind: string; reference?: string; date: string; slot: string; state: string }[] };
