import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { getModels } from '../services/db.js';

const router = express.Router();

// Get progress photos history
router.get('/', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const photos = await models.ProgressPhoto.find({ userId: req.userId });
    
    // Sort descending by date
    const sortedPhotos = photos.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(sortedPhotos);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving progress photos' });
  }
});

// Save progress photos (base64)
router.post('/', authMiddleware, async (req, res) => {
  const { date, front, side, back } = req.body;
  
  try {
    const models = getModels();
    
    // Create new photo log entry
    const newEntry = await models.ProgressPhoto.create({
      userId: req.userId,
      date: date ? new Date(date) : new Date(),
      front: front || '',
      side: side || '',
      back: back || ''
    });

    res.status(201).json(newEntry);
  } catch (err) {
    res.status(500).json({ message: 'Server error saving progress photos' });
  }
});

// Delete photo entry
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const result = await models.ProgressPhoto.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Photo entry not found or unauthorized' });
    }
    res.json({ message: 'Photo entry deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting photo entry' });
  }
});

export default router;
