import { createServer } from 'node:http';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3000;

const server = createServer(createApp());

server.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
