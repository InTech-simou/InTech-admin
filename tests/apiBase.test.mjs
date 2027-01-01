import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const source = await readFile(new URL('../src/lib/apiBase.ts', import.meta.url), 'utf8');
const { resolveApiBase } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);

test('production connects directly to the configured API instead of the Vercel proxy', () => {
  assert.equal(resolveApiBase({ configuredBase: ' https://api.intechome.com ', production: true }), 'https://api.intechome.com');
  assert.equal(resolveApiBase({ production: true }), 'https://api.intechome.com');
});

test('local development preserves the local API and relative fallback', () => {
  assert.equal(resolveApiBase({ configuredBase: 'http://127.0.0.1:8000', production: false }), 'http://127.0.0.1:8000');
  assert.equal(resolveApiBase({ production: false }), '');
});
