import { PercentageCircle } from 'iconsax-react';
import type { ApiRow } from '../../../types';
import type { CommissionTarget } from '../../../components/CommissionSettings';

type Props = { row: ApiRow; onOpen: (technician: CommissionTarget) => void };
export function CommissionAction(props: Props) {
  const { row, onOpen } = props;
  const handleOpen = () => onOpen({ id: Number(row._id), name: String(row.Technicien) });
  return <button type="button" role="menuitem" className="request-assignment-menu-item" onClick={handleOpen}><PercentageCircle size={14} /><span>Gérer la commission</span></button>;
}
