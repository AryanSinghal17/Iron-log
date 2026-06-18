import express from 'express';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import authMiddleware from '../middleware/auth.js';
import { getModels } from '../services/db.js';

const router = express.Router();

// Define default split structure
const createDefaultSplit = async (userId, SplitModel) => {
  const defaultSplit = {
    userId,
    days: [
      { name: 'Chest + Triceps', exercises: ['Bench Press', 'Incline Dumbbell Press', 'Tricep Pushdown'] },
      { name: 'Back + Biceps', exercises: ['Deadlift', 'Barbell Row', 'Dumbbell Bicep Curl'] },
      { name: 'Shoulders + Traps', exercises: ['Military Press', 'Lateral Raise'] },
      { name: 'Legs', exercises: ['Barbell Squat', 'Leg Press'] },
      { name: 'Repeat Cycle', exercises: ['Treadmill Run'] },
      { name: 'Sunday Rest', exercises: [] }
    ]
  };
  return await SplitModel.create(defaultSplit);
};

// Register endpoint
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const models = getModels();
    const existingUser = await models.User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    const user = await models.User.create({
      username,
      email,
      password: hashedPassword,
      calorieTarget: 2500,
      proteinTarget: 150,
      weightTarget: 80,
      weightUnit: 'kg'
    });

    // Generate Default Split
    await createDefaultSplit(user._id || user.id, models.Split);

    const token = jwt.sign(
      { userId: user._id || user.id },
      process.env.JWT_SECRET || 'blood_and_guts_secret_key_1980_dorian_yates',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id || user.id,
        username: user.username,
        email: user.email,
        calorieTarget: user.calorieTarget,
        proteinTarget: user.proteinTarget,
        weightTarget: user.weightTarget,
        weightUnit: user.weightUnit
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const models = getModels();
    const user = await models.User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcryptjs.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id || user.id },
      process.env.JWT_SECRET || 'blood_and_guts_secret_key_1980_dorian_yates',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id || user.id,
        username: user.username,
        email: user.email,
        calorieTarget: user.calorieTarget,
        proteinTarget: user.proteinTarget,
        weightTarget: user.weightTarget,
        weightUnit: user.weightUnit
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Profile endpoint
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const user = await models.User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      id: user._id || user.id,
      username: user.username,
      email: user.email,
      calorieTarget: user.calorieTarget,
      proteinTarget: user.proteinTarget,
      weightTarget: user.weightTarget,
      weightUnit: user.weightUnit
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching profile' });
  }
});

// Profile update targets endpoint
router.put('/profile/update', authMiddleware, async (req, res) => {
  const { calorieTarget, proteinTarget, weightTarget, weightUnit } = req.body;
  try {
    const models = getModels();
    const updated = await models.User.findByIdAndUpdate(
      req.userId,
      {
        calorieTarget: Number(calorieTarget),
        proteinTarget: Number(proteinTarget),
        weightTarget: Number(weightTarget),
        weightUnit
      },
      { new: true }
    );
    res.json({
      id: updated._id || updated.id,
      username: updated.username,
      email: updated.email,
      calorieTarget: updated.calorieTarget,
      proteinTarget: updated.proteinTarget,
      weightTarget: updated.weightTarget,
      weightUnit: updated.weightUnit
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

export default router;
