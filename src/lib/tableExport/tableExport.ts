export type ExportColumn = { key: string | number; label: string; image?: boolean; pill?: boolean };
type ExportRow = Record<string, unknown>;
const serviceLabels: Record<string, string> = { domicile: 'À domicile', ac: 'Climatisation', warranty: 'Garantie', workshop: 'Atelier', flexible: 'Flexible' };

export function exportCell(value: unknown, column: ExportColumn): string | number | boolean {
  if (value == null) return '';
  if (column.pill && typeof value === 'string') return serviceLabels[value] ?? value;
  if (Array.isArray(value)) return value.map(item => exportCell(item, column)).join(', ');
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  // Assign strings as text, never as spreadsheet formulas.
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

export async function createTableWorkbook(columns: ExportColumn[], rows: ExportRow[], title: string) {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'INTECH';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Données', { views: [{ state: 'frozen', ySplit: 1 }] });
  const exportedColumns = columns.filter(column => !column.image && !String(column.key).startsWith('_'));
  sheet.columns = exportedColumns.map(column => ({ header: column.label, key: String(column.key), width: Math.min(45, Math.max(18, column.label.length + 4)) }));
  for (const row of rows) sheet.addRow(exportedColumns.map(column => exportCell(row[column.key], column)));
  sheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7456D9' } };
  });
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: exportedColumns.length } };
  workbook.title = title;
  return workbook;
}

export async function downloadTableExcel(columns: ExportColumn[], rows: ExportRow[], title = 'INTECH') {
  const workbook = await createTableWorkbook(columns, rows, title);
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([new Uint8Array(buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const anchor = document.createElement('a');
  const name = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 80);
  anchor.href = url;
  anchor.download = `${name || 'INTECH'}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
