const jwt = require('jsonwebtoken');
const User = require('../models/User');

function generateToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'spendsense_dev_secret_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// POST /api/auth/register
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim() || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = generateToken(user._id);
    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during registration.' });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);
    return res.json({
      message: 'Login successful.',
      token,
      user,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during login.' });
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  return res.json({ user: req.user });
}

// PUT /api/auth/profile
async function updateProfile(req, res) {
  try {
    const { name, email, currency } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name !== undefined) {
      if (!name.trim() || name.trim().length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      user.name = name.trim();
    }

    if (email !== undefined) {
      const normalized = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return res.status(400).json({ message: 'Please provide a valid email address.' });
      }
      if (normalized !== user.email) {
        const duplicate = await User.findOne({ email: normalized });
        if (duplicate) {
          return res.status(409).json({ message: 'This email is already in use.' });
        }
        user.email = normalized;
      }
    }

    if (currency !== undefined) {
      if (!['INR', 'USD', 'EUR', 'GBP'].includes(currency)) {
        return res.status(400).json({ message: 'Unsupported currency selected.' });
      }
      user.currency = currency;
    }

    await user.save();
    return res.json({ message: 'Profile updated successfully.', user });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update profile.' });
  }
}

module.exports = { register, login, getMe, updateProfile };
