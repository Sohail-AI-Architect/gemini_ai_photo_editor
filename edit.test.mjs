import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validRequest } from './api/edit.mjs';

test('accepts bounded image requests', () => {
  const payload = { prompt: 'crop', mimeType: 'image/png', data: 'YQ==' };
  assert.ok(validRequest(payload));
  assert.ok(!validRequest({ ...payload, mimeType: 'text/html' }));
  assert.ok(!validRequest({ ...payload, prompt: '' }));
  assert.ok(!validRequest({ ...payload, data: 'a'.repeat(4200001) }));
});

test('frontend bundle has no server configuration or credential marker', () => {
  const chunks = readdirSync('dist/assets').filter(f => f.endsWith('.js'));
  assert.ok(chunks.length);
  for (const file of chunks) {
    assert.doesNotMatch(readFileSync('dist/assets/' + file, 'utf8'), /GEMINI_API_KEY|offline-build-marker|process\.env\.API_KEY/);
  }
});
