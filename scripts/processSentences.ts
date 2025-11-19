#!/usr/bin/env tsx

/**
 * Sentence Processor Script
 *
 * This script processes text files containing sentences and scores them
 * based on typing practice suitability using research-based algorithms.
 *
 * Usage:
 *   npm run process-sentences <input-file> [options]
 *
 * Options:
 *   --output <file>        Output file path (default: sentences.json)
 *   --min-words <n>        Minimum words per sentence (default: 3)
 *   --max-words <n>        Maximum words per sentence (default: 30)
 *   --difficulty <level>   Filter by difficulty: 0-4 or 'all' (default: all)
 *   --limit <n>            Limit number of sentences (default: unlimited)
 *   --sort <method>        Sort method: 'score', 'difficulty', 'length' (default: score)
 */

import { readFileSync, writeFileSync } from 'fs';
import { scoreSentence } from '../src/utils/sentenceScoring';
import type { Sentence } from '../src/types';

interface ProcessOptions {
  output: string;
  minWords: number;
  maxWords: number;
  difficulty: number | 'all';
  limit: number | null;
  sort: 'score' | 'difficulty' | 'length';
}

function parseArgs(): { inputFile: string; options: ProcessOptions } {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0].startsWith('--')) {
    console.error('Error: Input file required');
    console.error('Usage: npm run process-sentences <input-file> [options]');
    process.exit(1);
  }

  const inputFile = args[0];
  const options: ProcessOptions = {
    output: 'sentences.json',
    minWords: 3,
    maxWords: 30,
    difficulty: 'all',
    limit: null,
    sort: 'score',
  };

  for (let i = 1; i < args.length; i += 2) {
    const flag = args[i];
    const value = args[i + 1];

    switch (flag) {
      case '--output':
        options.output = value;
        break;
      case '--min-words':
        options.minWords = parseInt(value, 10);
        break;
      case '--max-words':
        options.maxWords = parseInt(value, 10);
        break;
      case '--difficulty':
        options.difficulty = value === 'all' ? 'all' : parseInt(value, 10);
        break;
      case '--limit':
        options.limit = parseInt(value, 10);
        break;
      case '--sort':
        options.sort = value as 'score' | 'difficulty' | 'length';
        break;
      default:
        console.warn(`Warning: Unknown flag ${flag}`);
    }
  }

  return { inputFile, options };
}

function extractSentences(text: string): string[] {
  // Split by common sentence delimiters
  const rawSentences = text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  // Clean up and normalize
  return rawSentences.map(sentence => {
    // Preserve punctuation but ensure proper spacing
    let cleaned = sentence
      .replace(/\s+/g, ' ')
      .replace(/\s+([,;:!?.])/g, '$1')
      .trim();

    // Add period if no ending punctuation
    if (!/[.!?]$/.test(cleaned)) {
      cleaned += '.';
    }

    // Capitalize first letter
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  });
}

function filterSentences(
  sentences: Sentence[],
  options: ProcessOptions
): Sentence[] {
  return sentences.filter(sentence => {
    // Filter by word count
    if (
      sentence.wordCount < options.minWords ||
      sentence.wordCount > options.maxWords
    ) {
      return false;
    }

    // Filter by difficulty
    if (
      options.difficulty !== 'all' &&
      sentence.difficulty !== options.difficulty
    ) {
      return false;
    }

    return true;
  });
}

function sortSentences(
  sentences: Sentence[],
  method: 'score' | 'difficulty' | 'length'
): Sentence[] {
  const sorted = [...sentences];

  switch (method) {
    case 'score':
      // Lower score = earlier in practice
      sorted.sort((a, b) => a.score - b.score);
      break;
    case 'difficulty':
      // Sort by difficulty, then by score within each difficulty
      sorted.sort((a, b) => {
        if (a.difficulty !== b.difficulty) {
          return a.difficulty - b.difficulty;
        }
        return a.score - b.score;
      });
      break;
    case 'length':
      // Sort by word count, then by score
      sorted.sort((a, b) => {
        if (a.wordCount !== b.wordCount) {
          return a.wordCount - b.wordCount;
        }
        return a.score - b.score;
      });
      break;
  }

  return sorted;
}

function generateReport(sentences: Sentence[], options: ProcessOptions): void {
  console.log('\n📊 Processing Report\n');
  console.log(`Total sentences processed: ${sentences.length}`);

  // Difficulty distribution
  const difficultyLabels = [
    'Beginner',
    'Elementary',
    'Intermediate',
    'Advanced',
    'Expert',
  ];
  const difficultyCount = [0, 0, 0, 0, 0];
  sentences.forEach(s => difficultyCount[s.difficulty]++);

  console.log('\nDifficulty Distribution:');
  difficultyCount.forEach((count, i) => {
    if (count > 0) {
      const percentage = ((count / sentences.length) * 100).toFixed(1);
      console.log(`  ${difficultyLabels[i]}: ${count} (${percentage}%)`);
    }
  });

  // Word count statistics
  const wordCounts = sentences.map(s => s.wordCount);
  const avgWordCount = (
    wordCounts.reduce((a, b) => a + b, 0) / sentences.length
  ).toFixed(1);
  const minWordCount = Math.min(...wordCounts);
  const maxWordCount = Math.max(...wordCounts);

  console.log('\nWord Count Statistics:');
  console.log(`  Average: ${avgWordCount} words`);
  console.log(`  Range: ${minWordCount} - ${maxWordCount} words`);

  // Readability statistics
  const avgReadability = (
    sentences.reduce((sum, s) => sum + s.readabilityScore, 0) / sentences.length
  ).toFixed(1);

  console.log('\nReadability:');
  console.log(`  Average Flesch Score: ${avgReadability}`);

  console.log(`\n✅ Output saved to: ${options.output}`);
  console.log(`\nTo import into your app, copy ${options.output} to public/sentences.json`);
}

function main() {
  const { inputFile, options } = parseArgs();

  console.log(`\n🔄 Processing sentences from: ${inputFile}\n`);

  // Read input file
  let text: string;
  try {
    text = readFileSync(inputFile, 'utf-8');
  } catch (error) {
    console.error(`Error reading file: ${error}`);
    process.exit(1);
  }

  // Extract sentences
  const rawSentences = extractSentences(text);
  console.log(`Extracted ${rawSentences.length} sentences`);

  // Score each sentence
  const sentences: Sentence[] = rawSentences.map((text, index) =>
    scoreSentence(`sentence-${index + 1}`, text)
  );

  // Filter sentences
  const filtered = filterSentences(sentences, options);
  console.log(`${filtered.length} sentences passed filters`);

  // Sort sentences
  const sorted = sortSentences(filtered, options.sort);

  // Apply limit
  const final = options.limit ? sorted.slice(0, options.limit) : sorted;

  // Write output
  try {
    writeFileSync(options.output, JSON.stringify(final, null, 2));
  } catch (error) {
    console.error(`Error writing output: ${error}`);
    process.exit(1);
  }

  // Generate report
  generateReport(final, options);
}

main();
