export interface Sentence {
  id: string;
  text: string;
  difficulty: number; // 0-4: beginner to advanced
  score: number; // Overall ranking score
  wordCount: number;
  averageWordLength: number;
  commonBigramPercentage: number;
  readabilityScore: number;
}

export interface TypingSession {
  id: string;
  sentenceId: string;
  startTime: number;
  endTime?: number;
  characters: CharacterResult[];
  wpm: number;
  accuracy: number;
  errors: number;
}

export interface CharacterResult {
  character: string;
  correct: boolean;
  timestamp: number;
}

export interface UserProgress {
  totalSessions: number;
  averageWpm: number;
  averageAccuracy: number;
  completedSentences: string[];
  weakBigrams: Map<string, number>; // bigram -> error count
  totalPracticeTime: number; // in milliseconds
  level: number; // Current difficulty level
}

export interface Statistics {
  wpm: number;
  accuracy: number;
  errors: number;
  totalCharacters: number;
  correctCharacters: number;
  timeElapsed: number;
}
