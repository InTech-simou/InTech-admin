import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const source = await readFile(new URL('../src/components/TechnicianCalendar/validation.ts', import.meta.url), 'utf8');
const { validCalendar, calendarDate } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
const week = () => Array.from({ length: 7 }, (_, day) => ({ day, open: true, start: '09:00', end: '21:00' }));
test('working hours allow a complete week with deliberate closed days', () => {
  const hours=week();hours[5]={day:5,open:false,start:'',end:''};
  assert.equal(validCalendar(hours,[]),true);
});
test('working days reject invalid, reversed and duplicate hours', () => {
  for(const change of [{start:'21:00',end:'09:00'},{start:'25:00'},{start:''},{day:1}]) {
    const hours=week();hours[0]={...hours[0],...change};assert.equal(validCalendar(hours,[]),false);
  }
});
test('absence dates must exist and end on or after the first date', () => {
  assert.equal(validCalendar(week(),[{from_date:'2027-01-05',to_date:'2027-01-05'}]),true);
  assert.equal(validCalendar(week(),[{from_date:'2027-02-30',to_date:'2027-03-01'}]),false);
  assert.equal(validCalendar(week(),[{from_date:'2027-01-05',to_date:'2027-01-04'}]),false);
  assert.equal(validCalendar(week(),[{from_date:'',to_date:''}]),false);
  assert.equal(calendarDate('2027-01-05').includes('2027'),true);
});
