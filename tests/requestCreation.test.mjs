import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const read = path => readFile(new URL(path,import.meta.url),'utf8');
let source = await read('../src/pages/Requests/CreateRequest/model.ts');
source = source.replace(/import catalog from [^;]+;/, `const catalog=${await read('../src/data/technicianCatalog.json')};`).replace(/import problems from [^;]+;/, `const problems=${await read('../src/data/clientDeviceProblems.json')};`);
const { initialRequestValues, problemCategory, clientSymptoms, requestPayload, stepError, maxRequestPhotos } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
test('specific devices use the same coarse categories and symptom IDs as mobile',()=>{
  assert.equal(problemCategory('one-door'),'appliance_fridge');
  assert.equal(problemCategory('split-ac'),'appliance_ac');
  const values={...initialRequestValues(),deviceKey:'one-door',symptoms:[clientSymptoms('one-door')[0].id],date:'2026-12-19',timeFrom:'09:00',timeTo:'11:00',contactPhone:'0770000000'};
  const payload=requestPayload(values);
  assert.equal(payload.device_type,'appliance_fridge');
  assert.equal(payload.device_model,'one-door');
  assert.deepEqual(JSON.parse(payload.problem),values.symptoms);
  assert.equal(payload.contact_phone_number,'770000000');
});
test('AC payload contains unit breakdown and avoids home-repair fields',()=>{
  const values={...initialRequestValues(),service:'ac',clientType:'2',acService:'2',housing:'villa',floor:'4',counts:{9000:'2',24000:'1'},date:'2026-12-19'};
  const payload=requestPayload(values);
  assert.equal(payload.quantity,'3');assert.equal(payload.client_type,'2');assert.equal(payload.ac_service_type,'2');
  assert.deepEqual(JSON.parse(payload.units),[{btu:9000,count:2},{btu:24000,count:1}]);
  assert.equal(payload.floor,'');assert.equal(payload.device_type,undefined);
  assert.equal(maxRequestPhotos(values),6);
});
test('required choices and invalid contacts or quantities prevent advancement',()=>{
  assert.notEqual(stepError(1,initialRequestValues()),'');
  assert.notEqual(stepError(2,{...initialRequestValues(),clientId:'1',contactName:'Client',contactPhone:'abc'}),'');
  assert.notEqual(stepError(1,{...initialRequestValues(),service:'ac',counts:{9000:'-1'}}),'');
  assert.equal(stepError(1,{...initialRequestValues(),deviceKey:'one-door',symptoms:['fridge_not_cooling']}),'');
});

const futureYear = new Date().getFullYear() + 2;
const validAppointment = () => ({...initialRequestValues(),latitude:'36.7538',longitude:'3.0588',province:'16',city:'Alger',date:`${futureYear}-03-10`,timeFrom:'09:00',timeTo:'11:00'});

test('confirmation rejects impossible dates and times before submission',()=>{
  assert.equal(stepError(3,validAppointment()),'');
  for(const date of [`${futureYear}-02-30`,`${futureYear}-13-10`,`${futureYear}-04-31`]) {
    assert.notEqual(stepError(3,{...validAppointment(),date}),'');
  }
  for(const [timeFrom,timeTo] of [['25:00','26:00'],['09:70','11:00'],['09:00','24:00'],['11:00','09:00'],['09:00','09:00']]) {
    assert.notEqual(stepError(3,{...validAppointment(),timeFrom,timeTo}),'');
  }
});

test('a hidden apartment floor cannot block a villa AC request',()=>{
  const values={...initialRequestValues(),service:'ac',housing:'villa',floor:'999',counts:{9000:'1'}};
  assert.equal(stepError(1,values),'');
  assert.equal(requestPayload(values).floor,'');
  assert.notEqual(stepError(1,{...values,housing:'apartment'}),'');
});
