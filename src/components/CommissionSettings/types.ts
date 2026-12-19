export type CommissionTier = { completed_repairs: number; percentage: number };
export type CommissionPolicy = { default_percentage: number; tiers: CommissionTier[]; revision: number; base: 'labour_only'; sav_excluded: boolean };
export type TechnicianCommission = {
  technician_id: number; mode: 'automatic' | 'manual'; manual_percentage: number | null;
  effective_percentage: number; automatic_percentage: number; completed_repairs: number;
  revision: number; policy: CommissionPolicy; pending_breakdowns: number;
  recent_commissions: { id: number; reference: string | null; repair_kind: string; repair_id: number; status: string; percentage: number; labour: number | null; commission: number; net: number }[];
};
export type CommissionTarget = { id: number; name: string };
export type TierDraft = { completed_repairs: string; percentage: string };
