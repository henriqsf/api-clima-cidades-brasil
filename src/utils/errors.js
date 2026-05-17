export class AppError extends Error {
  constructor(statusCode, code, message, details = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  toResponse() {
    return {
      erro: true,
      codigo: this.code,
      mensagem: this.message,
      ...this.details
    };
  }
}

export function externalServiceUnavailable(serviceName) {
  return new AppError(
    503,
    'SERVICO_EXTERNO_INDISPONIVEL',
    'Nao foi possivel obter dados do servico externo. Tente novamente em alguns instantes',
    { servico: serviceName }
  );
}
