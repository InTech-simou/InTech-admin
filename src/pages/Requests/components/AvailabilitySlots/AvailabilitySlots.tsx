import { Calendar as CalendarIcon } from 'iconsax-react';
import { availabilityOptions, formatAvailability } from '../../../../lib/availability';

type Props = { label: string; value: unknown; fallback?: string };

export function AvailabilitySlots(props: Props) {
  const { label, value, fallback } = props;
  const options = availabilityOptions(value);
  if (!options.length && !fallback) return null;

  return <div className="request-detail-value">
    <span>{label}</span>
    {options.length ? <div className="request-time-slots">{options.map((option, index) => <span className="request-time-slot" key={`${option}-${index}`}><CalendarIcon size={12} />{formatAvailability(option)}</span>)}</div> : <b>{fallback}</b>}
  </div>;
}
