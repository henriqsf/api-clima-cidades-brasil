import test from 'node:test';
import assert from 'node:assert/strict';
import { mockResponse, withTestServer } from './helpers.js';

test('GET /api/v1/health retorna status healthy', async () => {
  const fetchFn = async () => mockResponse({});

  await withTestServer(fetchFn, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, 'healthy');
    assert.equal(body.versao, '1.0.0');
    assert.equal(body.timestamp, '2025-03-15T14:30:00.000Z');
  });
});
