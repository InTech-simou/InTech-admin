import { CustomTable } from '../../components';
import { usePageData } from '../../hooks';
import type { ScreenPageProps } from '../../types/page';
import { CompanyReferrals } from './CompanyReferrals';

export function CompanyRequests(props: ScreenPageProps) {
  const data = usePageData({ ...props, page: 'Demandes SAV' });
  const columns = [
    { key: 'Référence', label: 'RÉFÉRENCE' },
    { key: 'Client', label: 'CLIENT' },
    { key: 'Appareil', label: 'APPAREIL' },
    { key: 'Statut', label: 'STATUT', status: true },
    { key: 'Technicien', label: 'TECHNICIEN' },
    { key: 'Créée', label: 'CRÉÉE LE' },
  ];

  return <><CustomTable allRowsLoaded={data.meta?.loaded_all === true}
    columns={columns}
    rows={data.visibleRows}
    total={data.meta?.total}
    loading={data.loading}
    error={data.error}
    onRefresh={data.refresh}
    onSelect={props.onSelect}
    rowClick={false}
    viewLabel="Voir le dossier SAV"
    emptyMessage="Aucune demande SAV pour votre entreprise."
  /><CompanyReferrals base={props.base} token={props.token} query={props.query} /></>;
}
