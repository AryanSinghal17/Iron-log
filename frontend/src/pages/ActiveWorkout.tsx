import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { useTimer } from '../context/TimerContext';
import {
  addActiveSet,
  removeActiveSet,
  updateActiveSet,
  addExerciseToActiveWorkout,
  removeExerciseFromActiveWorkout,
  moveExerciseInActiveWorkout,
  updateActiveWorkoutNotes,
  updateActiveExerciseNotes,
  cancelActiveWorkout,
  saveWorkout
} from '../store/slices/workoutSlice';
import { 
  Play, 
  Trash2, 
  Plus, 
  Check, 
  X, 
  ChevronUp, 
  ChevronDown, 
  Clock, 
  MessageSquare,
  Search,
  BookOpen
} from 'lucide-react';

export default function ActiveWorkout() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const activeWorkout = useSelector((state: RootState) => state.workout.activeWorkout);
  const library = useSelector((state: RootState) => state.workout.library);
  
  const { startRest, isRestActive, cancelRest } = useTimer();

  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  if (!activeWorkout.isActive) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 text-center select-none">
        <DumbbellIcon className="w-16 h-16 text-iron-700 animate-bounce mb-4" />
        <h2 className="text-3xl font-display text-iron-400 tracking-wide">NO ACTIVE SESSION</h2>
        <p className="text-sm text-iron-500 font-semibold max-w-sm mt-2">
          Start a new training session from the dashboard or select a workout split day.
        </p>
        <button
          onClick={() => navigate('/')}
          className="btn-gold mt-6 text-sm px-6 py-2.5"
        >
          GO TO DASHBOARD
        </button>
      </div>
    );
  }

  // Format session stopwatch seconds -> HH:MM:SS
  const formatWorkoutTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs > 0 ? hrs + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Set done state toggle & trigger rest timer
  const handleToggleSetDone = (exIndex: number, setIndex: number, currentDone: boolean, restTime: number) => {
    const nextDone = !currentDone;
    dispatch(updateActiveSet({ exIndex, setIndex, fields: { done: nextDone } }));
    
    if (nextDone) {
      // Trigger rest timer
      startRest(restTime || 90);
    }
  };

  // Add exercise to active log
  const handleAddExercise = (name: string, category: string) => {
    dispatch(addExerciseToActiveWorkout({ name, category }));
    setIsSelectorOpen(false);
    setSearchQuery('');
  };

  // Save Workout to database
  const handleFinishWorkout = () => {
    // Validate: has at least one set marked as done
    const hasDoneSets = activeWorkout.exercises.some(ex => ex.sets.some(s => s.done));
    if (!hasDoneSets) {
      alert("You must complete at least one set (check the checkmark) before finishing the workout!");
      return;
    }

    if (window.confirm("Complete this workout and record logs?")) {
      const workoutLog = {
        name: activeWorkout.name || 'Custom Session',
        date: new Date().toISOString(),
        duration: activeWorkout.duration,
        notes: activeWorkout.notes,
        exercises: activeWorkout.exercises.map(ex => ({
          name: ex.name,
          category: ex.category,
          notes: ex.notes,
          sets: ex.sets.filter(s => s.done) // save only completed sets!
        }))
      };

      dispatch(saveWorkout(workoutLog)).then(() => {
        // Redirection handled by extraReducers resetting workout log, but we route to history
        navigate('/history');
      });
    }
  };

  // Cancel workout log
  const handleCancelWorkout = () => {
    if (window.confirm("Are you sure you want to discard this active workout? All progress will be lost!")) {
      dispatch(cancelActiveWorkout());
      navigate('/');
    }
  };

  // Unique categories of exercises in library
  const categories = ['All', ...new Set(library.map(ex => ex.category))];

  const filteredLibrary = library.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || ex.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6 select-none relative pb-12">
      
      {/* HEADER CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-iron-850 pb-5">
        <div>
          <span className="badge-magazine-gold text-xs">BLOOD & GUTS PROTOCOL</span>
          <h1 className="text-4xl md:text-5xl font-display text-white tracking-wider mt-2">
            {activeWorkout.name || 'CUSTOM TRAINING SESSION'}
          </h1>
        </div>

        {/* Stopwatch & Action Buttons */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-iron-900 border border-iron-800 p-2.5 px-4 rounded">
            <Clock className="text-gold-500 w-5 h-5 animate-pulse" />
            <span className="font-mono text-xl text-iron-100 font-bold">
              {formatWorkoutTime(activeWorkout.duration)}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCancelWorkout}
              className="btn-iron border-iron-800 text-sm hover:border-blood-700 text-blood-500 hover:bg-blood-950/20"
            >
              DISCARD
            </button>
            <button
              onClick={handleFinishWorkout}
              className="btn-red text-sm"
            >
              FINISH SESSION
            </button>
          </div>
        </div>
      </div>

      {/* SESSION NOTES */}
      <div className="industrial-panel p-4 flex flex-col gap-2">
        <label className="text-[10px] text-iron-500 font-bold uppercase tracking-widest flex items-center gap-1">
          <MessageSquare size={12} /> SESSION NOTE / GOAL
        </label>
        <textarea
          value={activeWorkout.notes}
          onChange={(e) => dispatch(updateActiveWorkoutNotes(e.target.value))}
          placeholder="e.g. Focus on deep contraction, Yates rows, push to failure on last set..."
          className="bg-iron-950 border border-iron-850 rounded p-2 text-sm text-iron-100 placeholder-iron-600 outline-none focus:border-gold-500 min-h-[50px] resize-none font-sans"
        />
      </div>

      {/* EXERCISES LOG LIST */}
      <div className="flex flex-col gap-6">
        {activeWorkout.exercises.map((ex, exIdx) => (
          <div key={exIdx} className="industrial-panel p-5 flex flex-col gap-4">
            
            {/* Exercise Header (Name, Category, Actions) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-iron-850 pb-3 gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-gold-500/10 text-gold-500 border border-gold-500/20 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  {exIdx + 1}
                </span>
                <div>
                  <h3 className="text-2xl font-display text-white tracking-wide leading-none">{ex.name}</h3>
                  <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest mt-1.5 block">{ex.category}</span>
                </div>
              </div>

              {/* Order / Reorder arrow buttons */}
              <div className="flex items-center gap-1 text-xs shrink-0 self-end sm:self-center">
                <button
                  onClick={() => dispatch(moveExerciseInActiveWorkout({ fromIndex: exIdx, toIndex: exIdx - 1 }))}
                  disabled={exIdx === 0}
                  className="text-iron-500 hover:text-gold-500 disabled:opacity-20 disabled:hover:text-iron-500 p-1"
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  onClick={() => dispatch(moveExerciseInActiveWorkout({ fromIndex: exIdx, toIndex: exIdx + 1 }))}
                  disabled={exIdx === activeWorkout.exercises.length - 1}
                  className="text-iron-500 hover:text-gold-500 disabled:opacity-20 disabled:hover:text-iron-500 p-1"
                >
                  <ChevronDown size={16} />
                </button>
                <div className="w-[1px] h-4 bg-iron-800 mx-1" />
                <button
                  onClick={() => dispatch(removeExerciseFromActiveWorkout(exIdx))}
                  className="text-iron-500 hover:text-blood-500 flex items-center gap-1 hover:underline font-display"
                >
                  <Trash2 size={13} />
                  <span>REMOVE</span>
                </button>
              </div>
            </div>

            {/* Exercise Sets Table */}
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[500px]">
                <thead>
                  <tr className="border-b border-iron-850 text-iron-500 text-[10px] font-bold uppercase tracking-widest">
                    <th className="py-2.5 pl-2 w-16 text-center">SET</th>
                    <th className="py-2.5 w-32">WEIGHT ({library[0]?.userId === undefined ? 'KG' : 'KG'})</th>
                    <th className="py-2.5 w-28">REPS</th>
                    <th className="py-2.5 w-24">RPE</th>
                    <th className="py-2.5 w-28">REST TIME</th>
                    <th className="py-2.5 w-20 text-center">DONE</th>
                    <th className="py-2.5 pr-2 w-12 text-center">DEL</th>
                  </tr>
                </thead>
                <tbody>
                  {ex.sets.map((set, setIdx) => (
                    <tr 
                      key={setIdx} 
                      className={`border-b border-iron-850 transition-colors
                        ${set.done ? 'bg-gold-500/5 border-l-2 border-l-gold-500' : 'bg-transparent'}`}
                    >
                      {/* Set Number */}
                      <td className="py-3 pl-2 text-center font-mono text-sm text-iron-400 font-bold">{setIdx + 1}</td>
                      
                      {/* Weight Input */}
                      <td className="py-2">
                        <input
                          type="number"
                          value={set.weight || ''}
                          onChange={(e) => dispatch(updateActiveSet({
                            exIndex: exIdx,
                            setIndex: setIdx,
                            fields: { weight: Number(e.target.value) }
                          }))}
                          disabled={set.done}
                          className="bg-iron-950 border border-iron-800 disabled:opacity-50 text-sm font-semibold rounded px-2.5 py-1.5 w-24 outline-none focus:border-gold-500 text-iron-100"
                        />
                      </td>

                      {/* Reps Input */}
                      <td className="py-2">
                        <input
                          type="number"
                          value={set.reps || ''}
                          onChange={(e) => dispatch(updateActiveSet({
                            exIndex: exIdx,
                            setIndex: setIdx,
                            fields: { reps: Number(e.target.value) }
                          }))}
                          disabled={set.done}
                          className="bg-iron-950 border border-iron-800 disabled:opacity-50 text-sm font-semibold rounded px-2.5 py-1.5 w-20 outline-none focus:border-gold-500 text-iron-100"
                        />
                      </td>

                      {/* RPE Input */}
                      <td className="py-2">
                        <select
                          value={set.rpe}
                          onChange={(e) => dispatch(updateActiveSet({
                            exIndex: exIdx,
                            setIndex: setIdx,
                            fields: { rpe: Number(e.target.value) }
                          }))}
                          disabled={set.done}
                          className="bg-iron-950 border border-iron-800 disabled:opacity-50 text-xs font-semibold rounded px-2.5 py-1.5 w-16 outline-none focus:border-gold-500 text-iron-100 cursor-pointer"
                        >
                          {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(v => (
                            <option key={v} value={v} className="bg-iron-900">{v}</option>
                          ))}
                        </select>
                      </td>

                      {/* Rest Time Config */}
                      <td className="py-2">
                        <select
                          value={set.restTime}
                          onChange={(e) => dispatch(updateActiveSet({
                            exIndex: exIdx,
                            setIndex: setIdx,
                            fields: { restTime: Number(e.target.value) }
                          }))}
                          disabled={set.done}
                          className="bg-iron-950 border border-iron-800 disabled:opacity-50 text-xs font-semibold rounded px-2.5 py-1.5 w-24 outline-none focus:border-gold-500 text-iron-100 cursor-pointer"
                        >
                          <option value="60" className="bg-iron-900">60s (1m)</option>
                          <option value="90" className="bg-iron-900">90s (1.5m)</option>
                          <option value="120" className="bg-iron-900">120s (2m)</option>
                          <option value="180" className="bg-iron-900">180s (3m)</option>
                          <option value="300" className="bg-iron-900">300s (5m)</option>
                        </select>
                      </td>

                      {/* Checkoff Complete Checkbox */}
                      <td className="py-2 text-center">
                        <button
                          onClick={() => handleToggleSetDone(exIdx, setIdx, set.done, set.restTime)}
                          className={`w-6.5 h-6.5 rounded flex items-center justify-center transition-colors border-2 cursor-pointer mx-auto
                            ${set.done 
                              ? 'bg-gold-500 border-gold-500 text-iron-950 hover:bg-gold-400' 
                              : 'border-iron-700 hover:border-gold-500 text-transparent'}`}
                        >
                          <Check size={14} strokeWidth={3} className={set.done ? 'block' : 'opacity-0'} />
                        </button>
                      </td>

                      {/* Delete Set */}
                      <td className="py-2 text-center">
                        <button
                          onClick={() => dispatch(removeActiveSet({ exIndex: exIdx, setIndex: setIdx }))}
                          disabled={set.done}
                          className="text-iron-600 hover:text-blood-500 disabled:opacity-20 p-1"
                        >
                          <X size={14} />
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Set notes / Add Set controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1.5">
              {/* Exercise specific notes */}
              <input
                type="text"
                placeholder="Exercise notes (e.g. slight wrist angle shift, extreme squeeze)..."
                value={ex.notes}
                onChange={(e) => dispatch(updateActiveExerciseNotes({ exIndex: exIdx, notes: e.target.value }))}
                className="bg-iron-950 border border-iron-850 rounded px-3 py-1.5 text-xs text-iron-200 w-full max-w-md placeholder-iron-600 outline-none focus:border-gold-500 font-sans"
              />

              <button
                onClick={() => dispatch(addActiveSet(exIdx))}
                className="btn-iron py-1.5 px-3.5 text-xs flex items-center gap-1.5 border-iron-800 text-gold-500 hover:border-gold-500 self-end font-bold"
              >
                <Plus size={12} />
                <span>ADD WORK SET</span>
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* ADD EXERCISE ON-THE-FLY TRIGGER */}
      <button
        onClick={() => setIsSelectorOpen(true)}
        className="btn-iron py-4 border-dashed border-iron-700 text-base flex items-center justify-center gap-2 hover:border-gold-500 text-gold-500 font-bold"
      >
        <Plus size={18} />
        <span>ADD EXERCISE TO WORKOUT</span>
      </button>

      {/* EXERCISE SELECTOR MODAL DIALOG */}
      {isSelectorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="industrial-panel-accent-gold w-full max-w-2xl p-6 flex flex-col bg-iron-900 rounded-lg max-h-[90vh]">
            
            <div className="flex items-center justify-between border-b border-iron-800 pb-3 mb-4">
              <h3 className="text-2xl font-display text-gold-500 tracking-wide">ADD EXERCISE</h3>
              <button 
                onClick={() => setIsSelectorOpen(false)} 
                className="text-iron-400 hover:text-white font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Search/Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div className="bg-iron-950 border border-iron-850 p-2.5 flex items-center gap-2 rounded">
                <Search size={16} className="text-iron-500" />
                <input
                  type="text"
                  placeholder="Search exercise..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-sm text-iron-100 outline-none w-full font-sans"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-iron-950 border border-iron-850 text-sm text-iron-100 p-2.5 outline-none rounded font-sans"
              >
                {categories.map((cat, idx) => (
                  <option key={idx} value={cat} className="bg-iron-900">{cat}</option>
                ))}
              </select>
            </div>

            {/* Exercises List Box */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 pr-1 min-h-[200px] border border-iron-850 bg-iron-950 p-2">
              {filteredLibrary.length === 0 ? (
                <div className="text-center py-16 text-iron-500 italic text-sm">
                  No matching exercises found in library.
                </div>
              ) : (
                filteredLibrary.map((ex, idx) => (
                  <button
                    key={ex._id || idx}
                    onClick={() => handleAddExercise(ex.name, ex.category)}
                    className="w-full bg-iron-900 hover:bg-iron-800 p-3 px-4 text-left border border-iron-800 hover:border-gold-500 transition-colors flex items-center justify-between group"
                  >
                    <div className="flex flex-col">
                      <span className="font-sans font-semibold text-sm text-iron-100 group-hover:text-gold-500 transition-colors">{ex.name}</span>
                      <span className="text-[10px] text-iron-500 font-bold uppercase mt-1 tracking-wider">{ex.category} • {ex.muscleWorked || 'Core'}</span>
                    </div>
                    <Check size={16} className="text-gold-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))
              )}
            </div>

            {/* Cancel Button */}
            <div className="mt-4 pt-3 border-t border-iron-800 flex justify-end">
              <button
                onClick={() => setIsSelectorOpen(false)}
                className="btn-iron py-2 border-iron-800 text-sm text-iron-400 hover:text-white"
              >
                CLOSE
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Custom simple Dumbbell icon wrapper since Lucide-React dumbbell name is standard but fallback is helpful
function DumbbellIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m6.5 6.5 11 11" />
      <path d="m21 21-1-1" />
      <path d="m3 3 1 1" />
      <path d="m18 22 4-4" />
      <path d="m2 6 4-4" />
      <path d="m3 10 7-7" />
      <path d="m14 21 7-7" />
      <path d="M6.5 12.5 12.5 6.5" />
      <path d="m11.5 17.5 6-6" />
    </svg>
  );
}
