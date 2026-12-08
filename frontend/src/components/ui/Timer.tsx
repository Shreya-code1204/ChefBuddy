import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';
import { Button } from './Button';

interface TimerProps {
  initialSeconds: number;
  onComplete?: () => void;
  className?: string;
}

export const Timer = ({ initialSeconds, onComplete, className = '' }: TimerProps) => {
  const [secondsRemaining, setSecondsRemaining] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<any>(null);

  // Reset timer whenever initialSeconds prop changes (e.g. user goes to next step)
  useEffect(() => {
    setSecondsRemaining(initialSeconds);
    setIsRunning(false);
  }, [initialSeconds]);

  // Handle countdown logic
  useEffect(() => {
    if (isRunning && secondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            if (onComplete) onComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, secondsRemaining, onComplete]);

  const togglePlayPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsRemaining(initialSeconds);
  };

  const adjustTime = (amount: number) => {
    setSecondsRemaining((prev) => Math.max(0, prev + amount));
  };

  // Formatting helper
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Circular progress calculations
  const total = initialSeconds > 0 ? initialSeconds : 60; // fallback to avoid division by zero
  const percentage = (secondsRemaining / total) * 100;
  const radius = 60;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const isExpired = secondsRemaining === 0;

  return (
    <div className={`flex flex-col items-center justify-center p-6 bg-white border border-cream-200/80 rounded-3xl shadow-soft-sm relative overflow-hidden ${className}`}>
      {/* Visual background element that pulses red when expired */}
      <AnimatePresence>
        {isExpired && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.15, 0.35, 0.15] }}
            exit={{ opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="absolute inset-0 bg-error-500 pointer-events-none"
          />
        )}
      </AnimatePresence>

      <div className="relative flex items-center justify-center w-40 h-40">
        {/* SVG Circle Progress */}
        <svg className="w-full h-full -rotate-90 select-none">
          {/* Background circle */}
          <circle
            stroke="#FFF3E5" // cream-200
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius + stroke}
            cy={radius + stroke}
            className="translate-x-[12px] translate-y-[12px]"
          />
          {/* Active progress circle */}
          <motion.circle
            stroke={isExpired ? '#EF4444' : '#F97316'} // error-500 or primary
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius + stroke}
            cy={radius + stroke}
            className="translate-x-[12px] translate-y-[12px] transition-[stroke-dashoffset] duration-300"
          />
        </svg>

        {/* Digital Clock Text Overlay */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <motion.span
            animate={isExpired ? { scale: [1, 1.1, 1] } : {}}
            transition={isExpired ? { repeat: Infinity, duration: 1 } : {}}
            className={`text-3xl font-black font-mono tracking-tight select-all
              ${isExpired ? 'text-error font-extrabold' : 'text-slate-800'}`}
          >
            {formatTime(secondsRemaining)}
          </motion.span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            {isExpired ? 'Time up!' : isRunning ? 'Cooking' : 'Paused'}
          </span>
        </div>
      </div>

      {/* Adjuster Buttons */}
      <div className="flex gap-2.5 mt-5">
        <button
          onClick={() => adjustTime(-60)}
          disabled={secondsRemaining < 60}
          className="p-2 bg-cream-50 hover:bg-cream-200 border border-cream-300 text-slate-500 rounded-xl transition disabled:opacity-30 disabled:pointer-events-none"
          title="Subtract 1 minute"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="flex items-center text-xs font-bold text-slate-400 uppercase px-2 select-none">
          Min
        </span>
        <button
          onClick={() => adjustTime(60)}
          className="p-2 bg-cream-50 hover:bg-cream-200 border border-cream-300 text-slate-500 rounded-xl transition"
          title="Add 1 minute"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Controls: Play/Pause and Reset */}
      <div className="flex gap-3 mt-6 w-full">
        <Button
          variant={isRunning ? 'secondary' : isExpired ? 'danger' : 'primary'}
          onClick={togglePlayPause}
          className="flex-1 py-3 text-xs font-bold uppercase tracking-wider"
          leftIcon={isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
        >
          {isRunning ? 'Pause' : isExpired ? 'Start' : 'Start'}
        </Button>
        <Button
          variant="outline"
          onClick={handleReset}
          className="py-3 px-4"
          title="Reset timer"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
