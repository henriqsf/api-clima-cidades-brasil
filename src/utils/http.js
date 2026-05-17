const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;

  for (const [header, value] of Object.entries(corsHeaders)) {
    res.setHeader(header, value);
  }

  if (statusCode === 204) {
    return res.end();
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.end(JSON.stringify(data, null, 2));
}
