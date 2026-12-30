import app from './app.js';
import { env } from './config/env.js';
import { initializeDatabase } from './db/init.js';
import { pool } from './db/pool.js';

let server;
let shuttingDown = false;

async function start() {
  await initializeDatabase();

  server = app.listen(env.port, () => {
    console.info(`Notes API listening on http://localhost:${env.port}`);
    console.info(`Environment: ${env.nodeEnv}`);
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`${signal} received. Shutting down...`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await pool.end();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

start().catch(async (error) => {
  console.error('Failed to start Notes API:', error);
  await pool.end().catch(() => {});
  process.exit(1);
});
