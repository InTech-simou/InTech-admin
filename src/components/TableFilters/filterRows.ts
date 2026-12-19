import type { ApiRow } from '../../types';
export type FilterValues = Record<string, string>;
export type FilterField = { key: string; label: string; type?: 'select' | 'date-from' | 'date-to' | 'minimum'; value: (row: ApiRow) => unknown; options?: { value: string; label: string }[] };
export function filterRows(rows: ApiRow[], fields: FilterField[], values: FilterValues): ApiRow[] {
  return rows.filter(row => fields.every(field => {
    const selected = values[field.key];
    if (!selected) return true;
    const actual = field.value(row);
    if (field.type === 'minimum') return actual != null && Number.isFinite(Number(actual)) && Number(actual) >= Number(selected);
    if (field.type === 'date-from' || field.type === 'date-to') {
      if (!actual) return false;
      const date = new Date(String(actual));
      if (!Number.isFinite(date.getTime())) return false;
      const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      return field.type === 'date-from' ? day >= selected : day <= selected;
    }
    return (Array.isArray(actual) ? actual.map(String) : [String(actual ?? '')]).includes(selected);
  }));
}
