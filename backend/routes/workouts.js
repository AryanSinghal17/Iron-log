import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { getModels } from '../services/db.js';

const router = express.Router();

// Get workout history
router.get('/', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const workouts = await models.Workout.find({ userId: req.userId });
    
    // Sort descending by date
    const sortedWorkouts = workouts.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(sortedWorkouts);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving workouts' });
  }
});

// Save completed workout
router.post('/', authMiddleware, async (req, res) => {
  const { name, date, duration, notes, exercises } = req.body;
  if (!name || !exercises || !Array.isArray(exercises)) {
    return res.status(400).json({ message: 'Name and exercises array are required' });
  }

  try {
    const models = getModels();
    const newWorkout = await models.Workout.create({
      userId: req.userId,
      name,
      date: date ? new Date(date) : new Date(),
      duration: duration || 0,
      notes: notes || '',
      exercises: exercises.map(ex => ({
        name: ex.name,
        category: ex.category || 'Chest',
        sets: ex.sets.map(s => ({
          weight: Number(s.weight),
          reps: Number(s.reps),
          done: s.done || false,
          rpe: Number(s.rpe) || 8,
          restTime: Number(s.restTime) || 90
        })),
        notes: ex.notes || ''
      }))
    });

    res.status(201).json(newWorkout);
  } catch (err) {
    console.error('Error saving workout:', err);
    res.status(500).json({ message: 'Server error saving workout' });
  }
});

// Delete workout log
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const result = await models.Workout.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Workout not found or unauthorized' });
    }
    res.json({ message: 'Workout deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting workout' });
  }
});

// Get Personal Records (PRs) & Badge Unlocks
router.get('/prs', authMiddleware, async (req, res) => {
  try {
    const models = getModels();
    const workouts = await models.Workout.find({ userId: req.userId });
    
    // Group records by exercise
    const prs = {};
    let totalWorkouts = workouts.length;
    let bloodAndGutsUnlocked = false; // Set RPE to 10
    let maxWeightLifted = 0;

    workouts.forEach(w => {
      w.exercises.forEach(ex => {
        const name = ex.name;
        if (!prs[name]) {
          prs[name] = {
            heaviestWeight: 0,
            mostReps: 0,
            highestVolume: 0 // highest volume in a single session for this exercise
          };
        }

        let sessionVolume = 0;
        ex.sets.forEach(set => {
          if (set.done) {
            // Check heaviest weight
            if (set.weight > prs[name].heaviestWeight) {
              prs[name].heaviestWeight = set.weight;
            }
            if (set.weight > maxWeightLifted) {
              maxWeightLifted = set.weight;
            }

            // Check most reps
            if (set.reps > prs[name].mostReps) {
              prs[name].mostReps = set.reps;
            }

            // Accumulate volume
            sessionVolume += set.weight * set.reps;

            // Check RPE for Blood & Guts badge
            if (set.rpe === 10) {
              bloodAndGutsUnlocked = true;
            }
          }
        });

        if (sessionVolume > prs[name].highestVolume) {
          prs[name].highestVolume = sessionVolume;
        }
      });
    });

    // Determine badges
    const badges = [];
    
    // 1. 100kg Club
    if (maxWeightLifted >= 100) {
      badges.push({
        id: '100kg_club',
        name: '100kg Club',
        description: 'Benched, Squatted, or Deadlifted 100kg (225 lbs)+',
        icon: 'weight-100',
        unlocked: true
      });
    } else {
      badges.push({ id: '100kg_club', name: '100kg Club', description: 'Lift 100kg on any lift', icon: 'weight-100', unlocked: false });
    }

    // 2. 140kg Club
    if (maxWeightLifted >= 140) {
      badges.push({
        id: '140kg_club',
        name: '140kg Club',
        description: 'Benched, Squatted, or Deadlifted 140kg (315 lbs)+ (3 plates!)',
        icon: 'weight-140',
        unlocked: true
      });
    } else {
      badges.push({ id: '140kg_club', name: '140kg Club', description: 'Lift 140kg (3 plates!)', icon: 'weight-140', unlocked: false });
    }

    // 3. 180kg Club
    if (maxWeightLifted >= 180) {
      badges.push({
        id: '180kg_club',
        name: '180kg Club',
        description: 'Benched, Squatted, or Deadlifted 180kg (405 lbs)+ (4 plates!)',
        icon: 'weight-180',
        unlocked: true
      });
    } else {
      badges.push({ id: '180kg_club', name: '180kg Club', description: 'Lift 180kg (4 plates!)', icon: 'weight-180', unlocked: false });
    }

    // 4. Blood & Guts Badge
    badges.push({
      id: 'blood_and_guts',
      name: 'Blood & Guts',
      description: 'Took a working set to absolute failure (RPE 10)',
      icon: 'fire',
      unlocked: bloodAndGutsUnlocked
    });

    // 5. Iron Warrior
    badges.push({
      id: 'iron_warrior',
      name: 'Iron Warrior',
      description: 'Logged 10 or more hardcore training sessions',
      icon: 'shield',
      unlocked: totalWorkouts >= 10
    });

    // 6. First Rep (New PR)
    badges.push({
      id: 'first_rep',
      name: 'First Blood',
      description: 'Logged your very first workout in THE IRON LOG',
      icon: 'droplet',
      unlocked: totalWorkouts >= 1
    });

    res.json({ prs, badges });
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving PRs' });
  }
});

export default router;
