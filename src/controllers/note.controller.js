import * as noteService from '../services/note.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/sendResponse.js';

export const createNote = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user._id, req.body);
  return sendResponse(res, 201, 'Note created successfully', { note });
});

export const getNotes = asyncHandler(async (req, res) => {
  const result = await noteService.getUserNotes(req.user._id, req.query);
  return sendResponse(res, 200, 'Notes retrieved successfully', result);
});

export const getNoteById = asyncHandler(async (req, res) => {
  const note = await noteService.getNoteById(req.user._id, req.params.id);
  return sendResponse(res, 200, 'Note retrieved successfully', { note });
});

export const updateNote = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(
    req.user._id,
    req.params.id,
    req.body
  );
  return sendResponse(res, 200, 'Note updated successfully', { note });
});

export const toggleNotePin = asyncHandler(async (req, res) => {
  const note = await noteService.toggleNotePin(
    req.user._id,
    req.params.id,
    req.body?.isPinned
  );
  const message = note.isPinned
    ? 'Note pinned successfully'
    : 'Note unpinned successfully';
  return sendResponse(res, 200, message, { note });
});

export const deleteNote = asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.user._id, req.params.id);
  return sendResponse(res, 200, 'Note deleted successfully', null);
});
