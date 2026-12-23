import type { Category, CategoryId } from '../types/game';

export const categories: Category[] = [
  {
    id: 'action',
    name: 'Action',
    description: 'Reflex-driven survival, dodging and arena play.',
    intro:
      'Fast games about timing and survival. Weave between projectiles, flip gravity at the last second, and see how long you can stay alive. Rounds are short, and every game works with keyboard, mouse or touch.',
    subcategories: ['Platformers', 'Combat', 'Survival', 'Arena', 'Shooter', 'Reflex', 'Endless'],
    hue: 12,
  },
  {
    id: 'arcade',
    name: 'Arcade',
    description: 'Pick up, chase the high score, go again.',
    intro:
      'Score-chasing games you can learn in seconds. Play snake, break bricks, stack towers and pop bubbles, then try to beat your own best score, which is saved on your device.',
    subcategories: ['Classic arcade', 'High score', 'Brick breaker', 'Reaction', 'Timing', 'Endless runner'],
    hue: 78,
  },
  {
    id: 'puzzle',
    name: 'Puzzle',
    description: 'Logic, matching, numbers and spatial reasoning.',
    intro:
      'From sudoku and word search to sliding tiles and one-line drawing puzzles. Most boards are generated fresh each time and checked to be solvable, so there is always another one waiting.',
    subcategories: ['Logic', 'Matching', 'Number', 'Word', 'Memory', 'Physics', 'Grid'],
    hue: 250,
  },
  {
    id: 'racing',
    name: 'Racing',
    description: 'Speed, traffic and time trials.',
    intro:
      'Weave through traffic at rising speed. Quick reactions keep you on the road, and close passes earn extra points.',
    subcategories: ['Cars', 'Bikes', 'Drift', 'Time trial', 'Traffic', 'Top-down racing'],
    hue: 190,
  },
  {
    id: 'sports',
    name: 'Sports',
    description: 'Precision sports and physics games.',
    intro:
      'Precision games with believable physics. Break the rack in 8 ball pool, or judge the slope and shave strokes off your best mini golf round.',
    subcategories: ['Football', 'Basketball', 'Tennis', 'Golf', 'Pool', 'Cricket', 'Bowling'],
    hue: 140,
  },
  {
    id: 'strategy',
    name: 'Strategy',
    description: 'Plan, defend, manage resources.',
    intro:
      'Think a few moves ahead. Place and upgrade towers to stop wave after wave from reaching your core.',
    subcategories: ['Tower defense', 'Tactical', 'Resource management', 'Logic strategy', 'Turn-based'],
    hue: 280,
  },
  {
    id: 'casual',
    name: 'Casual',
    description: 'Short, relaxing sessions — one more round.',
    intro:
      'Easy to start and easy to stop. These are light games for a short break, with simple controls and quick rounds.',
    subcategories: ['Quick play', 'Relaxing', 'Idle', 'Clicker', 'Mini games'],
    hue: 45,
  },
  {
    id: 'board',
    name: 'Board & Card',
    description: 'Timeless board, card and grid classics.',
    intro:
      'Carrom, ludo, chess, backgammon, dominoes, call break, mancala, checkers and several kinds of solitaire in one place. Take on a computer opponent, or share the screen with a friend.',
    subcategories: ['Ludo', 'Carrom', 'Chess', 'Backgammon', 'Dominoes', 'Cards', 'Dice', 'Checkers', 'Solitaire', 'Minesweeper', 'Connect Four', 'Two player'],
    hue: 30,
  },
  {
    id: 'educational',
    name: 'Educational',
    description: 'Train mental math, memory and logic.',
    intro:
      'Practise while you play. Test your typing speed, stretch your vocabulary and sharpen your mental arithmetic.',
    subcategories: ['Mathematics', 'Memory', 'Geography', 'Vocabulary', 'Logic'],
    hue: 210,
  },
  {
    id: 'multiplayer',
    name: '2 Player',
    description: 'Two players, one screen. No sign-up needed.',
    intro:
      'Two-player games for one screen. Pass the phone or share a keyboard for carrom, pool, backgammon, chess, gomoku or mancala, or play ludo and snakes and ladders with up to four people. If nobody is around, each game has a computer opponent too.',
    subcategories: [],
    hue: 320,
  },
];

const byId = new Map(categories.map((c) => [c.id, c]));

export function getCategory(id: string): Category | undefined {
  return byId.get(id as CategoryId);
}

export function categoryName(id: CategoryId): string {
  return byId.get(id)?.name ?? id;
}
