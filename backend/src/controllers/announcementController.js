const prisma = require('../utils/prismaClient');
const { emitAnnouncement } = require('../services/socketService');

// @desc Get announcements for an event
// @route GET /api/announcements/event/:eventId
exports.getAnnouncementsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { priority } = req.query;

    const where = { eventId };
    if (priority) where.priority = priority.toUpperCase();

    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        event: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch announcements', error: error.message });
  }
};

// @desc Create and broadcast announcement
// @route POST /api/announcements
exports.createAnnouncement = async (req, res) => {
  try {
    const { eventId, title, message, priority, scheduledAt } = req.body;
    const senderName = req.user ? `${req.user.name} (${req.user.role})` : 'Event Operations';

    const announcement = await prisma.announcement.create({
      data: {
        eventId,
        title: title || 'Broadcast Alert',
        message,
        priority: priority ? priority.toUpperCase() : 'MEDIUM',
        sender: senderName,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
      },
      include: {
        event: {
          select: { id: true, name: true },
        },
      },
    });

    // Real-time WebSocket emission
    emitAnnouncement(eventId, announcement);

    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create announcement', error: error.message });
  }
};

// @desc Delete announcement (Organizer / Admin)
// @route DELETE /api/announcements/:id
exports.deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.announcement.delete({ where: { id } });
    res.json({ message: 'Announcement removed' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete announcement', error: error.message });
  }
};
