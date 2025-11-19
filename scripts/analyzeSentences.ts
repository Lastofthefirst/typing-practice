#!/usr/bin/env tsx

/**
 * Sentence Analyzer Script
 *
 * Analyzes a text file and provides detailed statistics and recommendations
 * for typing practice content.
 *
 * Usage:
 *   npm run analyze-sentences <input-file>
 */

import { readFileSync } from 'fs';
import {
  calculateDifficulty,
  calculateCommonBigramPercentage,
  calculateCommonWordPercentage,
  calculateFleschScore,
  COMMON_BIGRAMS,
  COMMON_WORDS,
} from '../src/utils/sentenceScoring';
import { extractBigrams } from '../src/utils/statistics';

interface AnalysisResult {
  totalSentences: number;
  totalWords: number;
  totalCharacters: number;
  averageWordsPerSentence: number;
  averageSentenceLength: number;
  difficultyDistribution: number[];
  commonBigramUsage: number;
  commonWordUsage: number;
  averageReadability: number;
  topBigrams: Array<{ bigram: string; count: number; isCommon: boolean }>;
  recommendations: string[];
}

function extractSentences(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

function analyzeSentences(sentences: string[]): AnalysisResult {
  const analysis: AnalysisResult = {
    totalSentences: sentences.length,
    totalWords: 0,
    totalCharacters: 0,
    averageWordsPerSentence: 0,
    averageSentenceLength: 0,
    difficultyDistribution: [0, 0, 0, 0, 0],
    commonBigramUsage: 0,
    commonWordUsage: 0,
    averageReadability: 0,
    topBigrams: [],
    recommendations: [],
  };

  const bigramCounts = new Map<string, number>();
  let totalBigramUsage = 0;
  let totalWordUsage = 0;
  let totalReadability = 0;

  // Analyze each sentence
  sentences.forEach(sentence => {
    const words = sentence.split(/\s+/).filter(w => w.length > 0);
    analysis.totalWords += words.length;
    analysis.totalCharacters += sentence.length;

    // Track difficulty
    const difficulty = calculateDifficulty(sentence);
    analysis.difficultyDistribution[difficulty]++;

    // Track bigram usage
    const bigramPct = calculateCommonBigramPercentage(sentence);
    totalBigramUsage += bigramPct;

    // Track word usage
    const wordPct = calculateCommonWordPercentage(sentence);
    totalWordUsage += wordPct;

    // Track readability
    const readability = calculateFleschScore(sentence);
    totalReadability += readability;

    // Count bigrams
    const bigrams = extractBigrams(sentence);
    bigrams.forEach(bigram => {
      bigramCounts.set(bigram, (bigramCounts.get(bigram) || 0) + 1);
    });
  });

  // Calculate averages
  analysis.averageWordsPerSentence = analysis.totalWords / analysis.totalSentences;
  analysis.averageSentenceLength =
    analysis.totalCharacters / analysis.totalSentences;
  analysis.commonBigramUsage = totalBigramUsage / analysis.totalSentences;
  analysis.commonWordUsage = totalWordUsage / analysis.totalSentences;
  analysis.averageReadability = totalReadability / analysis.totalSentences;

  // Get top bigrams
  const sortedBigrams = Array.from(bigramCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([bigram, count]) => ({
      bigram,
      count,
      isCommon: COMMON_BIGRAMS.has(bigram),
    }));

  analysis.topBigrams = sortedBigrams;

  // Generate recommendations
  analysis.recommendations = generateRecommendations(analysis);

  return analysis;
}

function generateRecommendations(analysis: AnalysisResult): string[] {
  const recommendations: string[] = [];

  // Sentence length recommendations
  if (analysis.averageWordsPerSentence < 5) {
    recommendations.push(
      'Many sentences are quite short. Consider including longer sentences for intermediate learners.'
    );
  } else if (analysis.averageWordsPerSentence > 20) {
    recommendations.push(
      'Sentences are quite long. Consider breaking them down or including shorter sentences for beginners.'
    );
  }

  // Difficulty distribution recommendations
  const beginnerCount = analysis.difficultyDistribution[0];
  const totalCount = analysis.totalSentences;

  if (beginnerCount / totalCount < 0.2) {
    recommendations.push(
      'Low proportion of beginner-level sentences. Consider adding more simple sentences with common words.'
    );
  }

  const expertCount = analysis.difficultyDistribution[4];
  if (expertCount / totalCount > 0.3) {
    recommendations.push(
      'High proportion of expert-level sentences. Consider balancing with easier content.'
    );
  }

  // Common pattern recommendations
  if (analysis.commonBigramUsage < 50) {
    recommendations.push(
      'Low usage of common bigrams. This content may be challenging for beginners. Consider including sentences with more familiar letter patterns.'
    );
  }

  if (analysis.commonWordUsage < 40) {
    recommendations.push(
      'Low usage of common words. Consider including more sentences with familiar vocabulary for better progressive learning.'
    );
  }

  // Readability recommendations
  if (analysis.averageReadability < 60) {
    recommendations.push(
      'Low readability score. Content may be too complex. Consider using simpler vocabulary and shorter sentences.'
    );
  } else if (analysis.averageReadability > 80) {
    recommendations.push(
      'High readability score. Content is very accessible. Consider adding some challenging sentences for advanced learners.'
    );
  }

  if (recommendations.length === 0) {
    recommendations.push('Content appears well-balanced for typing practice!');
  }

  return recommendations;
}

function printReport(analysis: AnalysisResult): void {
  console.log('\n📊 Sentence Analysis Report\n');
  console.log('=' .repeat(60));

  // Overview
  console.log('\n📝 Overview:');
  console.log(`  Total Sentences: ${analysis.totalSentences}`);
  console.log(`  Total Words: ${analysis.totalWords}`);
  console.log(`  Total Characters: ${analysis.totalCharacters}`);
  console.log(`  Avg Words/Sentence: ${analysis.averageWordsPerSentence.toFixed(1)}`);
  console.log(`  Avg Characters/Sentence: ${analysis.averageSentenceLength.toFixed(1)}`);

  // Difficulty Distribution
  console.log('\n📈 Difficulty Distribution:');
  const labels = ['Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'];
  analysis.difficultyDistribution.forEach((count, i) => {
    const percentage = ((count / analysis.totalSentences) * 100).toFixed(1);
    const bar = '█'.repeat(Math.round((count / analysis.totalSentences) * 40));
    console.log(`  ${labels[i].padEnd(13)}: ${bar} ${percentage}% (${count})`);
  });

  // Pattern Usage
  console.log('\n🔤 Pattern Usage:');
  console.log(`  Common Bigrams: ${analysis.commonBigramUsage.toFixed(1)}%`);
  console.log(`  Common Words: ${analysis.commonWordUsage.toFixed(1)}%`);

  // Readability
  console.log('\n📖 Readability:');
  console.log(`  Avg Flesch Score: ${analysis.averageReadability.toFixed(1)}`);
  const readabilityLevel =
    analysis.averageReadability > 80
      ? 'Very Easy'
      : analysis.averageReadability > 60
      ? 'Easy'
      : analysis.averageReadability > 50
      ? 'Moderate'
      : analysis.averageReadability > 30
      ? 'Difficult'
      : 'Very Difficult';
  console.log(`  Level: ${readabilityLevel}`);

  // Top Bigrams
  console.log('\n🔝 Most Frequent Bigrams:');
  analysis.topBigrams.slice(0, 10).forEach((item, i) => {
    const commonMarker = item.isCommon ? '✓' : ' ';
    console.log(`  ${i + 1}. "${item.bigram}" - ${item.count} times ${commonMarker}`);
  });
  console.log('  (✓ = common English bigram)');

  // Recommendations
  console.log('\n💡 Recommendations:');
  analysis.recommendations.forEach((rec, i) => {
    console.log(`  ${i + 1}. ${rec}`);
  });

  console.log('\n' + '='.repeat(60));
  console.log('\n✨ Analysis complete!\n');
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error('Error: Input file required');
    console.error('Usage: npm run analyze-sentences <input-file>');
    process.exit(1);
  }

  const inputFile = args[0];

  console.log(`\n🔍 Analyzing: ${inputFile}\n`);

  // Read input file
  let text: string;
  try {
    text = readFileSync(inputFile, 'utf-8');
  } catch (error) {
    console.error(`Error reading file: ${error}`);
    process.exit(1);
  }

  // Extract and analyze sentences
  const sentences = extractSentences(text);
  const analysis = analyzeSentences(sentences);

  // Print report
  printReport(analysis);
}

main();
