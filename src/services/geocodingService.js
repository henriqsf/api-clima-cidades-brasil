import { AppError, externalServiceUnavailable } from '../utils/errors.js';
import { normalizeText, ufFromStateName } from './stateMap.js';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export async function findBrazilianCity(nomeCidade, { fetchFn }) {
  const cleanName = String(nomeCidade ?? '').trim();

  if (cleanName.length < 2) {
    throw new AppError(400, 'NOME_INVALIDO', 'O nome da cidade deve conter pelo menos 2 caracteres', {
      nome_informado: nomeCidade
    });
  }

  const url = new URL(GEOCODING_BASE_URL);
  url.searchParams.set('name', cleanName);
  url.searchParams.set('count', '10');
  url.searchParams.set('language', 'pt');
  url.searchParams.set('format', 'json');
  url.searchParams.set('countryCode', 'BR');

  let response;
  try {
    response = await fetchFn(url);
  } catch {
    throw externalServiceUnavailable('Open-Meteo Geocoding');
  }

  if (!response.ok) {
    throw externalServiceUnavailable('Open-Meteo Geocoding');
  }

  const data = await response.json();
  const results = Array.isArray(data.results) ? data.results : [];
  const normalizedInput = normalizeText(cleanName);

  const city =
    results.find((item) => item.country_code === 'BR' && normalizeText(item.name) === normalizedInput) ??
    results.find((item) => item.country_code === 'BR');

  if (!city) {
    throw new AppError(404, 'CIDADE_NAO_ENCONTRADA', 'Nenhuma cidade encontrada com o nome informado', {
      nome_informado: nomeCidade
    });
  }

  const uf = ufFromStateName(city.admin1);

  return {
    nome: city.name,
    estado: uf ?? city.admin1 ?? 'BR',
    latitude: city.latitude,
    longitude: city.longitude
  };
}
