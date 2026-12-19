import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import ExcelJS from 'exceljs';

const source = await readFile(new URL('../src/lib/tableExport/tableExport.ts', import.meta.url), 'utf8');
const compiled = stripTypeScriptTypes(source);
const moduleSource = compiled.replace("import('exceljs')", `import(${JSON.stringify(import.meta.resolve('exceljs'))})`);
const { createTableWorkbook } = await import(`data:text/javascript;base64,${Buffer.from(moduleSource).toString('base64')}`);

test('Excel export preserves filtered rows, labels, amounts and text without exposing raw records', async () => {
  const columns = [{ key: 'name', label: 'CLIENT' }, { key: 'amount', label: 'MONTANT' }, { key: 'kind', label: 'SERVICE', pill: true }, { key: '_raw', label: 'Raw' }, { key: 'logo', label: 'LOGO', image: true }];
  const rows = [{ name: '=HYPERLINK("https://example.com")', amount: 2500, kind: 'warranty', _raw: 'private data', logo: 'private image URL' }, { name: 'أحمد', amount: 0, kind: 'domicile' }];
  const workbook = await createTableWorkbook(columns, rows, 'Demandes');
  const bytes = await workbook.xlsx.writeBuffer();
  const reopened = new ExcelJS.Workbook();
  await reopened.xlsx.load(bytes);
  const sheet = reopened.worksheets[0];
  assert.equal(sheet.columnCount, 3);
  assert.equal(sheet.rowCount, 3);
  assert.equal(sheet.getCell('A1').value, 'CLIENT');
  assert.equal(sheet.getCell('A2').value, rows[0].name);
  assert.equal(sheet.getCell('A2').type, ExcelJS.ValueType.String);
  assert.equal(sheet.getCell('B2').value, 2500);
  assert.equal(sheet.getCell('C2').value, 'Garantie');
  assert.equal(sheet.getCell('A3').value, 'أحمد');
  assert.equal(sheet.getCell('B3').value, 0);
});

test('export includes every supplied row across display pages', async () => {
  const rows = Array.from({ length: 125 }, (_, id) => ({ id }));
  const workbook = await createTableWorkbook([{ key: 'id', label: 'ID' }], rows, 'Clients');
  assert.equal(workbook.worksheets[0].rowCount, 126);
  assert.equal(workbook.worksheets[0].getCell('A126').value, 124);
});
