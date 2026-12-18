export type Player = 'X' | 'O' | null;

export type GameMode = 'local' | 'ai' | 'online';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'impossible';

export interface GameState {
  board: Player[];
  xIsNext: boolean;
  winner: Player;
  winningLine: number[] | null;
  history: { board: Player[]; xIsNext: boolean }[];
  historyStep: number;
}

export interface UserStats {
  wins: number;
  losses: number;
  draws: number;
  xp: number;
  level: number;
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  stats: UserStats;
}

export interface RoomState {
  roomId: string;
  hostId: string;
  guestId?: string;
  status: 'waiting' | 'playing' | 'finished';
  gameState: GameState;
  boardSize: number;
}
