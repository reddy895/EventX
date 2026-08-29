const prisma = require('../utils/prismaClient');
const { emitLeaderboardUpdate } = require('../services/socketService');
const { validateScoreCriteria, extractCriteriaTotal, calculateLeaderboard } = require('../utils/businessLogic');
const logger = require('../utils/logger');

// ─── POST /api/judging/submissions ────────────────────────────────────────────
exports.createSubmission = async (req, res) => {
  try {
    const {
      teamId, eventId, title, description, projectUrl, repositoryUrl, demoVideoUrl, category,
    } = req.body;
    const userId = req.user.id;

    if (!title || !eventId || !teamId) {
      return res.status(400).json({ message: 'title, eventId, and teamId are required' });
    }

    // Verify user is member of the team (or admin/organizer)
    const membership = await prisma.teamMember.findFirst({ where: { teamId, userId } });
    if (!membership && req.user.role !== 'ADMIN' && req.user.role !== 'ORGANIZER') {
      return res.status(403).json({ message: 'Forbidden: You must be a team member to submit' });
    }

    // Verify team belongs to the stated event (prevent cross-event injection)
    const team = await prisma.team.findUnique({ where: { id: teamId }, select: { eventId: true } });
    if (!team || team.eventId !== eventId) {
      return res.status(400).json({ message: 'Team does not belong to the specified event' });
    }

    // Prevent duplicate submission per team per event
    const existing = await prisma.submission.findFirst({ where: { teamId, eventId } });
    if (existing) {
      return res.status(400).json({
        message: 'This team already has a submission for this event',
        submissionId: existing.id,
      });
    }

    const submission = await prisma.submission.create({
      data: {
        teamId,
        eventId,
        title: title.trim(),
        description: description ? description.trim() : '',
        projectUrl: projectUrl ? projectUrl.trim() : '',
        repositoryUrl: repositoryUrl ? repositoryUrl.trim() : '',
        demoVideoUrl: demoVideoUrl ? demoVideoUrl.trim() : '',
        category: category || 'General',
      },
      include: {
        team: {
          include: {
            members: {
              include: { user: { select: { id: true, name: true, avatar: true } } },
            },
          },
        },
      },
    });

    res.status(201).json(submission);
  } catch (error) {
    logger.error('CREATE_SUBMISSION_ERROR', { userId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Failed to create submission' });
  }
};

// ─── GET /api/judging/event/:eventId/submissions ──────────────────────────────
exports.getSubmissionsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const currentJudgeId = req.user?.id;
    const userRole = req.user?.role?.toUpperCase();

    const submissions = await prisma.submission.findMany({
      where: { eventId },
      include: {
        team: {
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, avatar: true } },
              },
            },
          },
        },
        scores: {
          include: {
            judge: { select: { id: true, name: true, avatar: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const parsed = submissions.map((sub) => {
      const scoreCount = sub.scores.length;
      const totalSum = sub.scores.reduce((acc, s) => acc + s.total, 0);
      const avgScore = scoreCount > 0 ? Number((totalSum / scoreCount).toFixed(1)) : 0;
      const myScore = currentJudgeId ? sub.scores.find((s) => s.judgeId === currentJudgeId) : null;

      // Data minimization: judges only see their own private scores
      const visibleScores =
        userRole === 'ADMIN' || userRole === 'ORGANIZER'
          ? sub.scores
          : sub.scores.filter((s) => s.judgeId === currentJudgeId || !s.isAnonymous);

      return {
        ...sub,
        scoreCount,
        averageScore: avgScore,
        hasJudged: Boolean(myScore),
        scores: visibleScores,
        myScore: myScore
          ? {
              ...myScore,
              criteria:
                typeof myScore.criteria === 'string'
                  ? JSON.parse(myScore.criteria)
                  : myScore.criteria,
            }
          : null,
      };
    });

    res.json(parsed);
  } catch (error) {
    logger.error('GET_SUBMISSIONS_ERROR', { eventId: req.params.eventId, message: error.message });
    res.status(500).json({ message: 'Failed to fetch submissions' });
  }
};

// ─── POST /api/judging/score ──────────────────────────────────────────────────
exports.submitScore = async (req, res) => {
  try {
    const { submissionId, criteria, feedback, strengths, improvements, isAnonymous } = req.body;
    const judgeId = req.user.id;
    const userRole = req.user?.role?.toUpperCase();

    if (userRole !== 'JUDGE' && userRole !== 'ADMIN' && userRole !== 'ORGANIZER') {
      logger.security.permissionDenied(judgeId, userRole, 'judging/score', 'EVALUATE_PROJECT');
      return res.status(403).json({ message: 'Forbidden: Only Judges and Administrators may submit scores' });
    }

    if (!submissionId || !criteria) {
      return res.status(400).json({ message: 'submissionId and criteria are required' });
    }

    // ── Validate score ranges per-criteria ────────────────────────────────────
    const { valid, errors: validationErrors, calculatedTotal } = validateScoreCriteria(criteria);
    if (!valid) {
      return res.status(400).json({
        message: 'Score validation failed',
        errors: validationErrors,
      });
    }

    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { event: { select: { id: true } }, team: { select: { name: true } } },
    });

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    const criteriaStr = typeof criteria === 'object' ? JSON.stringify(criteria) : criteria;

    // Upsert: allow judges to revise their own scores
    const existingScore = await prisma.score.findFirst({
      where: { submissionId, judgeId },
    });

    let savedScore;
    if (existingScore) {
      savedScore = await prisma.score.update({
        where: { id: existingScore.id },
        data: {
          criteria: criteriaStr,
          total: calculatedTotal,
          feedback: feedback ? feedback.trim() : '',
          strengths: strengths ? strengths.trim() : '',
          improvements: improvements ? improvements.trim() : '',
          isAnonymous: Boolean(isAnonymous),
        },
      });
    } else {
      savedScore = await prisma.score.create({
        data: {
          submissionId,
          judgeId,
          criteria: criteriaStr,
          total: calculatedTotal,
          feedback: feedback ? feedback.trim() : '',
          strengths: strengths ? strengths.trim() : '',
          improvements: improvements ? improvements.trim() : '',
          isAnonymous: Boolean(isAnonymous),
        },
      });
    }

    logger.ops.scoreSubmitted(judgeId, submissionId, submission.event.id, calculatedTotal);

    emitLeaderboardUpdate(submission.event.id, {
      type: 'SCORE_SUBMITTED',
      submissionId,
      judgeId,
      teamName: submission.team.name,
      eventId: submission.event.id,
      timestamp: new Date().toISOString(),
    });

    res.json({
      message: 'Evaluation score recorded successfully',
      score: savedScore,
      calculatedTotal,
    });
  } catch (error) {
    logger.error('SUBMIT_SCORE_ERROR', { judgeId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Failed to submit score' });
  }
};

// ─── GET /api/judging/event/:eventId/leaderboard ──────────────────────────────
exports.getLeaderboard = async (req, res) => {
  try {
    const { eventId } = req.params;

    const submissions = await prisma.submission.findMany({
      where: { eventId },
      include: {
        team: {
          include: {
            members: {
              include: { user: { select: { id: true, name: true, avatar: true } } },
            },
          },
        },
        scores: true,
      },
    });

    const ranked = calculateLeaderboard(submissions);
    res.json(ranked);
  } catch (error) {
    logger.error('GET_LEADERBOARD_ERROR', { eventId: req.params.eventId, message: error.message });
    res.status(500).json({ message: 'Failed to fetch leaderboard' });
  }
};
