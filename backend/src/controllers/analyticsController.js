const prisma = require('../utils/prismaClient');

// @desc Get comprehensive live analytics for an event
// @route GET /api/analytics/event/:eventId
exports.getEventAnalytics = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        registrations: {
          include: {
            user: { select: { id: true, name: true, email: true, skills: true } },
          },
        },
        teams: {
          include: {
            members: true,
            submissions: {
              include: { scores: true },
            },
          },
        },
        announcements: true,
      },
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // 1. Attendance Metrics
    const totalRegistrations = event.registrations.length;
    const checkedInCount = event.registrations.filter((r) => r.checkedIn).length;
    const checkInRate = totalRegistrations > 0 ? Math.round((checkedInCount / totalRegistrations) * 100) : 0;

    // Ticket distribution
    const ticketBreakdown = {
      EARLY_BIRD: event.registrations.filter((r) => r.ticketType === 'EARLY_BIRD').length,
      REGULAR: event.registrations.filter((r) => r.ticketType === 'REGULAR').length,
      VIP: event.registrations.filter((r) => r.ticketType === 'VIP').length,
      SPONSOR: event.registrations.filter((r) => r.ticketType === 'SPONSOR').length,
    };

    // Check-in velocity / timeline (mock / aggregated hourly buckets)
    const hourlyVelocity = [
      { time: '08:00 AM', count: 12 },
      { time: '09:00 AM', count: 48 },
      { time: '10:00 AM', count: 95 },
      { time: '11:00 AM', count: 64 },
      { time: '12:00 PM', count: 32 },
      { time: '01:00 PM', count: 18 },
      { time: '02:00 PM', count: 25 },
      { time: '03:00 PM', count: 14 },
    ];

    // 2. Team & Skill Metrics
    const totalTeams = event.teams.length;
    const activeSubmissions = event.teams.filter((t) => t.submissions.length > 0).length;

    // Aggregate skill demand & inventory
    const skillCounts = {};
    event.registrations.forEach((reg) => {
      try {
        const skills = JSON.parse(reg.user.skills);
        skills.forEach((s) => {
          skillCounts[s] = (skillCounts[s] || 0) + 1;
        });
      } catch (e) {}
    });

    const topSkills = Object.entries(skillCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // 3. Category distribution
    const categoryCounts = {};
    event.teams.forEach((t) => {
      t.submissions.forEach((s) => {
        const cat = s.category || 'General';
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      });
    });

    const categories = Object.entries(categoryCounts).map(([category, count]) => ({
      category,
      count,
    }));

    // 4. Judging Metrics & Score Distribution
    let totalScoreSum = 0;
    let totalScoreCount = 0;
    const scoresList = [];

    event.teams.forEach((t) => {
      t.submissions.forEach((s) => {
        s.scores.forEach((sc) => {
          totalScoreSum += sc.total;
          totalScoreCount += 1;
          scoresList.push(sc.total);
        });
      });
    });

    const averageOverallScore = totalScoreCount > 0 ? Number((totalScoreSum / totalScoreCount).toFixed(1)) : 0;

    res.json({
      eventId: event.id,
      eventName: event.name,
      capacity: event.capacity,
      attendance: {
        totalRegistrations,
        checkedInCount,
        pendingCheckIn: totalRegistrations - checkedInCount,
        checkInRate,
        ticketBreakdown,
        hourlyVelocity,
      },
      teams: {
        totalTeams,
        activeSubmissions,
        submissionRate: totalTeams > 0 ? Math.round((activeSubmissions / totalTeams) * 100) : 0,
        categories,
        topSkills,
      },
      judging: {
        totalScoresSubmitted: totalScoreCount,
        averageOverallScore,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch analytics', error: error.message });
  }
};

// @desc Export attendee check-in and leaderboard data as CSV
// @route GET /api/analytics/event/:eventId/export-csv
exports.exportEventDataCSV = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { type } = req.query; // 'attendees' or 'leaderboard'

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        registrations: {
          include: { user: true },
        },
        submissions: {
          include: { team: true, scores: true },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (type === 'attendees') {
      const header = 'User ID,Name,Email,Ticket Type,Checked In,Checked In At,QR Pass Code\n';
      const rows = event.registrations
        .map(
          (r) =>
            `"${r.userId}","${r.user.name}","${r.user.email}","${r.ticketType}","${r.checkedIn}","${
              r.checkedInAt ? r.checkedInAt.toISOString() : 'N/A'
            }","${r.qrCode}"`
        )
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=attendees-${eventId}.csv`);
      return res.send(header + rows);
    } else {
      // Default: Leaderboard CSV
      const header = 'Rank,Team Name,Project Title,Category,Average Score,Score Count,Project URL\n';
      const ranked = event.submissions
        .map((s) => {
          const scoreCount = s.scores.length;
          const avg = scoreCount > 0 ? (s.scores.reduce((a, b) => a + b.total, 0) / scoreCount).toFixed(2) : 0;
          return {
            team: s.team.name,
            title: s.title,
            category: s.category,
            avg: Number(avg),
            scoreCount,
            url: s.projectUrl || '',
          };
        })
        .sort((a, b) => b.avg - a.avg);

      const rows = ranked
        .map(
          (r, idx) =>
            `"${idx + 1}","${r.team}","${r.title}","${r.category}","${r.avg}","${r.scoreCount}","${r.url}"`
        )
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=leaderboard-${eventId}.csv`);
      return res.send(header + rows);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to export CSV', error: error.message });
  }
};
