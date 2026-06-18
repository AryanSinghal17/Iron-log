import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { fetchSplit } from '../store/slices/splitSlice';
import { fetchWorkouts, startWorkout } from '../store/slices/workoutSlice';
import { fetchDailyNutrition, updateDailyNutrition } from '../store/slices/nutritionSlice';
import { fetchMetrics } from '../store/slices/metricsSlice';
import { 
  Play, 
  Dumbbell, 
  Flame, 
  Apple, 
  Droplet, 
  Scale, 
  Award, 
  Plus, 
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function Dashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const user = useSelector((state: RootState) => state.auth.user);
  const split = useSelector((state: RootState) => state.split);
  const workouts = useSelector((state: RootState) => state.workout.history);
  const activeWorkout = useSelector((state: RootState) => state.workout.activeWorkout);
  const nutrition = useSelector((state: RootState) => state.nutrition);
  const metrics = useSelector((state: RootState) => state.metrics.metrics);

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [isLaunchModalOpen, setIsLaunchModalOpen] = useState(false);

  const quotes = [
    "Progressive Overload is King.",
    "Train Hard, Recover Harder.",
    "Blood & Guts.",
    "No Excuses. Only Iron.",
    "One More Rep. Take it to Failure.",
    "The worst thing you can be is average.",
    "There are no shortcuts. The only way is hard work.",
    "Intensity is the key to growth."
  ];

  // Rotate quotes every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIdx(prev => (prev + 1) % quotes.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    dispatch(fetchSplit());
    dispatch(fetchWorkouts());
    dispatch(fetchMetrics());
    
    const todayStr = new Date().toISOString().split('T')[0];
    dispatch(fetchDailyNutrition(todayStr));
  }, [dispatch]);

  // Quick Action: Launch workout
  const handleStartWorkout = (dayName: string, exercises: string[]) => {
    dispatch(startWorkout({ name: dayName, exercises }));
    setIsLaunchModalOpen(false);
    navigate('/workout/active');
  };

  // Quick Action: Add Water
  const handleQuickAddWater = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const currentWater = nutrition.daily.water || 0;
    dispatch(updateDailyNutrition({
      date: todayStr,
      fields: { water: currentWater + 250 }
    }));
  };

  // Quick Action: Add Macros
  const handleQuickAddProtein = (amount: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const currentProtein = nutrition.daily.protein || 0;
    const currentCalories = nutrition.daily.calories || 0;
    dispatch(updateDailyNutrition({
      date: todayStr,
      fields: { 
        protein: currentProtein + amount,
        calories: currentCalories + (amount * 4) // rough estimate
      }
    }));
  };

  const getLatestWeight = () => {
    if (metrics.length === 0) return null;
    return metrics[metrics.length - 1].weight;
  };

  // Helper values
  const latestWeight = getLatestWeight();
  const calTarget = user?.calorieTarget || 2500;
  const proTarget = user?.proteinTarget || 150;
  const calPercent = Math.min(Math.round(((nutrition.daily.calories || 0) / calTarget) * 100), 100);
  const proPercent = Math.min(Math.round(((nutrition.daily.protein || 0) / proTarget) * 100), 100);

  // Format active workout seconds -> HH:MM:SS
  const formatWorkoutTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs > 0 ? hrs + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-6 select-none">
      
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-iron-850 pb-5">
        <div>
          <h1 className="text-4xl md:text-5xl font-display text-white tracking-wider">LIFTER OVERVIEW</h1>
          <p className="text-xs text-iron-500 uppercase font-bold tracking-widest mt-1">
            Welcome back, Warrior. Today is {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        </div>
        
        {/* Quick Launch Buttons */}
        <div>
          {activeWorkout.isActive ? (
            <Link
              to="/workout/active"
              className="btn-red flex items-center gap-2 text-base px-6 py-3"
            >
              <Flame className="w-5 h-5 animate-pulse" />
              <span>RESUME ACTIVE WORKOUT ({formatWorkoutTime(activeWorkout.duration)})</span>
            </Link>
          ) : (
            <button
              onClick={() => setIsLaunchModalOpen(true)}
              className="btn-gold flex items-center gap-2 text-base px-6 py-3"
            >
              <Play className="w-5 h-5 fill-iron-950" />
              <span>START TRAINING SESSION</span>
            </button>
          )}
        </div>
      </div>

      {/* MOTIVATIONAL BANNER */}
      <div className="bg-iron-900 border-2 border-gold-500 p-5 md:p-6 text-center shadow-[0_0_15px_rgba(234,179,8,0.08)] relative overflow-hidden">
        {/* Accent graphics */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-gold-500" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-gold-500" />
        <p className="text-[10px] text-gold-500 tracking-widest font-bold uppercase mb-1">DORIAN YATES PHILOSOPHY</p>
        <h2 className="text-3xl md:text-4xl font-display text-white tracking-widest uppercase py-1 select-text transition-all duration-300">
          "{quotes[quoteIdx]}"
        </h2>
      </div>

      {/* GRID STATS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* STAT 1: Calories target */}
        <div className="industrial-panel p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">CALORIES LOGGED</span>
            <span className="text-3xl font-display text-white mt-1">{nutrition.daily.calories || 0} / {calTarget} kcal</span>
            <div className="w-full bg-iron-850 h-2 mt-3 rounded-full overflow-hidden border border-iron-800">
              <div className="bg-gold-500 h-full rounded-full" style={{ width: `${calPercent}%` }} />
            </div>
          </div>
          <Flame className="text-gold-500 w-10 h-10 shrink-0 opacity-80" />
        </div>

        {/* STAT 2: Protein target */}
        <div className="industrial-panel p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">PROTEIN INTAKE</span>
            <span className="text-3xl font-display text-white mt-1">{nutrition.daily.protein || 0}g / {proTarget}g</span>
            <div className="w-full bg-iron-850 h-2 mt-3 rounded-full overflow-hidden border border-iron-800">
              <div className="bg-blood-500 h-full rounded-full" style={{ width: `${proPercent}%` }} />
            </div>
          </div>
          <Apple className="text-blood-500 w-10 h-10 shrink-0 opacity-80" />
        </div>

        {/* STAT 3: Latest Weight vs Goal */}
        <div className="industrial-panel p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">BODY WEIGHT</span>
            <span className="text-3xl font-display text-white mt-1">
              {latestWeight ? `${latestWeight}${user?.weightUnit || 'kg'}` : 'No Log'}
            </span>
            <span className="text-xs text-iron-400 mt-2 font-semibold">
              Goal Target: {user?.weightTarget || 80}{user?.weightUnit || 'kg'}
            </span>
          </div>
          <Scale className="text-iron-400 w-10 h-10 shrink-0 opacity-80" />
        </div>

        {/* STAT 4: Workouts completed */}
        <div className="industrial-panel p-5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">TOTAL SESSIONS</span>
            <span className="text-3xl font-display text-white mt-1">{workouts.length} Workouts</span>
            <span className="text-xs text-gold-500 mt-2 font-bold uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={12} /> Unlocked Badges!
            </span>
          </div>
          <Award className="text-gold-500 w-10 h-10 shrink-0 opacity-80" />
        </div>

      </div>

      {/* DETAILED LOGGERS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT CARD: Quick Log Panel (Nutrition & Hydration) */}
        <div className="lg:col-span-7 industrial-panel p-6 flex flex-col gap-5">
          <div className="border-b border-iron-850 pb-3 flex items-center justify-between">
            <h3 className="text-2xl font-display text-white tracking-wide">QUICK INTAKE LOGGER</h3>
            <Link to="/nutrition" className="text-xs font-display text-gold-500 uppercase tracking-widest hover:underline flex items-center gap-1">
              Full Kitchen <ChevronRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Quick Water Adder */}
            <div className="bg-iron-950 p-4 border border-iron-850 flex flex-col justify-between h-40">
              <div>
                <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">HYDRATION LEVEL</span>
                <p className="text-3xl font-display text-white mt-1">{nutrition.daily.water || 0} ml</p>
                <p className="text-xs text-iron-400 mt-1">Target is 3000ml+</p>
              </div>
              <button
                onClick={handleQuickAddWater}
                className="btn-iron py-2 flex items-center justify-center gap-2 border border-iron-850 text-sm hover:border-gold-500 text-gold-500"
              >
                <Droplet size={14} className="fill-gold-500" />
                <span>DRINK 250ML (+1 CUP)</span>
              </button>
            </div>

            {/* Quick Protein Adder */}
            <div className="bg-iron-950 p-4 border border-iron-850 flex flex-col justify-between h-40">
              <div>
                <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">QUICK PROTEIN BOOSTER</span>
                <p className="text-3xl font-display text-white mt-1">+{proTarget - (nutrition.daily.protein || 0)}g Left</p>
                <p className="text-xs text-iron-400 mt-1">Fuel protein synthesis</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleQuickAddProtein(10)}
                  className="btn-iron flex-1 py-2 text-xs border border-iron-800 text-gold-500"
                >
                  +10G
                </button>
                <button
                  onClick={() => handleQuickAddProtein(25)}
                  className="btn-iron flex-1 py-2 text-xs border border-iron-800 text-gold-500"
                >
                  +25G (Shake)
                </button>
                <button
                  onClick={() => handleQuickAddProtein(40)}
                  className="btn-iron flex-1 py-2 text-xs border border-iron-800 text-gold-500"
                >
                  +40G (Steak)
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT CARD: Recent Hardcore Workouts */}
        <div className="lg:col-span-5 industrial-panel p-6 flex flex-col gap-4">
          <div className="border-b border-iron-850 pb-3 flex items-center justify-between">
            <h3 className="text-2xl font-display text-white tracking-wide font-semibold">RECENT HISTORY</h3>
            <Link to="/history" className="text-xs font-display text-gold-500 uppercase tracking-widest hover:underline flex items-center gap-1">
              All Logs <ChevronRight size={14} />
            </Link>
          </div>

          <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto pr-1">
            {workouts.length === 0 ? (
              <div className="text-center py-12 text-iron-500 text-sm italic">
                No training logs recorded yet.<br/>
                Shed some blood & guts today!
              </div>
            ) : (
              workouts.slice(0, 4).map((w, idx) => (
                <div key={w._id || idx} className="bg-iron-950 p-3.5 border border-iron-850 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-display text-lg text-white leading-none tracking-wide">{w.name}</span>
                    <span className="text-[10px] text-iron-500 uppercase font-bold mt-1.5">
                      {new Date(w.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} • {Math.round(w.duration / 60)} mins
                    </span>
                  </div>
                  <span className="text-xs bg-gold-500/10 text-gold-500 font-bold border border-gold-500/20 px-2 py-1 uppercase tracking-widest font-display">
                    {w.exercises.length} Exercises
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* TRAINING SPLIT LAUNCHER MODAL DIALOG */}
      {isLaunchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="industrial-panel-accent-gold w-full max-w-lg p-6 flex flex-col bg-iron-900 rounded-lg">
            
            <div className="flex items-center justify-between border-b border-iron-800 pb-3 mb-4">
              <h3 className="text-2xl font-display text-gold-500 tracking-wide">CHOOSE WORKOUT SPLIT DAY</h3>
              <button onClick={() => setIsLaunchModalOpen(false)} className="text-iron-400 hover:text-white font-bold text-lg">✕</button>
            </div>

            <p className="text-xs text-iron-400 mb-4 uppercase tracking-widest font-bold">
              Select one of your pre-configured workout days to begin tracking sets.
            </p>

            <div className="flex flex-col gap-2.5 max-h-[320px] overflow-y-auto pr-1 mb-5">
              {split.days.map((day, idx) => (
                <button
                  key={day._id || idx}
                  onClick={() => handleStartWorkout(day.name, day.exercises)}
                  className="bg-iron-950 hover:bg-iron-850 p-4 border border-iron-850 hover:border-gold-500 transition-colors flex items-center justify-between text-left group"
                >
                  <div className="flex flex-col">
                    <span className="font-display text-xl text-white group-hover:text-gold-500 transition-colors tracking-wide">{day.name}</span>
                    <span className="text-xs text-iron-500 mt-1 uppercase tracking-wider truncate max-w-xs">
                      {day.exercises.length > 0 ? day.exercises.join(', ') : 'No exercises set'}
                    </span>
                  </div>
                  <Play className="text-iron-500 group-hover:text-gold-500 w-5 h-5 fill-transparent group-hover:fill-gold-500 transition-colors" />
                </button>
              ))}

              {/* Start Empty Split Option */}
              <button
                onClick={() => handleStartWorkout('Custom Session', [])}
                className="bg-iron-900 hover:bg-iron-850 p-4 border border-dashed border-iron-700 hover:border-gold-500 transition-colors flex items-center justify-between text-left group"
              >
                <div className="flex flex-col">
                  <span className="font-display text-xl text-iron-400 group-hover:text-gold-500 transition-colors tracking-wide">Empty Custom Session</span>
                  <span className="text-xs text-iron-500 mt-1 uppercase tracking-wider">Start with zero exercises, add on the fly</span>
                </div>
                <Plus className="text-iron-500 group-hover:text-gold-500 w-5 h-5 transition-colors" />
              </button>
            </div>

            <button
              onClick={() => setIsLaunchModalOpen(false)}
              className="btn-iron py-2.5 text-base border-iron-800 text-iron-400 hover:text-white"
            >
              CANCEL
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
