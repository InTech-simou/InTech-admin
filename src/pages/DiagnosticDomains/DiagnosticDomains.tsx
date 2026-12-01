import { useMemo, useState } from 'react';
import { CustomTable } from '../../components';
import type { MutationField } from '../../components/MutationDrawer';
import { useApiMutations, usePageData } from '../../hooks';
import { useDeviceProductOptions } from '../../hooks/useDeviceProductOptions';
import type { ApiRecord, ApiRow } from '../../types';
import type { ScreenPageProps } from '../../types/page';
import { DiagnosticIssuesDrawer, type DiagnosticDomain } from './components/DiagnosticIssuesDrawer';

const domainFields: MutationField[] = [
  { name: 'name_fr', label: 'Catégorie ou composant (français)', required: true },
  { name: 'name_ar', label: 'Catégorie ou composant (arabe)', required: true },
  { name: 'description_fr', label: 'Description (français)' },
  { name: 'description_ar', label: 'Description (arabe)' },
  { name: 'is_other', label: 'Option « Autre »', type: 'checkbox' },
  { name: 'is_active', label: 'Visible par le technicien', type: 'checkbox', defaultValue: true },
];

const issueFields: MutationField[] = [
  { name: 'title_fr', label: 'Panne technique (français)', required: true },
  { name: 'title_ar', label: 'Panne technique (arabe)', required: true },
  { name: 'is_active', label: 'Visible par le technicien', type: 'checkbox', defaultValue: true },
];

function domainFromRow(row: ApiRow): DiagnosticDomain | null {
  try { return row._raw ? JSON.parse(row._raw) as DiagnosticDomain : null; }
  catch { return null; }
}

function issueRow(issue: ApiRecord): ApiRow {
  return { _id: issue.id, _raw: JSON.stringify(issue) };
}

export function DiagnosticDomains(props: ScreenPageProps) {
  const { base, token } = props;
  const [selectedDomainId, setSelectedDomainId] = useState<number | null>(null);
  const devices = useDeviceProductOptions(base, token);
  const data = usePageData({ ...props, page: 'Domaines de diagnostic' });
  const deviceField: MutationField = {
    name: 'device_product_ids', label: 'Appareils concernés', type: 'multi-select', options: devices.options,
    help: 'Choisissez les appareils sur lesquels le technicien verra cette catégorie. Sans sélection, elle reste dans la liste par défaut.',
  };
  const domain = useMemo(() => {
    const row = data.rows.find(item => Number(item._id) === selectedDomainId);
    return row ? domainFromRow(row) : null;
  }, [data.rows, selectedDomainId]);

  const actions = useApiMutations({ base, token, title: 'catégorie de diagnostic', refresh: data.refresh,
    create: { method: 'POST', path: '/admin/diagnostic-domains', fields: [...domainFields, deviceField] },
    update: { method: 'PUT', path: item => `/admin/diagnostic-domains/${item.id}`, fields: [...domainFields, deviceField] },
    remove: { method: 'DELETE', path: item => `/admin/diagnostic-domains/${item.id}` },
  });
  const issues = useApiMutations({ base, token, title: 'panne technique', refresh: data.refresh,
    create: { method: 'POST', path: () => `/admin/diagnostic-domains/${selectedDomainId}/issues`, fields: issueFields.slice(0, 2) },
    update: { method: 'PUT', path: item => `/admin/diagnostic-domains/issues/${item.id}`, fields: issueFields },
    remove: { method: 'DELETE', path: item => `/admin/diagnostic-domains/issues/${item.id}` },
  });

  function openIssues(row: ApiRow) {
    const selected = domainFromRow(row);
    if (selected) setSelectedDomainId(selected.id);
  }

  const columns = [
    { key: 'Domaine', label: 'CATÉGORIE / COMPOSANT' },
    { key: 'Appareils', label: 'APPAREILS CONCERNÉS' },
    { key: 'Pannes', label: 'PANNES TECHNIQUES' },
    { key: 'Statut', label: 'STATUT', status: true },
  ];

  return <>
    <p className="diagnostic-catalog-intro">Ces catégories et leurs pannes apparaissent dans le diagnostic du technicien. Les problèmes proposés au client lors de sa demande sont une liste distincte.</p>
    {devices.error && <div className="api-error" role="alert">Appareils indisponibles : {devices.error}</div>}
    <CustomTable columns={columns} rows={data.visibleRows} total={data.meta?.total} loading={data.loading} error={data.error}
      onRefresh={data.refresh} emptyMessage="Aucune catégorie de diagnostic configurée." onCreate={actions.create}
      onEdit={actions.edit} onDelete={actions.remove} notice={actions.notice}
      rowActions={row => <button type="button" role="menuitem" className="request-assignment-menu-item" onClick={() => openIssues(row)}><span>Gérer les pannes</span></button>} />
    {domain && <DiagnosticIssuesDrawer domain={domain} onClose={() => setSelectedDomainId(null)}
      onAdd={issues.create} onEdit={issue => issues.editRecord?.(issue)} onDelete={issue => issues.remove?.(issueRow(issue))} />}
    {actions.drawer}
    {issues.drawer}
  </>;
}
