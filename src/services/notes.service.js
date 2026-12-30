import { pool } from '../db/pool.js';
import { HttpError } from '../middleware/http-error.js';

export async function listNotes({ limit, offset, search }) {
  const searchPattern = `%${search}%`;
  const filter = search ? 'WHERE title ILIKE $1 OR content ILIKE $1' : '';
  const values = search ? [searchPattern] : [];
  const limitPosition = values.length + 1;
  const offsetPosition = values.length + 2;

  const [notesResult, countResult] = await Promise.all([
    pool.query(
      `SELECT id, title, content, created_at, updated_at
       FROM notes ${filter}
       ORDER BY created_at DESC, id DESC
       LIMIT $${limitPosition} OFFSET $${offsetPosition}`,
      [...values, limit, offset]
    ),
    pool.query(`SELECT COUNT(*)::int AS total FROM notes ${filter}`, values)
  ]);

  return {
    notes: notesResult.rows,
    total: countResult.rows[0].total
  };
}

export async function getNoteById(id) {
  const result = await pool.query(
    `SELECT id, title, content, created_at, updated_at FROM notes WHERE id = $1`,
    [id]
  );

  if (result.rowCount === 0) {
    throw new HttpError(404, 'NOTE_NOT_FOUND', `Note with ID ${id} was not found`);
  }

  return result.rows[0];
}

export async function createNote({ title, content }) {
  const result = await pool.query(
    `INSERT INTO notes (title, content)
     VALUES ($1, $2)
     RETURNING id, title, content, created_at, updated_at`,
    [title, content]
  );
  return result.rows[0];
}

export async function updateNote(id, updates) {
  const fields = [];
  const values = [];

  if (Object.hasOwn(updates, 'title')) {
    values.push(updates.title);
    fields.push(`title = $${values.length}`);
  }
  if (Object.hasOwn(updates, 'content')) {
    values.push(updates.content);
    fields.push(`content = $${values.length}`);
  }

  values.push(id);
  const result = await pool.query(
    `UPDATE notes
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING id, title, content, created_at, updated_at`,
    values
  );

  if (result.rowCount === 0) {
    throw new HttpError(404, 'NOTE_NOT_FOUND', `Note with ID ${id} was not found`);
  }

  return result.rows[0];
}

export async function deleteNote(id) {
  const result = await pool.query('DELETE FROM notes WHERE id = $1 RETURNING id', [id]);

  if (result.rowCount === 0) {
    throw new HttpError(404, 'NOTE_NOT_FOUND', `Note with ID ${id} was not found`);
  }
}
