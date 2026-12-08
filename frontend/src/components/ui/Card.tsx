import type { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'; // none (0px), sm (16px), md (20px), lg (24px), xl (32px)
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
    sm: 'p-4', // 16px
    md: 'p-5', // 20px
    lg: 'p-6', // 24px
    xl: 'p-8', // 32px
  }[padding];

  const shadowClasses = {
    none: '',
    sm: 'shadow-soft-sm',
    md: 'shadow-soft-md',
  }[shadow];

  return (
    <div
      className={`bg-white border border-cream-200/80 rounded-[20px] ${paddingClasses} ${shadowClasses} ${hoverClasses} ${className}`}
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
    <div className={`flex items-center justify-end gap-3 mt-6 pt-4 border-t border-cream-100 ${className}`} {...props}>
      {children}
    </div>
  );
};
