import type { TierDraft } from './types';

export const commissionNumber = (value: string): number => value.trim() ? Number(value.replace(',', '.')) : NaN;
export const validPercentage = (value: string): boolean => {
  const parsed = commissionNumber(value);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 100 && Math.abs(parsed * 100 - Math.round(parsed * 100)) < 0.000001;
};
export function validCommissionTiers(defaultRate: string, tiers: TierDraft[]): boolean {
  if (!validPercentage(defaultRate) || tiers.length > 30) return false;
  let previousCount = 0;
  let previousRate = commissionNumber(defaultRate);
  for (const tier of tiers) {
    const count = commissionNumber(tier.completed_repairs);
    const rate = commissionNumber(tier.percentage);
    if (!Number.isInteger(count) || count <= previousCount || count > 1000000 || !validPercentage(tier.percentage) || rate >= previousRate) return false;
    previousCount = count;
    previousRate = rate;
  }
  return true;
}
