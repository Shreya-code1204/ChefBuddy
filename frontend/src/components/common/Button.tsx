import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'panic' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}: ButtonProps) => {
  // Base classes enforcing exact 12px radius (rounded-base / rounded-[12px])
  const baseClasses =
    'inline-flex items-center justify-center font-medium rounded-base transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]';

  // Variant mappings
  const variants = {
    // Primary: Solid #F97316 with white text
    primary:
      'bg-[#F97316] text-white hover:bg-[#ea580c] shadow-soft-sm focus:ring-[#F97316]/50 border border-transparent',
    // Secondary: White surface with subtle border
    secondary:
      'bg-white text-slate-800 hover:bg-slate-50 border border-[#E5E7EB] shadow-soft-sm focus:ring-slate-300',
    // Panic Button: High-contrast panic variant
    panic:
      'bg-panic-red text-white hover:bg-red-600 shadow-soft-sm shadow-red-500/20 focus:ring-panic-red font-bold animate-pulse border border-transparent',
    // Outline variant
    outline:
      'bg-transparent border border-primary text-primary hover:bg-primary/5 focus:ring-primary',
    // Ghost variant
    ghost:
      'bg-transparent text-slate-600 hover:bg-slate-100 focus:ring-slate-300 border border-transparent',
  };

  // Size mappings maintaining 12px border radius across all sizes
  const sizes = {
    sm: 'px-3.5 py-2 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-7 py-3.5 text-base gap-2.5',
  };

  const currentVariant = variants[variant] || variants.primary;
  const currentSize = sizes[size] || sizes.md;

  return (
    <motion.button
      whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      className={`${baseClasses} ${currentVariant} ${currentSize} ${className}`}
      disabled={disabled || isLoading}
      {...(props as any)}
    >
      {isLoading ? (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        leftIcon && <span className="flex-shrink-0">{leftIcon}</span>
      )}

      <span>{children}</span>

      {!isLoading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
    </motion.button>
  );
};
