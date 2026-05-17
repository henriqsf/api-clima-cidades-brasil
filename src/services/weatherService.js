import { externalServiceUnavailable } from '../utils/errors.js';
import { findBrazilianCity } from './geocodingService.js';
import { describeWeatherCode } from './weatherCodes.js';

const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export async function getWeatherByCityName(nomeCidade, { fetchFn, now }) {
  const city = await findBrazilianCity(nomeCidade, { fetchFn });

  const url = new URL(FORECAST_BASE_URL);
  url.searchParams.set('latitude', city.latitude);
  url.searchParams.set('longitude', city.longitude);
  url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '1');

  let response;
  try {
    response = await fetchFn(url);
  } catch {
    throw externalServiceUnavailable('Open-Meteo');
  }

  if (!response.ok) {
    throw externalServiceUnavailable('Open-Meteo');
  }

  const data = await response.json();
  const daily = data.daily ?? {};
  const dailyUnits = data.daily_units ?? {};

  return {
    nome: city.nome,
    estado: city.estado,
    clima: {
      temperatura_min: daily.temperature_2m_min?.[0] ?? null,
      temperatura_max: daily.temperature_2m_max?.[0] ?? null,
      condicao: describeWeatherCode(daily.weather_code?.[0]),
      unidades: {
        temperatura: dailyUnits.temperature_2m_max ?? '°C'
      }
    },
    consultado_em: now().toISOString()
  };
}
