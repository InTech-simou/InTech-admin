import { TechnicianCalendar, type CalendarTarget } from '../../components/TechnicianCalendar';
import { CalendarAction } from './CalendarAction';
import { TableFilters, filterRows, type FilterValues } from '../../components/TableFilters';
import { technicianFilters } from '../../components/TableFilters/presets';
import { useState } from 'react';
import { TickCircle, CloseSquare, Lock, Unlock, Wallet, Profile2User } from 'iconsax-react';
import { CompanyTechnicianLinkDrawer } from '../CompanySav/CompanyTechnicianLinkDrawer';
import { CustomTable } from '../../components';
import { useApiCommand, useApiMutations, usePageData } from '../../hooks';
import type { ApiRow } from '../../types';
import type { ScreenPageProps } from '../../types/page';
import { TechnicianProfile } from './TechnicianProfile';
import { CommissionSettings, type CommissionTarget } from '../../components/CommissionSettings';
import { CommissionAction } from './CommissionAction';
export function Technicians(props: ScreenPageProps) {
  const [calendarTechnician, setCalendarTechnician] = useState<CalendarTarget | null>(null);
  const handleCloseCalendar = () => setCalendarTechnician(null);
  const [commissionTechnician, setCommissionTechnician] = useState<CommissionTarget | null>(null);
  const handleCloseCommission = () => setCommissionTechnician(null);
  const [filters, setFilters] = useState<FilterValues>({});
  const data = usePageData({ ...props, page: 'Techniciens' });
  const [selected, setSelected] = useState<ApiRow | null>(null);
  const [linking, setLinking] = useState<ApiRow | null>(null);
  const command = useApiCommand(props.base, props.token, data.refresh);
  const pointActions = useApiMutations({ base: props.base, token: props.token, title: 'points technicien', refresh: data.refresh, update: { method: 'POST', path: item => `/admin/technicians/${item.id}/points`, fields: [{ name: 'points', label: 'Solde de points', type: 'number', required: true, min: 0, step: 1 }] } });
  const approveActions = useApiMutations({ base: props.base, token: props.token, title: 'approbation technicien', refresh: data.refresh, update: { method: 'POST', path: item => `/admin/technicians/${item.id}/approve`, fields: [{ name: 'is_points_based', label: 'Fonctionne avec les points', type: 'checkbox', defaultValue: true }], payload: values => ({ is_points_based: Boolean(values.is_points_based) }), successMessage: 'Inscription technicien approuvée.' } });
  const rejectActions = useApiMutations({ base: props.base, token: props.token, title: 'refus d’inscription', refresh: data.refresh, update: { method: 'POST', path: item => `/admin/technicians/${item.id}/reject`, fields: [{ name: 'reason', label: 'Motif (optionnel)', type: 'textarea' }], payload: values => ({ reason: values.reason }), successMessage: 'Inscription technicien refusée.' } });
  const actions = useApiMutations({ base: props.base, token: props.token, title: 'technicien', refresh: data.refresh,
    create: { method: 'POST', path: '/admin/technicians', fields: [
      { name: 'first_name', label: 'Prénom', required: true }, { name: 'last_name', label: 'Nom', required: true }, { name: 'phone_number', label: 'Téléphone', required: true }, { name: 'email', label: 'Email' }, { name: 'password', label: 'Mot de passe (si email)' },
      { name: 'language', label: 'Langue', type: 'select', options: [{ label: 'Français', value: 'fr' }, { label: 'Arabe', value: 'ar' }] },
      { name: 'technician_type', label: 'Profil', type: 'select', required: true, options: ['technician', 'workshop', 'ac', 'electronic'].map(value => ({ label: value, value })) },
      { name: 'years_of_experience', label: 'Années d’expérience' }, { name: 'capabilities', label: 'Domaines et appareils', type: 'technician-capabilities' },
      { name: 'is_points_based', label: 'Fonctionne avec des points', type: 'checkbox', defaultValue: true }, { name: 'location', label: 'Position du technicien', type: 'technician-location' }, { name: 'radius', label: 'Rayon souhaité (km, facultatif)', type: 'number', min: 0.1, step: 0.1, help: 'Enregistré sur le profil, sans valeur par défaut. Il ne limite pas encore l’affectation automatique.' },
    ] } });
  const columns = [{ key: 'Technicien', label: 'TECHNICIEN' }, { key: 'Téléphone', label: 'TÉLÉPHONE' }, { key: 'Type', label: 'TYPE' }, { key: 'Entreprise', label: 'ENTREPRISES LIÉES' }, { key: 'Spécialités', label: 'SPÉCIALITÉS' }, { key: 'Statut', label: 'STATUT', status: true }, { key: 'Disponible', label: 'DISPONIBLE' }, { key: 'Note', label: 'NOTE' }];
  return <>{calendarTechnician && <TechnicianCalendar base={props.base} token={props.token} technician={calendarTechnician} onClose={handleCloseCalendar} />}{commissionTechnician && <CommissionSettings base={props.base} token={props.token} technician={commissionTechnician} onClose={handleCloseCommission} onChanged={data.refresh} />}{actions.drawer}{pointActions.drawer}{approveActions.drawer}{rejectActions.drawer}
    <CustomTable allRowsLoaded={data.meta?.loaded_all === true} columns={columns} rows={filterRows(data.visibleRows, technicianFilters, filters)} toolbarActions={<TableFilters rows={data.visibleRows} fields={technicianFilters} values={filters} onApply={setFilters} total={data.meta?.loaded_all ? data.visibleRows.length : data.meta?.total} />} total={data.meta?.total} loading={data.loading} error={data.error} onRefresh={data.refresh} onCreate={actions.create} onSelect={setSelected} rowClick={false} viewLabel="Voir le profil" notice={actions.notice || pointActions.notice || approveActions.notice || rejectActions.notice || command.notice} mutationError={command.error} rowActions={row => row.Statut === 'pending' || row.Statut === 'Pending' ? <><button type="button" role="menuitem" className="request-assignment-menu-item" onClick={() => approveActions.edit?.(row)}><TickCircle size={14} /><span>Approuver</span></button><button type="button" role="menuitem" className="request-assignment-menu-item" onClick={() => rejectActions.edit?.(row)}><CloseSquare size={14} /><span>Refuser</span></button></> : <><CalendarAction row={row} onOpen={setCalendarTechnician} /><CommissionAction row={row} onOpen={setCommissionTechnician} /><button type="button" role="menuitem" className="request-assignment-menu-item" onClick={() => setLinking(row)}><Profile2User size={14} /><span>Gérer les entreprises</span></button><button type="button" role="menuitem" className="request-assignment-menu-item" onClick={() => pointActions.edit?.(row)}><Wallet size={14} /><span>Modifier le solde de points</span></button><button type="button" role="menuitem" className="request-assignment-menu-item" disabled={command.busy} onClick={() => void command.run(`/admin/technicians/${row._id}/${row.Statut === 'Bloqué' ? 'unblock' : 'block'}`, 'POST', undefined, row.Statut === 'Bloqué' ? 'Technicien débloqué.' : 'Technicien bloqué.')}>{row.Statut === 'Bloqué' ? <Unlock size={14} /> : <Lock size={14} />}<span>{row.Statut === 'Bloqué' ? 'Débloquer' : 'Bloquer'}</span></button></>} emptyMessage="Aucun technicien trouvé." />{selected && <TechnicianProfile row={selected} base={props.base} token={props.token} relatedIds={data.rows.filter(item => item._id !== selected._id && item.Technicien === selected.Technicien && item.Statut === 'Bloqué').map(item => item._id).filter((id): id is string | number => id !== undefined)} onClose={() => setSelected(null)} onOpenRequest={props.onSelect} />}{linking && <CompanyTechnicianLinkDrawer base={props.base} token={props.token} technician={{ id: Number(linking._id), name: String(linking.Technicien), companyId: linking._savCompanyId ? Number(linking._savCompanyId) : undefined }} onClose={() => setLinking(null)} onChanged={data.refresh} />}</>;
}





