import { AppError, externalServiceUnavailable } from '../utils/errors.js';

const BRASIL_API_MUNICIPIOS_URL = 'https://brasilapi.com.br/api/ibge/municipios/v1';

export async function getCitiesByState(siglaUf, limiteParam, { fetchFn, now }) {
  const uf = String(siglaUf ?? '').trim().toUpperCase();

  if (!/^[A-Z]{2}$/.test(uf)) {
    throw new AppError(400, 'SIGLA_UF_INVALIDA', 'A sigla do estado deve conter exatamente 2 letras', {
      sigla_uf_informada: siglaUf
    });
  }

  const limit = parseLimit(limiteParam);
  const url = `${BRASIL_API_MUNICIPIOS_URL}/${encodeURIComponent(uf)}`;

  let response;
  try {
    response = await fetchFn(url);
  } catch {
    throw externalServiceUnavailable('BrasilAPI');
  }

  if (response.status === 404) {
    throw new AppError(404, 'UF_NAO_ENCONTRADA', 'Estado com a sigla informada nao foi encontrado', {
      sigla_uf_informada: siglaUf
    });
  }

  if (!response.ok) {
    throw externalServiceUnavailable('BrasilAPI');
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw externalServiceUnavailable('BrasilAPI');
  }

  const cidades = data.slice(0, limit).map((cidade) => ({
    nome: formatCityName(cidade.nome)
  }));

  return {
    uf,
    quantidade_retornada: cidades.length,
    cidades,
    consultado_em: now().toISOString()
  };
}

function parseLimit(limiteParam) {
  if (limiteParam === null || limiteParam === undefined || limiteParam === '') {
    return 10;
  }

  const limit = Number(limiteParam);

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError(400, 'LIMITE_INVALIDO', 'O limite deve ser um numero inteiro entre 1 e 100', {
      limite_informado: limiteParam
    });
  }

  return limit;
}

function formatCityName(name) {
  const lowercaseWords = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  const parts = String(name ?? '').toLocaleLowerCase('pt-BR').split(/(\s+|-)/);

  return parts
    .map((part, index) => {
      if (/^\s+$/.test(part) || part === '-') {
        return part;
      }

      if (index > 0 && lowercaseWords.has(part)) {
        return part;
      }

      return part.replace(/(^|['’])(\p{L})/gu, (_, prefix, letter) => (
        prefix + letter.toLocaleUpperCase('pt-BR')
      ));
    })
    .join('');
}
