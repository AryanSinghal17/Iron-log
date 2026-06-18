import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import splitReducer from './slices/splitSlice';
import workoutReducer from './slices/workoutSlice';
import nutritionReducer from './slices/nutritionSlice';
import metricsReducer from './slices/metricsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    split: splitReducer,
    workout: workoutReducer,
    nutrition: nutritionReducer,
    metrics: metricsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
