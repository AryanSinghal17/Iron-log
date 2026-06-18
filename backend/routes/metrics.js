import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { getModels } from '../services/db.js';

const router = express.Router();

// Get body metrics history
router.get('/', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const metrics = await models.BodyMetric.find({ userId: req.userId });
    
    // Sort by date ascending for progress tracking
    const sortedMetrics = metrics.sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json(sortedMetrics);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving body metrics' });
  }
});

// Save new body metric
router.post('/', authMiddleware, async (req, res) => {
  const { date, weight, bodyFat, waist, chest, arm, thigh } = req.body;
  if (weight === undefined) {
    return res.status(400).json({ message: 'Weight is required' });
  }

  try {
    const models = getModels();
    
    // If a metric for this exact date already exists (ignoring time), we could overwrite it, or just create new one
    // Let's create a new record for simplicity, or look for exact date
    const newMetric = await models.BodyMetric.create({
      userId: req.userId,
      date: date ? new Date(date) : new Date(),
      weight: Number(weight),
      bodyFat: Number(bodyFat) || 0,
      measurements: {
        waist: Number(waist) || 0,
        chest: Number(chest) || 0,
        arm: Number(arm) || 0,
        thigh: Number(thigh) || 0
      }
    });

    res.status(201).json(newMetric);
  } catch (err) {
    res.status(500).json({ message: 'Server error saving metrics' });
  }
});

// Delete metric log
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const result = await models.BodyMetric.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Metric record not found or unauthorized' });
    }
    res.json({ message: 'Metric record deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting metrics' });
  }
});

export default router;
