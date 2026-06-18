import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { getModels } from '../services/db.js';

const router = express.Router();

const DEFAULT_DAYS = [
  { name: 'Chest + Triceps', exercises: ['Bench Press', 'Incline Dumbbell Press', 'Tricep Pushdown'] },
  { name: 'Back + Biceps', exercises: ['Deadlift', 'Barbell Row', 'Dumbbell Bicep Curl'] },
  { name: 'Shoulders + Traps', exercises: ['Military Press', 'Lateral Raise'] },
  { name: 'Legs', exercises: ['Barbell Squat', 'Leg Press'] },
  { name: 'Repeat Cycle', exercises: ['Treadmill Run'] },
  { name: 'Sunday Rest', exercises: [] }
];

// Get split
router.get('/', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    let split = await models.Split.findOne({ userId: req.userId });
    if (!split) {
      // Create default split if not exists
      split = await models.Split.create({
        userId: req.userId,
        days: DEFAULT_DAYS
      });
    }
    res.json(split);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving split' });
  }
});

// Update split
router.put('/', authMiddleware, async (req, res) => {
  const { days } = req.body;
  if (!days || !Array.isArray(days)) {
    return res.status(400).json({ message: 'Invalid split data' });
  }

  try {
    const models = getModels();
    const split = await models.Split.findOneAndUpdate(
      { userId: req.userId },
      { days, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json(split);
  } catch (err) {
    res.status(500).json({ message: 'Server error updating split' });
  }
});

// Reset split to default
router.post('/reset', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const split = await models.Split.findOneAndUpdate(
      { userId: req.userId },
      { days: DEFAULT_DAYS, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json(split);
  } catch (err) {
    res.status(500).json({ message: 'Server error resetting split' });
  }
});

export default router;
