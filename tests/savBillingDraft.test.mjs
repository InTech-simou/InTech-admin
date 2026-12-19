import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const source = await readFile(new URL('../src/pages/CompanySav/CompanyBillingPreparation/BillingDraftEditor/model.ts', import.meta.url), 'utf8');
const { serviceAmount, draftTotals } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
const expenses = [{ kind:'part',description:'Parts',quantity:2,amount_da:1200 }, {kind:'other',description:'Travel',quantity:1,amount_da:300}];
test('unknown service price stays unknown, while explicit zero is a known amount', () => {
  assert.equal(serviceAmount(''), null);
  assert.equal(draftTotals('',expenses,[0]).total, null);
  assert.equal(draftTotals('0',expenses,[0]).total, 1200);
});
test('only selected line totals are included, without multiplying quantity again', () => {
  assert.deepEqual(draftTotals('2000',expenses,[0]), {amount:2000,expensesTotal:1200,total:3200,valid:true});
  assert.equal(draftTotals('2000',expenses,[0,1]).total,3500);
  assert.equal(draftTotals('2000',expenses,[]).total,2000);
});
test('invalid money is never accepted as a valid draft amount', () => {
  for(const value of ['-1','1.5','1e3','garbage','10000001']) assert.equal(draftTotals(value,expenses,[]).valid,false);
});
