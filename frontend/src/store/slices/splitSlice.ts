import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = 'http://localhost:5000/api';

export interface SplitDay {
  _id?: string;
  name: string;
  exercises: string[]; // Array of exercise names
}

export interface SplitState {
  id: string | null;
  days: SplitDay[];
  isLoading: boolean;
  error: string | null;
}

const initialState: SplitState = {
  id: null,
  days: [],
  isLoading: false,
  error: null,
};

export const fetchSplit = createAsyncThunk(
  'split/fetchSplit',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/splits`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch split');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const updateSplit = createAsyncThunk(
  'split/updateSplit',
  async (days: SplitDay[], { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/splits`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ days }),
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to update split');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const resetSplitToDefault = createAsyncThunk(
  'split/resetSplit',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/splits/reset`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to reset split');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

const splitSlice = createSlice({
  name: 'split',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Split
      .addCase(fetchSplit.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchSplit.fulfilled, (state, action) => {
        state.isLoading = false;
        state.id = action.payload._id;
        state.days = action.payload.days;
      })
      .addCase(fetchSplit.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update Split
      .addCase(updateSplit.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateSplit.fulfilled, (state, action) => {
        state.isLoading = false;
        state.days = action.payload.days;
      })
      .addCase(updateSplit.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Reset Split
      .addCase(resetSplitToDefault.fulfilled, (state, action) => {
        state.days = action.payload.days;
      });
  },
});

export default splitSlice.reducer;
