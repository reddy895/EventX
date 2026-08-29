/**
 * Unit Tests — EventX Business Logic & Permissions
 *
 * Tests pure functions with no database or network calls.
 * These tests MUST pass in <1 second total.
 */

const {
  calculateAttendanceRate,
  validateScoreCriteria,
  extractCriteriaTotal,
  calculateJudgingProgress,
  calculateLeaderboard,
  validateQRCode,
  calculateEventHealth,
  MAX_SCORE_TOTAL,
} = require('../src/utils/businessLogic');

const {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  hasPermission,
} = require('../src/utils/permissions');

// ─────────────────────────────────────────────────────────────────────────────
// 1. PERMISSION MATRIX
// ─────────────────────────────────────────────────────────────────────────────

describe('1. Permission Matrix', () => {
  describe('ADMIN', () => {
    it('has all permissions', () => {
      Object.values(PERMISSIONS).forEach((perm) => {
        expect(hasPermission('ADMIN', perm)).toBe(true);
      });
    });
  });

  describe('ORGANIZER', () => {
    it('can manage events', () => {
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_EVENT)).toBe(true);
    });
    it('can manage check-in', () => {
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_CHECKIN)).toBe(true);
    });
    it('can manage broadcasts', () => {
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_BROADCASTS)).toBe(true);
    });
    it('can view analytics', () => {
      expect(hasPermission('ORGANIZER', PERMISSIONS.VIEW_ANALYTICS)).toBe(true);
    });
    it('CANNOT manage users', () => {
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_USERS)).toBe(false);
    });
    it('CANNOT manage platform settings', () => {
      expect(hasPermission('ORGANIZER', PERMISSIONS.MANAGE_SETTINGS)).toBe(false);
    });
  });

  describe('JUDGE', () => {
    it('can evaluate projects', () => {
      expect(hasPermission('JUDGE', PERMISSIONS.EVALUATE_PROJECT)).toBe(true);
    });
    it('can view assigned projects', () => {
      expect(hasPermission('JUDGE', PERMISSIONS.VIEW_ASSIGNED_PROJECTS)).toBe(true);
    });
    it('CANNOT manage check-in', () => {
      expect(hasPermission('JUDGE', PERMISSIONS.MANAGE_CHECKIN)).toBe(false);
    });
    it('CANNOT manage events', () => {
      expect(hasPermission('JUDGE', PERMISSIONS.MANAGE_EVENT)).toBe(false);
    });
    it('CANNOT manage users', () => {
      expect(hasPermission('JUDGE', PERMISSIONS.MANAGE_USERS)).toBe(false);
    });
  });

  describe('PARTICIPANT', () => {
    it('can view teams', () => {
      expect(hasPermission('PARTICIPANT', PERMISSIONS.VIEW_TEAMS)).toBe(true);
    });
    it('can view leaderboard', () => {
      expect(hasPermission('PARTICIPANT', PERMISSIONS.VIEW_LEADERBOARD)).toBe(true);
    });
    it('CANNOT evaluate projects', () => {
      expect(hasPermission('PARTICIPANT', PERMISSIONS.EVALUATE_PROJECT)).toBe(false);
    });
    it('CANNOT manage check-in', () => {
      expect(hasPermission('PARTICIPANT', PERMISSIONS.MANAGE_CHECKIN)).toBe(false);
    });
    it('CANNOT manage users', () => {
      expect(hasPermission('PARTICIPANT', PERMISSIONS.MANAGE_USERS)).toBe(false);
    });
    it('CANNOT view analytics', () => {
      expect(hasPermission('PARTICIPANT', PERMISSIONS.VIEW_ANALYTICS)).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('null role returns false', () => {
      expect(hasPermission(null, PERMISSIONS.VIEW_EVENT)).toBe(false);
    });
    it('undefined role returns false', () => {
      expect(hasPermission(undefined, PERMISSIONS.VIEW_EVENT)).toBe(false);
    });
    it('unknown role returns false', () => {
      expect(hasPermission('SUPERUSER', PERMISSIONS.VIEW_EVENT)).toBe(false);
    });
    it('is case-insensitive for role', () => {
      expect(hasPermission('admin', PERMISSIONS.MANAGE_USERS)).toBe(true);
      expect(hasPermission('organizer', PERMISSIONS.MANAGE_EVENT)).toBe(true);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. ATTENDANCE CALCULATIONS
// ─────────────────────────────────────────────────────────────────────────────

describe('2. calculateAttendanceRate', () => {
  it('calculates correct rate for 50% attendance', () => {
    expect(calculateAttendanceRate(50, 100)).toBe(50);
  });

  it('returns 0 when no registrations', () => {
    expect(calculateAttendanceRate(0, 0)).toBe(0);
  });

  it('returns 100 when all checked in', () => {
    expect(calculateAttendanceRate(200, 200)).toBe(100);
  });

  it('rounds to nearest integer', () => {
    expect(calculateAttendanceRate(1, 3)).toBe(33);
    expect(calculateAttendanceRate(2, 3)).toBe(67);
  });

  it('clamps to 100 for over-count', () => {
    expect(calculateAttendanceRate(110, 100)).toBe(100);
  });

  it('returns 0 for zero total', () => {
    expect(calculateAttendanceRate(5, 0)).toBe(0);
  });

  it('returns 0 for null inputs', () => {
    expect(calculateAttendanceRate(null, null)).toBe(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. SCORE VALIDATION
// ─────────────────────────────────────────────────────────────────────────────

describe('3. validateScoreCriteria', () => {
  const validCriteria = {
    innovation: 18,
    technicalComplexity: 16,
    designUX: 14,
    impactFeasibility: 15,
    presentationDemo: 17,
  };

  it('accepts valid scores with correct totals', () => {
    const result = validateScoreCriteria(validCriteria);
    expect(result.valid).toBe(true);
    expect(result.calculatedTotal).toBe(80);
    expect(result.errors).toHaveLength(0);
  });

  it('accepts all-zero scores (valid edge case)', () => {
    const zeros = {
      innovation: 0,
      technicalComplexity: 0,
      designUX: 0,
      impactFeasibility: 0,
      presentationDemo: 0,
    };
    const result = validateScoreCriteria(zeros);
    expect(result.valid).toBe(true);
    expect(result.calculatedTotal).toBe(0);
  });

  it('accepts perfect scores (all 20)', () => {
    const perfect = {
      innovation: 20,
      technicalComplexity: 20,
      designUX: 20,
      impactFeasibility: 20,
      presentationDemo: 20,
    };
    const result = validateScoreCriteria(perfect);
    expect(result.valid).toBe(true);
    expect(result.calculatedTotal).toBe(100);
  });

  it('rejects negative scores', () => {
    const result = validateScoreCriteria({ ...validCriteria, innovation: -5 });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('innovation'))).toBe(true);
  });

  it('rejects scores above maximum (>20 per criterion)', () => {
    const result = validateScoreCriteria({ ...validCriteria, technicalComplexity: 25 });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('technicalComplexity'))).toBe(true);
  });

  it('rejects null criteria', () => {
    const result = validateScoreCriteria(null);
    expect(result.valid).toBe(false);
  });

  it('rejects non-object criteria', () => {
    const result = validateScoreCriteria('80');
    expect(result.valid).toBe(false);
  });

  it('rejects NaN scores', () => {
    const result = validateScoreCriteria({ ...validCriteria, designUX: 'abc' });
    expect(result.valid).toBe(false);
  });

  it('handles nested score objects', () => {
    const nested = {
      innovation: { score: 15 },
      technicalComplexity: { score: 15 },
      designUX: { score: 15 },
      impactFeasibility: { score: 15 },
      presentationDemo: { score: 15 },
    };
    const result = validateScoreCriteria(nested);
    expect(result.valid).toBe(true);
    expect(result.calculatedTotal).toBe(75);
  });

  it('MAX_SCORE_TOTAL is 100', () => {
    expect(MAX_SCORE_TOTAL).toBe(100);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. LEADERBOARD RANKING
// ─────────────────────────────────────────────────────────────────────────────

describe('4. calculateLeaderboard', () => {
  const makeSubmission = (id, scores, createdAt) => ({
    id,
    title: `Project ${id}`,
    description: '',
    category: 'General',
    projectUrl: '',
    repositoryUrl: '',
    team: { id: `team-${id}`, name: `Team ${id}`, members: [] },
    scores: scores.map((total) => ({
      total,
      criteria: JSON.stringify({
        innovation: total * 0.2,
        technicalComplexity: total * 0.2,
        designUX: total * 0.2,
        impactFeasibility: total * 0.2,
        presentationDemo: total * 0.2,
      }),
    })),
    createdAt: createdAt || new Date().toISOString(),
  });

  it('ranks submissions by average score descending', () => {
    const subs = [
      makeSubmission('a', [80, 90]), // avg 85
      makeSubmission('b', [95, 95]), // avg 95
      makeSubmission('c', [60, 70]), // avg 65
    ];
    const ranked = calculateLeaderboard(subs);
    expect(ranked[0].id).toBe('b');
    expect(ranked[1].id).toBe('a');
    expect(ranked[2].id).toBe('c');
  });

  it('assigns correct ranks (1-indexed)', () => {
    const subs = [makeSubmission('a', [80]), makeSubmission('b', [90])];
    const ranked = calculateLeaderboard(subs);
    expect(ranked[0].rank).toBe(1);
    expect(ranked[1].rank).toBe(2);
  });

  it('assigns medals to top 3', () => {
    const subs = [
      makeSubmission('a', [90]),
      makeSubmission('b', [80]),
      makeSubmission('c', [70]),
      makeSubmission('d', [60]),
    ];
    const ranked = calculateLeaderboard(subs);
    expect(ranked[0].medal).toBe('GOLD');
    expect(ranked[1].medal).toBe('SILVER');
    expect(ranked[2].medal).toBe('BRONZE');
    expect(ranked[3].medal).toBeNull();
  });

  it('handles zero scores', () => {
    const subs = [makeSubmission('a', []), makeSubmission('b', [0])];
    const ranked = calculateLeaderboard(subs);
    expect(ranked).toHaveLength(2);
    ranked.forEach((r) => expect(r.averageScore).toBe(0));
  });

  it('returns empty array for empty input', () => {
    expect(calculateLeaderboard([])).toEqual([]);
  });

  it('returns empty array for non-array input', () => {
    expect(calculateLeaderboard(null)).toEqual([]);
  });

  it('is deterministic for tied scores — earlier submission wins', () => {
    const earlier = makeSubmission('early', [85], '2026-01-01T00:00:00Z');
    const later = makeSubmission('late', [85], '2026-06-01T00:00:00Z');
    const ranked = calculateLeaderboard([later, earlier]);
    expect(ranked[0].id).toBe('early');
    expect(ranked[1].id).toBe('late');
  });

  it('calculates averageScore correctly', () => {
    const sub = makeSubmission('x', [80, 90, 100]);
    const ranked = calculateLeaderboard([sub]);
    expect(ranked[0].averageScore).toBe(90);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. JUDGING PROGRESS
// ─────────────────────────────────────────────────────────────────────────────

describe('5. calculateJudgingProgress', () => {
  it('returns 0 when no submissions', () => {
    expect(calculateJudgingProgress(0, 0)).toBe(0);
  });

  it('returns 50 for half judged', () => {
    expect(calculateJudgingProgress(5, 10)).toBe(50);
  });

  it('returns 100 for all judged', () => {
    expect(calculateJudgingProgress(10, 10)).toBe(100);
  });

  it('clamps to 100 for over-count', () => {
    expect(calculateJudgingProgress(12, 10)).toBe(100);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. QR CODE VALIDATION
// ─────────────────────────────────────────────────────────────────────────────

describe('6. validateQRCode', () => {
  it('accepts a valid QR code format', () => {
    const result = validateQRCode('PASS-GLOBALAI-ALEX-A1B2C3D4');
    expect(result.valid).toBe(true);
  });

  it('rejects null', () => {
    expect(validateQRCode(null).valid).toBe(false);
  });

  it('rejects empty string', () => {
    expect(validateQRCode('').valid).toBe(false);
  });

  it('rejects overly long codes', () => {
    expect(validateQRCode('PASS-' + 'A'.repeat(50)).valid).toBe(false);
  });

  it('rejects codes not matching format', () => {
    expect(validateQRCode('INVALID-CODE').valid).toBe(false);
    expect(validateQRCode('random-code-123').valid).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. EVENT HEALTH
// ─────────────────────────────────────────────────────────────────────────────

describe('7. calculateEventHealth', () => {
  it('returns 100 for perfect scores', () => {
    expect(calculateEventHealth({ attendanceRate: 100, submissionRate: 100, judgingProgress: 100 })).toBe(100);
  });

  it('returns 0 for all zero scores', () => {
    expect(calculateEventHealth({ attendanceRate: 0, submissionRate: 0, judgingProgress: 0 })).toBe(0);
  });

  it('handles missing values gracefully', () => {
    expect(calculateEventHealth({})).toBe(0);
    expect(calculateEventHealth({ attendanceRate: 80 })).toBeGreaterThan(0);
  });

  it('clamps to 100 for over-values', () => {
    expect(calculateEventHealth({ attendanceRate: 200, submissionRate: 200, judgingProgress: 200 })).toBe(100);
  });
});
