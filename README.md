# API Clima Cidades Brasil

API REST desenvolvida para a disciplina **Tecnicas de Integracao de Sistemas (N703)**.

O projeto agrega dados geograficos e climaticos de cidades brasileiras. O usuario informa apenas o nome da cidade ou a sigla do estado, e a aplicacao consulta APIs publicas externas para montar respostas JSON padronizadas.

## Tecnologias

- Node.js 18 ou superior
- HTTP nativo do Node.js
- Testes com `node:test`
- APIs externas:
  - [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
  - [Open-Meteo Forecast API](https://open-meteo.com/en/docs)
  - [BrasilAPI IBGE](https://brasilapi.com.br/docs)

## Como executar

Clone o repositorio e acesse a pasta do projeto:

```bash
git clone https://github.com/henriqsf/api-clima-cidades-brasil.git
cd api-clima-cidades-brasil
```

Execute a API:

```bash
npm start
```

A API ficara disponivel em:

```text
http://localhost:3000
```

## Como executar os testes

```bash
npm test
```

Os testes usam mocks das APIs externas, entao podem ser executados sem depender de internet.

## Estrutura do projeto

```text
/
├── README.md
├── INTEGRANTES.md
├── package.json
├── src/
│   ├── app.js
│   ├── server.js
│   ├── services/
│   └── utils/
├── tests/
└── docs/
    └── postman_collection.json
```

## Endpoints

### Health Check

```http
GET /api/v1/health
```

Resposta de sucesso:

```json
{
  "status": "healthy",
  "versao": "1.0.0",
  "timestamp": "2025-03-15T14:30:00.000Z"
}
```

### Informacoes da Cidade com Clima

```http
GET /api/v1/clima/{nome_cidade}
```

Exemplo:

```http
GET /api/v1/clima/Fortaleza
```

Resposta de sucesso:

```json
{
  "nome": "Fortaleza",
  "estado": "CE",
  "clima": {
    "temperatura_min": 24,
    "temperatura_max": 32,
    "condicao": "Parcialmente nublado",
    "unidades": {
      "temperatura": "°C"
    }
  },
  "consultado_em": "2025-03-15T14:30:00.000Z"
}
```

Erros tratados:

- `400 NOME_INVALIDO`: nome com menos de 2 caracteres
- `404 CIDADE_NAO_ENCONTRADA`: cidade nao localizada
- `503 SERVICO_EXTERNO_INDISPONIVEL`: falha ao consultar API externa

### Listagem de Cidades por Estado

```http
GET /api/v1/cidades/{sigla_uf}
```

Query parameter opcional:

| Parametro | Tipo    | Padrao | Descricao                         |
|-----------|---------|--------|-----------------------------------|
| limite    | integer | 10     | Quantidade maxima de cidades      |

Exemplo:

```http
GET /api/v1/cidades/CE?limite=5
```

Resposta de sucesso:

```json
{
  "uf": "CE",
  "quantidade_retornada": 5,
  "cidades": [
    { "nome": "Abaiara" },
    { "nome": "Acarape" },
    { "nome": "Acaraú" },
    { "nome": "Acopiara" },
    { "nome": "Aiuaba" }
  ],
  "consultado_em": "2025-03-15T14:30:00.000Z"
}
```

Erros tratados:

- `400 SIGLA_UF_INVALIDA`: sigla com formato invalido
- `400 LIMITE_INVALIDO`: limite fora do intervalo de 1 a 100
- `404 UF_NAO_ENCONTRADA`: estado nao localizado
- `503 SERVICO_EXTERNO_INDISPONIVEL`: falha ao consultar API externa

## CORS

A API retorna cabecalhos CORS para permitir testes via navegador:

```text
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

## Colecao Postman

A colecao Postman esta disponivel em:

```text
docs/postman_collection.json
```

Para usar:

1. Abra o Postman.
2. Clique em `Import`.
3. Selecione o arquivo `docs/postman_collection.json`.
4. Execute as requisicoes com a API rodando em `http://localhost:3000`.

## Integrante

Consulte o arquivo [INTEGRANTES.md](INTEGRANTES.md).
