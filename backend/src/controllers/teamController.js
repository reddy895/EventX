const prisma = require('../utils/prismaClient');
const { calculateMatchPercentage } = require('../services/matchingService');

// @desc Get all teams for an event with skill matching algorithm for current user
// @route GET /api/teams/event/:eventId
exports.getTeamsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const currentUserId = req.user ? req.user.id : null;

    let userSkills = [];
    if (currentUserId) {
      const user = await prisma.user.findUnique({
        where: { id: currentUserId },
        select: { skills: true },
      });
      if (user) {
        try {
          userSkills = JSON.parse(user.skills);
        } catch (e) {
          userSkills = user.skills ? user.skills.split(',') : [];
        }
      }
    }

    const teams = await prisma.team.findMany({
      where: { eventId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, role: true, avatar: true, skills: true, bio: true },
            },
          },
        },
        submissions: true,
        _count: {
          select: { members: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Parse JSON tags, openRoles, and calculate match percentage
    const scoredTeams = teams.map((team) => {
      let openRoles = [];
      let tags = [];
      try {
        openRoles = JSON.parse(team.openRoles);
      } catch (e) {
        openRoles = team.openRoles ? team.openRoles.split(',') : [];
      }
      try {
        tags = JSON.parse(team.tags);
      } catch (e) {
        tags = team.tags ? team.tags.split(',') : [];
      }

      const matchAnalysis = calculateMatchPercentage(
        userSkills,
        openRoles,
        tags,
        team.members.length,
        team.maxMembers
      );

      const isMember = currentUserId ? team.members.some((m) => m.userId === currentUserId) : false;
      const isLeader = currentUserId
        ? team.members.some((m) => m.userId === currentUserId && m.role === 'leader')
        : false;

      return {
        ...team,
        openRoles,
        tags,
        matchPercentage: matchAnalysis.score,
        matchedSkills: matchAnalysis.matchedSkills,
        matchReason: matchAnalysis.reason,
        isMember,
        isLeader,
        isFull: team.members.length >= team.maxMembers,
      };
    });

    // Sort teams by match percentage descending if user is logged in
    if (userSkills.length > 0) {
      scoredTeams.sort((a, b) => b.matchPercentage - a.matchPercentage);
    }

    res.json(scoredTeams);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch teams', error: error.message });
  }
};

// @desc Get single team details
// @route GET /api/teams/:id
exports.getTeamById = async (req, res) => {
  try {
    const { id } = req.params;

    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        event: true,
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, role: true, avatar: true, skills: true, bio: true },
            },
          },
        },
        submissions: {
          include: {
            scores: {
              include: {
                judge: {
                  select: { id: true, name: true, avatar: true },
                },
              },
            },
          },
        },
      },
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    let openRoles = [];
    let tags = [];
    try {
      openRoles = JSON.parse(team.openRoles);
    } catch (e) {
      openRoles = team.openRoles ? team.openRoles.split(',') : [];
    }
    try {
      tags = JSON.parse(team.tags);
    } catch (e) {
      tags = team.tags ? team.tags.split(',') : [];
    }

    res.json({
      ...team,
      openRoles,
      tags,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch team', error: error.message });
  }
};

// @desc Create a new team
// @route POST /api/teams
exports.createTeam = async (req, res) => {
  try {
    const { name, description, eventId, maxMembers, openRoles, tags } = req.body;
    const userId = req.user.id;

    // Check if user is already in a team for this event
    const existingMembership = await prisma.teamMember.findFirst({
      where: {
        userId,
        team: { eventId },
      },
      include: { team: true },
    });

    if (existingMembership) {
      return res.status(400).json({
        message: `You are already a member of team "${existingMembership.team.name}" for this event`,
      });
    }

    const openRolesStr = Array.isArray(openRoles) ? JSON.stringify(openRoles) : '[]';
    const tagsStr = Array.isArray(tags) ? JSON.stringify(tags) : '[]';

    const team = await prisma.team.create({
      data: {
        name,
        description,
        eventId,
        maxMembers: Number(maxMembers) || 4,
        openRoles: openRolesStr,
        tags: tagsStr,
        members: {
          create: {
            userId,
            role: 'leader',
          },
        },
      },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true } },
          },
        },
      },
    });

    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create team', error: error.message });
  }
};

// @desc Join team
// @route POST /api/teams/:id/join
exports.joinTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        members: true,
      },
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (team.members.length >= team.maxMembers) {
      return res.status(400).json({ message: 'Team is already full' });
    }

    // Check existing membership in event
    const existing = await prisma.teamMember.findFirst({
      where: {
        userId,
        team: { eventId: team.eventId },
      },
    });

    if (existing) {
      return res.status(400).json({ message: 'You are already in a team for this event' });
    }

    const membership = await prisma.teamMember.create({
      data: {
        teamId: id,
        userId,
        role: 'member',
      },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
    });

    res.json({ message: `Successfully joined ${team.name}`, membership });
  } catch (error) {
    res.status(500).json({ message: 'Failed to join team', error: error.message });
  }
};

// @desc Leave team
// @route POST /api/teams/:id/leave
exports.leaveTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId: id,
        userId,
      },
    });

    if (!membership) {
      return res.status(404).json({ message: 'You are not a member of this team' });
    }

    await prisma.teamMember.delete({
      where: { id: membership.id },
    });

    // Check if team has no remaining members
    const remainingCount = await prisma.teamMember.count({
      where: { teamId: id },
    });

    if (remainingCount === 0) {
      await prisma.team.delete({ where: { id } });
    }

    res.json({ message: 'Left team successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to leave team', error: error.message });
  }
};
