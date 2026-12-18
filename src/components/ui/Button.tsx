import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';
import { audioManager } from '../../lib/audioManager';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, onMouseEnter, onClick, ...props }, ref) => {
    
    const baseStyles = "inline-flex items-center justify-center rounded-xl font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
    
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-lg shadow-blue-500/30",
      secondary: "bg-gray-800 text-white hover:bg-gray-700 focus:ring-gray-500",
      outline: "border-2 border-gray-700 text-gray-300 hover:bg-gray-800 focus:ring-gray-500",
      ghost: "text-gray-300 hover:bg-white/10 hover:text-white focus:ring-gray-500",
      glass: "bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 shadow-[0_4px_30px_rgba(0,0,0,0.1)]",
    };

    const sizes = {
      sm: "h-9 px-4 text-sm",
      md: "h-11 px-6 text-base",
      lg: "h-14 px-8 text-lg",
      icon: "h-11 w-11",
    };

    const handleHover = (e: React.MouseEvent<HTMLButtonElement>) => {
      audioManager.playSfx('sfx_hover');
      if (onMouseEnter) onMouseEnter(e);
    };

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      audioManager.playSfx(variant === 'glass' ? 'sfx_glass_tap' : 'sfx_click');
      if (onClick) onClick(e);
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.95 }}
        onMouseEnter={handleHover}
        onClick={handleClick}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
