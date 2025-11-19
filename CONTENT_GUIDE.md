# Content Management Guide

This guide explains how to create, process, and manage typing practice content for the app.

## Table of Contents

- [Overview](#overview)
- [Content Preparation](#content-preparation)
- [Processing Pipeline](#processing-pipeline)
- [Scoring System](#scoring-system)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## Overview

The typing practice app uses a sophisticated content management system that:

1. **Analyzes** your text for typing practice suitability
2. **Processes** sentences into optimally-ranked practice material
3. **Validates** content before importing into the app

All scripts are based on research in typing pedagogy and use established metrics like Flesch-Kincaid readability and Fry's high-frequency word list.

## Content Preparation

### File Format

Your source content should be:
- **Plain text** (.txt) format
- **UTF-8** encoding
- Well-formed sentences with proper punctuation

### Good Source Content

✅ **Recommended:**
- Books and literature
- News articles
- Educational materials
- Well-written blog posts
- Quotes and proverbs

❌ **Not Recommended:**
- Code or technical documentation with symbols
- Lists without complete sentences
- Social media posts with hashtags/mentions
- Content with excessive special characters

### Example Input File

```
The quick brown fox jumps over the lazy dog. This is a classic typing sentence.
Programming is fun and rewarding. You can build amazing things with code.
The sun rises in the east and sets in the west. It's a natural phenomenon that occurs daily.
```

## Processing Pipeline

### Step 1: Analyze Content (Optional but Recommended)

Before processing, analyze your content to understand its characteristics:

```bash
npm run analyze-sentences your-text.txt
```

**What it shows:**
- Total sentences, words, and characters
- Difficulty distribution (Beginner to Expert)
- Common pattern usage (bigrams and words)
- Readability scores
- Most frequent letter pairs
- Recommendations for improvement

**Example Output:**
```
📊 Sentence Analysis Report
==================================================

📝 Overview:
  Total Sentences: 156
  Total Words: 2,431
  Average Words/Sentence: 15.6

📈 Difficulty Distribution:
  Beginner      : ████████ 20.5% (32)
  Elementary    : ████████████ 28.2% (44)
  Intermediate  : ██████████ 25.0% (39)
  Advanced      : ██████ 16.7% (26)
  Expert        : ████ 9.6% (15)

💡 Recommendations:
  1. Content appears well-balanced for typing practice!
```

### Step 2: Process Sentences

Transform your text into ranked typing practice sentences:

```bash
npm run process-sentences your-text.txt
```

**Default Behavior:**
- Extracts all sentences from the file
- Scores each sentence based on multiple factors
- Filters by word count (3-30 words)
- Sorts by ranking score (easiest first)
- Outputs to `sentences.json`

**Common Options:**

```bash
# Beginner content only, limited to 50 sentences
npm run process-sentences input.txt --difficulty 0 --limit 50

# Short sentences (max 12 words) for elementary level
npm run process-sentences input.txt --difficulty 1 --max-words 12

# Custom output file
npm run process-sentences input.txt --output my-sentences.json

# Sort by difficulty then score
npm run process-sentences input.txt --sort difficulty
```

**All Options:**

| Option | Description | Default |
|--------|-------------|---------|
| `--output <file>` | Output file path | `sentences.json` |
| `--min-words <n>` | Minimum words per sentence | `3` |
| `--max-words <n>` | Maximum words per sentence | `30` |
| `--difficulty <0-4\|all>` | Filter by difficulty level | `all` |
| `--limit <n>` | Maximum number of sentences | unlimited |
| `--sort <method>` | Sort method: score, difficulty, length | `score` |

### Step 3: Import into App

Import your processed sentences into the app:

```bash
npm run import-sentences sentences.json
```

**What it does:**
- Validates all sentence data
- Checks required fields (id, text, difficulty, score)
- Copies to `public/sentences.json`
- Shows import statistics

After importing, **refresh your browser** to load the new content.

## Scoring System

### How Sentences Are Scored

Each sentence receives multiple scores that determine its ranking:

#### 1. Difficulty Level (0-4)

Calculated from weighted factors:

- **Word Frequency** (25%): Percentage of common words
- **Bigram Patterns** (25%): Frequency of common letter pairs
- **Readability** (15%): Flesch-Kincaid score
- **Sentence Length** (15%): Word count
- **Word Complexity** (15%): Average word length
- **Special Characters** (5%): Punctuation complexity

**Difficulty Levels:**
- **0 - Beginner**: Simple, common words, short sentences
- **1 - Elementary**: Mostly common words, moderate length
- **2 - Intermediate**: Mix of common/uncommon, varied structure
- **3 - Advanced**: Complex vocabulary, longer sentences
- **4 - Expert**: Specialized content, complex structure

#### 2. Ranking Score

Overall score that determines practice order:
- Lower score = practice earlier
- Higher score = practice later

**Formula:**
```
score = (difficulty × 1000)
      + (word_count × 10)
      - (common_bigrams% × 5)
      - (common_words% × 5)
```

### Understanding Metrics

#### Flesch Reading Ease

Scale: 0-100 (higher = easier)

| Score | Reading Level |
|-------|--------------|
| 90-100 | 5th grade |
| 60-70 | 8th-9th grade |
| 0-30 | College graduate |

#### Common Bigrams

Most frequent letter pairs in English:
- th, he, in, er, an, re, on, at, en, nd

Higher percentage = easier for beginners

#### Common Words

Based on Fry's sight words (first 300 words account for 65% of all text):
- the, of, and, a, to, in, is, you, that, it, ...

Higher percentage = more accessible vocabulary

## Best Practices

### For Children Learning to Type

Based on research, follow these guidelines:

#### Beginner Level (Difficulty 0)
```bash
npm run process-sentences kids-books.txt \
  --difficulty 0 \
  --max-words 10 \
  --limit 100
```

**Characteristics:**
- 5-10 words per sentence
- Simple punctuation (. , ? !)
- High-frequency words only
- Common bigrams (th, he, in, er)

**Example Good Sentences:**
- "The cat sat on the mat."
- "I like to play with my friends."
- "The sun is very bright today."

#### Elementary Level (Difficulty 1)
```bash
npm run process-sentences elementary.txt \
  --difficulty 1 \
  --max-words 15 \
  --limit 150
```

**Characteristics:**
- 8-15 words per sentence
- Basic punctuation variety
- Mostly common words with some variation
- Clear sentence structure

#### Intermediate and Beyond

As learners progress, gradually introduce:
- Longer sentences
- Less common vocabulary
- Complex punctuation (: ; " ")
- Varied sentence structures

### Creating Balanced Content

For a complete curriculum:

```bash
# Process all difficulty levels separately
for i in 0 1 2 3 4; do
  npm run process-sentences content.txt \
    --difficulty $i \
    --limit 50 \
    --output "sentences-level-$i.json"
done

# Combine them (manually or with a script)
```

### Testing Your Content

1. **Start Small**: Process 20-30 sentences first
2. **Test in App**: Import and practice with them
3. **Analyze Results**: Check if difficulty feels right
4. **Iterate**: Adjust filters and reprocess

### Quality over Quantity

- **50 well-chosen sentences** > **1000 random sentences**
- Ensure variety in patterns and vocabulary
- Balance difficulty levels
- Avoid repetitive content

## Troubleshooting

### "No sentences passed filters"

**Problem:** All sentences were filtered out

**Solutions:**
- Check `--min-words` and `--max-words` values
- Review `--difficulty` filter
- Analyze source content first
- Verify sentences are properly formatted

### "Validation errors"

**Problem:** Processed JSON has invalid data

**Solutions:**
- Reprocess the content
- Don't manually edit the JSON
- Ensure source file is UTF-8 encoded

### "Most sentences are Expert level"

**Problem:** Content is too complex for beginners

**Solutions:**
- Use simpler source material
- Filter by difficulty: `--difficulty 0`
- Reduce max words: `--max-words 12`
- Try children's books or basic articles

### "Low common bigram usage"

**Problem:** Content uses unusual letter patterns

**Solutions:**
- Use more natural English text
- Avoid technical jargon
- Mix different source materials
- Focus on narrative content

## Advanced Usage

### Creating Custom Content Sets

**Themed Practice Sets:**

```bash
# Animals theme
npm run process-sentences animal-facts.txt \
  --difficulty 0 \
  --max-words 12 \
  --output animals.json

# Space theme
npm run process-sentences space-info.txt \
  --difficulty 1 \
  --max-words 15 \
  --output space.json
```

### Batch Processing

```bash
#!/bin/bash
# process-all.sh

for file in content/*.txt; do
  name=$(basename "$file" .txt)
  npm run process-sentences "$file" --output "output/$name.json"
done
```

### Combining Multiple Sources

1. Process each source separately
2. Combine JSON files
3. Resort if needed
4. Import combined file

## Reference

### Difficulty Level Guidelines

| Level | WPM Target | Accuracy | Word Count | Vocabulary |
|-------|------------|----------|------------|------------|
| 0 - Beginner | 10-20 | >95% | 5-10 | Top 100 words |
| 1 - Elementary | 20-30 | >90% | 8-15 | Top 300 words |
| 2 - Intermediate | 30-40 | >85% | 10-20 | Mixed vocabulary |
| 3 - Advanced | 40-60 | >80% | 15-25 | Complex vocabulary |
| 4 - Expert | 60+ | >75% | 20-30 | Any vocabulary |

### Research-Based Recommendations

1. **Practice Duration**: 10-15 minutes per session
2. **Frequency**: 5 days per week
3. **Focus**: Accuracy first, then speed
4. **Progression**: Level up when achieving 95%+ accuracy
5. **Age**: Recommended for ages 7+

---

For questions or issues, please check the main [README.md](./README.md) or open an issue.
