import { motion } from 'framer-motion';

export interface ProgressBarProps {
  value: number; // 0 to 100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export const ProgressBar = ({
  value,
  size = 'md',
  showLabel = false,
  className = ''
}: ProgressBarProps) => {
  // Bound progress value between 0 and 100
  const progress = Math.min(Math.max(value, 0), 100);

  const heights = {
    sm: 'h-1.5',
    md: 'h-3',
    lg: 'h-4',
  }[size];

  return (
    <div className={`w-full space-y-2 ${className}`}>
      {showLabel && (
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-slate-400 select-none">
          <span>Cooking Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
      )}
      {/* Outer container */}
      <div className={`w-full bg-cream-300 rounded-full overflow-hidden shadow-inner p-0.5 ${heights}`}>
        {/* Animated fill using framer-motion */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="h-full bg-primary rounded-full shadow-soft-sm"
        />
      </div>
    </div>
  );
};
