import React, { useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, description, error, className = '', disabled, ...props }, ref) => {
    const id = useId();
    const errorId = `${id}-error`;
    const descriptionId = `${id}-description`;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={id}
            className="text-sm font-semibold text-slate-700 select-none px-1"
          >
            {label}
          </label>
        )}

        <div className="relative">
          <input
            id={id}
            ref={ref}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={
              error
                ? errorId
                : description
                ? descriptionId
                : undefined
            }
            className={`w-full px-4 py-3 bg-[#FFFDF9] border rounded-base text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:bg-slate-50 disabled:pointer-events-none
              ${
                error
                  ? 'border-error focus:border-error focus:ring-error/20'
                  : 'border-[#E5DDD0] focus:border-[#9d4300] focus:ring-[#F97316]/15 shadow-soft-sm'
              }
              ${className}`}
            {...props}
          />
        </div>

        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-error-600 px-1 mt-0.5"
          >
            {error}
          </p>
        )}

        {!error && description && (
          <p
            id={descriptionId}
            className="text-xs text-slate-400 px-1 mt-0.5"
          >
            {description}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
