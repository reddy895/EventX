const request = require('supertest');
const { app } = require('../src/app');
const { PERMISSIONS, hasPermission, ROLE_PERMISSIONS } = require('../src/utils/permissions');

describe('EVENTX — Production Security & Operations Test Suite', () => {
  let adminToken;
  let organizerToken;
  let judgeToken;
  let participantToken;
  let testEventId;

  beforeAll(async () => {
    // 1. Authenticate demo users for testing
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@smartevent.io', password: 'password123' });
    if (adminRes.statusCode === 200) adminToken = adminRes.body.token;

    const orgRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'organizer@smartevent.io', password: 'password123' });
    if (orgRes.statusCode === 200) organizerToken = orgRes.body.token;

    const judgeRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'judge@smartevent.io', password: 'password123' });
    if (judgeRes.statusCode === 200) judgeToken = judgeRes.body.token;

    const partRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex.dev@gmail.com', password: 'password123' });
    if (partRes.statusCode === 200) participantToken = partRes.body.token;

    // Fetch an existing event
    const eventsRes = await request(app).get('/api/events');
    if (eventsRes.statusCode === 200 && eventsRes.body.length > 0) {
      testEventId = eventsRes.body[0].id;
    }
  });

  // ========================================================
  // 1. UNIT TESTS: PERMISSIONS & CALCULATIONS
  // ========================================================
  describe('1. Centralized Permission System', () => {
    it('ADMIN has full platform permissions', () => {
      expect(hasPermission('ADMIN', PERMISSIONS.MANAGE_EVENT)).toBe(true);
      expect(hasPermission('ADMIN', PERMISSIONS.MANAGE_USERS)).toBe(true);
      expect(hasPermission('ADMIN', PERMISSIONS.MANAGE_CHECKIN)).toBe(true);
      expect(hasPermission('ADMIN', PERMISSIONS.EVALUATE_PROJECT)).toBe(true);
    });

    it('ORGANIZER has event operations permissions but not MANAGE_USERS', () => {
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_EVENT)).toBe(true);
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_CHECKIN)).toBe(true);
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_BROADCASTS)).toBe(true);
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_USERS)).toBe(false);
    });

    it('JUDGE has evaluation permissions but not MANAGE_CHECKIN or MANAGE_USERS', () => {
      expect(hasPermission('JUDGE', PERMISSIONS.EVALUATE_PROJECT)).toBe(true);
      expect(hasPermission('JUDGE', PERMISSIONS.VIEW_ASSIGNED_PROJECTS)).toBe(true);
      expect(hasPermission('JUDGE', PERMISSIONS.MANAGE_CHECKIN)).toBe(false);
      expect(hasPermission('JUDGE', PERMISSIONS.MANAGE_EVENT)).toBe(false);
    });

    it('PARTICIPANT cannot evaluate projects or manage check-in', () => {
      expect(hasPermission('PARTICIPANT', PERMISSIONS.VIEW_TEAMS)).toBe(true);
      expect(hasPermission('PARTICIPANT', PERMISSIONS.EVALUATE_PROJECT)).toBe(false);
      expect(hasPermission('PARTICIPANT', PERMISSIONS.MANAGE_CHECKIN)).toBe(false);
    });
  });

  // ========================================================
  // 2. AUTHENTICATION & SECURITY TESTS
  // ========================================================
  describe('2. Authentication & Credential Security', () => {
    it('Rejects login with invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@smartevent.io', password: 'wrongPassword!123' });
      expect(res.statusCode).toBe(401);
      expect(res.body.message).toMatch(/invalid/i);
    });

    it('Rejects protected requests without Bearer token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
    });

    it('Allows authenticated user to fetch their own profile', async () => {
      if (!adminToken) return;
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.email).toBe('admin@smartevent.io');
      expect(res.body).not.toHaveProperty('password'); // Never expose password hash
    });
  });

  // ========================================================
  // 3. RBAC & ROUTE PROTECTION TESTS
  // ========================================================
  describe('3. Role-Based Access Control (RBAC)', () => {
    it('Blocks PARTICIPANT from accessing check-in endpoint (403 Forbidden)', async () => {
      if (!participantToken) return;
      const res = await request(app)
        .post('/api/registrations/check-in')
        .set('Authorization', `Bearer ${participantToken}`)
        .send({ qrCode: 'PASS-TEST' });
      expect(res.statusCode).toBe(403);
    });

    it('Blocks JUDGE from accessing attendee database (403 Forbidden)', async () => {
      if (!judgeToken || !testEventId) return;
      const res = await request(app)
        .get(`/api/registrations/event/${testEventId}`)
        .set('Authorization', `Bearer ${judgeToken}`);
      expect(res.statusCode).toBe(403);
    });

    it('Allows ORGANIZER to access event registrations', async () => {
      if (!organizerToken || !testEventId) return;
      const res = await request(app)
        .get(`/api/registrations/event/${testEventId}`)
        .set('Authorization', `Bearer ${organizerToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('registrations');
    });

    it('Allows ADMIN to access user role management', async () => {
      if (!adminToken) return;
      const res = await request(app)
        .get('/api/auth/users')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.users || res.body)).toBe(true);
    });

    it('Blocks ORGANIZER from user role management (403 Forbidden)', async () => {
      if (!organizerToken) return;
      const res = await request(app)
        .get('/api/auth/users')
        .set('Authorization', `Bearer ${organizerToken}`);
      expect(res.statusCode).toBe(403);
    });
  });

  // ========================================================
  // 4. JUDGING & LEADERBOARD DETERMINISM
  // ========================================================
  describe('4. Judging Rubrics & Deterministic Leaderboard', () => {
    it('Returns ranked leaderboard sorted by score with criteria breakdown', async () => {
      if (!testEventId) return;
      const res = await request(app).get(`/api/judging/event/${testEventId}/leaderboard`);
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);

      if (res.body.length > 1) {
        // Assert descending average score order
        expect(res.body[0].averageScore).toBeGreaterThanOrEqual(res.body[1].averageScore);
        expect(res.body[0].rank).toBe(1);
        expect(res.body[0].medal).toBe('GOLD');
      }
    });

    it('Blocks PARTICIPANT from submitting scores (403 Forbidden)', async () => {
      if (!participantToken) return;
      const res = await request(app)
        .post('/api/judging/score')
        .set('Authorization', `Bearer ${participantToken}`)
        .send({
          submissionId: 'test-id',
          criteria: { innovation: 20 },
        });
      expect(res.statusCode).toBe(403);
    });
  });

  // ========================================================
  // 5. QR CHECK-IN VALIDATION
  // ========================================================
  describe('5. QR Verification & Check-in Logic', () => {
    it('Returns 404 for non-existent QR token', async () => {
      if (!organizerToken) return;
      const res = await request(app)
        .post('/api/registrations/check-in')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({ qrCode: 'NON-EXISTENT-TOKEN-9999' });
      expect(res.statusCode).toBe(404);
      expect(res.body.message).toMatch(/invalid/i);
    });
  });
});
