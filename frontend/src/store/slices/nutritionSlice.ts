import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = 'http://localhost:5000/api';

export interface NutritionLog {
  _id?: string;
  date: string; // YYYY-MM-DD
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number;
}

interface NutritionState {
  daily: NutritionLog;
  history: NutritionLog[];
  isLoading: boolean;
  error: string | null;
}

const getTodayString = () => new Date().toISOString().split('T')[0];

const initialDaily: NutritionLog = {
  date: getTodayString(),
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  water: 0
};

const initialState: NutritionState = {
  daily: initialDaily,
  history: [],
  isLoading: false,
  error: null,
};

export const fetchDailyNutrition = createAsyncThunk(
  'nutrition/fetchDaily',
  async (date: string, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/nutrition/${date}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch nutrition log');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const updateDailyNutrition = createAsyncThunk(
  'nutrition/updateDaily',
  async ({ date, fields }: { date: string; fields: Partial<NutritionLog> }, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/nutrition/${date}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(fields),
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to update nutrition log');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const fetchNutritionHistory = createAsyncThunk(
  'nutrition/fetchHistory',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/nutrition`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch nutrition history');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

const nutritionSlice = createSlice({
  name: 'nutrition',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Daily
      .addCase(fetchDailyNutrition.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchDailyNutrition.fulfilled, (state, action) => {
        state.isLoading = false;
        state.daily = action.payload;
      })
      .addCase(fetchDailyNutrition.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update Daily
      .addCase(updateDailyNutrition.fulfilled, (state, action) => {
        state.daily = action.payload;
        
        // Update item in history list if exists
        const idx = state.history.findIndex(h => h.date === action.payload.date);
        if (idx !== -1) {
          state.history[idx] = action.payload;
        } else {
          state.history.push(action.payload);
        }
      })
      // Fetch History
      .addCase(fetchNutritionHistory.fulfilled, (state, action) => {
        state.history = action.payload;
      });
  },
});

export default nutritionSlice.reducer;
