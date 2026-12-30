import * as notesService from '../services/notes.service.js';

export async function listNotes(req, res) {
  const { limit, offset, search } = req.validatedQuery;
  const result = await notesService.listNotes({ limit, offset, search });

  res.status(200).json({
    data: result.notes,
    pagination: {
      limit,
      offset,
      total: result.total,
      hasMore: offset + result.notes.length < result.total
    }
  });
}

export async function getNote(req, res) {
  const note = await notesService.getNoteById(req.validatedId);
  res.status(200).json({ data: note });
}

export async function createNote(req, res) {
  const note = await notesService.createNote(req.validatedBody);
  res.location(`/api/notes/${note.id}`).status(201).json({ data: note });
}

export async function updateNote(req, res) {
  const note = await notesService.updateNote(req.validatedId, req.validatedBody);
  res.status(200).json({ data: note });
}

export async function deleteNote(req, res) {
  await notesService.deleteNote(req.validatedId);
  res.status(204).send();
}
