
import { Router } from 'express';
import Estimate from '../models/Estimate.js';
import User from '../models/User.js';
import CommunitySettings from '../models/CommunitySettings.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = Router();

// Community dashboard
router.get('/community', async (req, res) => {
  try {
    const settings = await CommunitySettings.findOne();
    const community = settings?.communityName || 'Green Community';

    const [households, estimateCount, totals] = await Promise.all([
      User.countDocuments({
        role: 'member',
        community
      }),

      Estimate.countDocuments({ community }),

      Estimate.aggregate([
        { $match: { community } },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: '$user',
            latestEstimate: { $first: '$$ROOT' }
          }
        },
        { $replaceRoot: { newRoot: '$latestEstimate' } },
        {
          $group: {
            _id: null,
            monthlySavings: { $sum: { $ifNull: ['$monthlySavings', 0] } },
            generation: { $sum: { $ifNull: ['$generationMonthly', 0] } },
            co2: { $sum: { $ifNull: ['$co2AvoidedMonthly', 0] } },
            capacity: { $sum: { $ifNull: ['$systemKw', 0] } }
          }
        }
      ])
    ]);

    const result = totals[0] || {};

    res.json({
      community,
      households,
      estimateCount,
      estimatedCapacityKw: Number((result.capacity || 0).toFixed(1)),
      monthlySavings: Math.round(result.monthlySavings || 0),
      monthlyGeneration: Math.round(result.generation || 0),
      monthlyCo2Avoided: Number((result.co2 || 0).toFixed(1))
    });
  } catch (error) {
    console.error('Community dashboard error:', error);
    res.status(500).json({
      message: 'Unable to load community dashboard.'
    });
  }
});

// Admin dashboard
router.get('/admin', protect, adminOnly, async (req, res) => {
  try {
    const [users, estimates] = await Promise.all([
      User.find()
        .select('name email community role createdAt')
        .sort({ createdAt: -1 })
        .limit(100),

      Estimate.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(100)
    ]);

    res.json({ users, estimates });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      message: 'Unable to load admin dashboard.'
    });
  }
});

export default router;
