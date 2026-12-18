import { Player } from '../types';

export function calculateWinner(board: Player[], size: number): { winner: Player; line: number[] | null } {
  const lines: number[][] = [];

  // Rows
  for (let i = 0; i < size; i++) {
    const row = [];
    for (let j = 0; j < size; j++) {
      row.push(i * size + j);
    }
    lines.push(row);
  }

  // Columns
  for (let i = 0; i < size; i++) {
    const col = [];
    for (let j = 0; j < size; j++) {
      col.push(j * size + i);
    }
    lines.push(col);
  }

  // Diagonals
  const diag1 = [];
  const diag2 = [];
  for (let i = 0; i < size; i++) {
    diag1.push(i * size + i);
    diag2.push(i * size + (size - 1 - i));
  }
  lines.push(diag1);
  lines.push(diag2);

  for (const line of lines) {
    const first = board[line[0]];
    if (first && line.every(index => board[index] === first)) {
      return { winner: first, line };
    }
  }

  return { winner: null, line: null };
}

export function isBoardFull(board: Player[]): boolean {
  return board.every(cell => cell !== null);
}

export function validateGameState(oldBoard: Player[], newBoard: Player[], size: number, oldXIsNext: boolean, newXIsNext: boolean, newWinner: Player, _newWinningLine: number[] | null): boolean {
  if (oldBoard.length !== newBoard.length || newBoard.length !== size * size) return false;
  if (oldXIsNext === newXIsNext) return false; // turn must change

  // Only exactly 1 cell should have changed, from null to current turn player
  let diffCount = 0;
  let validChange = true;
  for (let i = 0; i < oldBoard.length; i++) {
    if (oldBoard[i] !== newBoard[i]) {
      diffCount++;
      if (oldBoard[i] !== null) validChange = false; // Cannot overwrite existing piece
      if (newBoard[i] !== (oldXIsNext ? 'X' : 'O')) validChange = false; // Must be correct player piece
    }
  }

  if (diffCount !== 1 || !validChange) return false;

  // Validate winner computation
  const calc = calculateWinner(newBoard, size);
  if (calc.winner !== newWinner) return false;

  return true;
}
