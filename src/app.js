import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { pool } from './db/pool.js';
import notesRouter from './routes/notes.routes.js';
import { notFoundHandler } from './middleware/not-found.js';
import { errorHandler } from './middleware/error-handler.js';

const app = express();
const corsOrigin = env.corsOrigins.includes('*') ? '*' : env.corsOrigins;

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => {
  res.status(200).json({
    name: 'Notes API',
    version: '1.0.0',
    docs: 'See README.md for API endpoints.'
  });
});

app.get('/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.status(200).json({ status: 'ok', database: 'connected' });
});

app.use('/api/notes', notesRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
