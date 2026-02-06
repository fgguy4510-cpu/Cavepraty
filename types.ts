
export enum AppState {
  LOBBY = 'LOBBY',
  EDITOR = 'EDITOR',
  JOIN_ROOM = 'JOIN_ROOM',
  NICKNAME = 'NICKNAME',
  WAITING = 'WAITING',
  HOSTING = 'HOSTING',
  PLAYING = 'PLAYING',
  RESULTS = 'RESULTS'
}

export type QuizFrameType = 'NORMAL' | 'TRUE_FALSE' | 'RACE' | 'POP';

export interface QuizFrame {
  id: string;
  type: QuizFrameType;
  question: string;
  answers: string[]; // [Red, Yellow, Blue, Green]
  correctAnswer: number;
}

export interface Quiz {
  id: string;
  name: string;
  frames: QuizFrame[];
  isPublic: boolean;
  author?: string;
  createdAt?: number;
}

export interface Player {
  id: string;
  name: string;
  isBot: boolean;
  score: number;
  correctCount: number;
  wrongCount: number;
  progress: number;
  isFinished: boolean;
}

export interface GameSession {
  roomId: string;
  quiz: Quiz;
  players: Player[];
  status: 'waiting' | 'playing' | 'ended';
}
