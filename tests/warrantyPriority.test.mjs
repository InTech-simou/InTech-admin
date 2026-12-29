import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const source = await readFile(new URL('../src/lib/warrantyPriority.ts', import.meta.url), 'utf8');
const { warrantyPriorityLabel } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
test('only open repair warranty claims are marked urgent in dashboard tables', () => {
  assert.equal(warrantyPriorityLabel({ reparation_type:'warranty',domicile_request:{status:'Pending'} }), 'Urgente · Garantie');
  assert.equal(warrantyPriorityLabel({ reparation_type:'warranty',workshop_request:{status:'Under Diagnostic'} }), 'Urgente · Garantie');
  assert.equal(warrantyPriorityLabel({ reparation_type:'domicile',domicile_request:{status:'Pending'} }), 'Normale');
  assert.equal(warrantyPriorityLabel({ reparation_type:'company_sav',domicile_request:{status:'Pending'} }), 'Normale');
  for (const status of ['Completed','Cancelled','Final Price Rejected']) assert.equal(warrantyPriorityLabel({ reparation_type:'warranty',domicile_request:{status} }), 'Normale');
});

test('manual urgency is distinct from warranty and ends when closed', () => {
  assert.equal(warrantyPriorityLabel({is_urgent:true}), 'Urgente');
  assert.equal(warrantyPriorityLabel({is_urgent:true, sav_company_request:{repair_status:'COMPLETED'}}), 'Normale');
  assert.equal(warrantyPriorityLabel({is_urgent:true, reparation_type:'warranty', domicile_request:{status:'Pending'}}), 'Urgente · Garantie');
});
