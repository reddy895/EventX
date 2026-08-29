const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const prisma = require('../utils/prismaClient');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET || 'smart-event-jwt-super-secret-key-2026-promptx',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// @desc Register user
// @route POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, role, skills, bio } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const skillsString = Array.isArray(skills) ? JSON.stringify(skills) : typeof skills === 'string' ? skills : '[]';

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        name,
        role: role ? role.toUpperCase() : 'PARTICIPANT',
        skills: skillsString,
        bio: bio || '',
      },
    });

    const token = generateToken(user);

    let parsedSkills = [];
    try {
      parsedSkills = JSON.parse(user.skills);
    } catch (e) {
      parsedSkills = user.skills ? user.skills.split(',') : [];
    }

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        skills: parsedSkills,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

// @desc Login user
// @route POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);

    let parsedSkills = [];
    try {
      parsedSkills = JSON.parse(user.skills);
    } catch (e) {
      parsedSkills = user.skills ? user.skills.split(',') : [];
    }

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        skills: parsedSkills,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

// @desc Get current authenticated user details (Secure: Excludes Password)
// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        registrations: {
          include: {
            event: true,
          },
        },
        teams: {
          include: {
            team: {
              include: {
                event: true,
                members: {
                  include: {
                    user: {
                      select: { id: true, name: true, email: true, role: true, avatar: true },
                    },
                  },
                },
                submissions: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let parsedSkills = [];
    try {
      parsedSkills = JSON.parse(user.skills);
    } catch (e) {
      parsedSkills = user.skills ? user.skills.split(',') : [];
    }

    const { password, ...userWithoutPassword } = user;

    res.json({
      ...userWithoutPassword,
      skills: parsedSkills,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user profile', error: error.message });
  }
};

// @desc Quick demo login for role simulation
// @route POST /api/auth/demo-login
exports.demoLogin = async (req, res) => {
  try {
    const { role } = req.body;
    const targetRole = (role || 'PARTICIPANT').toUpperCase();

    const user = await prisma.user.findFirst({
      where: { role: targetRole },
    });

    if (!user) {
      return res.status(404).json({ message: `No demo account found for role: ${targetRole}` });
    }

    const token = generateToken(user);

    let parsedSkills = [];
    try {
      parsedSkills = JSON.parse(user.skills);
    } catch (e) {
      parsedSkills = user.skills ? user.skills.split(',') : [];
    }

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        skills: parsedSkills,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Demo login failed', error: error.message });
  }
};

// @desc Update user profile & skills
// @route PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, skills, avatar } = req.body;

    const skillsString = skills ? (Array.isArray(skills) ? JSON.stringify(skills) : String(skills)) : undefined;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name && { name }),
        ...(bio !== undefined && { bio }),
        ...(skillsString !== undefined && { skills: skillsString }),
        ...(avatar !== undefined && { avatar }),
      },
    });

    let parsedSkills = [];
    try {
      parsedSkills = JSON.parse(updatedUser.skills);
    } catch (e) {
      parsedSkills = updatedUser.skills ? updatedUser.skills.split(',') : [];
    }

    res.json({
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      role: updatedUser.role,
      skills: parsedSkills,
      bio: updatedUser.bio,
      avatar: updatedUser.avatar,
    });
  } catch (error) {
    res.status(500).json({ message: 'Profile update failed', error: error.message });
  }
};

// @desc Get all users (Admin only)
// @route GET /api/auth/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        skills: true,
        avatar: true,
        createdAt: true,
        _count: {
          select: {
            registrations: true,
            teams: true,
            scores: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const parsed = users.map((u) => {
      let skills = [];
      try {
        skills = JSON.parse(u.skills);
      } catch (e) {
        skills = u.skills ? u.skills.split(',') : [];
      }
      return { ...u, skills };
    });

    res.json(parsed);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

// @desc Update user role (Admin only)
// @route PUT /api/auth/users/:id/role
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { role: role.toUpperCase() },
      select: { id: true, email: true, name: true, role: true },
    });

    res.json({ message: 'User role updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user role', error: error.message });
  }
};
