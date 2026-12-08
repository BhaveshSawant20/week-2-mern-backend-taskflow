import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { createAuthenticatedUser } from './helpers.js';

describe('Notes API (/api/notes)', () => {
  it('requires authentication for all note routes', async () => {
    const res = await request(app).get('/api/notes');
    expect(res.status).toBe(401);
  });

  it('creates a note scoped to the authenticated user', async () => {
    const { token, user } = await createAuthenticatedUser({
      email: 'noteowner@example.com',
    });

    const res = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Express Architecture Notes',
        content: 'Separate routes, controllers, services, and middleware.',
        category: 'Backend',
        tags: ['Express', 'NodeJS', 'express'],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.note.user).toBe(user._id);
    expect(res.body.data.note.category).toBe('backend');
    expect(res.body.data.note.tags).toEqual(['express', 'nodejs']);
    expect(res.body.data.note.isPinned).toBe(false);
  });

  it('retrieves, searches by title/content, filters by category and pinned status, and paginates notes', async () => {
    const { token } = await createAuthenticatedUser({
      email: 'notesearch@example.com',
    });

    const notesPayload = [
      {
        title: 'JWT Security Checklist',
        content: 'Store JWT_SECRET in env vars and verify expiration.',
        category: 'security',
        isPinned: true,
      },
      {
        title: 'Grocery List',
        content: 'Milk, coffee, and apples',
        category: 'personal',
        isPinned: false,
      },
      {
        title: 'MongoDB Indexing',
        content: 'Use compound indexes for user-scoped JWT queries.',
        category: 'database',
        isPinned: false,
      },
    ];

    for (const note of notesPayload) {
      await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send(note);
    }

    const searchRes = await request(app)
      .get('/api/notes?search=JWT')
      .set('Authorization', `Bearer ${token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.notes).toHaveLength(2);

    const pinnedRes = await request(app)
      .get('/api/notes?isPinned=true')
      .set('Authorization', `Bearer ${token}`);
    expect(pinnedRes.status).toBe(200);
    expect(pinnedRes.body.data.notes).toHaveLength(1);
    expect(pinnedRes.body.data.notes[0].title).toBe('JWT Security Checklist');

    const categoryRes = await request(app)
      .get('/api/notes?category=personal')
      .set('Authorization', `Bearer ${token}`);
    expect(categoryRes.status).toBe(200);
    expect(categoryRes.body.data.notes).toHaveLength(1);
    expect(categoryRes.body.data.notes[0].title).toBe('Grocery List');

    const paginatedRes = await request(app)
      .get('/api/notes?page=1&limit=2')
      .set('Authorization', `Bearer ${token}`);
    expect(paginatedRes.status).toBe(200);
    expect(paginatedRes.body.data.notes).toHaveLength(2);
    expect(paginatedRes.body.data.pagination.total).toBe(3);
    expect(paginatedRes.body.data.pagination.totalPages).toBe(2);
  });

  it('updates a note, pins/unpins it, and deletes it', async () => {
    const { token } = await createAuthenticatedUser({
      email: 'notecrud@example.com',
    });

    const createRes = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Draft Note',
        content: 'Initial draft content',
        category: 'work',
        tags: ['draft'],
      });

    const noteId = createRes.body.data.note._id;

    const getRes = await request(app)
      .get(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);

    const updateRes = await request(app)
      .put(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Finalized Note',
        content: 'Updated note content',
        category: 'architecture',
        tags: ['final', 'api'],
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.note.title).toBe('Finalized Note');
    expect(updateRes.body.data.note.category).toBe('architecture');

    const pinRes = await request(app)
      .patch(`/api/notes/${noteId}/pin`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(pinRes.status).toBe(200);
    expect(pinRes.body.data.note.isPinned).toBe(true);

    const unpinRes = await request(app)
      .patch(`/api/notes/${noteId}/pin`)
      .set('Authorization', `Bearer ${token}`)
      .send({ isPinned: false });
    expect(unpinRes.status).toBe(200);
    expect(unpinRes.body.data.note.isPinned).toBe(false);

    const deleteRes = await request(app)
      .delete(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const afterDeleteRes = await request(app)
      .get(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  it('prevents another user from reading, updating, pinning, or deleting someone else’s note', async () => {
    const owner = await createAuthenticatedUser({ email: 'noteowner2@example.com' });
    const intruder = await createAuthenticatedUser({ email: 'noteintruder@example.com' });

    const createRes = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        title: 'Secret Note',
        content: 'Confidential personal information',
      });

    const noteId = createRes.body.data.note._id;

    const listRes = await request(app)
      .get('/api/notes')
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.notes).toHaveLength(0);

    const getRes = await request(app)
      .get(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(getRes.status).toBe(403);

    const updateRes = await request(app)
      .put(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${intruder.token}`)
      .send({ title: 'Tampered' });
    expect(updateRes.status).toBe(403);

    const pinRes = await request(app)
      .patch(`/api/notes/${noteId}/pin`)
      .set('Authorization', `Bearer ${intruder.token}`)
      .send({ isPinned: true });
    expect(pinRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(deleteRes.status).toBe(403);
  });
});
