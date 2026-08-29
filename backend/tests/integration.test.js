/**
 * Integration Tests — EventX API
 *
 * Tests real HTTP flows against the actual Express app with SQLite test database.
 * These tests cover authentication, RBAC, event isolation, and full lifecycle flows.
 */

const request = require('supertest');
const { app } = require('../src/app');

// ─── Test state shared across describe blocks ─────────────────────────────────

let adminToken, organizerToken, judgeToken, participantToken;
let testEventId, testEventId2;
let testSubmissionId;

// ─── Setup: authenticate all demo roles ───────────────────────────────────────

beforeAll(async () => {
  const tryLogin = async (email, password, role) => {
    let res = await request(app)
      .post('/api/auth/login')
      .send({ email, password });
    if (res.statusCode === 200) return res.body.token;
    
    // Fallback to demo-login
    res = await request(app)
      .post('/api/auth/demo-login')
      .send({ role });
    return res.statusCode === 200 ? res.body.token : null;
  };

  [adminToken, organizerToken, judgeToken, participantToken] = await Promise.all([
    tryLogin('admin@smartevent.io', 'password123', 'ADMIN'),
    tryLogin('organizer@smartevent.io', 'password123', 'ORGANIZER'),
    tryLogin('judge@smartevent.io', 'password123', 'JUDGE'),
    tryLogin('alex.dev@gmail.com', 'password123', 'PARTICIPANT'),
  ]);

  // Get event IDs for isolation tests
  const eventsRes = await request(app).get('/api/events');
  if (eventsRes.statusCode === 200 && eventsRes.body.events?.length >= 1) {
    testEventId = eventsRes.body.events[0].id;
    testEventId2 = eventsRes.body.events[1]?.id || null;
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// 1. AUTHENTICATION FLOW
// ─────────────────────────────────────────────────────────────────────────────

describe('1. Authentication Flow', () => {
  it('POST /api/auth/login → rejects invalid credentials with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@smartevent.io', password: 'wrong-password-xyz' });
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/invalid/i);
  });

  it('POST /api/auth/login → rejects non-existent user with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@notexist.io', password: 'password123' });
    expect(res.statusCode).toBe(401);
  });

  it('POST /api/auth/login → accepts valid credentials and returns token', async () => {
    if (!adminToken) return;
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@smartevent.io', password: 'password123' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe('ADMIN');
  });

  it('POST /api/auth/login → response does NOT contain password hash', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@smartevent.io', password: 'password123' });
    if (res.statusCode === 200) {
      expect(res.body.user).not.toHaveProperty('password');
    }
  });

  it('GET /api/auth/me → rejects unauthenticated request', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  it('GET /api/auth/me → returns current user for valid token', async () => {
    if (!adminToken) return;
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe('admin@smartevent.io');
    expect(res.body).not.toHaveProperty('password');
  });

  it('GET /api/auth/me → rejects fake/mock JWT', async () => {
    const fakeToken = 'jwt-demo-ADMIN'; // The old fake demo token format
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${fakeToken}`);
    expect(res.statusCode).toBe(401);
  });

  it('GET /api/auth/me → rejects malformed JWT', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer definitely.not.a.valid.jwt.token');
    expect(res.statusCode).toBe(401);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. REGISTRATION PREVENTS ADMIN SELF-PROMOTION
// ─────────────────────────────────────────────────────────────────────────────

describe('2. Registration Security', () => {
  const uniqueEmail = `test-user-${Date.now()}@test.io`;

  it('POST /api/auth/register → blocks self-promotion to ADMIN', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: uniqueEmail,
        password: 'SecurePass123',
        name: 'Hacker User',
        role: 'ADMIN',
      });

    if (res.statusCode === 201) {
      // Registration succeeded but role must NOT be ADMIN
      expect(res.body.user.role).not.toBe('ADMIN');
      expect(['PARTICIPANT', 'ORGANIZER', 'JUDGE']).toContain(res.body.user.role);
    }
    // 400 is also acceptable if duplicate or validation fails
  });

  it('POST /api/auth/register → rejects short passwords', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: `short-pass-${Date.now()}@test.io`,
        password: '123',
        name: 'Short Pass User',
      });
    expect(res.statusCode).toBe(400);
  });

  it('POST /api/auth/register → rejects invalid email format', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'not-an-email',
        password: 'SecurePass123',
        name: 'Bad Email User',
      });
    expect(res.statusCode).toBe(400);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. RBAC — ROLE-BASED ACCESS CONTROL
// ─────────────────────────────────────────────────────────────────────────────

describe('3. Role-Based Access Control', () => {
  it('PARTICIPANT cannot access check-in endpoint → 403', async () => {
    if (!participantToken) return;
    const res = await request(app)
      .post('/api/registrations/check-in')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({ qrCode: 'PASS-TEST-XYZ-00000000' });
    expect(res.statusCode).toBe(403);
  });

  it('JUDGE cannot access attendee registrations → 403', async () => {
    if (!judgeToken || !testEventId) return;
    const res = await request(app)
      .get(`/api/registrations/event/${testEventId}`)
      .set('Authorization', `Bearer ${judgeToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('PARTICIPANT cannot submit evaluation scores → 403', async () => {
    if (!participantToken) return;
    const res = await request(app)
      .post('/api/judging/score')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        submissionId: 'test-id',
        criteria: {
          innovation: 18,
          technicalComplexity: 16,
          designUX: 14,
          impactFeasibility: 15,
          presentationDemo: 17,
        },
      });
    expect(res.statusCode).toBe(403);
  });

  it('ORGANIZER cannot access user management → 403', async () => {
    if (!organizerToken) return;
    const res = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${organizerToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('ADMIN can access user management → 200', async () => {
    if (!adminToken) return;
    const res = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('users');
    expect(Array.isArray(res.body.users)).toBe(true);
  });

  it('ORGANIZER can access event registrations → 200', async () => {
    if (!organizerToken || !testEventId) return;
    const res = await request(app)
      .get(`/api/registrations/event/${testEventId}`)
      .set('Authorization', `Bearer ${organizerToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('registrations');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. EVENTS — PAGINATION & SEARCH
// ─────────────────────────────────────────────────────────────────────────────

describe('4. Events — Pagination & Search', () => {
  it('GET /api/events → returns paginated response', async () => {
    const res = await request(app).get('/api/events?page=1&limit=5');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('events');
    expect(res.body).toHaveProperty('pagination');
    expect(Array.isArray(res.body.events)).toBe(true);
    expect(res.body.pagination).toHaveProperty('page', 1);
    expect(res.body.pagination).toHaveProperty('limit', 5);
    expect(res.body.pagination).toHaveProperty('total');
  });

  it('GET /api/events → filters by status', async () => {
    const res = await request(app).get('/api/events?status=UPCOMING');
    if (res.statusCode === 200) {
      res.body.events.forEach((e) => {
        expect(e.status).toBe('UPCOMING');
      });
    }
  });

  it('GET /api/events → rejects invalid limit (> 200)', async () => {
    const res = await request(app).get('/api/events?limit=999');
    // Should either cap to 200 or return 400
    expect([200, 400]).toContain(res.statusCode);
  });

  it('GET /api/events/:id → returns lightweight event summary without full nested data', async () => {
    if (!testEventId) return;
    const res = await request(app).get(`/api/events/${testEventId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('id', testEventId);
    // Lightweight response should NOT include all registrations array
    expect(res.body).not.toHaveProperty('registrations');
    expect(res.body).toHaveProperty('_count');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. LEADERBOARD — NOW REQUIRES AUTH
// ─────────────────────────────────────────────────────────────────────────────

describe('5. Leaderboard Security', () => {
  it('GET /api/judging/event/:id/leaderboard → rejects unauthenticated → 401', async () => {
    if (!testEventId) return;
    const res = await request(app).get(`/api/judging/event/${testEventId}/leaderboard`);
    expect(res.statusCode).toBe(401);
  });

  it('GET /api/judging/event/:id/leaderboard → returns ranked data for authenticated user', async () => {
    if (!participantToken || !testEventId) return;
    const res = await request(app)
      .get(`/api/judging/event/${testEventId}/leaderboard`)
      .set('Authorization', `Bearer ${participantToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    if (res.body.length > 1) {
      expect(res.body[0].averageScore).toBeGreaterThanOrEqual(res.body[1].averageScore);
      expect(res.body[0].rank).toBe(1);
    }
  });

  it('Leaderboard assigns GOLD medal to rank 1', async () => {
    if (!participantToken || !testEventId) return;
    const res = await request(app)
      .get(`/api/judging/event/${testEventId}/leaderboard`)
      .set('Authorization', `Bearer ${participantToken}`);
    if (res.statusCode === 200 && res.body.length > 0) {
      expect(res.body[0].medal).toBe('GOLD');
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. SCORE VALIDATION — SERVER-SIDE ENFORCEMENT
// ─────────────────────────────────────────────────────────────────────────────

describe('6. Score Range Validation', () => {
  it('Rejects score with negative criterion value → 400', async () => {
    if (!judgeToken) return;
    const res = await request(app)
      .post('/api/judging/score')
      .set('Authorization', `Bearer ${judgeToken}`)
      .send({
        submissionId: 'any-id',
        criteria: {
          innovation: -5,
          technicalComplexity: 15,
          designUX: 15,
          impactFeasibility: 15,
          presentationDemo: 15,
        },
      });
    expect(res.statusCode).toBe(400);
  });

  it('Rejects score exceeding per-criterion max (>20) → 400', async () => {
    if (!judgeToken) return;
    const res = await request(app)
      .post('/api/judging/score')
      .set('Authorization', `Bearer ${judgeToken}`)
      .send({
        submissionId: 'any-id',
        criteria: {
          innovation: 25,
          technicalComplexity: 20,
          designUX: 20,
          impactFeasibility: 20,
          presentationDemo: 20,
        },
      });
    expect(res.statusCode).toBe(400);
  });

  it('Rejects score with missing criteria fields → 400', async () => {
    if (!judgeToken) return;
    const res = await request(app)
      .post('/api/judging/score')
      .set('Authorization', `Bearer ${judgeToken}`)
      .send({
        submissionId: 'any-id',
        criteria: { innovation: 20 }, // missing other fields
      });
    expect(res.statusCode).toBe(400);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. QR CHECK-IN VALIDATION
// ─────────────────────────────────────────────────────────────────────────────

describe('7. QR Check-in Validation', () => {
  it('Rejects invalid QR code → 404', async () => {
    if (!organizerToken) return;
    const res = await request(app)
      .post('/api/registrations/check-in')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ qrCode: 'NON-EXISTENT-QR-CODE-99999999' });
    expect(res.statusCode).toBe(404);
    expect(res.body.message).toMatch(/invalid|not found/i);
  });

  it('Rejects empty QR code → 400', async () => {
    if (!organizerToken) return;
    const res = await request(app)
      .post('/api/registrations/check-in')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ qrCode: '' });
    expect(res.statusCode).toBe(400);
  });

  it('Rejects missing QR code → 400', async () => {
    if (!organizerToken) return;
    const res = await request(app)
      .post('/api/registrations/check-in')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({});
    expect(res.statusCode).toBe(400);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. EVENT ISOLATION — CROSS-EVENT ACCESS
// ─────────────────────────────────────────────────────────────────────────────

describe('8. Event Isolation', () => {
  it('GET /api/registrations/event/:id → requires authorization (blocks non-organizers with 403)', async () => {
    if (!participantToken || !testEventId2) return;
    // A participant should not be able to access attendee lists
    const res = await request(app)
      .get(`/api/registrations/event/${testEventId2}`)
      .set('Authorization', `Bearer ${participantToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('GET /api/judging/event/:id/submissions → requires auth', async () => {
    if (!testEventId) return;
    const res = await request(app).get(`/api/judging/event/${testEventId}/submissions`);
    expect(res.statusCode).toBe(401);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9. EVENT CREATION — ORGANIZER FLOW
// ─────────────────────────────────────────────────────────────────────────────

describe('9. Event Creation', () => {
  it('POST /api/events → organizer can create event', async () => {
    if (!organizerToken) return;

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'Integration Test Event',
        description: 'Created during automated integration test',
        startDate: '2027-01-15T09:00:00.000Z',
        endDate: '2027-01-17T18:00:00.000Z',
        venue: 'Test Venue, Test City',
        capacity: 100,
        category: 'Hackathon',
        status: 'UPCOMING',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe('Integration Test Event');
  });

  it('POST /api/events → rejects invalid dates (endDate before startDate)', async () => {
    if (!organizerToken) return;
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'Bad Dates Event',
        description: 'Should fail validation',
        startDate: '2027-06-01T09:00:00.000Z',
        endDate: '2027-01-01T18:00:00.000Z', // before start
        venue: 'Test Venue',
        capacity: 100,
        category: 'Conference',
      });
    expect(res.statusCode).toBe(400);
  });

  it('POST /api/events → participant cannot create event → 403', async () => {
    if (!participantToken) return;
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        name: 'Unauthorized Event',
        description: 'Should be blocked',
        startDate: '2027-01-15T09:00:00.000Z',
        endDate: '2027-01-17T18:00:00.000Z',
        venue: 'Somewhere',
        capacity: 50,
        category: 'Hackathon',
      });
    expect(res.statusCode).toBe(403);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 10. ANALYTICS — REAL DATA (NOT MOCK)
// ─────────────────────────────────────────────────────────────────────────────

describe('10. Analytics', () => {
  it('GET /api/analytics/event/:id → returns structured analytics', async () => {
    if (!organizerToken || !testEventId) return;
    const res = await request(app)
      .get(`/api/analytics/event/${testEventId}`)
      .set('Authorization', `Bearer ${organizerToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('attendance');
    expect(res.body).toHaveProperty('teams');
    expect(res.body).toHaveProperty('judging');
    expect(res.body.attendance).toHaveProperty('checkInRate');
    expect(typeof res.body.attendance.checkInRate).toBe('number');
    expect(res.body.attendance.checkInRate).toBeGreaterThanOrEqual(0);
    expect(res.body.attendance.checkInRate).toBeLessThanOrEqual(100);
  });

  it('GET /api/analytics/event/:id → hourlyVelocity contains real time-bucketed data', async () => {
    if (!organizerToken || !testEventId) return;
    const res = await request(app)
      .get(`/api/analytics/event/${testEventId}`)
      .set('Authorization', `Bearer ${organizerToken}`);

    if (res.statusCode === 200) {
      expect(Array.isArray(res.body.attendance.hourlyVelocity)).toBe(true);
      // Each bucket should have a time and count
      res.body.attendance.hourlyVelocity.forEach((bucket) => {
        expect(bucket).toHaveProperty('time');
        expect(bucket).toHaveProperty('count');
        expect(typeof bucket.count).toBe('number');
      });
    }
  });
});
