import type { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  shadow?: 'none' | 'sm' | 'md';
}

export const Card = ({
  children,
  className = '',
  hoverable = false,
  padding = 'lg',
  shadow = 'sm',
  ...props
}: CardProps) => {
  const hoverClasses = hoverable
    ? 'transition-all duration-300 hover:shadow-soft-md hover:-translate-y-0.5 cursor-pointer'
    : '';

  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
    xl: 'p-8',
  }[padding];

  const shadowClasses = {
    none: '',
    sm: 'shadow-soft-sm',
    md: 'shadow-soft-md',
  }[shadow];

  return (
    <div
      className={`bg-white border border-[#E5E7EB] rounded-container ${paddingClasses} ${shadowClasses} ${hoverClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({
  children,
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div className={`flex flex-col gap-1.5 mb-4 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardTitle = ({
  children,
  className = '',
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => {
  return (
    <h3
      className={`text-xl font-bold text-slate-800 tracking-tight ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
};

export const CardDescription = ({
  children,
  className = '',
  ...props
}: HTMLAttributes<HTMLParagraphElement>) => {
  return (
    <p className={`text-sm text-slate-500 leading-relaxed ${className}`} {...props}>
      {children}
    </p>
  );
};

export const CardContent = ({
  children,
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div className={`text-slate-600 leading-relaxed ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardFooter = ({
  children,
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={`flex items-center justify-end gap-3 mt-6 pt-4 border-t border-[#E5E7EB] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
