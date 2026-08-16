import React from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'link';
  size?: 'sm' | 'md' | 'lg';
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-full font-semibold transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]";
    
    const variants = {
      primary: "bg-[#0A192F] text-white hover:bg-[#112240] hover:shadow-md shadow-sm border border-transparent",
      secondary: "bg-[#D4AF37] text-white hover:bg-[#C5A028] hover:shadow-md shadow-sm border border-transparent",
      outline: "border-2 border-[#0A192F] text-[#0A192F] hover:bg-[#0A192F] hover:text-white hover:shadow-md",
      ghost: "hover:bg-slate-100 text-[#0A192F]",
      link: "text-[#0A192F] underline-offset-4 hover:underline",
    };

    const sizes = {
      sm: "h-9 px-5 py-2 text-sm",
      md: "h-11 px-6 py-2",
      lg: "h-14 px-8 py-3 text-lg tracking-wide",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
