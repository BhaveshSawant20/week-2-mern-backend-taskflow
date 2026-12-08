import request from 'supertest';
import app from '../src/app.js';

/**
 * Registers a user via the API and returns the user payload and JWT token.
 */
export const createAuthenticatedUser = async ({
  name = 'Test User',
  email = 'testuser@example.com',
  password = 'Password123!',
} = {}) => {
  const response = await request(app).post('/api/auth/register').send({
    name,
    email,
    password,
  });

  return {
    status: response.status,
    body: response.body,
    user: response.body.data?.user,
    token: response.body.data?.token,
  };
};
