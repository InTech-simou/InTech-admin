export type Company = { id: number; name: string };
export type Convention = { id: number; starts_at: string; ends_at: string | null; terminated_at: string | null; is_in_force: boolean };
export type Placement = { id: number; shop_name: string; shop_phone_number: string; placed_at: string; device: { id: number; brand: string; model_number: string; serial_number: string }; coverage: { is_enabled: boolean; status: string; terms: string | null; convention_id: number | null } };
export const coverageLabels: Record<string, string> = { ACTIVE: 'Active', SUSPENDED: 'Suspendue', CONVENTION_ENDED: 'Convention terminée', PRE_ACTIVATION: 'En attente', NO_COVERAGE: 'À vérifier' };
