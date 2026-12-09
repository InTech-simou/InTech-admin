import { Dashboard } from '../Dashboard';
import type { ScreenPageProps } from '../../types/page';

export function CompanyHome(props: ScreenPageProps) {
  return <Dashboard {...props} companyMode />;
}
