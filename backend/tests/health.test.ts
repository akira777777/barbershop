import request from 'supertest';
import app from '../src/app.js';
import { disconnectDatabase } from '../src/config/database.js';

describe('Health Check Endpoint', () => {
  afterAll(async () => {
    // Ensure database connection is closed after tests
    await disconnectDatabase();
  });

  it('should return 200 and success message', async () => {
    const res = await request(app).get('/api/health');

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('message', '🟢 Server is healthy');
    expect(res.body).toHaveProperty('environment');
    expect(res.body).toHaveProperty('timestamp');
  });
});
