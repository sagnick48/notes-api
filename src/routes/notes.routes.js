import { Router } from 'express';
import * as notesController from '../controllers/notes.controller.js';
import { validateBody, validateId, validateQuery } from '../middleware/validate.js';
import { createNoteSchema, listNotesQuerySchema, noteIdSchema, updateNoteSchema } from '../schemas/note.schema.js';

const router = Router();

router.get('/', validateQuery(listNotesQuerySchema), notesController.listNotes);
router.get('/:id', validateId(noteIdSchema), notesController.getNote);
router.post('/', validateBody(createNoteSchema), notesController.createNote);
router.patch('/:id', validateId(noteIdSchema), validateBody(updateNoteSchema), notesController.updateNote);
router.delete('/:id', validateId(noteIdSchema), notesController.deleteNote);

export default router;
