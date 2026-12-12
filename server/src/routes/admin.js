
import { Router } from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';
import User from '../models/User.js';
import Estimate from '../models/Estimate.js';
import CommunitySettings from '../models/CommunitySettings.js';

const router = Router();

router.use(protect, adminOnly);

// Get community settings
router.get('/settings', async (req, res) => {
  try {
    const settings = await CommunitySettings.findOne();
    res.json({
      settings: settings || await CommunitySettings.create({})
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update community settings
router.patch('/settings', async (req, res) => {
  try {
    const { communityName, registrationsOpen, announcement } = req.body;

    const settings = await CommunitySettings.findOne();
    const current = settings || await CommunitySettings.create({});

    const oldName = current.communityName;

    if (communityName !== undefined) {
      if (!String(communityName).trim()) {
        return res.status(400).json({
          message: 'Community name cannot be empty.'
        });
      }
      current.communityName = String(communityName).trim();
    }

    if (registrationsOpen !== undefined) {
      current.registrationsOpen = Boolean(registrationsOpen);
    }

    if (announcement !== undefined) {
      current.announcement = String(announcement).trim();
    }

    await current.save();

    // Keep existing member and estimate records under the new name.
    if (oldName !== current.communityName) {
      await User.updateMany(
        { community: oldName },
        { $set: { community: current.communityName } }
      );

      await Estimate.updateMany(
        { community: oldName },
        { $set: { community: current.communityName } }
      );
    }

    res.json({
      message: 'Community settings updated successfully.',
      settings: current
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all members
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'member' })
      .select('name email community isActive createdAt')
      .sort({ createdAt: -1 });

    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Activate or deactivate a member
router.patch('/users/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid member ID.' });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        message: 'isActive must be true or false.'
      });
    }

    const user = await User.findOneAndUpdate(
      { _id: id, role: 'member' },
      { $set: { isActive } },
      { new: true }
    ).select('name email isActive');

    if (!user) {
      return res.status(404).json({ message: 'Member not found.' });
    }

    res.json({
      message: `Member ${isActive ? 'activated' : 'deactivated'} successfully.`,
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
