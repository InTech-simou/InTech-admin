import { Calendar } from 'iconsax-react';
import type { ApiRow } from '../../../types';
import type { CalendarTarget } from '../../../components/TechnicianCalendar';
type Props = { row: ApiRow; onOpen: (technician: CalendarTarget) => void };
export function CalendarAction(props: Props) {
  const { row, onOpen } = props;
  const handleOpen = () => onOpen({ id: Number(row._id), name: String(row.Technicien) });
  return <button type="button" role="menuitem" className="request-assignment-menu-item" onClick={handleOpen}><Calendar size={14} /><span>Calendrier et indisponibilités</span></button>;
}
