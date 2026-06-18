import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { logout } from '../store/slices/authSlice';
import { useTimer } from '../context/TimerContext';
import {
  Dumbbell,
  LayoutDashboard,
  Calendar,
  BookOpen,
  Apple,
  Scale,
  Award,
  LogOut,
  Menu,
  X,
  Play,
  Pause,
  Timer as TimerIcon
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state: RootState) => state.auth.user);
  const activeWorkout = useSelector((state: RootState) => state.workout.activeWorkout);
  const { restSeconds, restDuration, isRestActive, cancelRest } = useTimer();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Workout Splits', path: '/splits', icon: Dumbbell },
    { name: 'Training History', path: '/history', icon: Calendar },
    { name: 'Exercise Library', path: '/library', icon: BookOpen },
    { name: 'Iron Kitchen (Nutrition)', path: '/nutrition', icon: Apple },
    { name: 'Metrics & Photos', path: '/metrics', icon: Scale },
    { name: 'Badges & PRs', path: '/prs', icon: Award },
  ];

  // Helper to format active workout seconds -> HH:MM:SS
  const formatWorkoutTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs > 0 ? hrs + ':' : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const restPercent = restDuration > 0 ? (restSeconds / restDuration) * 100 : 0;

  return (
    <div className="min-h-screen bg-iron-950 flex flex-col md:flex-row relative">
      
      {/* MOBILE HEADER */}
      <header className="md:hidden bg-iron-900 border-b-2 border-iron-800 p-4 flex items-center justify-between z-30">
        <div className="flex items-center gap-2">
          <Dumbbell className="text-gold-500 w-7 h-7" />
          <h1 className="text-2xl font-display text-gold-500 tracking-wider">THE IRON LOG</h1>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="text-iron-300 hover:text-gold-500 transition-colors"
        >
          {isSidebarOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </header>

      {/* SIDEBAR NAVIGATION (Desktop & Mobile Drawer) */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-iron-900 border-r-2 border-iron-800 flex flex-col justify-between z-40 transform transition-transform duration-300
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="flex flex-col">
          {/* Logo / Header */}
          <div className="p-6 border-b-2 border-iron-850 flex items-center gap-3">
            <Dumbbell className="text-gold-500 w-8 h-8 filter drop-shadow-[0_0_5px_#eab308]" />
            <div>
              <h2 className="text-2xl font-display text-gold-500 tracking-widest leading-none">THE IRON LOG</h2>
              <span className="text-[10px] text-iron-500 font-bold uppercase tracking-widest">Blood & Guts Edition</span>
            </div>
          </div>

          {/* User Brief */}
          {user && (
            <div className="px-6 py-4 border-b border-iron-850 bg-iron-950/40">
              <p className="text-xs text-iron-500 font-bold uppercase">LIFTER:</p>
              <p className="font-display text-lg text-iron-100 tracking-wide truncate">{user.username}</p>
            </div>
          )}

          {/* Menu Items */}
          <nav className="p-4 flex flex-col gap-1.5 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3.5 px-4 py-3 font-display uppercase tracking-wider text-base transition-all duration-200 border border-transparent
                    ${isActive
                      ? 'bg-iron-800 text-gold-500 border-l-4 border-l-gold-500 border-iron-700 shadow-inner'
                      : 'text-iron-400 hover:text-iron-100 hover:bg-iron-850/50'
                    }`}
                >
                  <Icon size={18} className={isActive ? 'text-gold-500' : 'text-iron-400'} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-iron-850 flex flex-col gap-3 bg-iron-950/20">
          
          {/* Active Workout Widget */}
          {activeWorkout.isActive && (
            <Link
              to="/workout/active"
              onClick={() => setIsSidebarOpen(false)}
              className="flex items-center justify-between p-3 bg-blood-800/20 border border-blood-700 hover:bg-blood-800/40 transition-all rounded shadow-md animate-pulse"
            >
              <div className="flex items-center gap-2">
                <Play className="text-blood-500 fill-blood-500 w-4 h-4" />
                <span className="text-xs font-display tracking-widest text-iron-200 uppercase">ACTIVE SESSION</span>
              </div>
              <span className="font-mono text-sm text-iron-100 bg-iron-950 px-2 py-0.5 rounded border border-iron-850">
                {formatWorkoutTime(activeWorkout.duration)}
              </span>
            </Link>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 font-display uppercase tracking-wider text-iron-400 hover:text-blood-500 hover:bg-iron-850/30 transition-all duration-200 border border-transparent w-full"
          >
            <LogOut size={18} />
            <span>LOGOUT SESSION</span>
          </button>
        </div>
      </aside>

      {/* SIDEBAR BACKDROP (Mobile) */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
        />
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col p-4 md:p-8 min-h-screen overflow-x-hidden relative">
        {children}
        
        {/* GLOBAL DYNAMIC REST TIMER OVERLAY (Floating Bottom Right) */}
        {isRestActive && (
          <div className="fixed bottom-6 right-6 z-50 industrial-panel-accent-gold p-4 flex items-center gap-4 bg-iron-900 rounded-lg shadow-2xl max-w-sm select-none border-2 border-gold-500 animate-bounce">
            
            {/* SVG Circular Countdown */}
            <div className="relative w-14 h-14 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  stroke="#222"
                  strokeWidth="4"
                  fill="transparent"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  stroke="#eab308"
                  strokeWidth="4"
                  fill="transparent"
                  strokeDasharray="150"
                  strokeDashoffset={150 - (150 * restPercent) / 100}
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>
              <span className="font-mono font-bold text-lg text-gold-500 z-10">{restSeconds}s</span>
            </div>
            
            <div>
              <p className="font-display text-sm tracking-wide text-gold-500 leading-none">REST IN PROGRESS</p>
              <p className="text-[10px] text-iron-400 uppercase tracking-widest mt-1">Get ready for your next set</p>
              <button
                onClick={cancelRest}
                className="mt-1 text-[10px] font-display uppercase tracking-wider text-blood-500 hover:underline"
              >
                Skip Timer
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
