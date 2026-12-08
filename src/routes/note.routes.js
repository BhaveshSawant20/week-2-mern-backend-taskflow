import { Router } from 'express';
import {
  createNote,
  deleteNote,
  getNoteById,
  getNotes,
  toggleNotePin,
  updateNote,
} from '../controllers/note.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createNoteSchema,
  noteQuerySchema,
  pinNoteSchema,
  updateNoteSchema,
} from '../validators/note.validator.js';

const router = Router();

router.use(authenticate);

router
  .route('/')
  .post(validate(createNoteSchema), createNote)
  .get(validate(noteQuerySchema), getNotes);

router
  .route('/:id')
  .get(getNoteById)
  .put(validate(updateNoteSchema), updateNote)
  .delete(deleteNote);

router.patch('/:id/pin', validate(pinNoteSchema), toggleNotePin);

export default router;
