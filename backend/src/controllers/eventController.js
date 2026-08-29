const prisma = require('../utils/prismaClient');
const logger = require('../utils/logger');

// ─── Helpers ──────────────────────────────────────────────────────────────────

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  return { page, limit, skip: (page - 1) * limit };
};

// ─── GET /api/events ──────────────────────────────────────────────────────────
exports.getEvents = async (req, res) => {
  try {
    const { status, category, search } = req.query;
    const { page, limit, skip } = parsePagination(req.query);

    const where = {};
    if (status) where.status = status.toUpperCase();
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { venue: { contains: search } },
      ];
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          startDate: true,
          endDate: true,
          venue: true,
          capacity: true,
          status: true,
          category: true,
          bannerUrl: true,
          createdAt: true,
          _count: {
            select: {
              registrations: true,
              teams: true,
              submissions: true,
              announcements: true,
            },
          },
        },
        orderBy: { startDate: 'asc' },
        skip,
        take: limit,
      }),
      prisma.event.count({ where }),
    ]);

    res.json({
      events,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    logger.error('GET_EVENTS_ERROR', { message: error.message });
    res.status(500).json({ message: 'Failed to fetch events' });
  }
};

// ─── GET /api/events/:id ──────────────────────────────────────────────────────
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const includeDetails = req.query.details === 'true' && req.user;

    // Lightweight summary for unauthenticated / event selector use
    if (!includeDetails) {
      const event = await prisma.event.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          description: true,
          startDate: true,
          endDate: true,
          venue: true,
          capacity: true,
          status: true,
          category: true,
          bannerUrl: true,
          createdAt: true,
          _count: {
            select: {
              registrations: true,
              teams: true,
              submissions: true,
              announcements: true,
            },
          },
        },
      });
      if (!event) return res.status(404).json({ message: 'Event not found' });
      return res.json(event);
    }

    // Full detail view — requires authentication (enforced at route level)
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        teams: {
          include: {
            members: {
              include: {
                user: {
                  select: { id: true, name: true, email: true, role: true, avatar: true, skills: true },
                },
              },
            },
            _count: { select: { submissions: true } },
          },
        },
        announcements: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        _count: {
          select: {
            registrations: true,
            teams: true,
            submissions: true,
            announcements: true,
          },
        },
      },
    });

    if (!event) return res.status(404).json({ message: 'Event not found' });

    const parsedTeams = event.teams.map((t) => {
      let openRoles = [];
      let tags = [];
      try { openRoles = JSON.parse(t.openRoles); } catch { openRoles = []; }
      try { tags = JSON.parse(t.tags); } catch { tags = []; }
      return { ...t, openRoles, tags };
    });

    res.json({ ...event, teams: parsedTeams });
  } catch (error) {
    logger.error('GET_EVENT_ERROR', { eventId: req.params.id, message: error.message });
    res.status(500).json({ message: 'Failed to fetch event details' });
  }
};

// ─── POST /api/events ─────────────────────────────────────────────────────────
exports.createEvent = async (req, res) => {
  try {
    const { name, description, startDate, endDate, venue, capacity, category, bannerUrl, status } =
      req.body;

    const event = await prisma.event.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        venue: venue.trim(),
        capacity: Number(capacity),
        category: category.trim(),
        bannerUrl: bannerUrl
          ? bannerUrl.trim()
          : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
        status: status ? status.toUpperCase() : 'UPCOMING',
      },
    });

    logger.ops.eventCreated(req.user.id, event.id, event.name);
    res.status(201).json(event);
  } catch (error) {
    logger.error('CREATE_EVENT_ERROR', { userId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Failed to create event' });
  }
};

// ─── PUT /api/events/:id ──────────────────────────────────────────────────────
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, startDate, endDate, venue, capacity, category, bannerUrl, status } =
      req.body;

    // Fetch event to verify it exists
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Event not found' });

    const event = await prisma.event.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(description && { description: description.trim() }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(venue && { venue: venue.trim() }),
        ...(capacity !== undefined && { capacity: Number(capacity) }),
        ...(category && { category: category.trim() }),
        ...(bannerUrl !== undefined && { bannerUrl }),
        ...(status && { status: status.toUpperCase() }),
      },
    });

    logger.info('EVENT_UPDATED', { userId: req.user.id, eventId: id });
    res.json(event);
  } catch (error) {
    logger.error('UPDATE_EVENT_ERROR', { eventId: req.params.id, message: error.message });
    res.status(500).json({ message: 'Failed to update event' });
  }
};

// ─── DELETE /api/events/:id ───────────────────────────────────────────────────
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Event not found' });

    await prisma.event.delete({ where: { id } });
    logger.info('EVENT_DELETED', { userId: req.user.id, eventId: id });
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    logger.error('DELETE_EVENT_ERROR', { eventId: req.params.id, message: error.message });
    res.status(500).json({ message: 'Failed to delete event' });
  }
};
