import type { Component } from 'solid-js';
import TypingDisplay from './components/TypingDisplay';
import TypingInput from './components/TypingInput';
import StatsDisplay from './components/StatsDisplay';
import Controls from './components/Controls';

const App: Component = () => {
  return (
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-8 px-4">
      <div class="max-w-6xl mx-auto">
        {/* Header */}
        <header class="text-center mb-8">
          <h1 class="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-3">
            ⌨️ Typing Practice
          </h1>
          <p class="text-lg text-slate-600 dark:text-slate-400">
            Master touch typing with research-based progressive practice
          </p>
        </header>

        {/* Main Content */}
        <main>
          <StatsDisplay />
          <TypingDisplay />
          <TypingInput />
          <Controls />
        </main>

        {/* Footer */}
        <footer class="mt-12 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>Tip: Focus on accuracy first, speed will come naturally with practice</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
