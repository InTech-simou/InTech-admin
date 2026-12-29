export type Expense = { kind: 'part' | 'other'; description: string; quantity: number; amount_da: number };
export type BillingDraft = {
  id: number; version: number; service_amount_da: number | null; expenses_total_da: number; total_da: number | null;
  expenses: Array<Expense & { source_index: number; included: boolean }>; internal_notes: string | null; updated_at: string;
};
