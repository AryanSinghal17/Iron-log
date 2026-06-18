import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

const API_URL = 'http://localhost:5000/api';

export interface Set {
  _id?: string;
  weight: number;
  reps: number;
  done: boolean;
  rpe: number;
  restTime: number; // seconds
}

export interface WorkoutExercise {
  name: string;
  category: string;
  sets: Set[];
  notes: string;
}

export interface Workout {
  _id?: string;
  name: string;
  date: string;
  duration: number; // seconds
  notes: string;
  exercises: WorkoutExercise[];
}

export interface LibraryExercise {
  _id?: string;
  name: string;
  category: string;
  muscleWorked: string;
  instructions: string[];
  notes: string;
  videoLink: string;
  userId: string | null;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

interface ActiveWorkoutState {
  name: string;
  notes: string;
  duration: number;
  exercises: WorkoutExercise[];
  isActive: boolean;
}

interface WorkoutState {
  history: Workout[];
  activeWorkout: ActiveWorkoutState;
  library: LibraryExercise[];
  prs: Record<string, { heaviestWeight: number; mostReps: number; highestVolume: number }>;
  badges: Badge[];
  isLoading: boolean;
  error: string | null;
}

const initialActiveWorkout: ActiveWorkoutState = {
  name: '',
  notes: '',
  duration: 0,
  exercises: [],
  isActive: false
};

const initialState: WorkoutState = {
  history: [],
  activeWorkout: initialActiveWorkout,
  library: [],
  prs: {},
  badges: [],
  isLoading: false,
  error: null,
};

// Async Thunks
export const fetchWorkouts = createAsyncThunk(
  'workout/fetchWorkouts',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/workouts`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch workouts');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const saveWorkout = createAsyncThunk(
  'workout/saveWorkout',
  async (workoutData: Workout, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/workouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(workoutData),
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to save workout');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const deleteWorkout = createAsyncThunk(
  'workout/deleteWorkout',
  async (id: string, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/workouts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to delete workout');
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const fetchExercises = createAsyncThunk(
  'workout/fetchExercises',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/exercises`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch exercise library');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const createCustomExercise = createAsyncThunk(
  'workout/createCustomExercise',
  async (exData: Partial<LibraryExercise>, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/exercises`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(exData),
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to create exercise');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const deleteCustomExercise = createAsyncThunk(
  'workout/deleteCustomExercise',
  async (id: string, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/exercises/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to delete exercise');
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const fetchPrs = createAsyncThunk(
  'workout/fetchPrs',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/workouts/prs`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch PRs');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

const workoutSlice = createSlice({
  name: 'workout',
  initialState,
  reducers: {
    // Active Workout Controls
    startWorkout(state, action: PayloadAction<{ name: string; exercises: string[] }>) {
      const { name, exercises } = action.payload;
      state.activeWorkout = {
        name,
        notes: '',
        duration: 0,
        isActive: true,
        exercises: exercises.map(exName => {
          const matched = state.library.find(l => l.name.toLowerCase() === exName.toLowerCase());
          const category = matched ? matched.category : 'Chest';
          
          // Pre-populate with standard starting sets
          return {
            name: exName,
            category,
            notes: '',
            sets: [
              { weight: 60, reps: 8, done: false, rpe: 8, restTime: 90 },
              { weight: 60, reps: 8, done: false, rpe: 8, restTime: 90 }
            ]
          };
        })
      };
      // Save in localStorage for offline recovery
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    },

    loadActiveWorkoutFromStorage(state) {
      const stored = localStorage.getItem('activeWorkout');
      if (stored) {
        try {
          state.activeWorkout = JSON.parse(stored);
        } catch (e) {
          localStorage.removeItem('activeWorkout');
        }
      }
    },

    cancelActiveWorkout(state) {
      state.activeWorkout = initialActiveWorkout;
      localStorage.removeItem('activeWorkout');
    },

    incrementActiveTimer(state) {
      if (state.activeWorkout.isActive) {
        state.activeWorkout.duration += 1;
        // Keep updated in storage
        localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
      }
    },

    updateActiveWorkoutNotes(state, action: PayloadAction<string>) {
      state.activeWorkout.notes = action.payload;
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    },

    addExerciseToActiveWorkout(state, action: PayloadAction<{ name: string; category: string }>) {
      state.activeWorkout.exercises.push({
        name: action.payload.name,
        category: action.payload.category,
        notes: '',
        sets: [{ weight: 60, reps: 8, done: false, rpe: 8, restTime: 90 }]
      });
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    },

    removeExerciseFromActiveWorkout(state, action: PayloadAction<number>) {
      state.activeWorkout.exercises.splice(action.payload, 1);
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    },

    moveExerciseInActiveWorkout(state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) {
      const { fromIndex, toIndex } = action.payload;
      if (toIndex < 0 || toIndex >= state.activeWorkout.exercises.length) return;
      const [moved] = state.activeWorkout.exercises.splice(fromIndex, 1);
      state.activeWorkout.exercises.splice(toIndex, 0, moved);
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    },

    addActiveSet(state, action: PayloadAction<number>) {
      const exIdx = action.payload;
      const sets = state.activeWorkout.exercises[exIdx].sets;
      const lastSet = sets[sets.length - 1] || { weight: 60, reps: 8, rpe: 8, restTime: 90 };
      sets.push({
        weight: lastSet.weight,
        reps: lastSet.reps,
        done: false,
        rpe: lastSet.rpe,
        restTime: lastSet.restTime
      });
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    },

    removeActiveSet(state, action: PayloadAction<{ exIndex: number; setIndex: number }>) {
      const { exIndex, setIndex } = action.payload;
      state.activeWorkout.exercises[exIndex].sets.splice(setIndex, 1);
      if (state.activeWorkout.exercises[exIndex].sets.length === 0) {
        state.activeWorkout.exercises[exIndex].sets.push({ weight: 60, reps: 8, done: false, rpe: 8, restTime: 90 });
      }
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    },

    updateActiveSet(state, action: PayloadAction<{ exIndex: number; setIndex: number; fields: Partial<Set> }>) {
      const { exIndex, setIndex, fields } = action.payload;
      const set = state.activeWorkout.exercises[exIndex].sets[setIndex];
      if (set) {
        Object.assign(set, fields);
      }
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    },

    updateActiveExerciseNotes(state, action: PayloadAction<{ exIndex: number; notes: string }>) {
      const { exIndex, notes } = action.payload;
      state.activeWorkout.exercises[exIndex].notes = notes;
      localStorage.setItem('activeWorkout', JSON.stringify(state.activeWorkout));
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Workouts
      .addCase(fetchWorkouts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchWorkouts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.history = action.payload;
      })
      .addCase(fetchWorkouts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Save Workout
      .addCase(saveWorkout.fulfilled, (state, action) => {
        state.history.unshift(action.payload);
        state.activeWorkout = initialActiveWorkout;
        localStorage.removeItem('activeWorkout');
      })
      // Delete Workout
      .addCase(deleteWorkout.fulfilled, (state, action) => {
        state.history = state.history.filter(w => w._id !== action.payload);
      })
      // Fetch Exercises
      .addCase(fetchExercises.fulfilled, (state, action) => {
        state.library = action.payload;
      })
      // Create Custom Exercise
      .addCase(createCustomExercise.fulfilled, (state, action) => {
        state.library.push(action.payload);
      })
      // Delete Custom Exercise
      .addCase(deleteCustomExercise.fulfilled, (state, action) => {
        state.library = state.library.filter(ex => ex._id !== action.payload);
      })
      // Fetch PRs
      .addCase(fetchPrs.fulfilled, (state, action) => {
        state.prs = action.payload.prs;
        state.badges = action.payload.badges;
      });
  },
});

export const {
  startWorkout,
  loadActiveWorkoutFromStorage,
  cancelActiveWorkout,
  incrementActiveTimer,
  updateActiveWorkoutNotes,
  addExerciseToActiveWorkout,
  removeExerciseFromActiveWorkout,
  moveExerciseInActiveWorkout,
  addActiveSet,
  removeActiveSet,
  updateActiveSet,
  updateActiveExerciseNotes
} = workoutSlice.actions;

export default workoutSlice.reducer;
