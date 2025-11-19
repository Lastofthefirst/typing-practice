import type { CharacterResult, Statistics } from '../types';

/**
 * Calculate Words Per Minute (WPM)
 * Standard WPM calculation: (characters / 5) / minutes
 */
export function calculateWPM(characters: number, timeInMs: number): number {
  if (timeInMs === 0) return 0;
  const minutes = timeInMs / 60000;
  return Math.round((characters / 5) / minutes);
}

/**
 * Calculate accuracy percentage
 */
export function calculateAccuracy(correct: number, total: number): number {
  if (total === 0) return 100;
  return Math.round((correct / total) * 100);
}

/**
 * Calculate statistics from character results
 */
export function calculateStatistics(
  characters: CharacterResult[],
  startTime: number,
  endTime?: number
): Statistics {
  const totalCharacters = characters.length;
  const correctCharacters = characters.filter(c => c.correct).length;
  const errors = totalCharacters - correctCharacters;

  const timeElapsed = endTime ? endTime - startTime : Date.now() - startTime;
  const wpm = calculateWPM(correctCharacters, timeElapsed);
  const accuracy = calculateAccuracy(correctCharacters, totalCharacters);

  return {
    wpm,
    accuracy,
    errors,
    totalCharacters,
    correctCharacters,
    timeElapsed,
  };
}

/**
 * Extract bigrams (two-character sequences) from text
 */
export function extractBigrams(text: string): string[] {
  const bigrams: string[] = [];
  for (let i = 0; i < text.length - 1; i++) {
    bigrams.push(text.substring(i, i + 2).toLowerCase());
  }
  return bigrams;
}

/**
 * Find weak bigrams based on error patterns
 */
export function findWeakBigrams(
  text: string,
  characters: CharacterResult[]
): Map<string, number> {
  const weakBigrams = new Map<string, number>();

  for (let i = 0; i < characters.length - 1; i++) {
    if (!characters[i].correct || !characters[i + 1].correct) {
      const bigram = (text[i] + text[i + 1]).toLowerCase();
      weakBigrams.set(bigram, (weakBigrams.get(bigram) || 0) + 1);
    }
  }

  return weakBigrams;
}

/**
 * Format time in milliseconds to readable string
 */
export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes > 0) {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  return `${seconds}s`;
}
