import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { getModels } from '../services/db.js';

const router = express.Router();

// Get exercise library (system defaults + user customs)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    
    // Find all global exercises (userId = null) and user exercises (userId = req.userId)
    const globalExercises = await models.Exercise.find({ userId: null });
    const userExercises = await models.Exercise.find({ userId: req.userId });

    res.json([...globalExercises, ...userExercises]);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving exercises' });
  }
});

// Create custom exercise
router.post('/', authMiddleware, async (req, res) => {
  const { name, category, muscleWorked, instructions, notes, videoLink } = req.body;
  if (!name || !category) {
    return res.status(400).json({ message: 'Name and category are required' });
  }

  try {
    const models = getModels();
    
    // Check for duplicate name
    const existing = await models.Exercise.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') }, 
      userId: { $in: [null, req.userId] }
    });
    if (existing) {
      return res.status(400).json({ message: 'An exercise with this name already exists' });
    }

    const newExercise = await models.Exercise.create({
      userId: req.userId,
      name,
      category,
      muscleWorked: muscleWorked || '',
      instructions: Array.isArray(instructions) ? instructions : (instructions ? [instructions] : []),
      notes: notes || '',
      videoLink: videoLink || ''
    });

    res.status(201).json(newExercise);
  } catch (err) {
    res.status(500).json({ message: 'Server error creating exercise' });
  }
});

// Delete custom exercise
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const result = await models.Exercise.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Exercise not found or unauthorized' });
    }
    res.json({ message: 'Exercise deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting exercise' });
  }
});

export default router;
