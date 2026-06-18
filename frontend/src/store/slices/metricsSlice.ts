import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = 'http://localhost:5000/api';

export interface Measurements {
  waist: number;
  chest: number;
  arm: number;
  thigh: number;
}

export interface BodyMetric {
  _id?: string;
  date: string;
  weight: number;
  bodyFat: number;
  measurements: Measurements;
}

export interface ProgressPhoto {
  _id?: string;
  date: string;
  front: string; // base64
  side: string;  // base64
  back: string;  // base64
}

interface MetricsState {
  metrics: BodyMetric[];
  photos: ProgressPhoto[];
  isLoading: boolean;
  error: string | null;
}

const initialState: MetricsState = {
  metrics: [],
  photos: [],
  isLoading: false,
  error: null
};

// Async Thunks
export const fetchMetrics = createAsyncThunk(
  'metrics/fetchMetrics',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/metrics`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch body metrics');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const saveMetric = createAsyncThunk(
  'metrics/saveMetric',
  async (metricData: Partial<BodyMetric>, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/metrics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(metricData),
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to save body metrics');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const deleteMetric = createAsyncThunk(
  'metrics/deleteMetric',
  async (id: string, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/metrics/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to delete body metric');
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const fetchPhotos = createAsyncThunk(
  'metrics/fetchPhotos',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/photos`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to fetch progress photos');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const savePhotoEntry = createAsyncThunk(
  'metrics/savePhoto',
  async (photoData: Partial<ProgressPhoto>, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/photos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(photoData),
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to save progress photos');
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

export const deletePhotoEntry = createAsyncThunk(
  'metrics/deletePhoto',
  async (id: string, { getState, rejectWithValue }) => {
    const state = getState() as any;
    const token = state.auth.token;
    try {
      const response = await fetch(`${API_URL}/photos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) return rejectWithValue(data.message || 'Failed to delete progress photos');
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Server connection error');
    }
  }
);

const metricsSlice = createSlice({
  name: 'metrics',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Metrics
      .addCase(fetchMetrics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMetrics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.metrics = action.payload;
      })
      .addCase(fetchMetrics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Save Metric
      .addCase(saveMetric.fulfilled, (state, action) => {
        state.metrics.push(action.payload);
        state.metrics.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      })
      // Delete Metric
      .addCase(deleteMetric.fulfilled, (state, action) => {
        state.metrics = state.metrics.filter(m => m._id !== action.payload);
      })
      // Fetch Photos
      .addCase(fetchPhotos.fulfilled, (state, action) => {
        state.photos = action.payload;
      })
      // Save Photo
      .addCase(savePhotoEntry.fulfilled, (state, action) => {
        state.photos.unshift(action.payload);
      })
      // Delete Photo
      .addCase(deletePhotoEntry.fulfilled, (state, action) => {
        state.photos = state.photos.filter(p => p._id !== action.payload);
      });
  }
});

export default metricsSlice.reducer;
