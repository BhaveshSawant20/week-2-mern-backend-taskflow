import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { createAuthenticatedUser } from './helpers.js';

describe('Tasks API (/api/tasks)', () => {
  it('requires authentication for all task routes', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  it('creates a task associated with the authenticated user', async () => {
    const { token, user } = await createAuthenticatedUser({
      email: 'taskowner@example.com',
    });

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Finish Week 2 Backend',
        description: 'Implement TaskFlow API and automated tests',
        priority: 'high',
        status: 'in-progress',
        dueDate: '2026-12-20T12:00:00.000Z',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.task.title).toBe('Finish Week 2 Backend');
    expect(res.body.data.task.user).toBe(user._id);
  });

  it('returns 422 when creating a task with invalid fields', async () => {
    const { token } = await createAuthenticatedUser({
      email: 'taskvalidation@example.com',
    });

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: '',
        priority: 'urgent',
      });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('retrieves tasks with filtering by status/priority and pagination', async () => {
    const { token } = await createAuthenticatedUser({
      email: 'taskfilter@example.com',
    });

    const sampleTasks = [
      { title: 'Task 1', status: 'pending', priority: 'high' },
      { title: 'Task 2', status: 'completed', priority: 'high' },
      { title: 'Task 3', status: 'pending', priority: 'low' },
      { title: 'Task 4', status: 'pending', priority: 'high' },
    ];

    for (const task of sampleTasks) {
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send(task);
    }

    const filteredRes = await request(app)
      .get('/api/tasks?status=pending&priority=high&page=1&limit=1')
      .set('Authorization', `Bearer ${token}`);

    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.data.tasks).toHaveLength(1);
    expect(filteredRes.body.data.pagination.total).toBe(2);
    expect(filteredRes.body.data.pagination.totalPages).toBe(2);
    expect(filteredRes.body.data.pagination.hasNextPage).toBe(true);
  });

  it('updates a task, updates task status, and deletes a task', async () => {
    const { token } = await createAuthenticatedUser({
      email: 'taskcrud@example.com',
    });

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Initial Task', priority: 'low' });

    const taskId = createRes.body.data.task._id;

    const getRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.task.title).toBe('Initial Task');

    const putRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Task', priority: 'high' });
    expect(putRes.status).toBe(200);
    expect(putRes.body.data.task.title).toBe('Updated Task');
    expect(putRes.body.data.task.priority).toBe('high');

    const patchStatusRes = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });
    expect(patchStatusRes.status).toBe(200);
    expect(patchStatusRes.body.data.task.status).toBe('completed');

    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const afterDeleteRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  it('prevents another user from reading, updating, or deleting someone else’s task', async () => {
    const owner = await createAuthenticatedUser({ email: 'owner1@example.com' });
    const intruder = await createAuthenticatedUser({ email: 'intruder1@example.com' });

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Private Task' });

    const taskId = createRes.body.data.task._id;

    const listRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.tasks).toHaveLength(0);

    const readRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(readRes.status).toBe(403);

    const updateRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${intruder.token}`)
      .send({ title: 'Hacked Task' });
    expect(updateRes.status).toBe(403);

    const statusRes = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${intruder.token}`)
      .send({ status: 'completed' });
    expect(statusRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${intruder.token}`);
    expect(deleteRes.status).toBe(403);
  });
});
