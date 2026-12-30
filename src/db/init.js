import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

const schemaPath = fileURLToPath(new URL('../../db/schema.sql', import.meta.url));

export async function initializeDatabase() {
  const schema = await readFile(schemaPath, 'utf8');
  await pool.query(schema);
  console.info('Database schema is ready.');
}
