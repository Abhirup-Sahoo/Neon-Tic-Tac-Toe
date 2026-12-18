import React from 'react';
import { motion } from 'framer-motion';
import { Player } from '../../types';
import { cn } from '../../lib/utils';
import { audioManager } from '../../lib/audioManager';

interface CellProps {
  value: Player;
  onClick: () => void;
  isWinningLine: boolean;
  theme: 'classic' | 'neon' | 'electric';
  disabled: boolean;
}

export const Cell: React.FC<CellProps> = ({ value, onClick, isWinningLine, theme, disabled }) => {
  const getStyle = () => {
    if (theme === 'neon') {
      return {
        X: "text-blue-400 drop-shadow-[0_0_10px_rgba(96,165,250,0.8)]",
        O: "text-pink-400 drop-shadow-[0_0_10px_rgba(244,114,182,0.8)]"
      };
    }
    if (theme === 'electric') {
      return {
        X: "text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,1)]",
        O: "text-purple-400 drop-shadow-[0_0_15px_rgba(192,132,252,1)]"
      };
    }
    // classic
    return {
      X: "text-blue-500",
      O: "text-red-500"
    };
  };

  const styles = getStyle();

  const handlePointerEnter = () => {
    if (!disabled && !value) {
      audioManager.playSfx('sfx_tile_tap');
    }
  };

  return (
    <motion.button
      whileHover={!disabled && !value ? { scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" } : {}}
      whileTap={!disabled && !value ? { scale: 0.95 } : {}}
      onClick={onClick}
      onPointerEnter={handlePointerEnter}
      disabled={disabled || value !== null}
      className={cn(
        "h-full w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm flex items-center justify-center text-5xl md:text-7xl font-bold transition-colors",
        isWinningLine ? "bg-white/20 border-white/30" : "",
        !value && !disabled ? "cursor-pointer" : "cursor-default"
      )}
    >
      {value && (
        <motion.span
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={styles[value as 'X' | 'O']}
        >
          {value}
        </motion.span>
      )}
    </motion.button>
  );
};
