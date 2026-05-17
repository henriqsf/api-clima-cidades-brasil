import { createServer } from 'node:http';
import { createApp } from '../src/app.js';

export const fixedDate = new Date('2025-03-15T14:30:00.000Z');

export function mockResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
  };
}

export async function withTestServer(fetchFn, testFn) {
  const server = createServer(createApp({ fetchFn, now: () => fixedDate }));

  await new Promise((resolve) => server.listen(0, resolve));

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    await testFn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}
