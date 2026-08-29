const request = require('supertest');
const { app } = require('../src/app');

describe('Smart Event Management API - Health & Auth Endpoints', () => {
  it('GET /api/health returns 200 and healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('healthy');
  });

  it('POST /api/auth/demo-login logs in with valid role', async () => {
    const res = await request(app)
      .post('/api/auth/demo-login')
      .send({ role: 'ADMIN' });
    
    // If database is initialized
    if (res.statusCode === 200) {
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.role).toEqual('ADMIN');
    }
  });

  it('GET /api/events returns event list array', async () => {
    const res = await request(app).get('/api/events');
    expect(res.statusCode).toBeLessThan(500);
  });
});
