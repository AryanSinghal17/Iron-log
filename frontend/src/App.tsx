import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from './store';
import { fetchProfile } from './store/slices/authSlice';
import { fetchExercises, loadActiveWorkoutFromStorage, incrementActiveTimer } from './store/slices/workoutSlice';

// Components & Layout
import Layout from './components/Layout';

// Pages
import Hero from './pages/Hero';
import Dashboard from './pages/Dashboard';
import WorkoutSplit from './pages/WorkoutSplit';
import History from './pages/History';
import Library from './pages/Library';
import Nutrition from './pages/Nutrition';
import Metrics from './pages/Metrics';
import PRs from './pages/PRs';
import ActiveWorkout from './pages/ActiveWorkout';

// Private Route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, token, isLoading } = useSelector((state: RootState) => state.auth);
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-iron-950 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-t-gold-500 border-iron-800 rounded-full animate-spin"></div>
        <p className="mt-4 font-display text-gold-500 tracking-wider text-xl">LOADING SESSION...</p>
      </div>
    );
  }
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return <Layout>{children}</Layout>;
}

export default function App() {
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector((state: RootState) => state.auth.token);
  const activeWorkout = useSelector((state: RootState) => state.workout.activeWorkout);

  // Load user profile & exercises if token is present
  useEffect(() => {
    if (token) {
      dispatch(fetchProfile());
      dispatch(fetchExercises());
    }
  }, [token, dispatch]);

  // Load active workout session from storage on load
  useEffect(() => {
    dispatch(loadActiveWorkoutFromStorage());
  }, [dispatch]);

  useEffect(() => {
    let interval: any = null;
    if (activeWorkout.isActive) {
      interval = setInterval(() => {
        dispatch(incrementActiveTimer());
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeWorkout.isActive, dispatch]);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Hero />} />
        <Route path="/register" element={<Hero isRegister />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/splits"
          element={
            <ProtectedRoute>
              <WorkoutSplit />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <History />
            </ProtectedRoute>
          }
        />
        <Route
          path="/library"
          element={
            <ProtectedRoute>
              <Library />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nutrition"
          element={
            <ProtectedRoute>
              <Nutrition />
            </ProtectedRoute>
          }
        />
        <Route
          path="/metrics"
          element={
            <ProtectedRoute>
              <Metrics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prs"
          element={
            <ProtectedRoute>
              <PRs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/workout/active"
          element={
            <ProtectedRoute>
              <ActiveWorkout />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
