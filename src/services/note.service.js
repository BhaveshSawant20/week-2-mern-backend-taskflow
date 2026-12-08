import { Note } from '../models/Note.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { findOwnedResource } from '../utils/resourceOwnership.js';

/**
 * Escapes special regular expression characters in user-supplied search terms.
 * @param {string} value
 * @returns {string}
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Creates a note scoped to the authenticated user.
 */
export const createNote = async (userId, noteData) => {
  const note = await Note.create({
    ...noteData,
    user: userId,
  });
  return note.toJSON();
};

/**
 * Retrieves paginated notes belonging to the authenticated user with search and filters.
 */
export const getUserNotes = async (userId, queryParams) => {
  const { search, category, tag, isPinned, page = 1, limit = 10 } = queryParams;

  const filter = { user: userId };

  if (category) {
    filter.category = category.toLowerCase();
  }

  if (tag) {
    filter.tags = tag.toLowerCase();
  }

  if (typeof isPinned === 'boolean') {
    filter.isPinned = isPinned;
  }

  if (search) {
    const safePattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: safePattern }, { content: safePattern }];
  }

  const skip = (page - 1) * limit;

  const [notes, total] = await Promise.all([
    Note.find(filter)
      .sort({ isPinned: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    Note.countDocuments(filter),
  ]);

  return {
    notes: notes.map((note) => note.toJSON()),
    pagination: buildPaginationMeta(total, page, limit),
  };
};

/**
 * Retrieves a single note after verifying ownership.
 */
export const getNoteById = async (userId, noteId) => {
  const note = await findOwnedResource(Note, noteId, userId, 'Note');
  return note.toJSON();
};

/**
 * Updates note title, content, category, and/or tags for the authenticated user.
 */
export const updateNote = async (userId, noteId, updates) => {
  await findOwnedResource(Note, noteId, userId, 'Note');

  const updatedNote = await Note.findOneAndUpdate(
    { _id: noteId, user: userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  return updatedNote.toJSON();
};

/**
 * Sets or toggles the pinned state of a note belonging to the authenticated user.
 */
export const toggleNotePin = async (userId, noteId, isPinned) => {
  const note = await findOwnedResource(Note, noteId, userId, 'Note');
  const nextPinnedState =
    typeof isPinned === 'boolean' ? isPinned : !note.isPinned;

  const updatedNote = await Note.findOneAndUpdate(
    { _id: noteId, user: userId },
    { $set: { isPinned: nextPinnedState } },
    { new: true, runValidators: true }
  );

  return updatedNote.toJSON();
};

/**
 * Deletes a note after verifying ownership.
 */
export const deleteNote = async (userId, noteId) => {
  await findOwnedResource(Note, noteId, userId, 'Note');
  await Note.findOneAndDelete({ _id: noteId, user: userId });
};
