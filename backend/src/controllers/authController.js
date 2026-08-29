const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const prisma = require('../utils/prismaClient');
const logger = require('../utils/logger');

const ALLOWED_SELF_REGISTER_ROLES = ['PARTICIPANT', 'JUDGE', 'ORGANIZER'];
const ALLOWED_ROLES = ['ADMIN', 'ORGANIZER', 'JUDGE', 'PARTICIPANT'];

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET, // guaranteed non-null by app.js startup check
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

const parseSkills = (raw) => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return raw.split(',').map((s) => s.trim()).filter(Boolean);
  }
};

const formatUserResponse = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  skills: parseSkills(user.skills),
  bio: user.bio || '',
  avatar: user.avatar || null,
});

// @desc Register user
// @route POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { email, password, name, bio } = req.body;
    let { role, skills } = req.body;

    // Prevent self-promotion to ADMIN — users may only register as allowed roles
    role = role ? role.toUpperCase() : 'PARTICIPANT';
    if (!ALLOWED_SELF_REGISTER_ROLES.includes(role)) {
      role = 'PARTICIPANT';
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12); // bcrypt rounds 12
    const skillsString = Array.isArray(skills)
      ? JSON.stringify(skills)
      : typeof skills === 'string'
      ? skills
      : '[]';

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        name: name.trim(),
        role,
        skills: skillsString,
        bio: bio ? bio.trim() : '',
      },
    });

    const token = generateToken(user);
    logger.security.loginSuccess(user.id, user.role);

    res.status(201).json({ token, user: formatUserResponse(user) });
  } catch (error) {
    logger.error('REGISTER_ERROR', { message: error.message });
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
};

// @desc Login user
// @route POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { email, password } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    // Map common demo aliases
    const DEMO_ALIASES = {
      'alexdev@gmail.com': 'alex.dev@gmail.com',
      'participant@smartevent.io': 'alex.dev@gmail.com',
      'volunteer@smartevent.io': 'volunteer@eventx.ai',
    };

    const targetEmail = DEMO_ALIASES[normalizedEmail] || normalizedEmail;

    const user = await prisma.user.findUnique({
      where: { email: targetEmail },
    });

    if (!user) {
      logger.security.loginFailure(email, 'user_not_found');
      // Use same message as wrong password to prevent user enumeration
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.security.loginFailure(email, 'wrong_password');
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    logger.security.loginSuccess(user.id, user.role);

    res.json({ token, user: formatUserResponse(user) });
  } catch (error) {
    logger.error('LOGIN_ERROR', { message: error.message });
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
};

// @desc Get current authenticated user
// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        registrations: {
          include: { event: { select: { id: true, name: true, status: true, category: true } } },
        },
        teams: {
          include: {
            team: {
              select: {
                id: true,
                name: true,
                eventId: true,
                _count: { select: { members: true } },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    res.json({ ...userWithoutPassword, skills: parseSkills(user.skills) });
  } catch (error) {
    logger.error('GET_ME_ERROR', { userId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Failed to fetch user profile' });
  }
};

// @desc Quick demo login (development/demo only)
// @route POST /api/auth/demo-login
exports.demoLogin = async (req, res) => {
  try {
    const { role } = req.body;
    const targetRole = (role || 'PARTICIPANT').toUpperCase();

    if (!ALLOWED_ROLES.includes(targetRole)) {
      return res.status(400).json({ message: 'Invalid role for demo login' });
    }

    const user = await prisma.user.findFirst({
      where: { role: targetRole },
    });

    if (!user) {
      return res.status(404).json({
        message: `No demo account found for role: ${targetRole}`,
      });
    }

    const token = generateToken(user);
    logger.info('DEMO_LOGIN', { role: targetRole, userId: user.id });

    res.json({ token, user: formatUserResponse(user) });
  } catch (error) {
    logger.error('DEMO_LOGIN_ERROR', { message: error.message });
    res.status(500).json({ message: 'Demo login failed' });
  }
};

// @desc Update current user profile
// @route PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, skills, avatar } = req.body;

    // Validate update payload
    if (name && (typeof name !== 'string' || name.trim().length === 0)) {
      return res.status(400).json({ message: 'Name must be a non-empty string' });
    }

    const skillsString =
      skills !== undefined
        ? Array.isArray(skills)
          ? JSON.stringify(skills)
          : String(skills)
        : undefined;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(bio !== undefined && { bio: bio.trim() }),
        ...(skillsString !== undefined && { skills: skillsString }),
        ...(avatar !== undefined && { avatar }),
      },
    });

    res.json(formatUserResponse(updatedUser));
  } catch (error) {
    logger.error('UPDATE_PROFILE_ERROR', { userId: req.user?.id, message: error.message });
    res.status(500).json({ message: 'Profile update failed' });
  }
};

// @desc Get all users (Admin only)
// @route GET /api/auth/users
exports.getAllUsers = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          skills: true,
          avatar: true,
          createdAt: true,
          _count: {
            select: { registrations: true, teams: true, scores: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count(),
    ]);

    const parsed = users.map((u) => ({ ...u, skills: parseSkills(u.skills) }));

    res.json({
      users: parsed,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    logger.error('GET_ALL_USERS_ERROR', { message: error.message });
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

// @desc Update user role (Admin only)
// @route PUT /api/auth/users/:id/role
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !ALLOWED_ROLES.includes(role.toUpperCase())) {
      return res.status(400).json({
        message: `Role must be one of: ${ALLOWED_ROLES.join(', ')}`,
      });
    }

    // Prevent admin from removing their own ADMIN role
    if (id === req.user.id && role.toUpperCase() !== 'ADMIN') {
      return res.status(400).json({ message: 'Admins cannot remove their own admin role' });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role: role.toUpperCase() },
      select: { id: true, email: true, name: true, role: true },
    });

    logger.info('USER_ROLE_UPDATED', {
      adminId: req.user.id,
      targetUserId: id,
      newRole: role.toUpperCase(),
    });

    res.json({ message: 'User role updated successfully', user });
  } catch (error) {
    logger.error('UPDATE_ROLE_ERROR', { message: error.message });
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(500).json({ message: 'Failed to update user role' });
  }
};
