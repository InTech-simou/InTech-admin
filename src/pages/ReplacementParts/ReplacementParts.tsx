import { CustomTable } from '../../components';
import { useApiMutations, usePageData } from '../../hooks';
import { useDeviceProductOptions } from '../../hooks/useDeviceProductOptions';
import type { ScreenPageProps } from '../../types/page';
function validateScope(values: Record<string, unknown>): string | null {
  return !values.applies_to_all && (!Array.isArray(values.device_product_ids) || values.device_product_ids.length === 0)
    ? 'Sélectionnez au moins un appareil pour cette pièce.' : null;
}
export function ReplacementParts(props: ScreenPageProps) {
  const devices = useDeviceProductOptions(props.base, props.token);
  const createFields = [{ name: 'title_fr', label: 'Nom (français)', required: true }, { name: 'title_ar', label: 'Nom (arabe)', required: true }, { name: 'applies_to_all', label: 'Applicable à tous les appareils', type: 'checkbox' as const, defaultValue: true }, { name: 'device_product_ids', label: 'Appareils compatibles', type: 'multi-select' as const, options: devices.options, showWhen: { name: 'applies_to_all', equals: false }, help: 'Sélectionnez les appareils pour lesquels cette pièce sera proposée au technicien.' }];
  const editFields = [...createFields, { name: 'is_active', label: 'Actif', type: 'checkbox' as const }];
  const data = usePageData({ ...props, page: 'Pièces de rechange' });
  const mutations = useApiMutations({ base: props.base, token: props.token, title: 'pièce de rechange', refresh: data.refresh, create: { method: 'POST', path: '/admin/replacement-parts', fields: createFields, validate: validateScope }, update: { method: 'PUT', path: item => `/admin/replacement-parts/${item.id}`, fields: editFields, validate: validateScope }, remove: { method: 'DELETE', path: item => `/admin/replacement-parts/${item.id}` } });
  const columns = [{ key: 'Pièce', label: 'PIÈCE' }, { key: 'Nom arabe', label: 'NOM ARABE' }, { key: 'Appareils', label: 'APPAREILS COMPATIBLES' }, { key: 'Ordre', label: 'ORDRE' }, { key: 'Statut', label: 'STATUT', status: true }];
  return <>{devices.error && <div className="api-error" role="alert">Appareils indisponibles : {devices.error}</div>}{mutations.drawer}<CustomTable allRowsLoaded={data.meta?.loaded_all === true} columns={columns} rows={data.visibleRows} total={data.meta?.total} loading={data.loading} error={data.error} onRefresh={data.refresh} onCreate={mutations.create} onEdit={mutations.edit} onDelete={mutations.remove} notice={mutations.notice} emptyMessage="Aucune pièce de rechange." /></>;
}




