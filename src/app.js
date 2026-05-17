import { getCitiesByState } from './services/cityService.js';
import { getWeatherByCityName } from './services/weatherService.js';
import { AppError } from './utils/errors.js';
import { sendJson } from './utils/http.js';

const API_VERSION = '1.0.0';

export function createApp(options = {}) {
  const fetchFn = options.fetchFn ?? globalThis.fetch;
  const now = options.now ?? (() => new Date());

  if (typeof fetchFn !== 'function') {
    throw new Error('Fetch API indisponivel. Use Node.js 18 ou superior.');
  }

  return async function app(req, res) {
    try {
      if (req.method === 'OPTIONS') {
        return sendJson(res, 204, null);
      }

      if (req.method !== 'GET') {
        throw new AppError(405, 'METODO_NAO_PERMITIDO', 'Metodo HTTP nao permitido');
      }

      const url = new URL(req.url, 'http://localhost');
      const pathname = decodeURIComponent(url.pathname);

      if (pathname === '/api/v1/health') {
        return sendJson(res, 200, {
          status: 'healthy',
          versao: API_VERSION,
          timestamp: now().toISOString()
        });
      }

      const climaMatch = pathname.match(/^\/api\/v1\/clima\/(.+)$/);
      if (climaMatch) {
        const nomeCidade = climaMatch[1];
        const result = await getWeatherByCityName(nomeCidade, { fetchFn, now });
        return sendJson(res, 200, result);
      }

      const cidadesMatch = pathname.match(/^\/api\/v1\/cidades\/([^/]+)$/);
      if (cidadesMatch) {
        const siglaUf = cidadesMatch[1];
        const limite = url.searchParams.get('limite');
        const result = await getCitiesByState(siglaUf, limite, { fetchFn, now });
        return sendJson(res, 200, result);
      }

      throw new AppError(404, 'ROTA_NAO_ENCONTRADA', 'Rota nao encontrada');
    } catch (error) {
      if (error instanceof AppError) {
        return sendJson(res, error.statusCode, error.toResponse());
      }

      return sendJson(res, 500, {
        erro: true,
        codigo: 'ERRO_INTERNO',
        mensagem: 'Erro interno do servidor'
      });
    }
  };
}
