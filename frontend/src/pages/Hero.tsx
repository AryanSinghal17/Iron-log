import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, registerUser, clearError } from '../store/slices/authSlice';
import { RootState, AppDispatch } from '../store';
import { Dumbbell, ShieldAlert, Award } from 'lucide-react';

interface HeroProps {
  isRegister?: boolean;
}

export default function Hero({ isRegister = false }: HeroProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated, error, isLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [isRegister, dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister) {
      dispatch(registerUser({ username, email, password }));
    } else {
      dispatch(loginUser({ email, password }));
    }
  };

  // List of classic quotes for rotating motivation on login page
  const motivationQuotes = [
    "Progressive Overload is King.",
    "Blood & Guts.",
    "Train Hard, Recover Harder.",
    "No Excuses. Only Iron.",
    "The iron never lies to you."
  ];

  return (
    <div className="min-h-screen bg-iron-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Decorative Gritty Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-iron-900 via-iron-950 to-black z-0 opacity-80" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-gold-500/5 blur-[80px] -top-40 -left-40 pointer-events-none" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-blood-500/5 blur-[80px] -bottom-40 -right-40 pointer-events-none" />

      {/* Main Magazine Container */}
      <div className="w-full max-w-4xl z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* LEFT COLUMN: The Magazine Poster Cover */}
        <div className="md:col-span-7 flex flex-col justify-center text-left p-6 md:p-8 border-4 border-gold-500 bg-iron-900 shadow-[0_0_30px_rgba(234,179,8,0.15)] relative transform -rotate-1">
          {/* Magazine Corners */}
          <div className="absolute top-2 left-2 text-[10px] text-gold-500 font-bold uppercase tracking-widest">VOL. 80 / NO. 1</div>
          <div className="absolute top-2 right-2 text-[10px] text-iron-500 font-bold uppercase tracking-widest">JUNE 2026</div>

          <div className="mt-4 flex items-center gap-2">
            <Dumbbell className="text-gold-500 w-8 h-8 animate-pulse" />
            <span className="text-sm font-bold text-iron-400 tracking-widest uppercase">THE HARDCORE JOURNAL</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-display font-extrabold text-white mt-4 tracking-wider leading-none magazine-title">
            THE <br/>
            <span className="text-gold-500">IRON LOG</span>
          </h1>

          <div className="w-24 h-1.5 bg-blood-600 my-6" />

          <p className="text-2xl font-display text-gold-400 tracking-widest uppercase italic">
            Track Every Rep.<br/>
            Track Every Kilo.<br/>
            Build Your Legacy.
          </p>

          <p className="text-iron-300 text-sm mt-4 leading-relaxed font-sans max-w-md">
            Inspired by the Golden Era of Bodybuilding and Dorian Yates' intense high-intensity <strong>Blood & Guts</strong> training philosophy. Heavy duty tracking for serious lifters.
          </p>

          {/* Golden Badge Accent */}
          <div className="mt-8 flex gap-6 items-center border-t-2 border-iron-850 pt-6">
            <div className="flex flex-col">
              <span className="text-3xl font-display text-blood-500 font-bold leading-none">RPE 10</span>
              <span className="text-[10px] text-iron-500 uppercase font-bold tracking-wider mt-1">To Absolute Failure</span>
            </div>
            <div className="h-8 w-[1px] bg-iron-800" />
            <div className="flex flex-col">
              <span className="text-3xl font-display text-gold-500 font-bold leading-none">100%</span>
              <span className="text-[10px] text-iron-500 uppercase font-bold tracking-wider mt-1">Pure Dedication</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: The Auth Form Panel */}
        <div className="md:col-span-5 w-full bg-iron-900 border-2 border-iron-800 p-6 md:p-8 rounded shadow-2xl relative">
          <div className="absolute -top-3 right-6 bg-blood-600 text-white font-display text-xs px-2 py-0.5 tracking-wider uppercase border border-black transform rotate-2">
            {isRegister ? 'JOIN WORKOUT' : 'LIFTER SIGNIN'}
          </div>

          <h2 className="text-3xl font-display text-gold-500 mb-6 tracking-wide">
            {isRegister ? 'CREATE ACCOUNT' : 'ENTER TEMPLE OF IRON'}
          </h2>

          {error && (
            <div className="mb-4 bg-blood-800/20 border border-blood-700 p-3 flex items-start gap-2 text-blood-500 text-sm">
              <ShieldAlert className="shrink-0 w-4 h-4 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isRegister && (
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">username</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DorianYates"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-iron-950 border border-iron-800 focus:border-gold-500 text-iron-100 rounded px-3.5 py-2.5 outline-none font-sans text-sm transition-colors"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">email address</label>
              <input
                type="email"
                required
                placeholder="yates@bloodandguts.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-iron-950 border border-iron-800 focus:border-gold-500 text-iron-100 rounded px-3.5 py-2.5 outline-none font-sans text-sm transition-colors"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-widest text-iron-400 mb-1">password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-iron-950 border border-iron-800 focus:border-gold-500 text-iron-100 rounded px-3.5 py-2.5 outline-none font-sans text-sm transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-gold w-full mt-2 font-bold py-3 flex items-center justify-center disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-t-iron-950 border-iron-700 rounded-full animate-spin"></div>
              ) : isRegister ? (
                'INITIALIZE ACCOUNT'
              ) : (
                'BEGIN TRAINING SESSION'
              )}
            </button>
          </form>

          {/* Form switch link */}
          <div className="mt-6 text-center border-t border-iron-850 pt-4 text-xs">
            {isRegister ? (
              <span className="text-iron-400">
                Already registered?{' '}
                <Link to="/login" className="text-gold-500 font-bold hover:underline">
                  Log in here
                </Link>
              </span>
            ) : (
              <span className="text-iron-400">
                New to the iron?{' '}
                <Link to="/register" className="text-gold-500 font-bold hover:underline">
                  Register now
                </Link>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Rotating Motivational Footer Banner */}
      <div className="absolute bottom-6 w-full text-center z-10 font-display text-sm tracking-widest text-iron-500 uppercase select-none">
        " {motivationQuotes[isRegister ? 0 : 2]} "
      </div>
    </div>
  );
}
