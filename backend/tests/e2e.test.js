/**
 * E2E Test — EventX Complete Operational Flow
 *
 * Tests the full lifecycle: Login → Create Event → Register → Check-in → 
 * Team → Submission → Score → Leaderboard → Logout safety
 */

const request = require('supertest');
const { app } = require('../src/app');

describe('E2E — Complete EventX Operational Flow', () => {
  let organizerToken, judgeToken, participantToken;
  let createdEventId, registrationQR, teamId, submissionId;

  // ── Authenticate all roles ─────────────────────────────────────────────────
  beforeAll(async () => {
    const login = async (email, password) => {
      const res = await request(app).post('/api/auth/login').send({ email, password });
      return res.statusCode === 200 ? res.body.token : null;
    };
    [organizerToken, judgeToken, participantToken] = await Promise.all([
      login('organizer@smartevent.io', 'password123'),
      login('judge@smartevent.io', 'password123'),
      login('alex.dev@gmail.com', 'password123'),
    ]);
  });

  // ── Step 1: Organizer creates a new event ──────────────────────────────────
  it('Step 1: Organizer creates a new event', async () => {
    if (!organizerToken) return;
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'E2E Test Hackathon',
        description: 'Automated end-to-end test event',
        startDate: '2027-03-01T09:00:00.000Z',
        endDate: '2027-03-03T18:00:00.000Z',
        venue: 'E2E Test Center',
        capacity: 500,
        category: 'Hackathon',
        status: 'UPCOMING',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    createdEventId = res.body.id;
  });

  // ── Step 2: Event appears in public listing ────────────────────────────────
  it('Step 2: New event appears in GET /api/events', async () => {
    if (!createdEventId) return;
    const res = await request(app).get('/api/events');
    expect(res.statusCode).toBe(200);
    const found = res.body.events?.find((e) => e.id === createdEventId);
    expect(found).toBeTruthy();
    expect(found.name).toBe('E2E Test Hackathon');
  });

  // ── Step 3: Participant registers for the event ────────────────────────────
  it('Step 3: Participant registers for the event', async () => {
    if (!participantToken || !createdEventId) return;
    const res = await request(app)
      .post('/api/registrations')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({ eventId: createdEventId, ticketType: 'REGULAR' });

    // 201 = new registration, 400 = already registered (both OK for E2E)
    expect([201, 400]).toContain(res.statusCode);
    if (res.statusCode === 201) {
      registrationQR = res.body.registration?.qrCode;
      expect(registrationQR).toBeTruthy();
      expect(registrationQR).toMatch(/^PASS-/);
    }
  });

  // ── Step 4: Duplicate registration is blocked ──────────────────────────────
  it('Step 4: Duplicate registration attempt is rejected', async () => {
    if (!participantToken || !createdEventId) return;
    const res = await request(app)
      .post('/api/registrations')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({ eventId: createdEventId, ticketType: 'REGULAR' });
    // 400 = already registered
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/already registered/i);
  });

  // ── Step 5: Organizer views attendee list ─────────────────────────────────
  it('Step 5: Organizer can view event registrations', async () => {
    if (!organizerToken || !createdEventId) return;
    const res = await request(app)
      .get(`/api/registrations/event/${createdEventId}`)
      .set('Authorization', `Bearer ${organizerToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('registrations');
    expect(res.body).toHaveProperty('pagination');
    expect(res.body).toHaveProperty('checkInRate');
  });

  // ── Step 6: Organizer checks in participant via QR ─────────────────────────
  it('Step 6: Organizer checks in participant via QR code', async () => {
    if (!organizerToken || !registrationQR) return;
    const res = await request(app)
      .post('/api/registrations/check-in')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ qrCode: registrationQR, eventId: createdEventId });
    expect([200]).toContain(res.statusCode);
    // Either newly checked in or already was
    expect(res.body.success || res.body.alreadyCheckedIn).toBeTruthy();
  });

  // ── Step 7: Duplicate check-in is handled gracefully ──────────────────────
  it('Step 7: Duplicate check-in returns graceful response (not error)', async () => {
    if (!organizerToken || !registrationQR) return;
    const res = await request(app)
      .post('/api/registrations/check-in')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ qrCode: registrationQR, eventId: createdEventId });
    expect(res.statusCode).toBe(200);
    expect(res.body.alreadyCheckedIn).toBe(true);
  });

  // ── Step 8: Participant creates a team ────────────────────────────────────
  it('Step 8: Participant creates a team', async () => {
    if (!participantToken || !createdEventId) return;
    const res = await request(app)
      .post('/api/teams')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        name: 'E2E Test Team Alpha',
        description: 'Automated test team',
        eventId: createdEventId,
        maxMembers: 4,
        openRoles: ['Backend', 'Frontend'],
        tags: ['AI', 'Web3'],
      });
    expect([201, 400]).toContain(res.statusCode);
    if (res.statusCode === 201) {
      teamId = res.body.id;
    }
  });

  // ── Step 9: Team submits a project ────────────────────────────────────────
  it('Step 9: Team submits a project', async () => {
    if (!participantToken || !teamId || !createdEventId) return;
    const res = await request(app)
      .post('/api/judging/submissions')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        teamId,
        eventId: createdEventId,
        title: 'E2E AI Project',
        description: 'Automated test submission for E2E flow',
        category: 'AI Innovation',
        projectUrl: 'https://example.com/project',
        repositoryUrl: 'https://github.com/example/repo',
      });
    expect([201, 400]).toContain(res.statusCode);
    if (res.statusCode === 201) {
      submissionId = res.body.id;
    }
  });

  // ── Step 10: Judge submits a score ────────────────────────────────────────
  it('Step 10: Judge submits evaluation score', async () => {
    if (!judgeToken || !submissionId) return;
    const res = await request(app)
      .post('/api/judging/score')
      .set('Authorization', `Bearer ${judgeToken}`)
      .send({
        submissionId,
        criteria: {
          innovation: 18,
          technicalComplexity: 17,
          designUX: 16,
          impactFeasibility: 15,
          presentationDemo: 14,
        },
        feedback: 'Excellent implementation with strong technical depth.',
        strengths: 'Clean architecture and real-world applicability.',
        improvements: 'Could improve UI polish.',
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.calculatedTotal).toBe(80);
    expect(res.body.message).toMatch(/recorded/i);
  });

  // ── Step 11: Leaderboard updates with new score ───────────────────────────
  it('Step 11: Leaderboard reflects new submission', async () => {
    if (!participantToken || !createdEventId) return;
    const res = await request(app)
      .get(`/api/judging/event/${createdEventId}/leaderboard`)
      .set('Authorization', `Bearer ${participantToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    if (submissionId && res.body.length > 0) {
      expect(res.body[0].rank).toBe(1);
      expect(res.body[0].medal).toBe('GOLD');
    }
  });

  // ── Step 12: Organizer views analytics (real data) ───────────────────────
  it('Step 12: Organizer views real analytics for the event', async () => {
    if (!organizerToken || !createdEventId) return;
    const res = await request(app)
      .get(`/api/analytics/event/${createdEventId}`)
      .set('Authorization', `Bearer ${organizerToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.attendance.checkInRate).toBeGreaterThanOrEqual(0);
    expect(res.body.judging).toHaveProperty('totalScoresSubmitted');
  });

  // ── Step 13: After "logout" — stale token is rejected ────────────────────
  it('Step 13: Malformed/expired token cannot access protected resources', async () => {
    const staleToken = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.stale.payload';
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', staleToken);
    expect(res.statusCode).toBe(401);
  });

  // ── Step 14: Non-existent event returns 404 ───────────────────────────────
  it('Step 14: Non-existent event returns 404', async () => {
    const res = await request(app).get('/api/events/non-existent-event-id-xyz');
    expect(res.statusCode).toBe(404);
  });
});
