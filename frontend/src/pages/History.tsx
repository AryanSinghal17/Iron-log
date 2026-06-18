import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { fetchWorkouts, deleteWorkout, Workout } from '../store/slices/workoutSlice';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Calendar as CalendarIcon, Download, Trash2, Clock, AlignLeft, Dumbbell, ChevronLeft, ChevronRight } from 'lucide-react';

export default function History() {
  const dispatch = useDispatch<AppDispatch>();
  const workouts = useSelector((state: RootState) => state.workout.history);

  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    dispatch(fetchWorkouts());
  }, [dispatch]);

  // Format workout duration: seconds -> MMm SSs
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Check day state: Green (Completed), Red (Missed), Blue (Rest)
  const getDayStatus = (dayNum: number) => {
    const checkDateStr = new Date(year, month, dayNum).toDateString();
    
    // Check if workout is completed
    const hasWorkout = workouts.some(w => new Date(w.date).toDateString() === checkDateStr);
    if (hasWorkout) return 'completed'; // Green
    
    const dayOfWeek = new Date(year, month, dayNum).getDay();
    if (dayOfWeek === 0) return 'rest'; // Sunday is Rest (Blue)
    
    // Check if date is in the future
    const checkDateTime = new Date(year, month, dayNum).getTime();
    const todayTime = new Date().setHours(23, 59, 59, 999);
    if (checkDateTime > todayTime) return 'future';

    return 'missed'; // Weekdays with no workouts are Missed (Red)
  };

  // Handle Log Deletion
  const handleDeleteWorkoutLog = (id: string) => {
    if (window.confirm("Are you sure you want to delete this workout log permanently from your legacy?")) {
      dispatch(deleteWorkout(id));
    }
  };

  // PDF Workout History Exporter
  const handleExportPDF = () => {
    if (workouts.length === 0) {
      alert("No workout logs available to export.");
      return;
    }

    const doc = new jsPDF() as any;

    // Styling configurations
    doc.setFillColor(13, 13, 13); // Charcoal
    doc.rect(0, 0, 210, 297, 'F');

    doc.setTextColor(234, 179, 8); // Gold
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('THE IRON LOG', 15, 20);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('HARDCORE BODYBUILDING WORKOUT HISTORY REPORT', 15, 26);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 15, 31);
    doc.line(15, 35, 195, 35);

    let startY = 45;

    workouts.forEach((w, idx) => {
      // Check page boundary
      if (startY > 250) {
        doc.addPage();
        doc.setFillColor(13, 13, 13);
        doc.rect(0, 0, 210, 297, 'F');
        startY = 20;
      }

      doc.setTextColor(234, 179, 8);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      const dateStr = new Date(w.date).toLocaleDateString();
      doc.text(`${w.name} - ${dateStr}`, 15, startY);

      doc.setTextColor(200, 200, 200);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.text(`Duration: ${formatDuration(w.duration)} | Notes: ${w.notes || 'None'}`, 15, startY + 5);

      const tableRows = w.exercises.flatMap(ex => 
        ex.sets.map((set, setIdx) => [
          ex.name,
          `Set ${setIdx + 1}`,
          `${set.weight} kg`,
          `${set.reps}`,
          `${set.rpe}`,
          `${set.restTime}s`
        ])
      );

      doc.autoTable({
        startY: startY + 8,
        head: [['Exercise', 'Set', 'Weight', 'Reps', 'RPE', 'Rest']],
        body: tableRows,
        theme: 'grid',
        headStyles: { fillColor: [185, 28, 28], textColor: [255, 255, 255], fontStyle: 'bold' }, // Blood Red
        bodyStyles: { fillColor: [20, 20, 20], textColor: [240, 240, 240] },
        alternateRowStyles: { fillColor: [26, 26, 26] },
        styles: { fontSize: 8 },
        margin: { left: 15, right: 15 }
      });

      startY = (doc as any).lastAutoTable.finalY + 15;
    });

    doc.save('the_iron_log_workout_history.pdf');
  };

  // Compile calendar cells
  const calendarCells = [];
  // Offset padding for first day of week
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarCells.push(<div key={`empty-${i}`} className="bg-iron-950/25 border border-iron-900/30" />);
  }

  for (let d = 1; d <= totalDaysInMonth; d++) {
    const status = getDayStatus(d);
    let cellClass = '';

    if (status === 'completed') {
      cellClass = 'bg-emerald-650/25 border-emerald-500 text-emerald-350 shadow-[inset_0_0_8px_rgba(16,185,129,0.15)]';
    } else if (status === 'rest') {
      cellClass = 'bg-blue-650/25 border-blue-500 text-blue-350 shadow-[inset_0_0_8px_rgba(59,130,246,0.15)]';
    } else if (status === 'missed') {
      cellClass = 'bg-rose-650/25 border-rose-500 text-rose-350 shadow-[inset_0_0_8px_rgba(239,68,68,0.15)]';
    } else {
      cellClass = 'bg-iron-900/40 border-iron-850 text-iron-500';
    }

    calendarCells.push(
      <div
        key={`day-${d}`}
        className={`border p-2 flex flex-col justify-between aspect-square relative font-mono text-xs font-bold ${cellClass}`}
      >
        <span>{d}</span>
        {status === 'completed' && (
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 absolute bottom-1.5 right-1.5 animate-pulse" />
        )}
        {status === 'rest' && (
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 absolute bottom-1.5 right-1.5" />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 select-none">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-iron-850 pb-5">
        <div>
          <h1 className="text-4xl md:text-5xl font-display text-white tracking-wider">TRAINING HISTORY</h1>
          <p className="text-xs text-iron-500 uppercase font-bold tracking-widest mt-1">
            Browse through your recorded logs, track consistency, or download printing reports
          </p>
        </div>

        {workouts.length > 0 && (
          <button
            onClick={handleExportPDF}
            className="btn-gold flex items-center gap-2 text-sm"
          >
            <Download size={15} />
            <span>EXPORT HISTORY AS PDF</span>
          </button>
        )}
      </div>

      {/* DUAL DISPLAY GRID: Left calendar tracker, Right log scroll */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT CARD: Calendar tracker */}
        <div className="lg:col-span-5 industrial-panel p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-iron-850 pb-3">
            <h2 className="text-xl font-display text-gold-500 tracking-wide flex items-center gap-2">
              <CalendarIcon size={18} />
              <span>CONSISTENCY TRACKER</span>
            </h2>
            
            <div className="flex items-center gap-2">
              <button onClick={handlePrevMonth} className="text-iron-400 hover:text-gold-500 p-1">
                <ChevronLeft size={16} />
              </button>
              <span className="font-display text-sm text-white">{monthNames[month]} {year}</span>
              <button onClick={handleNextMonth} className="text-iron-400 hover:text-gold-500 p-1">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
              <div key={idx} className="text-center font-display text-[10px] text-iron-500 font-bold py-1">
                {day}
              </div>
            ))}
            {calendarCells}
          </div>

          {/* Calendar Legend */}
          <div className="border-t border-iron-850 pt-3 flex flex-wrap gap-4 justify-center text-[10px] uppercase font-bold text-iron-400">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 border border-emerald-500 bg-emerald-500/20" />
              <span>Completed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 border border-rose-500 bg-rose-500/20" />
              <span>Missed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 border border-blue-500 bg-blue-500/20" />
              <span>Rest Day</span>
            </div>
          </div>
        </div>

        {/* RIGHT CARD: Completed workouts details scroll */}
        <div className="lg:col-span-7 industrial-panel p-5 flex flex-col gap-4">
          <h2 className="text-xl font-display text-gold-500 tracking-wide flex items-center gap-2 border-b border-iron-850 pb-3">
            <Dumbbell size={18} />
            <span>SESSION ENTRIES LOG</span>
          </h2>

          <div className="flex flex-col gap-4 overflow-y-auto max-h-[500px] pr-1">
            {workouts.length === 0 ? (
              <div className="text-center py-20 text-iron-500 italic text-sm">
                No session entries recorded yet.<br/>
                Record your initial training session to establish your log.
              </div>
            ) : (
              workouts.map((w) => (
                <div key={w._id} className="bg-iron-950 border border-iron-850 p-4 relative group">
                  
                  {/* Delete button (Top Right corner) */}
                  <button
                    onClick={() => handleDeleteWorkoutLog(w._id!)}
                    className="absolute top-4 right-4 text-iron-600 hover:text-blood-500 transition-colors p-1"
                    title="Delete Entry"
                  >
                    <Trash2 size={15} />
                  </button>

                  <div className="flex flex-col">
                    <span className="font-display text-2xl text-white tracking-wide">{w.name}</span>
                    
                    <div className="flex flex-wrap items-center gap-3.5 text-xs text-iron-400 mt-2 font-semibold border-b border-iron-900 pb-2">
                      <span className="text-gold-500 font-bold font-mono">
                        {new Date(w.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-iron-500" />
                        {formatDuration(w.duration)}
                      </span>
                    </div>

                    {/* Workout notes */}
                    {w.notes && (
                      <p className="text-xs text-iron-400 bg-iron-900/40 border-l border-iron-800 p-2.5 my-2.5 italic flex gap-1.5 items-start">
                        <AlignLeft size={13} className="shrink-0 mt-0.5 text-iron-500" />
                        <span>{w.notes}</span>
                      </p>
                    )}

                    {/* Exercise sets logged */}
                    <div className="mt-2 flex flex-col gap-3">
                      {w.exercises.map((ex, exIdx) => (
                        <div key={exIdx} className="bg-iron-900/30 border border-iron-900 p-2.5">
                          <p className="font-sans font-bold text-sm text-iron-200">{ex.name}</p>
                          {ex.notes && <p className="text-[10px] text-iron-500 italic mt-0.5">Note: {ex.notes}</p>}
                          
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {ex.sets.map((set, setIdx) => (
                              <span
                                key={setIdx}
                                className="text-[10px] bg-iron-950 border border-iron-850 px-2 py-0.5 text-iron-300 font-mono"
                              >
                                S{setIdx + 1}: {set.weight}kg × {set.reps} (RPE {set.rpe})
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
