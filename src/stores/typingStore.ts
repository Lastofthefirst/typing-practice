import { createSignal, createEffect } from 'solid-js';
import type { Sentence, CharacterResult, UserProgress, Statistics } from '../types';
import { calculateStatistics, findWeakBigrams } from '../utils/statistics';

// Sample sentences for initial testing
const SAMPLE_SENTENCES: Sentence[] = [
  {
    id: '1',
    text: 'The cat sat on the mat.',
    difficulty: 0,
    score: 100,
    wordCount: 6,
    averageWordLength: 3,
    commonBigramPercentage: 85,
    readabilityScore: 95,
  },
  {
    id: '2',
    text: 'A quick brown fox jumps over the lazy dog.',
    difficulty: 1,
    score: 500,
    wordCount: 9,
    averageWordLength: 4,
    commonBigramPercentage: 75,
    readabilityScore: 85,
  },
];

// Create signals for global state
const [sentences, setSentences] = createSignal<Sentence[]>(SAMPLE_SENTENCES);
const [currentSentenceIndex, setCurrentSentenceIndex] = createSignal(0);
const [userInput, setUserInput] = createSignal('');
const [characterResults, setCharacterResults] = createSignal<CharacterResult[]>([]);
const [sessionStartTime, setSessionStartTime] = createSignal<number | null>(null);
const [isSessionActive, setIsSessionActive] = createSignal(false);
const [currentStats, setCurrentStats] = createSignal<Statistics>({
  wpm: 0,
  accuracy: 100,
  errors: 0,
  totalCharacters: 0,
  correctCharacters: 0,
  timeElapsed: 0,
});

// User progress
const [userProgress, setUserProgress] = createSignal<UserProgress>({
  totalSessions: 0,
  averageWpm: 0,
  averageAccuracy: 0,
  completedSentences: [],
  weakBigrams: new Map(),
  totalPracticeTime: 0,
  level: 0,
});

// Load user progress from localStorage
const loadProgress = () => {
  try {
    const saved = localStorage.getItem('typing-practice-progress');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Convert weakBigrams array back to Map
      if (parsed.weakBigrams) {
        parsed.weakBigrams = new Map(parsed.weakBigrams);
      }
      setUserProgress(parsed);
    }
  } catch (error) {
    console.error('Failed to load progress:', error);
  }
};

// Save user progress to localStorage
const saveProgress = () => {
  try {
    const progress = userProgress();
    // Convert Map to array for JSON serialization
    const serializable = {
      ...progress,
      weakBigrams: Array.from(progress.weakBigrams.entries()),
    };
    localStorage.setItem('typing-practice-progress', JSON.stringify(serializable));
  } catch (error) {
    console.error('Failed to save progress:', error);
  }
};

// Load sentences from localStorage
const loadSentences = () => {
  try {
    const saved = localStorage.getItem('typing-practice-sentences');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        setSentences(parsed);
      }
    }
  } catch (error) {
    console.error('Failed to load sentences:', error);
  }
};

// Initialize on module load
loadProgress();
loadSentences();

// Auto-save progress when it changes
createEffect(() => {
  saveProgress();
});

export const typingStore = {
  // Getters
  sentences,
  currentSentence: () => sentences()[currentSentenceIndex()] || null,
  currentSentenceIndex,
  userInput,
  characterResults,
  sessionStartTime,
  isSessionActive,
  currentStats,
  userProgress,

  // Actions
  setSentences: (newSentences: Sentence[]) => {
    setSentences(newSentences);
    try {
      localStorage.setItem('typing-practice-sentences', JSON.stringify(newSentences));
    } catch (error) {
      console.error('Failed to save sentences:', error);
    }
  },

  startSession: () => {
    setSessionStartTime(Date.now());
    setIsSessionActive(true);
    setUserInput('');
    setCharacterResults([]);
  },

  handleInput: (input: string) => {
    const sentence = typingStore.currentSentence();
    if (!sentence) return;

    // Start session on first input
    if (!isSessionActive()) {
      typingStore.startSession();
    }

    setUserInput(input);

    // Record character results
    const results: CharacterResult[] = [];
    for (let i = 0; i < input.length; i++) {
      results.push({
        character: input[i],
        correct: input[i] === sentence.text[i],
        timestamp: Date.now(),
      });
    }
    setCharacterResults(results);

    // Update statistics
    const stats = calculateStatistics(
      results,
      sessionStartTime() || Date.now()
    );
    setCurrentStats(stats);

    // Check if sentence is complete
    if (input === sentence.text) {
      typingStore.completeSession();
    }
  },

  completeSession: () => {
    const sentence = typingStore.currentSentence();
    if (!sentence) return;

    setIsSessionActive(false);
    const endTime = Date.now();

    // Calculate final statistics
    const stats = calculateStatistics(
      characterResults(),
      sessionStartTime() || endTime,
      endTime
    );

    // Update user progress
    const progress = userProgress();
    const weakBigrams = findWeakBigrams(sentence.text, characterResults());

    // Merge weak bigrams
    for (const [bigram, count] of weakBigrams.entries()) {
      progress.weakBigrams.set(
        bigram,
        (progress.weakBigrams.get(bigram) || 0) + count
      );
    }

    // Calculate new averages
    const totalSessions = progress.totalSessions + 1;
    const newAverageWpm =
      (progress.averageWpm * progress.totalSessions + stats.wpm) / totalSessions;
    const newAverageAccuracy =
      (progress.averageAccuracy * progress.totalSessions + stats.accuracy) / totalSessions;

    setUserProgress({
      totalSessions,
      averageWpm: Math.round(newAverageWpm),
      averageAccuracy: Math.round(newAverageAccuracy),
      completedSentences: [...new Set([...progress.completedSentences, sentence.id])],
      weakBigrams: progress.weakBigrams,
      totalPracticeTime: progress.totalPracticeTime + stats.timeElapsed,
      level: Math.min(4, Math.floor(totalSessions / 10)), // Level up every 10 sessions
    });
  },

  nextSentence: () => {
    const nextIndex = (currentSentenceIndex() + 1) % sentences().length;
    setCurrentSentenceIndex(nextIndex);
    setUserInput('');
    setCharacterResults([]);
    setIsSessionActive(false);
    setSessionStartTime(null);
    setCurrentStats({
      wpm: 0,
      accuracy: 100,
      errors: 0,
      totalCharacters: 0,
      correctCharacters: 0,
      timeElapsed: 0,
    });
  },

  previousSentence: () => {
    const prevIndex = currentSentenceIndex() === 0
      ? sentences().length - 1
      : currentSentenceIndex() - 1;
    setCurrentSentenceIndex(prevIndex);
    setUserInput('');
    setCharacterResults([]);
    setIsSessionActive(false);
    setSessionStartTime(null);
    setCurrentStats({
      wpm: 0,
      accuracy: 100,
      errors: 0,
      totalCharacters: 0,
      correctCharacters: 0,
      timeElapsed: 0,
    });
  },

  reset: () => {
    setUserInput('');
    setCharacterResults([]);
    setIsSessionActive(false);
    setSessionStartTime(null);
    setCurrentStats({
      wpm: 0,
      accuracy: 100,
      errors: 0,
      totalCharacters: 0,
      correctCharacters: 0,
      timeElapsed: 0,
    });
  },
};
