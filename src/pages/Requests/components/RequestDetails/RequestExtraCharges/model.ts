export type ExtraCharge = {
  id: string | number;
  reason: string;
  description: string;
  amount: number | string | null;
  approval_status: string;
  photo_url: string | null;
  photo_path: string | null;
};

export function readExtraCharges(value: unknown): ExtraCharge[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry, index) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return [];
    const row = entry as Record<string, unknown>;
    if (row.is_current === false || row.is_current === 0 || row.is_current === '0') return [];
    return [{
      id: typeof row.id === 'number' || typeof row.id === 'string' ? row.id : `charge-${index}`,
      reason: typeof row.reason === 'string' ? row.reason : 'other',
      description: typeof row.description === 'string' ? row.description : '',
      amount: typeof row.amount === 'number' || typeof row.amount === 'string' ? row.amount : null,
      approval_status: typeof row.approval_status === 'string' ? row.approval_status : '',
      photo_url: typeof row.photo_url === 'string' ? row.photo_url : null,
      photo_path: typeof row.photo_path === 'string' ? row.photo_path : null,
    }];
  });
}

export function chargePhotoUrl(base: string, charge: Pick<ExtraCharge, 'photo_url' | 'photo_path'>): string | null {
  const raw = (charge.photo_url || charge.photo_path)?.trim();
  if (!raw || raw.startsWith('//') || (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:\/\//i.test(raw))) return null;
  try {
    const path = raw.replace(/^\/?storage\//, '').replace(/^\//, '');
    const url = /^https?:\/\//i.test(raw) ? new URL(raw) : new URL(`/storage/${path}`, new URL(base).origin);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export const chargeReasonLabel = (reason: string): string => ({ part: 'Pièce supplémentaire', product: 'Produit (gaz, nettoyant)', extra_travel: 'Déplacement additionnel', labor: 'Main-d’œuvre', other: 'Autre frais' })[reason] ?? 'Autre frais';
export function chargeAmountLabel(amount: ExtraCharge['amount']): string {
  if (amount == null || String(amount).trim() === '' || !Number.isFinite(Number(amount))) return 'Montant non renseigné';
  return `${Number(amount).toLocaleString('fr-DZ', { maximumFractionDigits: 2 })} DA`;
}
export function chargeApproval(status: string): { label: string; tone: string } {
  if (status === 'accepted') return { label: 'Accepté', tone: 'accepted' };
  if (status === 'rejected') return { label: 'Refusé', tone: 'rejected' };
  if (status === 'pending') return { label: 'En attente', tone: 'pending' };
  return { label: 'Statut non renseigné', tone: 'unknown' };
}
