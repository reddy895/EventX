/**
 * Business Logic — EventX
 * Pure, independently testable functions for core business calculations.
 * No side effects, no database calls, no external dependencies.
 */

// ─── Attendance ──────────────────────────────────────────────────────────────

/**
 * Calculate attendance check-in rate as a percentage.
 * @param {number} checkedIn - Number of attendees checked in
 * @param {number} total - Total registered attendees
 * @returns {number} Rate 0–100
 */
const calculateAttendanceRate = (checkedIn, total) => {
  if (!total || total <= 0) return 0;
  const rate = (checkedIn / total) * 100;
  return Math.min(100, Math.max(0, Math.round(rate)));
};

// ─── Judging ─────────────────────────────────────────────────────────────────

const JUDGING_CRITERIA = {
  innovation: { min: 0, max: 20, label: 'Innovation' },
  technicalComplexity: { min: 0, max: 20, label: 'Technical Complexity' },
  designUX: { min: 0, max: 20, label: 'Design & UX' },
  impactFeasibility: { min: 0, max: 20, label: 'Impact & Feasibility' },
  presentationDemo: { min: 0, max: 20, label: 'Presentation & Demo' },
};

const MAX_SCORE_TOTAL = 100;

/**
 * Validates a criteria scoring object.
 * @param {object} criteria - Map of criterion -> score or { score }
 * @returns {{ valid: boolean, errors: string[], calculatedTotal: number }}
 */
const validateScoreCriteria = (criteria) => {
  const errors = [];

  if (!criteria || typeof criteria !== 'object') {
    return { valid: false, errors: ['criteria must be an object'], calculatedTotal: 0 };
  }

  let calculatedTotal = 0;

  for (const [key, config] of Object.entries(JUDGING_CRITERIA)) {
    const raw = criteria[key];
    if (raw === undefined || raw === null) {
      errors.push(`Missing criterion: ${key}`);
      continue;
    }

    const score = typeof raw === 'object' ? Number(raw.score) : Number(raw);

    if (isNaN(score)) {
      errors.push(`Invalid score for ${key}: must be a number`);
      continue;
    }

    if (score < config.min || score > config.max) {
      errors.push(
        `Score for ${key} must be between ${config.min} and ${config.max}, got ${score}`
      );
      continue;
    }

    calculatedTotal += score;
  }

  if (calculatedTotal > MAX_SCORE_TOTAL) {
    errors.push(`Total score ${calculatedTotal} exceeds maximum of ${MAX_SCORE_TOTAL}`);
  }

  if (calculatedTotal < 0) {
    errors.push(`Total score ${calculatedTotal} cannot be negative`);
  }

  return {
    valid: errors.length === 0,
    errors,
    calculatedTotal: Math.min(MAX_SCORE_TOTAL, Math.max(0, calculatedTotal)),
  };
};

/**
 * Extract and sum score from a criteria object (handles both flat and nested formats).
 * @param {object|string} criteriaRaw - Criteria from DB (may be JSON string)
 * @returns {number}
 */
const extractCriteriaTotal = (criteriaRaw) => {
  let criteria;
  try {
    criteria = typeof criteriaRaw === 'string' ? JSON.parse(criteriaRaw) : criteriaRaw;
  } catch {
    return 0;
  }

  if (!criteria || typeof criteria !== 'object') return 0;

  let total = 0;
  for (const key of Object.keys(JUDGING_CRITERIA)) {
    const raw = criteria[key];
    if (raw !== undefined) {
      const score = typeof raw === 'object' ? Number(raw.score ?? 0) : Number(raw);
      total += isNaN(score) ? 0 : score;
    }
  }
  return Math.min(MAX_SCORE_TOTAL, Math.max(0, total));
};

/**
 * Calculate judging progress (how many submissions have been scored).
 * @param {number} scoredCount
 * @param {number} totalSubmissions
 * @returns {number} 0–100
 */
const calculateJudgingProgress = (scoredCount, totalSubmissions) => {
  if (!totalSubmissions || totalSubmissions <= 0) return 0;
  return Math.min(100, Math.round((scoredCount / totalSubmissions) * 100));
};

// ─── Leaderboard ─────────────────────────────────────────────────────────────

/**
 * Rank submissions into a deterministic leaderboard.
 * Tie-breaking order:
 *   1. Higher averageScore
 *   2. Higher innovation criteria average
 *   3. Higher technicalComplexity average
 *   4. Earlier submission timestamp (createdAt)
 *
 * @param {Array<{ id, title, team, scores, createdAt, category, projectUrl, repositoryUrl }>} submissions
 * @returns {Array} Ranked leaderboard entries
 */
const calculateLeaderboard = (submissions) => {
  if (!Array.isArray(submissions)) return [];

  const computed = submissions.map((sub) => {
    const scoreCount = sub.scores ? sub.scores.length : 0;
    const totalSum = sub.scores
      ? sub.scores.reduce((acc, s) => acc + (s.total || 0), 0)
      : 0;
    const avgScore = scoreCount > 0 ? Number((totalSum / scoreCount).toFixed(2)) : 0;

    // Per-criteria averages
    const criteriaAverages = {
      innovation: 0,
      technicalComplexity: 0,
      designUX: 0,
      impactFeasibility: 0,
      presentationDemo: 0,
    };

    if (scoreCount > 0 && sub.scores) {
      sub.scores.forEach((s) => {
        let c;
        try {
          c = typeof s.criteria === 'string' ? JSON.parse(s.criteria) : s.criteria;
        } catch {
          c = null;
        }
        if (c) {
          for (const key of Object.keys(criteriaAverages)) {
            const raw = c[key];
            const val = raw !== undefined
              ? (typeof raw === 'object' ? Number(raw.score ?? 0) : Number(raw))
              : 0;
            criteriaAverages[key] += isNaN(val) ? 0 : val;
          }
        }
      });
      for (const key of Object.keys(criteriaAverages)) {
        criteriaAverages[key] = Number((criteriaAverages[key] / scoreCount).toFixed(1));
      }
    }

    return {
      id: sub.id,
      title: sub.title,
      description: sub.description,
      category: sub.category,
      projectUrl: sub.projectUrl,
      repositoryUrl: sub.repositoryUrl,
      teamId: sub.team?.id,
      teamName: sub.team?.name,
      teamMembers: sub.team?.members || [],
      scoreCount,
      averageScore: avgScore,
      criteriaBreakdown: criteriaAverages,
      createdAt: sub.createdAt,
    };
  });

  // Deterministic sort
  computed.sort((a, b) => {
    if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
    if (b.criteriaBreakdown.innovation !== a.criteriaBreakdown.innovation)
      return b.criteriaBreakdown.innovation - a.criteriaBreakdown.innovation;
    if (b.criteriaBreakdown.technicalComplexity !== a.criteriaBreakdown.technicalComplexity)
      return b.criteriaBreakdown.technicalComplexity - a.criteriaBreakdown.technicalComplexity;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  return computed.map((item, index) => ({
    ...item,
    rank: index + 1,
    medal: index === 0 ? 'GOLD' : index === 1 ? 'SILVER' : index === 2 ? 'BRONZE' : null,
  }));
};

// ─── QR / Check-in ───────────────────────────────────────────────────────────

const QR_CODE_REGEX = /^PASS-[A-Z0-9]{1,8}-[A-Z0-9]{1,6}-[0-9A-F]{8}$/;

/**
 * Validate QR pass token format.
 * @param {string} qrCode
 * @returns {{ valid: boolean, reason?: string }}
 */
const validateQRCode = (qrCode) => {
  if (!qrCode || typeof qrCode !== 'string') {
    return { valid: false, reason: 'QR code must be a non-empty string' };
  }
  const trimmed = qrCode.trim().toUpperCase();
  if (trimmed.length > 40) {
    return { valid: false, reason: 'QR code exceeds maximum length' };
  }
  if (!QR_CODE_REGEX.test(trimmed)) {
    return { valid: false, reason: 'QR code does not match expected format' };
  }
  return { valid: true };
};

// ─── Event Health ─────────────────────────────────────────────────────────────

/**
 * Calculate a simple event health score 0–100 based on multiple factors.
 */
const calculateEventHealth = ({ attendanceRate, submissionRate, judgingProgress }) => {
  const a = Math.min(100, Math.max(0, attendanceRate || 0));
  const s = Math.min(100, Math.max(0, submissionRate || 0));
  const j = Math.min(100, Math.max(0, judgingProgress || 0));
  return Math.round(a * 0.4 + s * 0.3 + j * 0.3);
};

module.exports = {
  JUDGING_CRITERIA,
  MAX_SCORE_TOTAL,
  calculateAttendanceRate,
  validateScoreCriteria,
  extractCriteriaTotal,
  calculateJudgingProgress,
  calculateLeaderboard,
  validateQRCode,
  calculateEventHealth,
};
