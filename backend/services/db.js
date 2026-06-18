import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define file path for local JSON DB fallback
const JSON_DB_DIR = path.join(__dirname, '..', 'data');
const JSON_DB_PATH = path.join(JSON_DB_DIR, 'db.json');

// Mongoose Schemas definitions
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  calorieTarget: { type: Number, default: 2500 },
  proteinTarget: { type: Number, default: 150 },
  weightTarget: { type: Number, default: 80 },
  weightUnit: { type: String, default: 'kg' },
  createdAt: { type: Date, default: Date.now }
});

const SetSchema = new mongoose.Schema({
  weight: { type: Number, required: true },
  reps: { type: Number, required: true },
  done: { type: Boolean, default: false },
  rpe: { type: Number, default: 8 },
  restTime: { type: Number, default: 90 } // seconds
});

const WorkoutExerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  sets: [SetSchema],
  notes: { type: String, default: '' }
});

const WorkoutSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  date: { type: Date, default: Date.now },
  duration: { type: Number, default: 0 }, // seconds
  notes: { type: String, default: '' },
  exercises: [WorkoutExerciseSchema]
});

const SplitDaySchema = new mongoose.Schema({
  name: { type: String, required: true },
  exercises: [{ type: String }] // Array of exercise names
});

const SplitSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  days: [SplitDaySchema],
  updatedAt: { type: Date, default: Date.now }
});

const BodyMetricSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  date: { type: Date, default: Date.now },
  weight: { type: Number, required: true },
  bodyFat: { type: Number, default: 0 },
  measurements: {
    waist: { type: Number, default: 0 },
    chest: { type: Number, default: 0 },
    arm: { type: Number, default: 0 },
    thigh: { type: Number, default: 0 }
  }
});

const NutritionLogSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
  water: { type: Number, default: 0 } // ml
});

const ProgressPhotoSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  date: { type: Date, default: Date.now },
  front: { type: String, default: '' }, // base64
  side: { type: String, default: '' }, // base64
  back: { type: String, default: '' }  // base64
});

const ExerciseSchema = new mongoose.Schema({
  userId: { type: String, default: null }, // null for default global exercises
  name: { type: String, required: true },
  category: { type: String, required: true },
  muscleWorked: { type: String, default: '' },
  instructions: [{ type: String }],
  notes: { type: String, default: '' },
  videoLink: { type: String, default: '' }
});

// JSON Database Helper
class LocalJSONDatabase {
  constructor() {
    this.init();
  }

  init() {
    if (!fs.existsSync(JSON_DB_DIR)) {
      fs.mkdirSync(JSON_DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(JSON_DB_PATH)) {
      fs.writeFileSync(JSON_DB_PATH, JSON.stringify({
        users: [],
        workouts: [],
        splits: [],
        bodyMetrics: [],
        nutritionLogs: [],
        progressPhotos: [],
        exercises: this.getDefaultExercises()
      }, null, 2));
    }
  }

  read() {
    this.init();
    try {
      const data = fs.readFileSync(JSON_DB_PATH, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      console.error('Error reading JSON DB, reinitializing...', err);
      this.init();
      return JSON.parse(fs.readFileSync(JSON_DB_PATH, 'utf8'));
    }
  }

  write(data) {
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2));
  }

  getDefaultExercises() {
    return [
      { _id: 'e1', userId: null, name: 'Bench Press', category: 'Chest', muscleWorked: 'Pectorals, Triceps, Shoulders', instructions: ['Lie flat on the bench.', 'Grip the bar wider than shoulder width.', 'Lower the bar to your chest.', 'Press the bar back up lock out.'], notes: 'Keep feet flat on the floor.', videoLink: 'https://www.youtube.com/watch?v=rT7DgCr-3pg' },
      { _id: 'e2', userId: null, name: 'Incline Dumbbell Press', category: 'Chest', muscleWorked: 'Upper Chest, Shoulders, Triceps', instructions: ['Sit on an incline bench.', 'Hold dumbbells at shoulder height.', 'Press dumbbells straight up.', 'Lower under control.'], notes: '30-45 degree incline.', videoLink: 'https://www.youtube.com/watch?v=8iPuoV8FclY' },
      { _id: 'e3', userId: null, name: 'Deadlift', category: 'Back', muscleWorked: 'Erector Spinae, Glutes, Hamstrings, Traps', instructions: ['Stand with feet hip-width apart.', 'Bend at hips and knees, grab bar.', 'Keep back straight, drive chest up.', 'Stand up by driving legs down and extending hips.'], notes: 'Keep the bar close to your body.', videoLink: 'https://www.youtube.com/watch?v=op9kVnSso6Q' },
      { _id: 'e4', userId: null, name: 'Barbell Row', category: 'Back', muscleWorked: 'Lats, Rhomboids, Rear Delts, Biceps', instructions: ['Hinge at hips with straight back.', 'Pull bar towards lower ribcage.', 'Squeeze shoulder blades.', 'Slowly lower bar.'], notes: 'Yates row uses an underhand grip.', videoLink: 'https://www.youtube.com/watch?v=G8l_8chR5BE' },
      { _id: 'e5', userId: null, name: 'Military Press', category: 'Shoulders', muscleWorked: 'Anterior Deltoids, Triceps', instructions: ['Stand with barbell at collarbone.', 'Press bar overhead until arms lock.', 'Keep core tight.', 'Lower bar back to chest.'], notes: 'Strict form, no leg drive.', videoLink: 'https://www.youtube.com/watch?v=2yjwXTZQDDI' },
      { _id: 'e6', userId: null, name: 'Lateral Raise', category: 'Shoulders', muscleWorked: 'Lateral Deltoids', instructions: ['Stand holding dumbbells at sides.', 'Raise arms outwards, slight elbow bend.', 'Raise until horizontal.', 'Slowly lower.'], notes: 'Lead with your elbows.', videoLink: 'https://www.youtube.com/watch?v=3VcKaX_yPUQ' },
      { _id: 'e7', userId: null, name: 'Barbell Squat', category: 'Legs', muscleWorked: 'Quadriceps, Glutes, Hamstrings', instructions: ['Rest bar on upper back.', 'Step back, feet shoulder-width.', 'Squat down by hinging hips and knees.', 'Drive up through heels.'], notes: 'Squat to parallel or below.', videoLink: 'https://www.youtube.com/watch?v=U1wOPgJIO6s' },
      { _id: 'e8', userId: null, name: 'Leg Press', category: 'Legs', muscleWorked: 'Quadriceps, Hamstrings, Glutes', instructions: ['Sit in press machine, feet on sled.', 'Unlock safety handles.', 'Lower sled towards chest.', 'Press sled back up.'], notes: 'Do not lock knees at the top.', videoLink: 'https://www.youtube.com/watch?v=qD9PJKuJzSM' },
      { _id: 'e9', userId: null, name: 'Dumbbell Bicep Curl', category: 'Biceps', muscleWorked: 'Biceps Brachii', instructions: ['Stand holding dumbbells, palms forward.', 'Curl weight up, rotating palms.', 'Squeeze biceps.', 'Lower under control.'], notes: 'Keep elbows tucked.', videoLink: 'https://www.youtube.com/watch?v=ykJmrZ5v0Oo' },
      { _id: 'e10', userId: null, name: 'Tricep Pushdown', category: 'Triceps', muscleWorked: 'Triceps Brachii', instructions: ['Stand in front of cable stack.', 'Grip bar/rope at chest height.', 'Push bar down extending arms.', 'Squeeze triceps at bottom.'], notes: 'Keep upper arms stationary.', videoLink: 'https://www.youtube.com/watch?v=2-LAMcpzODU' },
      { _id: 'e11', userId: null, name: 'Cable Crunch', category: 'Abs', muscleWorked: 'Rectus Abdominis', instructions: ['Kneel below cable pulley.', 'Hold rope attachment behind neck.', 'Flex spine, pulling elbows to thighs.', 'Squeeze abs, return slowly.'], notes: 'Don\'t pull with your arms, crunch with abs.', videoLink: 'https://www.youtube.com/watch?v=2fEXP0k225c' },
      { _id: 'e12', userId: null, name: 'Treadmill Run', category: 'Cardio', muscleWorked: 'Cardiovascular System', instructions: ['Start treadmill at slow pace.', 'Adjust speed and incline as needed.', 'Run/walk for desired duration.'], notes: 'Great for warm up or fat burn.', videoLink: '' }
    ];
  }
}

const localJsonDb = new LocalJSONDatabase();

// Factory function to mock mongoose model for JSON fallback
function makeMockModel(collectionName, defaultObj = {}) {
  return {
    find: async (query = {}) => {
      const db = localJsonDb.read();
      let list = db[collectionName] || [];
      return list.filter(item => {
        for (let key in query) {
          if (query[key] && typeof query[key] === 'object' && query[key].$or) {
            // Support simple $or
            return query[key].$or.some(subq => item[subq.key] === subq.val);
          }
          if (query[key] !== undefined && item[key] !== query[key]) {
            // handle string/date matching loosely
            if (item[key] instanceof Date || (typeof item[key] === 'string' && Date.parse(item[key]))) {
              if (new Date(item[key]).getTime() !== new Date(query[key]).getTime()) {
                return false;
              }
            } else {
              return false;
            }
          }
        }
        return true;
      });
    },

    findOne: async (query = {}) => {
      const db = localJsonDb.read();
      const list = db[collectionName] || [];
      return list.find(item => {
        for (let key in query) {
          if (item[key] !== query[key]) {
            return false;
          }
        }
        return true;
      }) || null;
    },

    findById: async (id) => {
      const db = localJsonDb.read();
      const list = db[collectionName] || [];
      return list.find(item => item._id === id) || null;
    },

    create: async (data) => {
      const db = localJsonDb.read();
      if (!db[collectionName]) db[collectionName] = [];
      const newDoc = {
        _id: 'local_' + Math.random().toString(36).substring(2, 11),
        ...defaultObj,
        ...data,
        createdAt: new Date().toISOString()
      };
      db[collectionName].push(newDoc);
      localJsonDb.write(db);
      return newDoc;
    },

    findByIdAndUpdate: async (id, update, options = {}) => {
      const db = localJsonDb.read();
      const list = db[collectionName] || [];
      const idx = list.findIndex(item => item._id === id);
      if (idx === -1) {
        if (options.upsert) {
          const newDoc = { _id: id, ...update };
          db[collectionName].push(newDoc);
          localJsonDb.write(db);
          return newDoc;
        }
        return null;
      }
      list[idx] = { ...list[idx], ...update, updatedAt: new Date().toISOString() };
      localJsonDb.write(db);
      return list[idx];
    },

    findOneAndUpdate: async (query, update, options = {}) => {
      const db = localJsonDb.read();
      const list = db[collectionName] || [];
      let idx = list.findIndex(item => {
        for (let key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });

      if (idx === -1) {
        if (options.upsert) {
          const newDoc = {
            _id: 'local_' + Math.random().toString(36).substring(2, 11),
            ...query,
            ...update,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          db[collectionName].push(newDoc);
          localJsonDb.write(db);
          return newDoc;
        }
        return null;
      }

      list[idx] = { ...list[idx], ...update, updatedAt: new Date().toISOString() };
      localJsonDb.write(db);
      return list[idx];
    },

    updateOne: async (query, update) => {
      const db = localJsonDb.read();
      const list = db[collectionName] || [];
      const item = list.find(item => {
        for (let key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
      if (item) {
        Object.assign(item, update);
        localJsonDb.write(db);
        return { modifiedCount: 1 };
      }
      return { modifiedCount: 0 };
    },

    deleteOne: async (query) => {
      const db = localJsonDb.read();
      const list = db[collectionName] || [];
      const originalLength = list.length;
      const newList = list.filter(item => {
        for (let key in query) {
          if (item[key] !== query[key]) return true;
        }
        return false;
      });
      db[collectionName] = newList;
      localJsonDb.write(db);
      return { deletedCount: originalLength - newList.length };
    }
  };
}

// Instantiate fallback DB models
const fallbackDb = {
  User: makeMockModel('users', { calorieTarget: 2500, proteinTarget: 150, weightTarget: 80, weightUnit: 'kg' }),
  Workout: makeMockModel('workouts', { duration: 0, notes: '', exercises: [] }),
  Split: makeMockModel('splits', { days: [] }),
  BodyMetric: makeMockModel('bodyMetrics', { bodyFat: 0, measurements: { waist: 0, chest: 0, arm: 0, thigh: 0 } }),
  NutritionLog: makeMockModel('nutritionLogs', { calories: 0, protein: 0, carbs: 0, fat: 0, water: 0 }),
  ProgressPhoto: makeMockModel('progressPhotos', { front: '', side: '', back: '' }),
  Exercise: makeMockModel('exercises')
};

// Export active DB connection and models
let activeDb = fallbackDb;
let isMongooseConnected = false;

export async function connectDB(mongoUri) {
  try {
    console.log('[DATABASE] Connecting to MongoDB...');
    mongoose.set('strictQuery', false);
    
    // Connect with a 3-second timeout so it doesn't hang if Mongo isn't running
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000
    });
    
    console.log('[DATABASE] MongoDB connected successfully.');
    isMongooseConnected = true;
    
    // Register Mongoose models
    activeDb = {
      User: mongoose.model('User', UserSchema),
      Workout: mongoose.model('Workout', WorkoutSchema),
      Split: mongoose.model('Split', SplitSchema),
      BodyMetric: mongoose.model('BodyMetric', BodyMetricSchema),
      NutritionLog: mongoose.model('NutritionLog', NutritionLogSchema),
      ProgressPhoto: mongoose.model('ProgressPhoto', ProgressPhotoSchema),
      Exercise: mongoose.model('Exercise', ExerciseSchema)
    };
    
    // Seed default exercises into MongoDB if empty
    const ExerciseModel = activeDb.Exercise;
    const count = await ExerciseModel.countDocuments();
    if (count === 0) {
      console.log('[DATABASE] Seeding default exercises in MongoDB...');
      const defaultList = localJsonDb.getDefaultExercises().map(e => {
        const { _id, ...rest } = e;
        return rest;
      });
      await ExerciseModel.insertMany(defaultList);
      console.log('[DATABASE] Default exercises seeded.');
    }
    
  } catch (err) {
    console.error('[DATABASE] MongoDB connection error:', err.message);
    console.log('[DATABASE] Falling back to Local JSON database:', JSON_DB_PATH);
    activeDb = fallbackDb;
    isMongooseConnected = false;
  }
}

export function getModels() {
  return activeDb;
}

export function isUsingFallback() {
  return !isMongooseConnected;
}
