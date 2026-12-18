import { Player, Difficulty } from '../types';
import { calculateWinner, isBoardFull } from './engine';

export function getAIMove(board: Player[], size: number, difficulty: Difficulty, aiPlayer: Player): number {
  const availableMoves = board.map((val, idx) => (val === null ? idx : null)).filter(val => val !== null) as number[];

  if (availableMoves.length === 0) return -1;

  if (difficulty === 'easy') {
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  if (difficulty === 'medium') {
    if (Math.random() > 0.5) {
      const bestMove = getBestMove(board, size, aiPlayer);
      if (bestMove !== -1) return bestMove;
    }
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  if (difficulty === 'hard') {
    if (Math.random() > 0.8) {
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
    return getBestMove(board, size, aiPlayer);
  }

  // impossible
  return getBestMove(board, size, aiPlayer);
}

function getBestMove(board: Player[], size: number, aiPlayer: Player): number {
  let bestScore = -Infinity;
  let move = -1;
  const maxDepth = size === 3 ? 9 : size === 4 ? 4 : 3;

  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      board[i] = aiPlayer;
      const score = minimax(board, size, 0, false, aiPlayer, -Infinity, Infinity, maxDepth);
      board[i] = null;
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

const SCORES = {
  WIN: 10,
  LOSE: -10,
  TIE: 0,
};

function minimax(board: Player[], size: number, depth: number, isMaximizing: boolean, aiPlayer: Player, alpha: number, beta: number, maxDepth: number): number {
  const { winner } = calculateWinner(board, size);
  const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';

  if (winner === aiPlayer) return SCORES.WIN - depth;
  if (winner === humanPlayer) return SCORES.LOSE + depth;
  if (isBoardFull(board) || depth >= maxDepth) return SCORES.TIE;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = aiPlayer;
        const score = minimax(board, size, depth + 1, false, aiPlayer, alpha, beta, maxDepth);
        board[i] = null;
        bestScore = Math.max(score, bestScore);
        alpha = Math.max(alpha, bestScore);
        if (beta <= alpha) break;
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = humanPlayer;
        const score = minimax(board, size, depth + 1, true, aiPlayer, alpha, beta, maxDepth);
        board[i] = null;
        bestScore = Math.min(score, bestScore);
        beta = Math.min(beta, bestScore);
        if (beta <= alpha) break;
      }
    }
    return bestScore;
  }
}
