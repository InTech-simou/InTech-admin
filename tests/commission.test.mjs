import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const source = await readFile(new URL('../src/components/CommissionSettings/validation.ts', import.meta.url), 'utf8');
const { commissionNumber, validPercentage, validCommissionTiers } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);

test('manual rates preserve zero and French decimal input', () => {
  assert.equal(validPercentage('0'), true);
  assert.equal(validPercentage('25,50'), true);
  assert.equal(commissionNumber('25,50'), 25.5);
});
test('empty, invalid, out-of-range and overprecise rates cannot be submitted', () => {
  for (const value of ['', 'invalid', '-1', '101', '25.001']) assert.equal(validPercentage(value), false);
});
test('automatic tiers can remain empty until business thresholds are confirmed', () => {
  assert.equal(validCommissionTiers('25', []), true);
  assert.equal(validCommissionTiers('25', [{ completed_repairs: '10', percentage: '20' }, { completed_repairs: '50', percentage: '15' }]), true);
});
test('tiers reject duplicate or decreasing thresholds and nondecreasing rates', () => {
  assert.equal(validCommissionTiers('25', [{ completed_repairs: '10', percentage: '26' }]), false);
  assert.equal(validCommissionTiers('25', [{ completed_repairs: '10', percentage: '20' }, { completed_repairs: '10', percentage: '15' }]), false);
  assert.equal(validCommissionTiers('25', [{ completed_repairs: '0', percentage: '20' }]), false);
});
