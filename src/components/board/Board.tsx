import React from 'react';
import { Player } from '../../types';
import { Cell } from './Cell';
import { cn } from '../../lib/utils';
import { useAppStore } from '../../store/useAppStore';

interface BoardProps {
  board: Player[];
  size: number;
  winningLine: number[] | null;
  onCellClick: (index: number) => void;
  disabled: boolean;
}

export const Board: React.FC<BoardProps> = ({ board, size, winningLine, onCellClick, disabled }) => {
  const { settings } = useAppStore();

  const getGridClass = () => {
    switch (size) {
      case 3: return "grid-cols-3 grid-rows-3 gap-3 md:gap-4 w-[300px] h-[300px] md:w-[400px] md:h-[400px]";
      case 4: return "grid-cols-4 grid-rows-4 gap-2 md:gap-3 w-[320px] h-[320px] md:w-[480px] md:h-[480px]";
      case 5: return "grid-cols-5 grid-rows-5 gap-2 w-[350px] h-[350px] md:w-[500px] md:h-[500px]";
      default: return "grid-cols-3 grid-rows-3 gap-4 w-[300px] h-[300px]";
    }
  };

  const getBoardThemeClass = () => {
    switch (settings.boardTheme) {
      case 'neon': return "shadow-[0_0_50px_rgba(59,130,246,0.3)] border-blue-500/30";
      case 'cyber': return "shadow-[0_0_50px_rgba(236,72,153,0.3)] border-pink-500/30";
      case 'glass': return "shadow-2xl border-white/20";
      default: return "shadow-xl border-gray-700";
    }
  };

  return (
    <div className={cn(
      "grid p-4 md:p-6 rounded-3xl bg-black/40 backdrop-blur-xl border mx-auto relative",
      getGridClass(),
      getBoardThemeClass()
    )}>
      {board.map((cell, index) => (
        <Cell
          key={index}
          value={cell}
          onClick={() => onCellClick(index)}
          isWinningLine={winningLine?.includes(index) ?? false}
          theme={settings.pieceTheme}
          disabled={disabled}
        />
      ))}
    </div>
  );
};
