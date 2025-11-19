#!/usr/bin/env tsx

/**
 * Sentence Import Script
 *
 * Imports processed sentences into the public directory for use in the app.
 * Also provides validation and statistics.
 *
 * Usage:
 *   npm run import-sentences <input-file>
 */

import { readFileSync, writeFileSync, copyFileSync } from 'fs';
import type { Sentence } from '../src/types';

function validateSentences(sentences: any[]): Sentence[] {
  const errors: string[] = [];
  const validated: Sentence[] = [];

  sentences.forEach((sentence, index) => {
    // Check required fields
    if (!sentence.id) {
      errors.push(`Sentence ${index + 1}: Missing 'id' field`);
      return;
    }
    if (!sentence.text) {
      errors.push(`Sentence ${index + 1}: Missing 'text' field`);
      return;
    }
    if (typeof sentence.difficulty !== 'number') {
      errors.push(`Sentence ${index + 1}: Invalid 'difficulty' field`);
      return;
    }
    if (typeof sentence.score !== 'number') {
      errors.push(`Sentence ${index + 1}: Invalid 'score' field`);
      return;
    }

    validated.push(sentence as Sentence);
  });

  if (errors.length > 0) {
    console.error('\n❌ Validation errors:');
    errors.forEach(error => console.error(`  - ${error}`));
    if (validated.length > 0) {
      console.error(`\n${validated.length} sentences passed validation.`);
    }
    throw new Error('Validation failed');
  }

  return validated;
}

function printImportReport(sentences: Sentence[]): void {
  console.log('\n✅ Import Report\n');

  console.log(`Total sentences: ${sentences.length}`);

  // Difficulty breakdown
  const difficultyLabels = [
    'Beginner',
    'Elementary',
    'Intermediate',
    'Advanced',
    'Expert',
  ];
  const difficultyCount = [0, 0, 0, 0, 0];
  sentences.forEach(s => difficultyCount[s.difficulty]++);

  console.log('\nDifficulty breakdown:');
  difficultyCount.forEach((count, i) => {
    if (count > 0) {
      const percentage = ((count / sentences.length) * 100).toFixed(1);
      console.log(`  ${difficultyLabels[i]}: ${count} (${percentage}%)`);
    }
  });

  // Word count range
  const wordCounts = sentences.map(s => s.wordCount);
  console.log('\nWord count range:');
  console.log(`  Min: ${Math.min(...wordCounts)} words`);
  console.log(`  Max: ${Math.max(...wordCounts)} words`);
  console.log(
    `  Average: ${(wordCounts.reduce((a, b) => a + b, 0) / sentences.length).toFixed(
      1
    )} words`
  );

  console.log('\n📍 Sentences imported to: public/sentences.json');
  console.log('\n💡 The app will automatically load these sentences.');
  console.log('   Refresh the browser to see the new content.\n');
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error('Error: Input file required');
    console.error('Usage: npm run import-sentences <input-file>');
    process.exit(1);
  }

  const inputFile = args[0];
  const outputFile = 'public/sentences.json';

  console.log(`\n📥 Importing sentences from: ${inputFile}\n`);

  // Read input file
  let data: any;
  try {
    const content = readFileSync(inputFile, 'utf-8');
    data = JSON.parse(content);
  } catch (error) {
    console.error(`Error reading file: ${error}`);
    process.exit(1);
  }

  // Validate
  if (!Array.isArray(data)) {
    console.error('Error: Input file must contain an array of sentences');
    process.exit(1);
  }

  console.log(`Validating ${data.length} sentences...`);

  let sentences: Sentence[];
  try {
    sentences = validateSentences(data);
  } catch (error) {
    process.exit(1);
  }

  console.log('✓ All sentences validated successfully');

  // Copy to public directory
  try {
    copyFileSync(inputFile, outputFile);
  } catch (error) {
    console.error(`Error copying file: ${error}`);
    process.exit(1);
  }

  // Print report
  printImportReport(sentences);
}

main();
