const prisma = require('../utils/prismaClient');

// @desc Get all events
// @route GET /api/events
exports.getEvents = async (req, res) => {
  try {
    const { status, category } = req.query;

    const where = {};
    if (status) where.status = status.toUpperCase();
    if (category) where.category = category;

    const events = await prisma.event.findMany({
      where,
      include: {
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
    });

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch events', error: error.message });
  }
};

// @desc Get single event by ID with full relations
// @route GET /api/events/:id
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        registrations: {
          include: {
            user: {
              select: { id: true, name: true, email: true, role: true, avatar: true },
            },
          },
        },
        teams: {
          include: {
            members: {
              include: {
                user: {
                  select: { id: true, name: true, email: true, role: true, avatar: true, skills: true },
                },
              },
            },
            submissions: {
              include: {
                scores: true,
              },
            },
          },
        },
        announcements: {
          orderBy: { createdAt: 'desc' },
        },
        submissions: {
          include: {
            team: true,
            scores: true,
          },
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

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Parse team open roles and tags
    const parsedTeams = event.teams.map((t) => {
      let openRoles = [];
      let tags = [];
      try {
        openRoles = JSON.parse(t.openRoles);
      } catch (e) {
        openRoles = t.openRoles ? t.openRoles.split(',') : [];
      }
      try {
        tags = JSON.parse(t.tags);
      } catch (e) {
        tags = t.tags ? t.tags.split(',') : [];
      }
      return { ...t, openRoles, tags };
    });

    res.json({
      ...event,
      teams: parsedTeams,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch event details', error: error.message });
  }
};

// @desc Create a new event (Organizer/Admin only)
// @route POST /api/events
exports.createEvent = async (req, res) => {
  try {
    const { name, description, startDate, endDate, venue, capacity, category, bannerUrl, status } = req.body;

    const event = await prisma.event.create({
      data: {
        name,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        venue,
        capacity: Number(capacity) || 200,
        category: category || 'Hackathon',
        bannerUrl: bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
        status: status ? status.toUpperCase() : 'UPCOMING',
      },
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create event', error: error.message });
  }
};

// @desc Update event (Organizer/Admin only)
// @route PUT /api/events/:id
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, startDate, endDate, venue, capacity, category, bannerUrl, status } = req.body;

    const event = await prisma.event.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description && { description }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(venue && { venue }),
        ...(capacity !== undefined && { capacity: Number(capacity) }),
        ...(category && { category }),
        ...(bannerUrl !== undefined && { bannerUrl }),
        ...(status && { status: status.toUpperCase() }),
      },
    });

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update event', error: error.message });
  }
};

// @desc Delete event (Admin only)
// @route DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.event.delete({ where: { id } });
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete event', error: error.message });
  }
};
