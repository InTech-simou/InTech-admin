import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../config/api';
import { CustomTable } from '../../components/CustomTable';
import type { ApiRow, PageName } from '../../types';
import type { ScreenPageProps } from '../../types/page';

type Device = { id: number; name_fr: string; brand?: string; model_number?: string; description_fr?: string; image_url?: string; is_active: boolean };
type Technician = { id: number; name: string; status?: string; service_type?: string };
type Part = { id: number; title_fr: string; applies_to_all: boolean; devices: string[] };
type CompanyCatalogProps = ScreenPageProps & { page: Extract<PageName, 'Appareils SAV' | 'Techniciens SAV' | 'Pièces SAV'> };
const paths = { 'Appareils SAV': '/devices', 'Techniciens SAV': '/technicians', 'Pièces SAV': '/parts' } as const;

export function CompanyCatalog(props: CompanyCatalogProps) {
  const { base, token, page, query } = props;
  const [items, setItems] = useState<Array<Device | Technician | Part>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiRequest<{ data: Array<Device | Technician | Part> }>(base, token, `/admin/company-portal${paths[page]}`);
      setItems(response.data); setError('');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Chargement impossible.'); }
    finally { setLoading(false); }
  }, [base, token, page]);
  useEffect(() => { void load(); }, [load]);

  const rows = useMemo<ApiRow[]>(() => items.map(item => {
    if (page === 'Appareils SAV') {
      const device = item as Device;
      return { _id: device.id, Photo: device.image_url || '', Appareil: device.name_fr, Marque: device.brand || '—', Modèle: device.model_number || '—', Description: device.description_fr || '—', Statut: device.is_active ? 'Actif' : 'Inactif' };
    }
    if (page === 'Techniciens SAV') {
      const technician = item as Technician;
      return { _id: technician.id, Technicien: technician.name || `#${technician.id}`, Spécialité: technician.service_type || '—', Statut: technician.status || '—' };
    }
    const part = item as Part;
    return { _id: part.id, Pièce: part.title_fr, Compatibilité: part.applies_to_all ? 'Tous les appareils' : part.devices.join(', ') || '—' };
  }).filter(row => Object.values(row).some(value => String(value).toLocaleLowerCase().includes(query.toLocaleLowerCase()))), [items, page, query]);
  const columns = page === 'Appareils SAV'
    ? [{ key: 'Photo', label: 'PHOTO', image: true }, { key: 'Appareil', label: 'APPAREIL' }, { key: 'Marque', label: 'MARQUE' }, { key: 'Modèle', label: 'MODÈLE' }, { key: 'Description', label: 'DESCRIPTION' }, { key: 'Statut', label: 'STATUT', status: true }]
    : page === 'Techniciens SAV'
      ? [{ key: 'Technicien', label: 'TECHNICIEN' }, { key: 'Spécialité', label: 'SPÉCIALITÉ' }, { key: 'Statut', label: 'STATUT', status: true }]
      : [{ key: 'Pièce', label: 'PIÈCE' }, { key: 'Compatibilité', label: 'COMPATIBILITÉ' }];

  return <CustomTable columns={columns} rows={rows} total={rows.length} loading={loading} error={error} onRefresh={load} rowClick={false} emptyMessage={page === 'Appareils SAV' ? 'Aucun appareil lié à votre entreprise.' : page === 'Techniciens SAV' ? 'Aucun technicien lié à votre entreprise.' : 'Aucune pièce compatible avec vos appareils.'} />;
}
