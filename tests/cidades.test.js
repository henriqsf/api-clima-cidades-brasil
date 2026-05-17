import test from 'node:test';
import assert from 'node:assert/strict';
import { mockResponse, withTestServer } from './helpers.js';

test('GET /api/v1/cidades/CE?limite=5 retorna lista limitada de cidades', async () => {
  const fetchFn = async (url) => {
    assert.equal(String(url), 'https://brasilapi.com.br/api/ibge/municipios/v1/CE');

    return mockResponse([
      { nome: 'ABAIARA' },
      { nome: 'ACARAPE' },
      { nome: 'ACARAÚ' },
      { nome: 'ACOPIARA' },
      { nome: 'AIUABA' },
      { nome: 'ALCÂNTARAS' }
    ]);
  };

  await withTestServer(fetchFn, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/cidades/CE?limite=5`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.uf, 'CE');
    assert.equal(body.quantidade_retornada, 5);
    assert.deepEqual(body.cidades, [
      { nome: 'Abaiara' },
      { nome: 'Acarape' },
      { nome: 'Acaraú' },
      { nome: 'Acopiara' },
      { nome: 'Aiuaba' }
    ]);
    assert.equal(body.consultado_em, '2025-03-15T14:30:00.000Z');
  });
});

test('GET /api/v1/cidades/ceara retorna 400 para UF invalida', async () => {
  const fetchFn = async () => {
    throw new Error('A validacao deve impedir chamada externa');
  };

  await withTestServer(fetchFn, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/cidades/ceara`);
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.erro, true);
    assert.equal(body.codigo, 'SIGLA_UF_INVALIDA');
    assert.equal(body.sigla_uf_informada, 'ceara');
  });
});

test('GET /api/v1/cidades/XX retorna 404 para UF inexistente', async () => {
  const fetchFn = async () => mockResponse({ message: 'Not found' }, 404);

  await withTestServer(fetchFn, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/cidades/XX`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.erro, true);
    assert.equal(body.codigo, 'UF_NAO_ENCONTRADA');
    assert.equal(body.sigla_uf_informada, 'XX');
  });
});
