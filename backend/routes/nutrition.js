import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { getModels } from '../services/db.js';

const router = express.Router();

// Get all nutrition logs
router.get('/', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const logs = await models.NutritionLog.find({ userId: req.userId });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving nutrition logs' });
  }
});

// Get log for specific date (YYYY-MM-DD)
router.get('/:date', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    let log = await models.NutritionLog.findOne({ userId: req.userId, date: req.params.date });
    if (!log) {
      log = {
        userId: req.userId,
        date: req.params.date,
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        water: 0
      };
    }
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving nutrition log' });
  }
});

// Update or create log for specific date (YYYY-MM-DD)
router.post('/:date', authMiddleware, async (req, res) => {
  const { calories, protein, carbs, fat, water } = req.body;
  try {
    const models = getModels();
    const updateFields = {};
    if (calories !== undefined) updateFields.calories = Number(calories);
    if (protein !== undefined) updateFields.protein = Number(protein);
    if (carbs !== undefined) updateFields.carbs = Number(carbs);
    if (fat !== undefined) updateFields.fat = Number(fat);
    if (water !== undefined) updateFields.water = Number(water);

    const log = await models.NutritionLog.findOneAndUpdate(
      { userId: req.userId, date: req.params.date },
      updateFields,
      { new: true, upsert: true }
    );
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: 'Server error updating nutrition log' });
  }
});

export default router;
