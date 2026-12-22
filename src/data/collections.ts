import type { Collection } from '../types/game';

/** Editorial lists with their own pages. Labels never imply usage statistics. */
export const collections: Collection[] = [
  {
    id: 'classic-games',
    title: 'Classic Games',
    description: 'Timeless board, card and arcade games, rebuilt for the browser.',
    intro: 'The games everyone already knows how to play. Start a hand of solitaire, clear a minefield, or settle a game of checkers. Each one keeps the rules you remember and saves your best results on this device.',
    slugs: ['ludo', 'chess', 'solitaire', 'snake', 'checkers', 'sweep-grid', 'tic-tac-toe', 'four-in-a-row', 'reversi', 'brick-breaker', 'block-drop', 'slide-puzzle', 'sudoku', 'word-guess'],
  },
  {
    id: 'brain-games',
    title: 'Brain Games',
    description: 'Logic, memory and number puzzles to keep you thinking.',
    intro: 'Puzzles that ask for a plan rather than fast fingers. Try sudoku for deduction, Target Nine for working memory, or Path Finder for spatial thinking. Most have several difficulty levels, and none of them needs an account.',
    slugs: ['sudoku', 'number-merge', 'path-finder', 'target-nine', 'memory-field', 'sweep-grid', 'block-shift', 'signal-switch', 'slide-puzzle', 'color-flood', 'sum-sprint', 'color-tap', 'chess'],
  },
  {
    id: 'word-games',
    title: 'Word & Typing Games',
    description: 'Search, spell and type.',
    intro: 'Three ways to play with words: find them in a themed grid, guess them from a clue, or type them against the clock. Good for vocabulary, spelling and keyboard practice.',
    slugs: ['word-search', 'word-guess', 'typing-sprint', 'color-tap'],
  },
  {
    id: 'quick-games',
    title: 'Quick Games',
    description: 'Short rounds for a five-minute break.',
    intro: 'Games you can finish before the kettle boils. They load in a moment, start with one tap, and a round usually lasts a minute or two.',
    slugs: ['reaction-core', 'neon-grid', 'snake', 'tic-tac-toe', 'stack-line', 'color-tap', 'precision-drop', 'typing-sprint', 'gravity-shift', 'vector-race', 'orbit-runner', 'pulse-dodge'],
  },
  {
    id: 'relaxing-games',
    title: 'Relaxing Games',
    description: 'No clock, no pressure.',
    intro: 'Slow the pace down. These games let you take as long as you like over each move, and most include undo or a fresh board whenever you want one.',
    slugs: ['solitaire', 'word-search', 'mini-golf', 'tile-collapse', 'path-finder', 'memory-field', 'block-shift', 'bubble-shooter', 'number-merge'],
  },
];

const byId = new Map(collections.map((c) => [c.id, c]));
export const getCollection = (id: string | undefined): Collection | undefined => (id ? byId.get(id) : undefined);
