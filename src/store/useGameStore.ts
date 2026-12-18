import { create } from 'zustand';
import { Player, GameMode, Difficulty } from '../types';
import { calculateWinner } from '../game/engine';

import { audioManager } from '../lib/audioManager';

interface GameState {
  boardSize: number;
  board: Player[];
  xIsNext: boolean;
  winner: Player;
  winningLine: number[] | null;
  mode: GameMode;
  difficulty: Difficulty;
  isPaused: boolean;
  history: { board: Player[]; xIsNext: boolean }[];
  historyStep: number;
  roomId: string | null;
  onlineRole: Player;

  initGame: (mode: GameMode, boardSize: number, difficulty?: Difficulty) => void;
  makeMove: (index: number) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
  setPaused: (paused: boolean) => void;
  syncState: (board: Player[], xIsNext: boolean, winner: Player, winningLine: number[] | null) => void;
  setRoom: (roomId: string, onlineRole: Player) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  boardSize: 3,
  board: Array(9).fill(null),
  xIsNext: true,
  winner: null,
  winningLine: null,
  mode: 'local',
  difficulty: 'medium',
  isPaused: false,
  history: [{ board: Array(9).fill(null), xIsNext: true }],
  historyStep: 0,
  roomId: null,
  onlineRole: null,

  initGame: (mode, boardSize, difficulty = 'medium') => {
    const initialBoard = Array(boardSize * boardSize).fill(null);
    set({
      mode,
      boardSize,
      difficulty,
      board: initialBoard,
      xIsNext: true,
      winner: null,
      winningLine: null,
      history: [{ board: initialBoard, xIsNext: true }],
      historyStep: 0,
      isPaused: false,
      roomId: null,
      onlineRole: null,
    });
  },

  makeMove: (index) => {
    const state = get();
    if (state.winner || state.board[index] || state.isPaused) {
      audioManager.playSfx('sfx_error');
      return;
    }

    // For online, ensure player can only move their own turn
    if (state.mode === 'online' && state.onlineRole !== (state.xIsNext ? 'X' : 'O')) {
      audioManager.playSfx('sfx_error');
      return;
    }

    audioManager.playSfx(state.xIsNext ? 'sfx_place_x' : 'sfx_place_o');

    const newHistory = state.history.slice(0, state.historyStep + 1);
    const current = newHistory[newHistory.length - 1];
    const newBoard = [...current.board];
    newBoard[index] = state.xIsNext ? 'X' : 'O';

    const { winner, line } = calculateWinner(newBoard, state.boardSize);

    set({
      board: newBoard,
      xIsNext: !state.xIsNext,
      winner,
      winningLine: line,
      history: [...newHistory, { board: newBoard, xIsNext: !state.xIsNext }],
      historyStep: newHistory.length,
    });
  },

  undo: () => {
    const state = get();
    if (state.historyStep > 0 && state.mode !== 'online') {
      audioManager.playSfx('sfx_undo');
      const step = state.historyStep - 1;
      const prev = state.history[step];
      const { winner, line } = calculateWinner(prev.board, state.boardSize);
      set({
        board: prev.board,
        xIsNext: prev.xIsNext,
        winner,
        winningLine: line,
        historyStep: step,
      });
    } else {
      audioManager.playSfx('sfx_error');
    }
  },

  redo: () => {
    const state = get();
    if (state.historyStep < state.history.length - 1 && state.mode !== 'online') {
      audioManager.playSfx('sfx_redo');
      const step = state.historyStep + 1;
      const next = state.history[step];
      const { winner, line } = calculateWinner(next.board, state.boardSize);
      set({
        board: next.board,
        xIsNext: next.xIsNext,
        winner,
        winningLine: line,
        historyStep: step,
      });
    } else {
      audioManager.playSfx('sfx_error');
    }
  },

  reset: () => {
    const state = get();
    const initialBoard = Array(state.boardSize * state.boardSize).fill(null);
    set({
      board: initialBoard,
      xIsNext: true,
      winner: null,
      winningLine: null,
      history: [{ board: initialBoard, xIsNext: true }],
      historyStep: 0,
      isPaused: false,
    });
  },

  setPaused: (isPaused) => set({ isPaused }),

  syncState: (board, xIsNext, winner, winningLine) => set({ board, xIsNext, winner, winningLine }),

  setRoom: (roomId, onlineRole) => set({ roomId, onlineRole }),
}));
