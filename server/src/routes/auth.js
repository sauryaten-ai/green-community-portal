
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import CommunitySettings from '../models/CommunitySettings.js';
import { protect } from '../middleware/auth.js';

const router = Router();

const makeToken = id =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  community: user.community,
  role: user.role
});

// Register a normal member account.
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required.'
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters.'
      });
    }

    const settings = await CommunitySettings.findOne();

    if (settings && !settings.registrationsOpen) {
      return res.status(403).json({
        message: 'New registrations are currently paused by the administrator.'
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const exists = await User.findOne({
      email: normalizedEmail
    });

    if (exists) {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      community: settings?.communityName || 'Green Community',
      role: 'member'
    });

    res.status(201).json({
      token: makeToken(user._id),
      user: publicUser(user)
    });

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Login for members and administrators.
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(req.body.password || ''))) {
      return res.status(401).json({
        message: 'Email or password is incorrect.'
      });
    }

    res.json({
      token: makeToken(user._id),
      user: publicUser(user)
    });

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get currently logged-in user.
router.get('/me', protect, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
