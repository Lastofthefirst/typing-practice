import type { Component } from 'solid-js';
import { typingStore } from '../stores/typingStore';

const Controls: Component = () => {
  const progress = () => typingStore.userProgress();

  return (
    <div class="space-y-4">
      {/* Navigation Controls */}
      <div class="flex flex-wrap gap-3 justify-center">
        <button
          onClick={() => typingStore.previousSentence()}
          class="px-6 py-3 bg-slate-600 hover:bg-slate-700 text-white rounded-lg
                 font-medium transition-colors duration-200 shadow-md hover:shadow-lg
                 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
        >
          ← Previous
        </button>

        <button
          onClick={() => typingStore.reset()}
          class="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg
                 font-medium transition-colors duration-200 shadow-md hover:shadow-lg
                 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2"
        >
          Reset
        </button>

        <button
          onClick={() => typingStore.nextSentence()}
          class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                 font-medium transition-colors duration-200 shadow-md hover:shadow-lg
                 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Next →
        </button>
      </div>

      {/* Progress Info */}
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Your Progress
        </h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {progress().totalSessions}
            </div>
            <div class="text-sm text-slate-600 dark:text-slate-400">Sessions</div>
          </div>
          <div>
            <div class="text-2xl font-bold text-green-600 dark:text-green-400">
              {progress().averageWpm}
            </div>
            <div class="text-sm text-slate-600 dark:text-slate-400">Avg WPM</div>
          </div>
          <div>
            <div class="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {progress().averageAccuracy}%
            </div>
            <div class="text-sm text-slate-600 dark:text-slate-400">Avg Accuracy</div>
          </div>
          <div>
            <div class="text-2xl font-bold text-orange-600 dark:text-orange-400">
              Level {progress().level}
            </div>
            <div class="text-sm text-slate-600 dark:text-slate-400">Skill Level</div>
          </div>
        </div>
      </div>

      {/* Sentence Info */}
      <div class="text-center text-sm text-slate-600 dark:text-slate-400">
        Sentence {typingStore.currentSentenceIndex() + 1} of {typingStore.sentences().length}
        {' • '}
        Difficulty: {['Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'][
          typingStore.currentSentence()?.difficulty ?? 0
        ]}
      </div>
    </div>
  );
};

export default Controls;
