const prisma = require('../utils/prismaClient');
const { emitLeaderboardUpdate } = require('../services/socketService');

// @desc Submit project submission for a team
// @route POST /api/judging/submissions
exports.createSubmission = async (req, res) => {
  try {
    const { teamId, eventId, title, description, projectUrl, repositoryUrl, demoVideoUrl, category } = req.body;
    const userId = req.user.id;

    if (!title || !eventId || !teamId) {
      return res.status(400).json({ message: 'Title, Event ID, and Team ID are required' });
    }

    // Verify user is member of the team or an admin/organizer
    const membership = await prisma.teamMember.findFirst({
      where: { teamId, userId },
    });

    if (!membership && req.user.role !== 'ADMIN' && req.user.role !== 'ORGANIZER') {
      return res.status(403).json({ message: 'Forbidden: You must be an authorized team member to submit a project' });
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
    res.status(500).json({ message: 'Failed to create submission', error: error.message });
  }
};

// @desc Get submissions queue for an event (with Judge isolation)
// @route GET /api/judging/event/:eventId/submissions
exports.getSubmissionsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const currentJudgeId = req.user ? req.user.id : null;
    const userRole = req.user?.role?.toUpperCase();

    const submissions = await prisma.submission.findMany({
      where: { eventId },
      include: {
        team: {
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, avatar: true, skills: true } },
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

    // Compute average score and whether current judge has already scored
    const parsedSubmissions = submissions.map((sub) => {
      const scoreCount = sub.scores.length;
      const totalSum = sub.scores.reduce((acc, curr) => acc + curr.total, 0);
      const avgScore = scoreCount > 0 ? Number((totalSum / scoreCount).toFixed(1)) : 0;
      const myScore = currentJudgeId ? sub.scores.find((s) => s.judgeId === currentJudgeId) : null;

      // Judge Data Minimization: If requesting user is a Judge, hide other judges' private notes
      const visibleScores = (userRole === 'ADMIN' || userRole === 'ORGANIZER')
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
              criteria: typeof myScore.criteria === 'string' ? JSON.parse(myScore.criteria) : myScore.criteria,
            }
          : null,
      };
    });

    res.json(parsedSubmissions);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch submissions', error: error.message });
  }
};

// @desc Score a submission using 5-criteria rubric (with Judge role verification)
// @route POST /api/judging/score
exports.submitScore = async (req, res) => {
  try {
    const { submissionId, criteria, feedback, strengths, improvements, isAnonymous } = req.body;
    const judgeId = req.user.id;
    const userRole = req.user?.role?.toUpperCase();

    // Verify authorized evaluator role
    if (userRole !== 'JUDGE' && userRole !== 'ADMIN' && userRole !== 'ORGANIZER') {
      return res.status(403).json({ message: 'Forbidden: Only official Judges and Administrators may submit evaluation scores' });
    }

    if (!submissionId || !criteria) {
      return res.status(400).json({ message: 'Submission ID and criteria scoring object are required' });
    }

    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { event: true, team: true },
    });

    if (!submission) {
      return res.status(404).json({ message: 'Target project submission not found' });
    }

    // Calculate total score from criteria object
    let calculatedTotal = 0;
    if (typeof criteria === 'object') {
      for (const key in criteria) {
        if (criteria[key] && typeof criteria[key].score === 'number') {
          calculatedTotal += Number(criteria[key].score);
        } else if (typeof criteria[key] === 'number') {
          calculatedTotal += Number(criteria[key]);
        }
      }
    }

    // Cap total between 0 and 100
    calculatedTotal = Math.min(100, Math.max(0, calculatedTotal));

    // Audit log & upsert score
    const existingScore = await prisma.score.findFirst({
      where: { submissionId, judgeId },
    });

    let savedScore;
    if (existingScore) {
      savedScore = await prisma.score.update({
        where: { id: existingScore.id },
        data: {
          criteria: typeof criteria === 'object' ? JSON.stringify(criteria) : criteria,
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
          criteria: typeof criteria === 'object' ? JSON.stringify(criteria) : criteria,
          total: calculatedTotal,
          feedback: feedback ? feedback.trim() : '',
          strengths: strengths ? strengths.trim() : '',
          improvements: improvements ? improvements.trim() : '',
          isAnonymous: Boolean(isAnonymous),
        },
      });
    }

    // Emit live WebSocket leaderboard update
    emitLeaderboardUpdate(submission.eventId, {
      type: 'SCORE_SUBMITTED',
      submissionId,
      judgeId,
      teamName: submission.team.name,
      eventId: submission.eventId,
      timestamp: new Date().toISOString(),
    });

    res.json({
      message: 'Evaluation score recorded successfully!',
      score: savedScore,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit score', error: error.message });
  }
};

// @desc Get live leaderboard with deterministic ranking & tie-breakers
// @route GET /api/judging/event/:eventId/leaderboard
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

    const ranked = submissions
      .map((sub) => {
        const scoreCount = sub.scores.length;
        const totalSum = sub.scores.reduce((acc, curr) => acc + curr.total, 0);
        const avgScore = scoreCount > 0 ? Number((totalSum / scoreCount).toFixed(2)) : 0;

        // Breakdown average by criteria
        const criteriaAverages = {
          innovation: 0,
          technicalComplexity: 0,
          designUX: 0,
          impactFeasibility: 0,
          presentationDemo: 0,
        };

        if (scoreCount > 0) {
          sub.scores.forEach((s) => {
            try {
              const c = typeof s.criteria === 'string' ? JSON.parse(s.criteria) : s.criteria;
              if (c) {
                if (c.innovation) criteriaAverages.innovation += Number(c.innovation.score || c.innovation || 0);
                if (c.technicalComplexity)
                  criteriaAverages.technicalComplexity += Number(
                    c.technicalComplexity.score || c.technicalComplexity || 0
                  );
                if (c.designUX) criteriaAverages.designUX += Number(c.designUX.score || c.designUX || 0);
                if (c.impactFeasibility)
                  criteriaAverages.impactFeasibility += Number(c.impactFeasibility.score || c.impactFeasibility || 0);
                if (c.presentationDemo)
                  criteriaAverages.presentationDemo += Number(c.presentationDemo.score || c.presentationDemo || 0);
              }
            } catch (e) {}
          });

          for (const key in criteriaAverages) {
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
          teamId: sub.team.id,
          teamName: sub.team.name,
          teamMembers: sub.team.members,
          scoreCount,
          averageScore: avgScore,
          criteriaBreakdown: criteriaAverages,
          createdAt: sub.createdAt,
        };
      })
      // Deterministic ranking tie-breakers:
      // 1. Higher average score
      // 2. Higher innovation score
      // 3. Higher technical complexity score
      // 4. Earlier final submission timestamp
      .sort((a, b) => {
        if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
        if (b.criteriaBreakdown.innovation !== a.criteriaBreakdown.innovation)
          return b.criteriaBreakdown.innovation - a.criteriaBreakdown.innovation;
        if (b.criteriaBreakdown.technicalComplexity !== a.criteriaBreakdown.technicalComplexity)
          return b.criteriaBreakdown.technicalComplexity - a.criteriaBreakdown.technicalComplexity;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      })
      .map((item, index) => ({
        ...item,
        rank: index + 1,
        medal: index === 0 ? 'GOLD' : index === 1 ? 'SILVER' : index === 2 ? 'BRONZE' : null,
      }));

    res.json(ranked);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch leaderboard', error: error.message });
  }
};
