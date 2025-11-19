import type { Sentence } from '../types';

/**
 * Common English bigrams with their frequency ranks
 * Top 50 most common bigrams in English
 */
export const COMMON_BIGRAMS = new Set([
  'th', 'he', 'in', 'er', 'an', 're', 'on', 'at', 'en', 'nd',
  'ti', 'es', 'or', 'te', 'of', 'ed', 'is', 'it', 'al', 'ar',
  'st', 'to', 'nt', 'ng', 'se', 'ha', 'as', 'ou', 'io', 'le',
  've', 'co', 'me', 'de', 'hi', 'ri', 'ro', 'ic', 'ne', 'ea',
  'ra', 'ce', 'li', 'ch', 'ur', 'll', 'ma', 'ta', 'ut', 'ho'
]);

/**
 * Fry's first 300 most common words (representing 65% of all text)
 * Shortened list of top 100 for practical use
 */
export const COMMON_WORDS = new Set([
  'the', 'of', 'and', 'a', 'to', 'in', 'is', 'you', 'that', 'it',
  'he', 'was', 'for', 'on', 'are', 'as', 'with', 'his', 'they', 'I',
  'at', 'be', 'this', 'have', 'from', 'or', 'one', 'had', 'by', 'word',
  'but', 'not', 'what', 'all', 'were', 'we', 'when', 'your', 'can', 'said',
  'there', 'use', 'an', 'each', 'which', 'she', 'do', 'how', 'their', 'if',
  'will', 'up', 'other', 'about', 'out', 'many', 'then', 'them', 'these', 'so',
  'some', 'her', 'would', 'make', 'like', 'him', 'into', 'time', 'has', 'look',
  'two', 'more', 'write', 'go', 'see', 'number', 'no', 'way', 'could', 'people',
  'my', 'than', 'first', 'water', 'been', 'call', 'who', 'oil', 'its', 'now',
  'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part'
]);

/**
 * Calculate the percentage of common bigrams in text
 * Higher percentage = easier for beginners
 */
export function calculateCommonBigramPercentage(text: string): number {
  const normalized = text.toLowerCase().replace(/[^a-z\s]/g, '');
  let commonCount = 0;
  let totalCount = 0;

  for (let i = 0; i < normalized.length - 1; i++) {
    const bigram = normalized.substring(i, i + 2);
    if (bigram.includes(' ')) continue;

    totalCount++;
    if (COMMON_BIGRAMS.has(bigram)) {
      commonCount++;
    }
  }

  return totalCount > 0 ? (commonCount / totalCount) * 100 : 0;
}

/**
 * Calculate the percentage of common words in text
 * Higher percentage = easier vocabulary
 */
export function calculateCommonWordPercentage(text: string): number {
  const words = text.toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 0);

  if (words.length === 0) return 0;

  const commonCount = words.filter(word => COMMON_WORDS.has(word)).length;
  return (commonCount / words.length) * 100;
}

/**
 * Calculate Flesch Reading Ease score
 * Higher score = easier to read (90-100 very easy, 0-30 very difficult)
 */
export function calculateFleschScore(text: string): number {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.split(/\s+/).filter(w => w.length > 0);
  const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);

  if (words.length === 0 || sentences.length === 0) return 0;

  const averageWordsPerSentence = words.length / sentences.length;
  const averageSyllablesPerWord = syllables / words.length;

  return Math.max(
    0,
    206.835 - 1.015 * averageWordsPerSentence - 84.6 * averageSyllablesPerWord
  );
}

/**
 * Count syllables in a word (simplified algorithm)
 */
function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length === 0) return 0;

  // Simple syllable counting heuristic
  const vowels = 'aeiouy';
  let count = 0;
  let previousWasVowel = false;

  for (let i = 0; i < word.length; i++) {
    const isVowel = vowels.includes(word[i]);
    if (isVowel && !previousWasVowel) {
      count++;
    }
    previousWasVowel = isVowel;
  }

  // Adjust for silent 'e'
  if (word.endsWith('e')) {
    count--;
  }

  // Ensure at least one syllable
  return Math.max(1, count);
}

/**
 * Calculate special character complexity
 * Returns a score from 0-10 based on punctuation and special characters
 */
export function calculateSpecialCharComplexity(text: string): number {
  const specialChars = text.match(/[^a-zA-Z0-9\s]/g) || [];
  const uniqueSpecialChars = new Set(specialChars);

  // Weight different types of special characters
  const complexityWeights: { [key: string]: number } = {
    '.': 0.5, ',': 0.5, '?': 1, '!': 1,
    ':': 1.5, ';': 1.5, '-': 1, "'": 0.5,
    '"': 1.5, '(': 2, ')': 2, '[': 2, ']': 2,
    '/': 2, '\\': 2, '&': 2, '@': 3, '#': 3,
    '$': 3, '%': 3, '^': 3, '*': 3
  };

  let complexity = 0;
  for (const char of uniqueSpecialChars) {
    complexity += complexityWeights[char] || 2;
  }

  // Normalize to 0-10 scale
  return Math.min(10, complexity);
}

/**
 * Calculate comprehensive difficulty score (0-4)
 * 0 = Beginner, 1 = Elementary, 2 = Intermediate, 3 = Advanced, 4 = Expert
 */
export function calculateDifficulty(text: string): number {
  const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
  const averageWordLength = text.replace(/[^a-zA-Z]/g, '').length / Math.max(1, wordCount);
  const commonBigramPct = calculateCommonBigramPercentage(text);
  const commonWordPct = calculateCommonWordPercentage(text);
  const fleschScore = calculateFleschScore(text);
  const specialCharComplexity = calculateSpecialCharComplexity(text);

  // Scoring factors (normalized to 0-100 scale)
  const factors = {
    // Longer sentences are harder
    length: Math.min(100, (wordCount / 25) * 100),
    // Longer words are harder
    wordLength: Math.min(100, ((averageWordLength - 3) / 5) * 100),
    // Fewer common bigrams = harder
    bigrams: 100 - commonBigramPct,
    // Fewer common words = harder
    vocabulary: 100 - commonWordPct,
    // Lower Flesch score = harder (invert it)
    readability: 100 - fleschScore,
    // More special characters = harder
    specialChars: specialCharComplexity * 10,
  };

  // Weighted average
  const weights = {
    length: 0.15,
    wordLength: 0.15,
    bigrams: 0.25,
    vocabulary: 0.25,
    readability: 0.15,
    specialChars: 0.05,
  };

  let score = 0;
  for (const [factor, value] of Object.entries(factors)) {
    score += value * weights[factor as keyof typeof weights];
  }

  // Convert to 0-4 scale
  if (score < 20) return 0; // Beginner
  if (score < 40) return 1; // Elementary
  if (score < 60) return 2; // Intermediate
  if (score < 80) return 3; // Advanced
  return 4; // Expert
}

/**
 * Calculate overall ranking score for sentence ordering
 * Lower score = should be practiced earlier
 */
export function calculateRankingScore(
  text: string,
  targetDifficulty?: number
): number {
  const difficulty = calculateDifficulty(text);
  const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
  const commonBigramPct = calculateCommonBigramPercentage(text);
  const commonWordPct = calculateCommonWordPercentage(text);

  // Base score is difficulty * 1000 (to spread out the range)
  let score = difficulty * 1000;

  // Add word count (prefer shorter sentences first)
  score += wordCount * 10;

  // Subtract common pattern bonuses (more common = lower score = earlier)
  score -= commonBigramPct * 5;
  score -= commonWordPct * 5;

  // If targeting specific difficulty, penalize deviation
  if (targetDifficulty !== undefined) {
    score += Math.abs(difficulty - targetDifficulty) * 500;
  }

  return Math.round(score);
}

/**
 * Score a sentence and return complete Sentence object
 */
export function scoreSentence(id: string, text: string): Sentence {
  const words = text.split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const averageWordLength = words.reduce((sum, w) => sum + w.length, 0) / Math.max(1, wordCount);

  return {
    id,
    text,
    difficulty: calculateDifficulty(text),
    score: calculateRankingScore(text),
    wordCount,
    averageWordLength,
    commonBigramPercentage: calculateCommonBigramPercentage(text),
    readabilityScore: calculateFleschScore(text),
  };
}
