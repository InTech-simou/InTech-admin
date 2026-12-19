import type { Expense } from '../types';
export function serviceAmount(value: string): number | null | undefined {
  if (!value.trim()) return null;
  return /^\d+$/.test(value) && Number(value) <= 10000000 ? Number(value) : undefined;
}
export function draftTotals(fee: string, expenses: Expense[], included: number[]) {
  const amount = serviceAmount(fee);
  const selected = new Set(included);
  // amount_da is the entire declared line, even when quantity is greater than one.
  const expensesTotal = expenses.reduce((sum, item, index) => sum + (selected.has(index) ? item.amount_da : 0), 0);
  return { amount, expensesTotal, total: amount == null ? null : amount + expensesTotal, valid: amount !== undefined };
}
