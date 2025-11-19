import type { Component } from 'solid-js';
import { For } from 'solid-js';
import { typingStore } from '../stores/typingStore';

const TypingDisplay: Component = () => {
  const sentence = () => typingStore.currentSentence();
  const input = () => typingStore.userInput();

  return (
    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 md:p-12 mb-6">
      <div class="text-3xl md:text-4xl leading-relaxed font-mono tracking-wide">
        <For each={sentence()?.text.split('') || []}>
          {(char, index) => {
            const userChar = input()[index()];
            const isTyped = index() < input().length;
            const isCorrect = userChar === char;
            const isCurrent = index() === input().length;

            return (
              <span
                class={`relative transition-colors duration-100 ${
                  isTyped
                    ? isCorrect
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30'
                    : isCurrent
                    ? 'text-slate-900 dark:text-white bg-blue-100 dark:bg-blue-900/30'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {char === ' ' ? '\u00A0' : char}
                {isCurrent && (
                  <span class="absolute left-0 bottom-0 w-full h-0.5 bg-blue-500 animate-pulse" />
                )}
              </span>
            );
          }}
        </For>
      </div>
    </div>
  );
};

export default TypingDisplay;
