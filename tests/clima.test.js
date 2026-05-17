import test from 'node:test';
import assert from 'node:assert/strict';
import { mockResponse, withTestServer } from './helpers.js';

test('GET /api/v1/clima/Fortaleza retorna dados climaticos padronizados', async () => {
  const fetchFn = async (url) => {
    const address = String(url);

    if (address.startsWith('https://geocoding-api.open-meteo.com')) {
      return mockResponse({
        results: [
          {
            name: 'Fortaleza',
            country_code: 'BR',
            admin1: 'Ceará',
            latitude: -3.71722,
            longitude: -38.54306
          }
        ]
      });
    }

    if (address.startsWith('https://api.open-meteo.com')) {
      return mockResponse({
        daily_units: {
          temperature_2m_max: '°C',
          temperature_2m_min: '°C'
        },
        daily: {
          weather_code: [2],
          temperature_2m_max: [32],
          temperature_2m_min: [24]
        }
      });
    }

    throw new Error(`URL inesperada: ${address}`);
  };

  await withTestServer(fetchFn, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/clima/Fortaleza`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.nome, 'Fortaleza');
    assert.equal(body.estado, 'CE');
    assert.equal(body.clima.temperatura_min, 24);
    assert.equal(body.clima.temperatura_max, 32);
    assert.equal(body.clima.condicao, 'Parcialmente nublado');
    assert.equal(body.clima.unidades.temperatura, '°C');
    assert.equal(body.consultado_em, '2025-03-15T14:30:00.000Z');
  });
});

test('GET /api/v1/clima/CidadeInexistente retorna 404', async () => {
  const fetchFn = async () => mockResponse({ results: [] });

  await withTestServer(fetchFn, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/clima/CidadeInexistente`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.erro, true);
    assert.equal(body.codigo, 'CIDADE_NAO_ENCONTRADA');
    assert.equal(body.nome_informado, 'CidadeInexistente');
  });
});

test('GET /api/v1/clima/X retorna 400 para nome invalido', async () => {
  const fetchFn = async () => {
    throw new Error('A validacao deve impedir chamada externa');
  };

  await withTestServer(fetchFn, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/clima/X`);
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.erro, true);
    assert.equal(body.codigo, 'NOME_INVALIDO');
    assert.equal(body.nome_informado, 'X');
  });
});
