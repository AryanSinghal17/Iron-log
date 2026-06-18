import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchSplit, updateSplit, resetSplitToDefault, SplitDay } from '../store/slices/splitSlice';
import { Plus, Trash2, ArrowUp, ArrowDown, RefreshCw, Save, Search, Check } from 'lucide-react';

export default function WorkoutSplit() {
  const dispatch = useDispatch<AppDispatch>();
  const split = useSelector((state: RootState) => state.split);
  const library = useSelector((state: RootState) => state.workout.library);

  const [localDays, setLocalDays] = useState<SplitDay[]>([]);
  const [isModified, setIsModified] = useState(false);
  
  // Exercise Selector state
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [targetDayIndex, setTargetDayIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Load split state locally on load
  useEffect(() => {
    dispatch(fetchSplit());
  }, [dispatch]);

  useEffect(() => {
    if (split.days.length > 0) {
      setLocalDays(JSON.parse(JSON.stringify(split.days))); // Deep copy
      setIsModified(false);
    }
  }, [split.days]);

  // Rename a workout day
  const handleRenameDay = (index: number, newName: string) => {
    const updated = [...localDays];
    updated[index] = { ...updated[index], name: newName };
    setLocalDays(updated);
    setIsModified(true);
  };

  // Add a new workout day
  const handleAddNewDay = () => {
    const newDay: SplitDay = {
      name: `New Day ${localDays.length + 1}`,
      exercises: []
    };
    setLocalDays([...localDays, newDay]);
    setIsModified(true);
  };

  // Delete a day
  const handleDeleteDay = (index: number) => {
    const updated = localDays.filter((_, i) => i !== index);
    setLocalDays(updated);
    setIsModified(true);
  };

  // Delete an exercise from a day
  const handleDeleteExercise = (dayIdx: number, exIdx: number) => {
    const updated = [...localDays];
    const updatedExs = [...updated[dayIdx].exercises];
    updatedExs.splice(exIdx, 1);
    updated[dayIdx] = { ...updated[dayIdx], exercises: updatedExs };
    setLocalDays(updated);
    setIsModified(true);
  };

  // Move exercise up or down (Reorder)
  const handleMoveExercise = (dayIdx: number, exIdx: number, direction: 'up' | 'down') => {
    const updated = [...localDays];
    const updatedExs = [...updated[dayIdx].exercises];
    
    const targetIdx = direction === 'up' ? exIdx - 1 : exIdx + 1;
    if (targetIdx < 0 || targetIdx >= updatedExs.length) return; // Boundary check

    // Swap elements
    const [moved] = updatedExs.splice(exIdx, 1);
    updatedExs.splice(targetIdx, 0, moved);

    updated[dayIdx] = { ...updated[dayIdx], exercises: updatedExs };
    setLocalDays(updated);
    setIsModified(true);
  };

  // Save Split configuration to server
  const handleSaveSplit = () => {
    dispatch(updateSplit(localDays));
    setIsModified(false);
  };

  // Reset to default template split
  const handleResetSplit = () => {
    if (window.confirm("Are you sure you want to reset to the default 6-day split? This will overwrite your current split setup.")) {
      dispatch(resetSplitToDefault());
    }
  };

  // Open Exercise selector dialog
  const handleOpenSelector = (dayIdx: number) => {
    setTargetDayIndex(dayIdx);
    setIsSelectorOpen(true);
    setSearchQuery('');
  };

  // Select/Add exercise
  const handleAddExerciseToDay = (exName: string) => {
    if (targetDayIndex === null) return;
    const updated = [...localDays];
    const updatedExs = [...updated[targetDayIndex].exercises];
    
    // Check if duplicate exercise exists in this day, allow but warning is fine
    updatedExs.push(exName);
    updated[targetDayIndex] = { ...updated[targetDayIndex], exercises: updatedExs };
    setLocalDays(updated);
    setIsModified(true);
    setIsSelectorOpen(false);
    setTargetDayIndex(null);
  };

  // Unique categories of exercises in library
  const categories = ['All', ...new Set(library.map(ex => ex.category))];

  const filteredLibrary = library.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || ex.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6 select-none relative">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-iron-850 pb-5">
        <div>
          <h1 className="text-4xl md:text-5xl font-display text-white tracking-wider">SPLIT BUILDER</h1>
          <p className="text-xs text-iron-500 uppercase font-bold tracking-widest mt-1">
            Build your personal layout or reset to Yates' Blood & Guts standard
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex gap-2.5">
          <button
            onClick={handleResetSplit}
            className="btn-iron flex items-center gap-2 text-sm border-iron-800 text-iron-400 hover:text-blood-500"
          >
            <RefreshCw size={15} />
            <span>RESET TO DEFAULT</span>
          </button>
          
          <button
            onClick={handleSaveSplit}
            disabled={!isModified || split.isLoading}
            className={`btn-gold flex items-center gap-2 text-sm ${(!isModified || split.isLoading) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Save size={15} />
            <span>{split.isLoading ? 'SAVING...' : 'SAVE CONFIGURATION'}</span>
          </button>
        </div>
      </div>

      {/* MODIFIED BANNER DETECTOR */}
      {isModified && (
        <div className="bg-gold-500/10 border border-gold-500 text-gold-500 p-3 text-center font-display text-sm tracking-wider uppercase animate-pulse">
          ⚡ Warning: You have unsaved changes. Save configuration to lock them in!
        </div>
      )}

      {/* SPLIT DAYS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {localDays.map((day, dayIdx) => (
          <div key={day._id || dayIdx} className="industrial-panel p-5 flex flex-col gap-4">
            
            {/* Split Day Header (Day Name Input + Delete) */}
            <div className="flex items-center justify-between border-b border-iron-850 pb-3">
              <input
                type="text"
                value={day.name}
                onChange={(e) => handleRenameDay(dayIdx, e.target.value)}
                className="bg-transparent font-display text-2xl text-white outline-none border-b border-transparent focus:border-gold-500 tracking-wide w-full max-w-xs focus:text-gold-500 transition-colors"
                placeholder="Day Name (e.g. Chest + Triceps)"
              />
              <button
                onClick={() => handleDeleteDay(dayIdx)}
                className="text-iron-500 hover:text-blood-500 transition-colors p-1"
                title="Delete Day"
              >
                <Trash2 size={18} />
              </button>
            </div>

            {/* Day Exercises List */}
            <div className="flex flex-col gap-2 min-h-[150px] bg-iron-950 p-3 border border-iron-850">
              {day.exercises.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-iron-500 text-xs italic py-12">
                  No exercises in this training day. Add some below.
                </div>
              ) : (
                day.exercises.map((exName, exIdx) => (
                  <div
                    key={exIdx}
                    className="bg-iron-900 border border-iron-800 p-2.5 px-3.5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-iron-500">{(exIdx + 1).toString().padStart(2, '0')}</span>
                      <span className="font-sans text-sm text-iron-100 font-semibold">{exName}</span>
                    </div>

                    {/* Move/Remove exercise actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleMoveExercise(dayIdx, exIdx, 'up')}
                        disabled={exIdx === 0}
                        className="text-iron-500 hover:text-gold-500 disabled:opacity-30 disabled:hover:text-iron-500 p-1"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => handleMoveExercise(dayIdx, exIdx, 'down')}
                        disabled={exIdx === day.exercises.length - 1}
                        className="text-iron-500 hover:text-gold-500 disabled:opacity-30 disabled:hover:text-iron-500 p-1"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteExercise(dayIdx, exIdx)}
                        className="text-iron-500 hover:text-blood-500 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add exercise trigger button */}
            <button
              onClick={() => handleOpenSelector(dayIdx)}
              className="btn-iron py-2 border-dashed border-iron-700 text-sm flex items-center justify-center gap-2 hover:border-gold-500 text-gold-500 font-bold"
            >
              <Plus size={15} />
              <span>ADD EXERCISE TO DAY</span>
            </button>

          </div>
        ))}

        {/* Add Day Button Panel */}
        <button
          onClick={handleAddNewDay}
          className="industrial-panel p-12 border-dashed border-iron-700 hover:border-gold-500 flex flex-col items-center justify-center gap-3 transition-colors group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-full border-2 border-dashed border-iron-500 group-hover:border-gold-500 flex items-center justify-center text-iron-500 group-hover:text-gold-500 transition-colors">
            <Plus size={24} />
          </div>
          <span className="font-display text-xl text-iron-400 group-hover:text-gold-500 transition-colors">ADD WORKOUT DAY</span>
        </button>

      </div>

      {/* SAVE CONFIGURATION FLOATING POPUP (Mobile helper) */}
      {isModified && (
        <div className="sticky bottom-4 w-full flex justify-center mt-6 z-35">
          <button
            onClick={handleSaveSplit}
            className="btn-gold shadow-2xl py-3 px-8 text-base font-bold flex items-center gap-2 transform active:scale-95"
          >
            <Save size={18} />
            <span>SAVE YOUR CONFIGURATION NOW</span>
          </button>
        </div>
      )}

      {/* EXERCISE LIBRARY SELECTION DIALOG */}
      {isSelectorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="industrial-panel-accent-gold w-full max-w-2xl p-6 flex flex-col bg-iron-900 rounded-lg max-h-[90vh]">
            
            <div className="flex items-center justify-between border-b border-iron-800 pb-3 mb-4">
              <h3 className="text-2xl font-display text-gold-500 tracking-wide">
                SELECT EXERCISE ({localDays[targetDayIndex || 0]?.name})
              </h3>
              <button 
                onClick={() => { setIsSelectorOpen(false); setTargetDayIndex(null); }} 
                className="text-iron-400 hover:text-white font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Filter and Search controls */}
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
                  No matching exercises found in library.<br/>
                  Try clearing filters or search query.
                </div>
              ) : (
                filteredLibrary.map((ex, idx) => (
                  <button
                    key={ex._id || idx}
                    onClick={() => handleAddExerciseToDay(ex.name)}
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

            {/* Close action */}
            <div className="mt-4 pt-3 border-t border-iron-800 flex justify-end">
              <button
                onClick={() => { setIsSelectorOpen(false); setTargetDayIndex(null); }}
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
