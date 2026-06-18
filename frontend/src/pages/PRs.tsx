import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchPrs, fetchWorkouts } from '../store/slices/workoutSlice';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import html2canvas from 'html2canvas';
import { Award, Dumbbell, ShieldAlert, Sparkles, Download, BarChart2 } from 'lucide-react';

export default function PRs() {
  const dispatch = useDispatch<AppDispatch>();
  
  const prData = useSelector((state: RootState) => state.workout.prs);
  const badges = useSelector((state: RootState) => state.workout.badges);
  const workouts = useSelector((state: RootState) => state.workout.history);

  const [activeTab, setActiveTab] = useState<'records' | 'charts'>('records');
  const [selectedExercise, setSelectedExercise] = useState('');
  
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dispatch(fetchPrs());
    dispatch(fetchWorkouts());
  }, [dispatch]);

  // Set default selected exercise once library/PR list loads
  useEffect(() => {
    const prExercises = Object.keys(prData);
    if (prExercises.length > 0 && !selectedExercise) {
      setSelectedExercise(prExercises[0]);
    }
  }, [prData, selectedExercise]);

  // Compile progression data for selected exercise
  const getChartData = () => {
    if (!selectedExercise) return [];
    
    // Filter workouts that contain this exercise, sorted by date ascending
    const exerciseWorkouts = workouts
      .filter(w => w.exercises.some(ex => ex.name.toLowerCase() === selectedExercise.toLowerCase()))
      .map(w => {
        const ex = w.exercises.find(ex => ex.name.toLowerCase() === selectedExercise.toLowerCase())!;
        
        let maxWeight = 0;
        let maxReps = 0;
        let totalVolume = 0;
        let maxEst1RM = 0;

        ex.sets.forEach(set => {
          if (set.weight > maxWeight) maxWeight = set.weight;
          if (set.reps > maxReps) maxReps = set.reps;
          totalVolume += set.weight * set.reps;
          
          // Epley formula for 1RM: W * (1 + R/30)
          const est1RM = Math.round(set.weight * (1 + set.reps / 30));
          if (est1RM > maxEst1RM) maxEst1RM = est1RM;
        });

        return {
          date: new Date(w.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          rawDate: new Date(w.date),
          Weight: maxWeight,
          Volume: totalVolume,
          Reps: maxReps,
          'Est. 1RM': maxEst1RM
        };
      });

    // Sort ascending by date
    return exerciseWorkouts.sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime());
  };

  // Export chart div container as PNG image
  const handleExportChart = () => {
    if (!chartRef.current) return;
    
    html2canvas(chartRef.current, {
      backgroundColor: '#0d0d0d',
      scale: 2 // Improve quality
    }).then(canvas => {
      const link = document.createElement('a');
      link.download = `${selectedExercise.replace(/\s+/g, '_')}_progress_chart.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  };

  const chartData = getChartData();
  const prExercises = Object.keys(prData);

  return (
    <div className="flex flex-col gap-6 select-none">
      
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-iron-850 pb-5">
        <div>
          <h1 className="text-4xl md:text-5xl font-display text-white tracking-wider">LIFT PRs & ANALYTICS</h1>
          <p className="text-xs text-iron-500 uppercase font-bold tracking-widest mt-1">
            Track your strength milestones, unlock magazine badges, and chart progress
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-iron-900 border border-iron-800 p-1 rounded">
          <button
            onClick={() => setActiveTab('records')}
            className={`px-4 py-2 font-display text-sm uppercase tracking-wider transition-colors rounded
              ${activeTab === 'records'
                ? 'bg-gold-500 text-iron-950 font-bold'
                : 'text-iron-400 hover:text-white'
              }`}
          >
            PR Badges & Records
          </button>
          <button
            onClick={() => setActiveTab('charts')}
            className={`px-4 py-2 font-display text-sm uppercase tracking-wider transition-colors rounded
              ${activeTab === 'charts'
                ? 'bg-gold-500 text-iron-950 font-bold'
                : 'text-iron-400 hover:text-white'
              }`}
          >
            Progression Charts
          </button>
        </div>
      </div>

      {/* TAB CONTENT 1: PR BADGES & RECORDS */}
      {activeTab === 'records' && (
        <div className="flex flex-col gap-8">
          
          {/* BADGES SECTION */}
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-display text-gold-500 tracking-wide flex items-center gap-2">
              <Award className="text-gold-500" />
              <span>HARDCORE LIFTER BADGES</span>
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`border-2 p-5 flex items-start gap-4 transition-all
                    ${b.unlocked
                      ? 'industrial-panel-accent-gold shadow-[0_0_15px_rgba(234,179,8,0.1)] border-gold-500'
                      : 'bg-iron-900/40 border-iron-850 opacity-40 grayscale'
                    }`}
                >
                  {/* Badge Icon */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 shrink-0
                    ${b.unlocked
                      ? 'bg-gold-500/10 border-gold-500 text-gold-500 shadow-[0_0_10px_rgba(234,179,8,0.2)]'
                      : 'bg-iron-950 border-iron-800 text-iron-600'
                    }`}
                  >
                    <Dumbbell size={22} className={b.unlocked ? 'animate-pulse' : ''} />
                  </div>

                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-lg text-white tracking-wide">{b.name}</span>
                      {b.unlocked && (
                        <span className="bg-gold-500 text-iron-950 text-[8px] font-extrabold uppercase px-1 rounded">
                          UNLOCKED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-iron-400 mt-1 leading-relaxed">{b.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* HEAVIEST LIFTS RECORDS */}
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-display text-gold-500 tracking-wide flex items-center gap-2">
              <Dumbbell className="text-gold-500" />
              <span>PERSONAL RECORDS BY EXERCISE</span>
            </h2>

            <div className="industrial-panel overflow-hidden">
              {prExercises.length === 0 ? (
                <div className="text-center py-16 text-iron-500 italic text-sm">
                  No exercise metrics logged yet.<br/>
                  Record completed workouts to calculate Personal Records.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-iron-850 text-iron-500 text-[10px] font-bold uppercase tracking-widest bg-iron-950">
                        <th className="py-3 px-5">EXERCISE</th>
                        <th className="py-3 px-5">HEAVIEST WEIGHT</th>
                        <th className="py-3 px-5">MAX REPS IN SET</th>
                        <th className="py-3 px-5">HIGHEST SESSION VOLUME</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prExercises.map((exName, idx) => {
                        const rec = prData[exName];
                        return (
                          <tr key={idx} className="border-b border-iron-850 hover:bg-iron-900/40 transition-colors">
                            <td className="py-4 px-5 font-sans font-bold text-sm text-iron-100">{exName}</td>
                            <td className="py-4 px-5 font-display text-xl text-gold-500 tracking-wide font-bold">
                              {rec.heaviestWeight} kg
                            </td>
                            <td className="py-4 px-5 font-mono text-sm text-iron-300">
                              {rec.mostReps} Reps
                            </td>
                            <td className="py-4 px-5 font-mono text-sm text-iron-300">
                              {rec.highestVolume} kg*reps
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT 2: PROGRESSION CHARTS */}
      {activeTab === 'charts' && (
        <div className="flex flex-col gap-5">
          
          {/* Controls: Exercise Dropdown + Image Export */}
          <div className="industrial-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-[10px] text-iron-500 font-bold uppercase tracking-widest shrink-0">SELECT EXERCISE:</label>
              {prExercises.length === 0 ? (
                <span className="text-sm text-iron-500 italic">No exercises logged</span>
              ) : (
                <select
                  value={selectedExercise}
                  onChange={(e) => setSelectedExercise(e.target.value)}
                  className="bg-iron-950 border border-iron-850 text-sm text-iron-100 p-2.5 outline-none rounded font-sans max-w-xs cursor-pointer"
                >
                  {prExercises.map((exName, idx) => (
                    <option key={idx} value={exName} className="bg-iron-900">{exName}</option>
                  ))}
                </select>
              )}
            </div>

            {chartData.length > 0 && (
              <button
                onClick={handleExportChart}
                className="btn-iron flex items-center gap-2 text-xs border-iron-800 text-gold-500 hover:border-gold-500 font-bold"
              >
                <Download size={13} />
                <span>EXPORT GRAPH AS IMAGE</span>
              </button>
            )}
          </div>

          {/* Recharts progress visualization panel */}
          {chartData.length === 0 ? (
            <div className="industrial-panel p-20 text-center text-iron-500 italic text-sm">
              Not enough progression data. Complete at least one workout log with {selectedExercise || 'selected exercise'} to compile charts.
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              
              {/* Main Chart Container */}
              <div 
                ref={chartRef} 
                className="industrial-panel p-6 flex flex-col gap-4 bg-iron-900 relative"
              >
                {/* Branding accent in photo export */}
                <div className="flex items-center justify-between border-b border-iron-850 pb-2">
                  <div>
                    <h3 className="text-2xl font-display text-white tracking-wide">{selectedExercise}</h3>
                    <span className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">STRENGTH PROGRESSION TIMELINE</span>
                  </div>
                  <span className="font-display text-xs text-gold-500 tracking-widest font-bold">THE IRON LOG</span>
                </div>

                {/* Graph Wrapper */}
                <div className="w-full h-80 min-h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
                      <XAxis dataKey="date" stroke="#737373" fontSize={11} fontStyle="italic" />
                      <YAxis stroke="#737373" fontSize={11} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0d0d0d', border: '1px solid #3f3f3f', color: '#fff' }}
                        itemStyle={{ fontSize: '12px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', textTransform: 'uppercase', color: '#a3a3a3' }} />
                      <Line 
                        type="monotone" 
                        dataKey="Weight" 
                        stroke="#eab308" 
                        strokeWidth={3} 
                        dot={{ r: 4, strokeWidth: 2, fill: '#0d0d0d' }} 
                        activeDot={{ r: 6 }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="Est. 1RM" 
                        stroke="#dc2626" 
                        strokeWidth={2} 
                        strokeDasharray="4 4"
                        dot={{ r: 3, strokeWidth: 1, fill: '#0d0d0d' }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Technical summary calculations */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="industrial-panel p-4 text-center">
                  <span className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">LATEST WORKING WEIGHT</span>
                  <p className="text-4xl font-display text-gold-500 mt-1">{chartData[chartData.length - 1].Weight} kg</p>
                </div>
                <div className="industrial-panel p-4 text-center">
                  <span className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">ESTIMATED ONE REP MAX (1RM)</span>
                  <p className="text-4xl font-display text-blood-500 mt-1">{chartData[chartData.length - 1]['Est. 1RM']} kg</p>
                  <span className="text-[10px] text-iron-400 font-sans italic mt-1 block">W * (1 + R/30) Epley</span>
                </div>
                <div className="industrial-panel p-4 text-center">
                  <span className="text-[9px] text-iron-500 font-bold uppercase tracking-widest">LATEST SESSION VOLUME</span>
                  <p className="text-4xl font-display text-white mt-1">{chartData[chartData.length - 1].Volume} kg</p>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
