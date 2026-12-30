import test from 'node:test';
import assert from 'node:assert/strict';
import { createNoteSchema, updateNoteSchema, listNotesQuerySchema } from '../src/schemas/note.schema.js';

test('create note requires a non-empty title and defaults content to an empty string', () => {
  const result = createNoteSchema.safeParse({ title: '  Shopping list  ' });
  assert.equal(result.success, true);
  assert.deepEqual(result.data, { title: 'Shopping list', content: '' });
});

test('create note rejects a blank title', () => {
  const result = createNoteSchema.safeParse({ title: '   ' });
  assert.equal(result.success, false);
});

test('update note requires at least one editable field', () => {
  assert.equal(updateNoteSchema.safeParse({}).success, false);
  assert.equal(updateNoteSchema.safeParse({ content: 'Updated' }).success, true);
});

test('list query applies safe defaults and coerces numeric values', () => {
  const result = listNotesQuerySchema.parse({ limit: '5', offset: '10' });
  assert.deepEqual(result, { limit: 5, offset: 10, search: '' });
});
