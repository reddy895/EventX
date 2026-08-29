const crypto = require('crypto');
const prisma = require('../utils/prismaClient');
const { emitAttendanceUpdate } = require('../services/socketService');
const logger = require('../utils/logger');

// ─── Helpers ──────────────────────────────────────────────────────────────────

const generateQRCode = (eventName, userName) => {
  const shortEventCode = eventName.replace(/[^a-zA-Z0-9]/g, '').substring(0, 6).toUpperCase();
  const shortUserCode = userName.replace(/[^a-zA-Z0-9]/g, '').substring(0, 4).toUpperCase();
  // Use cryptographically secure random bytes for the suffix
  const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `PASS-${shortEventCode}-${shortUserCode}-${randomHex}`;
};

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(query.limit) || 50));
  return { page, limit, skip: (page - 1) * limit };
};

// ─── POST /api/registrations — Register for event ────────────────────────────
exports.registerForEvent = async (req, res) => {
  try {
    const { eventId, ticketType } = req.body;
    const userId = req.user.id;

    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required' });
    }

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, name: true, capacity: true, status: true, _count: { select: { registrations: true } } },
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.status === 'CANCELLED') {
      return res.status(400).json({ message: 'This event has been cancelled and is not accepting registrations' });
    }

    if (event.status === 'COMPLETED') {
      return res.status(400).json({ message: 'This event has already completed' });
    }

    if (event._count.registrations >= event.capacity) {
      return res.status(400).json({ message: 'Event has reached full capacity' });
    }

    const existingRegistration = await prisma.registration.findFirst({
      where: { userId, eventId },
    });

    if (existingRegistration) {
      return res.status(400).json({
        message: 'You are already registered for this event',
        registration: existingRegistration,
      });
    }

    const qrCode = generateQRCode(event.name, req.user.name);

    const registration = await prisma.registration.create({
      data: {
        userId,
        eventId,
        qrCode,
        ticketType: ticketType ? ticketType.toUpperCase() : 'REGULAR',
        checkedIn: false,
      },
      include: {
        event: { select: { id: true, name: true, startDate: true, endDate: true, venue: true } },
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
    });

    res.status(201).json({
      message: 'Registration successful! Your digital QR pass is ready.',
      registration,
    });
  } catch (error) {
    logger.error('REGISTER_FOR_EVENT_ERROR', { userId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
};

// ─── GET /api/registrations/my-passes ────────────────────────────────────────
exports.getMyPasses = async (req, res) => {
  try {
    const registrations = await prisma.registration.findMany({
      where: { userId: req.user.id },
      include: {
        event: { select: { id: true, name: true, startDate: true, endDate: true, venue: true, status: true, category: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(registrations);
  } catch (error) {
    logger.error('GET_MY_PASSES_ERROR', { userId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Failed to fetch your passes' });
  }
};

// ─── GET /api/registrations/event/:eventId — Paginated attendee list ─────────
exports.getEventRegistrations = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { page, limit, skip } = parsePagination(req.query);
    const { search, checkedIn } = req.query;

    // Verify event exists
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, name: true, capacity: true },
    });
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const where = { eventId };
    if (checkedIn !== undefined) where.checkedIn = checkedIn === 'true';

    // Search by user name or email
    if (search) {
      where.user = {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
        ],
      };
    }

    const [registrations, total, checkedInCount] = await Promise.all([
      prisma.registration.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, role: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.registration.count({ where: { eventId } }),
      prisma.registration.count({ where: { eventId, checkedIn: true } }),
    ]);

    const checkInRate = total > 0 ? Math.round((checkedInCount / total) * 100) : 0;

    res.json({
      total,
      checkedInCount,
      pendingCount: total - checkedInCount,
      checkInRate,
      capacity: event.capacity,
      registrations,
      pagination: {
        page,
        limit,
        filteredTotal: await prisma.registration.count({ where }),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    logger.error('GET_EVENT_REGISTRATIONS_ERROR', { eventId: req.params.eventId, message: error.message });
    res.status(500).json({ message: 'Failed to fetch event registrations' });
  }
};

// ─── POST /api/registrations/check-in ────────────────────────────────────────
exports.checkInByQRCode = async (req, res) => {
  try {
    const { qrCode, eventId } = req.body;

    if (!qrCode || typeof qrCode !== 'string' || !qrCode.trim()) {
      return res.status(400).json({ message: 'QR Code is required' });
    }

    const registration = await prisma.registration.findUnique({
      where: { qrCode: qrCode.trim().toUpperCase() },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true, role: true } },
        event: { select: { id: true, name: true } },
      },
    });

    if (!registration) {
      return res.status(404).json({ message: 'Invalid QR Code: Pass not found in system' });
    }

    // Verify QR code is for the correct event (if eventId provided)
    if (eventId && registration.eventId !== eventId) {
      return res.status(400).json({
        message: `This pass belongs to a different event: "${registration.event.name}"`,
      });
    }

    if (registration.checkedIn) {
      return res.status(200).json({
        alreadyCheckedIn: true,
        message: `${registration.user.name} was already checked in at ${new Date(registration.checkedInAt).toLocaleTimeString()}`,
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
        user: { select: { id: true, name: true, email: true, avatar: true, role: true } },
        event: { select: { id: true, name: true } },
      },
    });

    logger.ops.checkIn(req.user.id, registration.userId, registration.eventId, 'success');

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
    logger.error('CHECK_IN_ERROR', { userId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Check-in failed. Please try again.' });
  }
};

// ─── POST /api/registrations/offline-sync ─────────────────────────────────────
exports.offlineSyncCheckIns = async (req, res) => {
  try {
    const { checkIns } = req.body;

    if (!Array.isArray(checkIns) || checkIns.length === 0) {
      return res.status(400).json({ message: 'checkIns must be a non-empty array' });
    }

    if (checkIns.length > 500) {
      return res.status(400).json({ message: 'Cannot sync more than 500 check-ins at once' });
    }

    const results = [];

    for (const item of checkIns) {
      if (!item.qrCode || typeof item.qrCode !== 'string') {
        results.push({ qrCode: item.qrCode || 'unknown', status: 'invalid', reason: 'Missing or invalid qrCode' });
        continue;
      }

      try {
        const reg = await prisma.registration.findUnique({
          where: { qrCode: item.qrCode.trim().toUpperCase() },
          select: { id: true, userId: true, eventId: true, checkedIn: true, checkedInAt: true, user: { select: { name: true } } },
        });

        if (!reg) {
          results.push({ qrCode: item.qrCode, status: 'not_found' });
          continue;
        }

        // Skip already-checked-in attendees (idempotent)
        if (reg.checkedIn) {
          results.push({ qrCode: item.qrCode, status: 'already_checked_in', name: reg.user.name });
          continue;
        }

        const checkInTime = item.timestamp ? new Date(item.timestamp) : new Date();
        const updated = await prisma.registration.update({
          where: { id: reg.id },
          data: { checkedIn: true, checkedInAt: checkInTime },
        });

        results.push({ qrCode: item.qrCode, status: 'synced', name: reg.user.name });
        emitAttendanceUpdate(reg.eventId, { type: 'CHECK_IN_SYNC', registrationId: reg.id });
      } catch (err) {
        results.push({ qrCode: item.qrCode, status: 'error', reason: 'Processing failed' });
      }
    }

    const synced = results.filter((r) => r.status === 'synced').length;
    const skipped = results.filter((r) => r.status === 'already_checked_in').length;
    const failed = results.filter((r) => ['not_found', 'error', 'invalid'].includes(r.status)).length;

    res.json({
      message: `Synced ${synced} check-in(s). Skipped ${skipped} (already checked in). Failed: ${failed}.`,
      summary: { synced, skipped, failed, total: checkIns.length },
      results,
    });
  } catch (error) {
    logger.error('OFFLINE_SYNC_ERROR', { userId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Offline sync failed. Please try again.' });
  }
};
