import { Router } from 'express';
import Estimate from '../models/Estimate.js';
import { protect } from '../middleware/auth.js';
import { calculateEstimate } from '../utils/estimate.js';

const router = Router();
router.use(protect);

router.post('/', async (req, res) => {
  try {
    const result = calculateEstimate(req.body);
    const estimate = await Estimate.create({
      user: req.user._id, community: req.user.community,
      location: req.body.location || 'Bengaluru',
      monthlyBill: Number(req.body.monthlyBill), monthlyUnits: Number(req.body.monthlyUnits),
      roofArea: Number(req.body.roofArea), tariff: Number(req.body.tariff), ...result
    });
    res.status(201).json({ estimate });
  } catch (error) { res.status(400).json({ message: error.message }); }
});

router.get('/mine', async (req, res) => {
  const estimates = await Estimate.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  res.json({ estimates });
});

router.delete('/:id', async (req, res) => {
  const estimate = await Estimate.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!estimate) return res.status(404).json({ message: 'Estimate not found.' });
  res.json({ message: 'Estimate deleted.' });
});

export default router;
