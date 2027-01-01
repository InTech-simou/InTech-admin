import { CustomTable } from '../../components';
import { useApiMutations, usePageData } from '../../hooks';
import { useDeviceProductOptions } from '../../hooks/useDeviceProductOptions';
import type { ScreenPageProps } from '../../types/page';
const createFields = [
  { name: 'title_fr', label: 'Titre (français)', required: true }, { name: 'title_ar', label: 'Titre (arabe)', required: true },
  { name: 'reparation_type', label: 'Afficher dans', type: 'select' as const, required: true, options: [{ label: 'Réparation à domicile / en atelier', value: 'domicile' }, { label: 'Réparation climatisation', value: 'ac' }] },
  { name: 'input_type', label: 'Type de saisie', type: 'select' as const, options: [{ label: 'Aucune saisie', value: 'none' }, { label: 'Texte libre', value: 'text' }, { label: 'Nombre', value: 'number' }, { label: 'Liste de pièces', value: 'parts_list' }] },
  { name: 'allows_multiple', label: 'Autoriser plusieurs choix', type: 'checkbox' as const }, { name: 'is_other', label: 'Option « Autre »', type: 'checkbox' as const },
];
const editFields = [
  { name: 'title_fr', label: 'Titre (français)' }, { name: 'title_ar', label: 'Titre (arabe)' },
  { name: 'input_type', label: 'Type de saisie', type: 'select' as const, options: [{ label: 'Aucune saisie', value: 'none' }, { label: 'Texte libre', value: 'text' }, { label: 'Nombre', value: 'number' }, { label: 'Liste de pièces', value: 'parts_list' }] },
  { name: 'allows_multiple', label: 'Autoriser plusieurs choix', type: 'checkbox' as const }, { name: 'is_other', label: 'Option « Autre »', type: 'checkbox' as const }, { name: 'is_active', label: 'Actif', type: 'checkbox' as const },
];
export function Prestations(props: ScreenPageProps) {
  const devices = useDeviceProductOptions(props.base, props.token);
  const deviceField = { name: 'device_product_ids', label: 'Appareils concernés', type: 'multi-select' as const, options: devices.options, help: 'Sans sélection, cette prestation s’applique à tous les appareils sans liste spécifique.' };
  const data = usePageData({ ...props, page: 'Prestations' });
  const mutations = useApiMutations({ base: props.base, token: props.token, title: 'prestation', refresh: data.refresh,
    create: { method: 'POST', path: '/admin/prestation-options', fields: [...createFields, deviceField] }, update: { method: 'PUT', path: item => `/admin/prestation-options/${item.id}`, fields: [...editFields, deviceField] }, remove: { method: 'DELETE', path: item => `/admin/prestation-options/${item.id}` } });
  const columns = [{ key: 'Prestation', label: 'PRESTATION' }, { key: 'Afficher dans', label: 'AFFICHER DANS' }, { key: 'Appareils', label: 'APPAREILS CONCERNÉS' }, { key: 'Sous-options', label: 'SOUS-OPTIONS' }, { key: 'Type de saisie', label: 'TYPE DE SAISIE' }, { key: 'Statut', label: 'STATUT', status: true }];
  return <>{devices.error && <div className="api-error" role="alert">Appareils indisponibles : {devices.error}</div>}{mutations.drawer}<CustomTable allRowsLoaded={data.meta?.loaded_all === true} columns={columns} rows={data.visibleRows} total={data.meta?.total} loading={data.loading} error={data.error} onRefresh={data.refresh} onCreate={mutations.create} onEdit={mutations.edit} onDelete={mutations.remove} notice={mutations.notice} emptyMessage="Aucune prestation configurée." /></>;
}




