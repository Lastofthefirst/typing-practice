import type { Component } from 'solid-js';
import { typingStore } from '../stores/typingStore';
import { formatTime } from '../utils/statistics';

const StatsDisplay: Component = () => {
  const stats = () => typingStore.currentStats();

  return (
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-center">
        <div class="text-4xl md:text-5xl font-bold text-blue-600 dark:text-blue-400 mb-2">
          {stats().wpm}
        </div>
        <div class="text-sm text-slate-600 dark:text-slate-400 uppercase tracking-wide">
          WPM
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-center">
        <div class="text-4xl md:text-5xl font-bold text-green-600 dark:text-green-400 mb-2">
          {stats().accuracy}%
        </div>
        <div class="text-sm text-slate-600 dark:text-slate-400 uppercase tracking-wide">
          Accuracy
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-center">
        <div class="text-4xl md:text-5xl font-bold text-red-600 dark:text-red-400 mb-2">
          {stats().errors}
        </div>
        <div class="text-sm text-slate-600 dark:text-slate-400 uppercase tracking-wide">
          Errors
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 text-center">
        <div class="text-4xl md:text-5xl font-bold text-purple-600 dark:text-purple-400 mb-2">
          {formatTime(stats().timeElapsed)}
        </div>
        <div class="text-sm text-slate-600 dark:text-slate-400 uppercase tracking-wide">
          Time
        </div>
      </div>
    </div>
  );
};

export default StatsDisplay;
