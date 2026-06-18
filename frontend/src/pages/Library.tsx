import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { createCustomExercise, deleteCustomExercise, LibraryExercise } from '../store/slices/workoutSlice';
import { BookOpen, Plus, Trash2, Search, Video, Eye, EyeOff } from 'lucide-react';

export default function Library() {
  const dispatch = useDispatch<AppDispatch>();
  
  const library = useSelector((state: RootState) => state.workout.library);
  const user = useSelector((state: RootState) => state.auth.user);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  
  // Custom Exercise Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Chest');
  const [newMuscle, setNewMuscle] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newVideo, setNewVideo] = useState('');
  const [newInstructionInput, setNewInstructionInput] = useState('');
  const [newInstructionsList, setNewInstructionsList] = useState<string[]>([]);

  // Selection state for viewing instructions
  const [expandedExerciseId, setExpandedExerciseId] = useState<string | null>(null);

  // Add instruction line to staging list
  const handleAddInstructionLine = () => {
    if (!newInstructionInput.trim()) return;
    setNewInstructionsList([...newInstructionsList, newInstructionInput.trim()]);
    setNewInstructionInput('');
  };

  // Submit custom exercise
  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCategory) return;

    const exData: Partial<LibraryExercise> = {
      name: newName,
      category: newCategory,
      muscleWorked: newMuscle,
      instructions: newInstructionsList,
      notes: newNotes,
      videoLink: newVideo
    };

    dispatch(createCustomExercise(exData)).then(() => {
      // Reset form
      setNewName('');
      setNewCategory('Chest');
      setNewMuscle('');
      setNewNotes('');
      setNewVideo('');
      setNewInstructionsList([]);
      setNewInstructionInput('');
      setIsFormOpen(false);
    });
  };

  // Delete user custom exercise
  const handleDeleteExercise = (id: string) => {
    if (window.confirm("Are you sure you want to delete this custom exercise? It will be removed from your split options as well.")) {
      dispatch(deleteCustomExercise(id));
    }
  };

  // Filter exercises
  const categories = ['All', 'Chest', 'Back', 'Shoulders', 'Triceps', 'Biceps', 'Legs', 'Abs', 'Cardio'];

  const filteredLibrary = library.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || ex.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6 select-none relative pb-12">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-iron-850 pb-5">
        <div>
          <h1 className="text-4xl md:text-5xl font-display text-white tracking-wider">EXERCISE LIBRARY</h1>
          <p className="text-xs text-iron-500 uppercase font-bold tracking-widest mt-1">
            Browse movement instructions, check target muscles, or create custom lifts
          </p>
        </div>

        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-gold flex items-center gap-2 text-sm"
        >
          <Plus size={15} />
          <span>BUILD CUSTOM EXERCISE</span>
        </button>
      </div>

      {/* FILTER & SEARCH PANEL */}
      <div className="industrial-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="bg-iron-950 border border-iron-850 p-2.5 flex items-center gap-2 rounded w-full md:max-w-xs">
          <Search size={16} className="text-iron-500" />
          <input
            type="text"
            placeholder="Search exercises library..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-sm text-iron-100 outline-none w-full font-sans"
          />
        </div>

        {/* Categories scrollbar */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full md:max-w-xl">
          {categories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 font-display text-xs uppercase tracking-wider transition-all border shrink-0
                ${activeCategory === cat
                  ? 'bg-gold-500 border-gold-500 text-iron-950 font-bold'
                  : 'bg-iron-950 border-iron-850 text-iron-400 hover:text-white hover:border-iron-700'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* EXERCISES GRID LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLibrary.length === 0 ? (
          <div className="md:col-span-2 industrial-panel p-20 text-center text-iron-500 italic text-sm">
            No exercises found matching search filters.
          </div>
        ) : (
          filteredLibrary.map((ex) => {
            const isExpanded = expandedExerciseId === ex._id;
            const isCustom = ex.userId !== null;
            return (
              <div
                key={ex._id}
                className={`industrial-panel p-5 flex flex-col gap-3 transition-all duration-300
                  ${isExpanded ? 'ring-1 ring-gold-500 border-gold-500/50 shadow-[0_0_15px_rgba(234,179,8,0.05)]' : ''}`}
              >
                
                {/* Exercise Header Row */}
                <div className="flex justify-between items-start gap-2 border-b border-iron-850 pb-2.5">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <h3 className="text-2xl font-display text-white tracking-wide">{ex.name}</h3>
                      {isCustom && (
                        <span className="bg-gold-500/10 text-gold-500 border border-gold-500/30 text-[8px] font-extrabold uppercase px-1.5 rounded">
                          CUSTOM
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-iron-500 font-bold uppercase mt-1 tracking-wider">
                      {ex.category} • Target: {ex.muscleWorked || 'Core'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setExpandedExerciseId(isExpanded ? null : ex._id!)}
                      className="text-iron-500 hover:text-gold-500 p-1.5"
                      title={isExpanded ? "Hide Instructions" : "View Instructions"}
                    >
                      {isExpanded ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    {isCustom && (
                      <button
                        onClick={() => handleDeleteExercise(ex._id!)}
                        className="text-iron-600 hover:text-blood-500 p-1.5"
                        title="Delete Exercise"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Notes briefly */}
                {ex.notes && (
                  <p className="text-xs text-iron-400 font-sans italic leading-relaxed">
                    <strong>Note:</strong> {ex.notes}
                  </p>
                )}

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="flex flex-col gap-3.5 bg-iron-950 p-4 border border-iron-850 mt-1 animate-[fadeIn_0.2s_ease-out]">
                    
                    {/* Instructions list */}
                    {ex.instructions.length > 0 && (
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[9px] text-iron-500 font-bold uppercase tracking-widest font-mono">STEPS / DIRECTIONS:</span>
                        <ol className="list-decimal list-inside text-xs text-iron-300 flex flex-col gap-1.5 pl-1 leading-relaxed">
                          {ex.instructions.map((inst, idx) => (
                            <li key={idx} className="marker:text-gold-500 marker:font-bold">
                              {inst}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Video Link */}
                    {ex.videoLink && (
                      <div className="flex items-center gap-1.5 border-t border-iron-900 pt-2.5">
                        <Video size={13} className="text-gold-500" />
                        <a
                          href={ex.videoLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-gold-500 hover:underline uppercase font-display tracking-wider"
                        >
                          Watch Video Tutorial
                        </a>
                      </div>
                    )}

                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* CREATE CUSTOM EXERCISE FORM DIALOG */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="industrial-panel-accent-gold w-full max-w-xl p-6 flex flex-col bg-iron-900 rounded-lg max-h-[90vh]">
            
            <div className="flex items-center justify-between border-b border-iron-800 pb-3 mb-4">
              <h3 className="text-2xl font-display text-gold-500 tracking-wide">BUILD CUSTOM EXERCISE</h3>
              <button onClick={() => setIsFormOpen(false)} className="text-iron-400 hover:text-white font-bold text-lg">✕</button>
            </div>

            <form onSubmit={handleCreateExercise} className="flex flex-col gap-4 overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Exercise Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Incline Yates Row"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full bg-iron-950 border border-iron-850 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-iron-950 border border-iron-850 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm cursor-pointer"
                  >
                    {['Chest', 'Back', 'Shoulders', 'Triceps', 'Biceps', 'Legs', 'Abs', 'Cardio'].map(c => (
                      <option key={c} value={c} className="bg-iron-900">{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Target Muscles</label>
                <input
                  type="text"
                  placeholder="e.g. Lats, Upper Back, Rear Delts"
                  value={newMuscle}
                  onChange={(e) => setNewMuscle(e.target.value)}
                  className="w-full bg-iron-950 border border-iron-850 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Posing / Form Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Underhand Yates grip, squeeze shoulder blades at peak..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-iron-950 border border-iron-850 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">Video Reference URL</label>
                <input
                  type="url"
                  placeholder="e.g. https://www.youtube.com/watch?v=..."
                  value={newVideo}
                  onChange={(e) => setNewVideo(e.target.value)}
                  className="w-full bg-iron-950 border border-iron-850 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                />
              </div>

              {/* Instructions steps compiler */}
              <div className="border-t border-iron-850 pt-3">
                <span className="block text-[10px] uppercase font-bold tracking-widest text-iron-500 mb-2">Instructions directions:</span>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type step instruction..."
                    value={newInstructionInput}
                    onChange={(e) => setNewInstructionInput(e.target.value)}
                    className="w-full bg-iron-950 border border-iron-850 text-iron-100 rounded px-3 py-2 outline-none font-sans text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddInstructionLine}
                    className="btn-iron py-2 border-iron-800 text-gold-500 font-bold shrink-0 text-xs"
                  >
                    ADD STEP
                  </button>
                </div>

                {newInstructionsList.length > 0 && (
                  <ul className="list-decimal list-inside text-xs text-iron-400 mt-2 bg-iron-950 p-2.5 border border-iron-850 flex flex-col gap-1">
                    {newInstructionsList.map((inst, idx) => (
                      <li key={idx} className="truncate">{inst}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex gap-2.5 mt-4 pt-3 border-t border-iron-800 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="btn-iron py-2 border-iron-800 text-sm text-iron-400 hover:text-white"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="btn-gold py-2.5 px-6 text-sm"
                >
                  CREATE EXERCISE
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
