import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { createAuthenticatedUser } from './helpers.js';

describe('Authentication API (/api/auth)', () => {
  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes password, and omits password from response', async () => {
      const payload = {
        name: 'Bhavesh Sawant',
        email: 'bhavesh@example.com',
        password: 'SecurePassword123!',
      };

      const res = await request(app).post('/api/auth/register').send(payload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTypeOf('string');
      expect(res.body.data.user.email).toBe('bhavesh@example.com');
      expect(res.body.data.user.password).toBeUndefined();

      const storedUser = await User.findById(res.body.data.user._id).select('+password');
      expect(storedUser).not.toBeNull();
      expect(storedUser.password).not.toBe(payload.password);
      const isMatch = await bcrypt.compare(payload.password, storedUser.password);
      expect(isMatch).toBe(true);
    });

    it('rejects duplicate email registration with 409 Conflict', async () => {
      await createAuthenticatedUser({ email: 'duplicate@example.com' });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Another User',
        email: 'duplicate@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('returns 422 validation error for invalid registration input', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in registered user and returns signed JWT and safe user info', async () => {
      await createAuthenticatedUser({
        name: 'Login User',
        email: 'login@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTypeOf('string');
      expect(res.body.data.user.email).toBe('login@example.com');
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('rejects invalid credentials with 401 Unauthorized', async () => {
      await createAuthenticatedUser({
        email: 'valid@example.com',
        password: 'Password123!',
      });

      const wrongPasswordRes = await request(app).post('/api/auth/login').send({
        email: 'valid@example.com',
        password: 'WrongPassword!',
      });

      expect(wrongPasswordRes.status).toBe(401);
      expect(wrongPasswordRes.body.success).toBe(false);

      const unknownEmailRes = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Password123!',
      });

      expect(unknownEmailRes.status).toBe(401);
      expect(unknownEmailRes.body.success).toBe(false);
    });
  });

  describe('Protected Profile & JWT Verification (/api/auth/me)', () => {
    it('returns authenticated user profile with valid JWT', async () => {
      const { token } = await createAuthenticatedUser({
        name: 'Profile User',
        email: 'profile@example.com',
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('profile@example.com');
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('updates permitted profile information via PATCH /api/auth/me', async () => {
      const { token } = await createAuthenticatedUser({
        name: 'Old Name',
        email: 'old@example.com',
      });

      const res = await request(app)
        .patch('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Name' });

      expect(res.status).toBe(200);
      expect(res.body.data.user.name).toBe('Updated Name');
    });

    it('rejects missing JWT with 401 Unauthorized', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid JWT with 401 Unauthorized', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects expired JWT with 401 Unauthorized', async () => {
      const { user } = await createAuthenticatedUser({
        email: 'expired@example.com',
      });

      const expiredToken = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '-10s' }
      );

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('expired');
    });
  });
});
