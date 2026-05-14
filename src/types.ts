export interface Word {
  id: string;
  english: string;
  chinese: string;
  partOfSpeech?: string;
  level: string; // M1, M2, etc.
}

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  RESULT = 'RESULT',
  STUDY = 'STUDY'
}

export interface QuizQuestion {
  targetWord: Word;
  options: Word[];
}