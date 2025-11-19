import type { Component } from 'solid-js';
import { createEffect, onMount } from 'solid-js';
import { typingStore } from '../stores/typingStore';

const TypingInput: Component = () => {
  let inputRef: HTMLInputElement | undefined;

  onMount(() => {
    // Focus input on mount
    inputRef?.focus();
  });

  // Re-focus when sentence changes
  createEffect(() => {
    typingStore.currentSentence();
    inputRef?.focus();
  });

  const handleInput = (e: Event) => {
    const target = e.target as HTMLInputElement;
    const sentence = typingStore.currentSentence();

    if (!sentence) return;

    // Prevent input beyond sentence length
    if (target.value.length <= sentence.text.length) {
      typingStore.handleInput(target.value);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const sentence = typingStore.currentSentence();
    if (!sentence) return;

    // Prevent certain keys
    if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  return (
    <div class="mb-6">
      <input
        ref={inputRef}
        type="text"
        value={typingStore.userInput()}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        placeholder="Start typing..."
        class="w-full px-6 py-4 text-lg border-2 border-slate-300 dark:border-slate-600 rounded-xl
               focus:outline-none focus:border-blue-500 dark:focus:border-blue-400
               bg-white dark:bg-slate-800 text-slate-900 dark:text-white
               placeholder-slate-400 dark:placeholder-slate-500
               transition-colors duration-200"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellcheck={false}
      />
      <div class="mt-2 text-sm text-slate-600 dark:text-slate-400 text-center">
        {typingStore.isSessionActive()
          ? 'Keep typing...'
          : 'Click above and start typing to begin'}
      </div>
    </div>
  );
};

export default TypingInput;
