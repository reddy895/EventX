const prisma = require('../utils/prismaClient');
const { calculateAttendanceRate, calculateJudgingProgress } = require('../utils/businessLogic');
const logger = require('../utils/logger');

// ─── GET /api/analytics/event/:eventId ───────────────────────────────────────
exports.getEventAnalytics = async (req, res) => {
  try {
    const { eventId } = req.params;

    // ── Use aggregate counts rather than fetching full records ─────────────
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: {
        id: true,
        name: true,
        capacity: true,
        startDate: true,
        endDate: true,
        status: true,
        category: true,
      },
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Run all aggregate queries in parallel for performance
    const [
      totalRegistrations,
      checkedInCount,
      ticketBreakdown,
      totalTeams,
      activeSubmissionsCount,
      scoreAggregate,
      registrationsWithSkills,
      submissionCategories,
      hourlyCheckIns,
    ] = await Promise.all([
      // Total registrations
      prisma.registration.count({ where: { eventId } }),

      // Checked-in count
      prisma.registration.count({ where: { eventId, checkedIn: true } }),

      // Ticket type breakdown (use groupBy)
      prisma.registration.groupBy({
        by: ['ticketType'],
        where: { eventId },
        _count: { id: true },
      }),

      // Total teams
      prisma.team.count({ where: { eventId } }),

      // Teams with at least one submission
      prisma.team.count({
        where: {
          eventId,
          submissions: { some: {} },
        },
      }),

      // Score aggregate
      prisma.score.aggregate({
        where: { submission: { eventId } },
        _avg: { total: true },
        _count: { id: true },
      }),

      // Skills from registered users (only what we need)
      prisma.registration.findMany({
        where: { eventId },
        select: { user: { select: { skills: true } } },
        take: 500, // Cap to prevent over-fetch
      }),

      // Submission category distribution
      prisma.submission.groupBy({
        by: ['category'],
        where: { eventId },
        _count: { id: true },
      }),

      // Real hourly check-in velocity for today
      prisma.registration.findMany({
        where: {
          eventId,
          checkedIn: true,
          checkedInAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
        select: { checkedInAt: true },
      }),
    ]);

    // ── Attendance Metrics ─────────────────────────────────────────────────
    const checkInRate = calculateAttendanceRate(checkedInCount, totalRegistrations);

    const ticketMap = { EARLY_BIRD: 0, REGULAR: 0, VIP: 0, SPONSOR: 0 };
    ticketBreakdown.forEach((t) => {
      ticketMap[t.ticketType] = t._count.id;
    });

    // Real hourly velocity buckets
    const hourBuckets = {};
    for (let h = 8; h <= 20; h++) {
      const label = `${h.toString().padStart(2, '0')}:00`;
      hourBuckets[label] = 0;
    }
    hourlyCheckIns.forEach((r) => {
      if (r.checkedInAt) {
        const hour = new Date(r.checkedInAt).getHours();
        const label = `${hour.toString().padStart(2, '0')}:00`;
        if (hourBuckets[label] !== undefined) {
          hourBuckets[label]++;
        }
      }
    });
    const hourlyVelocity = Object.entries(hourBuckets).map(([time, count]) => ({ time, count }));

    // ── Skill Inventory ────────────────────────────────────────────────────
    const skillCounts = {};
    registrationsWithSkills.forEach(({ user }) => {
      try {
        const skills = JSON.parse(user.skills || '[]');
        if (Array.isArray(skills)) {
          skills.forEach((s) => {
            if (s && typeof s === 'string') {
              skillCounts[s] = (skillCounts[s] || 0) + 1;
            }
          });
        }
      } catch { /* skip unparseable */ }
    });

    const topSkills = Object.entries(skillCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // ── Category Distribution ──────────────────────────────────────────────
    const categories = submissionCategories.map((c) => ({
      category: c.category || 'General',
      count: c._count.id,
    }));

    // ── Judging Metrics ────────────────────────────────────────────────────
    const judgedTeams = await prisma.team.count({
      where: {
        eventId,
        submissions: {
          some: { scores: { some: {} } },
        },
      },
    });
    const judgingProgress = calculateJudgingProgress(judgedTeams, activeSubmissionsCount);

    res.json({
      eventId: event.id,
      eventName: event.name,
      capacity: event.capacity,
      status: event.status,
      attendance: {
        totalRegistrations,
        checkedInCount,
        pendingCheckIn: totalRegistrations - checkedInCount,
        checkInRate,
        ticketBreakdown: ticketMap,
        hourlyVelocity,
      },
      teams: {
        totalTeams,
        activeSubmissions: activeSubmissionsCount,
        submissionRate:
          totalTeams > 0 ? Math.round((activeSubmissionsCount / totalTeams) * 100) : 0,
        categories,
        topSkills,
      },
      judging: {
        totalScoresSubmitted: scoreAggregate._count.id,
        averageOverallScore: scoreAggregate._avg.total
          ? Number(scoreAggregate._avg.total.toFixed(1))
          : 0,
        judgingProgress,
      },
    });
  } catch (error) {
    logger.error('GET_ANALYTICS_ERROR', { eventId: req.params.eventId, message: error.message });
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
};

// ─── GET /api/analytics/event/:eventId/export-csv ─────────────────────────────
exports.exportEventDataCSV = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { type } = req.query;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, name: true },
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (type === 'attendees') {
      const registrations = await prisma.registration.findMany({
        where: { eventId },
        include: { user: { select: { name: true, email: true } } },
        orderBy: { createdAt: 'asc' },
      });

      const header = 'Name,Email,Ticket Type,Checked In,Checked In At,QR Pass Code\n';
      const rows = registrations
        .map(
          (r) =>
            `"${r.user.name}","${r.user.email}","${r.ticketType}","${r.checkedIn}","${
              r.checkedInAt ? r.checkedInAt.toISOString() : 'N/A'
            }","${r.qrCode}"`
        )
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="attendees-${eventId}.csv"`
      );
      return res.send(header + rows);
    } else {
      // Leaderboard CSV
      const submissions = await prisma.submission.findMany({
        where: { eventId },
        include: {
          team: { select: { name: true } },
          scores: { select: { total: true } },
        },
      });

      const { calculateLeaderboard } = require('../utils/businessLogic');
      const ranked = calculateLeaderboard(submissions);

      const header = 'Rank,Team Name,Project Title,Category,Average Score,Score Count,Project URL\n';
      const rows = ranked
        .map(
          (r) =>
            `"${r.rank}","${r.teamName}","${r.title}","${r.category}","${r.averageScore}","${r.scoreCount}","${r.projectUrl || ''}"`
        )
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="leaderboard-${eventId}.csv"`
      );
      return res.send(header + rows);
    }
  } catch (error) {
    logger.error('EXPORT_CSV_ERROR', { eventId: req.params.eventId, message: error.message });
    res.status(500).json({ message: 'Failed to export CSV' });
  }
};
