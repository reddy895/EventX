const { v4: uuidv4 } = require('crypto');
const prisma = require('../utils/prismaClient');
const { emitAttendanceUpdate } = require('../services/socketService');

// @desc Register user for an event with multi-tier ticket
// @route POST /api/registrations
exports.registerForEvent = async (req, res) => {
  try {
    const { eventId, ticketType } = req.body;
    const userId = req.user.id;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event._count.registrations >= event.capacity) {
      return res.status(400).json({ message: 'Event has reached full capacity' });
    }

    // Check if already registered
    const existingRegistration = await prisma.registration.findFirst({
      where: {
        userId,
        eventId,
      },
    });

    if (existingRegistration) {
      return res.status(400).json({
        message: 'You are already registered for this event',
        registration: existingRegistration,
      });
    }

    // Generate unique QR code token
    const shortEventCode = event.name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 6).toUpperCase();
    const shortUserCode = req.user.name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 4).toUpperCase();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const qrCode = `PASS-${shortEventCode}-${shortUserCode}-${randomSuffix}`;

    const registration = await prisma.registration.create({
      data: {
        userId,
        eventId,
        qrCode,
        ticketType: ticketType ? ticketType.toUpperCase() : 'REGULAR',
        checkedIn: false,
      },
      include: {
        event: true,
        user: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    });

    res.status(201).json({
      message: 'Registration successful! Your digital QR pass is ready.',
      registration,
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

// @desc Get current user's registered passes
// @route GET /api/registrations/my-passes
exports.getMyPasses = async (req, res) => {
  try {
    const registrations = await prisma.registration.findMany({
      where: { userId: req.user.id },
      include: {
        event: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch passes', error: error.message });
  }
};

// @desc Get all registrations for a specific event (Organizer / Admin)
// @route GET /api/registrations/event/:eventId
exports.getEventRegistrations = async (req, res) => {
  try {
    const { eventId } = req.params;

    const registrations = await prisma.registration.findMany({
      where: { eventId },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true, avatar: true, skills: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = registrations.length;
    const checkedInCount = registrations.filter((r) => r.checkedIn).length;
    const checkInRate = total > 0 ? Math.round((checkedInCount / total) * 100) : 0;

    res.json({
      total,
      checkedInCount,
      checkInRate,
      registrations,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch event registrations', error: error.message });
  }
};

// @desc Check-in attendee by QR Code token
// @route POST /api/registrations/check-in
exports.checkInByQRCode = async (req, res) => {
  try {
    const { qrCode, eventId } = req.body;

    if (!qrCode) {
      return res.status(400).json({ message: 'QR Code is required' });
    }

    const registration = await prisma.registration.findUnique({
      where: { qrCode: qrCode.trim() },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true, role: true },
        },
        event: true,
      },
    });

    if (!registration) {
      return res.status(404).json({ message: 'Invalid QR Code: Registration pass not found' });
    }

    if (eventId && registration.eventId !== eventId) {
      return res.status(400).json({ message: `Pass is for another event: ${registration.event.name}` });
    }

    if (registration.checkedIn) {
      return res.status(200).json({
        alreadyCheckedIn: true,
        message: `Attendee ${registration.user.name} was already checked in on ${new Date(registration.checkedInAt).toLocaleTimeString()}`,
        registration,
      });
    }

    const updated = await prisma.registration.update({
      where: { id: registration.id },
      data: {
        checkedIn: true,
        checkedInAt: new Date(),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true, role: true },
        },
        event: true,
      },
    });

    // Real-time WebSocket emission
    emitAttendanceUpdate(updated.eventId, {
      type: 'CHECK_IN',
      registration: updated,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      message: `Successfully checked in: ${updated.user.name}`,
      registration: updated,
    });
  } catch (error) {
    res.status(500).json({ message: 'Check-in failed', error: error.message });
  }
};

// @desc Sync offline check-in queue
// @route POST /api/registrations/offline-sync
exports.offlineSyncCheckIns = async (req, res) => {
  try {
    const { checkIns } = req.body; // array of { qrCode, timestamp }

    if (!Array.isArray(checkIns) || checkIns.length === 0) {
      return res.status(400).json({ message: 'No check-ins provided to sync' });
    }

    const results = [];

    for (const item of checkIns) {
      try {
        const reg = await prisma.registration.findUnique({
          where: { qrCode: item.qrCode.trim() },
          include: { user: true },
        });

        if (reg) {
          const updated = await prisma.registration.update({
            where: { id: reg.id },
            data: {
              checkedIn: true,
              checkedInAt: item.timestamp ? new Date(item.timestamp) : new Date(),
            },
          });
          results.push({ qrCode: item.qrCode, status: 'synced', name: reg.user.name });
          emitAttendanceUpdate(reg.eventId, {
            type: 'CHECK_IN_SYNC',
            registration: updated,
          });
        } else {
          results.push({ qrCode: item.qrCode, status: 'not_found' });
        }
      } catch (err) {
        results.push({ qrCode: item.qrCode, status: 'error', error: err.message });
      }
    }

    res.json({
      message: `Synced ${results.filter((r) => r.status === 'synced').length} of ${checkIns.length} offline check-ins`,
      results,
    });
  } catch (error) {
    res.status(500).json({ message: 'Offline sync failed', error: error.message });
  }
};
