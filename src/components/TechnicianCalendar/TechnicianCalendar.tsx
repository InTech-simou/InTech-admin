import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { CloseCircle, Add, Refresh } from 'iconsax-react';
import { apiRequest } from '../../config/api';
import { WeeklyHoursRow } from './WeeklyHoursRow';
import { DayOffRow } from './DayOffRow';
import { calendarDate, validCalendar } from './validation';
import type { CalendarRecord, CalendarTarget, DayOff, WeeklyHours } from './types';
import './technician-calendar.css';

type Props = { base: string; token: string; technician: CalendarTarget; onClose: () => void };
export function TechnicianCalendar(props: Props) {
  const { base, token, technician, onClose } = props;
  const titleId = useId();
  const dialog = useRef<HTMLElement>(null);
  const endpoint = `/admin/technicians/${technician.id}/calendar`;
  const [record, setRecord] = useState<CalendarRecord | null>(null);
  const [hours, setHours] = useState<WeeklyHours[]>([]);
  const [daysOff, setDaysOff] = useState<DayOff[]>([]);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const valid = validCalendar(hours, daysOff);
  const orderedHours = [...hours].sort((a, b) => ((a.day + 6) % 7) - ((b.day + 6) % 7));

  const applyRecord = (next: CalendarRecord) => { setRecord(next); setHours(next.weekly_hours); setDaysOff(next.days_off); };
  const handleReload = () => { setRecord(null); setError(''); setNotice(''); setReload(value => value + 1); };
  const handleHour = (value: WeeklyHours) => { setHours(previous => previous.map(day => day.day === value.day ? value : day)); setNotice(''); };
  const handleDayOff = (index: number, value: DayOff) => { setDaysOff(previous => previous.map((day, i) => i === index ? value : day)); setNotice(''); };
  const handleRemoveDayOff = (index: number) => { setDaysOff(previous => previous.filter((_, i) => i !== index)); setNotice(''); };
  const handleAddDayOff = () => { setDaysOff(previous => [...previous, { from_date: '', to_date: '', note: '' }]); setNotice(''); };
  const handleBackdrop = (event: MouseEvent<HTMLDivElement>) => { if (!busy && event.target === event.currentTarget) onClose(); };
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!record || !valid || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const next = await apiRequest<CalendarRecord>(base, token, endpoint, { method: 'PUT', body: JSON.stringify({ revision: record.revision, weekly_hours: hours, days_off: daysOff.map(day => ({ from_date: day.from_date, to_date: day.to_date, note: day.note })) }) });
      applyRecord(next); setNotice('Calendrier enregistré. Les disponibilités des clients sont mises à jour.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Enregistrement impossible. Réessayez.'); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    const controller = new AbortController();
    void apiRequest<CalendarRecord>(base, token, endpoint, { signal: controller.signal })
      .then(next => { if (!controller.signal.aborted) applyRecord(next); })
      .catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Chargement impossible.'); });
    return () => controller.abort();
  }, [base, token, endpoint, reload]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; dialog.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) onClose();
      if (event.key !== 'Tab') return;
      const controls = dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled)');
      const first = controls?.[0]; const last = controls?.[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', handleKey); previous?.focus(); };
  }, [onClose, busy]);

  return <div className="mutation-overlay" role="presentation" onMouseDown={handleBackdrop}>
    <section className="mutation-drawer calendar-drawer" ref={dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
      <div className="mutation-head"><div><h2 id={titleId}>Calendrier du technicien</h2><p>{technician.name}</p></div><button type="button" className="icon-button" aria-label="Fermer" disabled={busy} onClick={onClose}><CloseCircle size={20} /></button></div>
      <form className="calendar-form" onSubmit={handleSubmit}>
        <div className="calendar-body">
          <p className="calendar-rule">Heure d’Algérie · Une visite par créneau. Ce calendrier concerne les demandes à domicile et la climatisation des particuliers. Les demandes SAV restent gérées par INTECH.</p>
          {!record && !error && <p role="status">Chargement du calendrier…</p>}
          {record && <>
            <section className="calendar-section"><h3>Horaires habituels</h3><p>Un créneau est proposé uniquement s’il tient entièrement dans ces horaires.</p>{record.source !== 'admin' && <p className="calendar-default">Horaires repris de l’inscription, ou de la plage 09:00–21:00 si aucun horaire n’était renseigné. Vérifiez les jours travaillés avant d’enregistrer.</p>}<div className="calendar-week">{orderedHours.map(day => <WeeklyHoursRow key={day.day} value={day} disabled={busy} onChange={handleHour} />)}</div></section>
            <section className="calendar-section"><div className="calendar-section-head"><h3>Absences et jours de repos</h3><button type="button" className="button subtle" disabled={busy || daysOff.length >= 100} onClick={handleAddDayOff}><Add size={17} />Ajouter une absence</button></div><p>Dates de début et de fin incluses.</p>{!daysOff.length && <p className="calendar-empty">Aucune absence enregistrée.</p>}<div className="calendar-off-list">{daysOff.map((off, index) => <DayOffRow key={index} index={index} value={off} disabled={busy} onChange={handleDayOff} onRemove={handleRemoveDayOff} />)}</div></section>
            <section className="calendar-section"><h3>Créneaux déjà réservés</h3><p>« Réservé » garde une place disponible pour une demande ; cela ne remplace pas l’assignation du technicien. Réassignez ou déplacez une demande avant de fermer son créneau.</p>{!record.appointments.length ? <p className="calendar-empty">Aucun rendez-vous à venir.</p> : <div className="calendar-table-scroll"><table><thead><tr><th>Demande</th><th>Date et créneau</th><th>État</th></tr></thead><tbody>{record.appointments.map((appointment, index) => <tr key={`${appointment.request_kind}-${appointment.request_id}-${index}`}><th>{appointment.reference || `#${appointment.request_id}`}</th><td>{calendarDate(appointment.date)}<small>{appointment.slot.replace(/ (AM|PM)$/, '')}</small></td><td><span className={`calendar-state ${appointment.state === 'confirmed' ? 'confirmed' : ''}`}>{appointment.state === 'confirmed' ? 'Confirmé' : 'Réservé'}</span></td></tr>)}</tbody></table></div>}</section>
          </>}
          {record && !valid && <p className="calendar-error" role="status">Vérifiez les horaires et les dates des absences.</p>}
          {error && <div className="api-error" role="alert"><p>{error}</p><button type="button" className="button subtle" disabled={busy} onClick={handleReload}><Refresh size={15} />Actualiser le calendrier</button></div>}
          {notice && <p role="status" className="calendar-success">{notice}</p>}
        </div>
        <div className="mutation-actions"><button type="button" className="button subtle" disabled={busy} onClick={onClose}>Fermer</button><button type="submit" className="button primary" disabled={!record || !valid || busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button></div>
      </form>
    </section>
  </div>;
}
