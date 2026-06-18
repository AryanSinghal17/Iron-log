import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

interface TimerContextType {
  restSeconds: number;
  restDuration: number;
  isRestActive: boolean;
  startRest: (seconds: number) => void;
  cancelRest: () => void;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [restSeconds, setRestSeconds] = useState(0);
  const [restDuration, setRestDuration] = useState(0);
  const [isRestActive, setIsRestActive] = useState(false);
  const intervalRef = useRef<any>(null);

  // Play synthesized retro gym stopwatch beep
  const playGymBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // Beep 1
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(900, ctx.currentTime);
      gain1.gain.setValueAtTime(0.15, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.25);

      // Beep 2 (slightly higher pitch, slightly delayed for a clean double beep)
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1200, ctx.currentTime);
        gain2.gain.setValueAtTime(0.15, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.35);
      }, 300);

    } catch (e) {
      console.warn('Web Audio API not supported or blocked by user gesture:', e);
    }
  };

  const startRest = (seconds: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRestDuration(seconds);
    setRestSeconds(seconds);
    setIsRestActive(true);
  };

  const cancelRest = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRestSeconds(0);
    setIsRestActive(false);
  };

  useEffect(() => {
    if (isRestActive && restSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setRestSeconds((prev) => {
          if (prev <= 1) {
            setIsRestActive(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
            playGymBeep();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRestActive, restSeconds]);

  return (
    <TimerContext.Provider value={{ restSeconds, restDuration, isRestActive, startRest, cancelRest }}>
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  const context = useContext(TimerContext);
  if (!context) throw new Error('useTimer must be used within a TimerProvider');
  return context;
}
