import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadDictionary } from '@swipe/shared';
import type { ClientToServerEvents, ServerToClientEvents } from '@swipe/shared';
import { registerSocketHandlers } from './socketHandlers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load dictionary
const dictPath = join(__dirname, '../../data/sowpods.txt');
const dictText = readFileSync(dictPath, 'utf-8');
loadDictionary(dictText.split('\n'));
console.log('Dictionary loaded');

const app = express();
const httpServer = createServer(app);

const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

app.use(cors({ origin: corsOrigin }));

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST'],
  },
});

registerSocketHandlers(io);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT ?? 3001;
httpServer.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
