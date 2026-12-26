import type { Game } from '../../types/game';
import { original } from './define';

/** Indoor classics from around the world: board, card, tile and cue games. */
const ALL: Game['controls'] = ['mouse', 'touch', 'keyboard'];
const date = '2026-12-23';

export const tabletopGames: Game[] = [
  original({
    slug: 'carrom', title: 'Carrom', tagline: 'Flick, pocket and cover the queen on a polished wooden board.',
    description: 'Carrom with real coin physics: every flick, rebound and pocket is simulated. Slide the striker along your baseline, aim with the guide line and pull the power bar. Play a computer opponent at three levels, or share the screen with a friend.',
    category: 'board', subcategory: 'Carrom', tags: ['carrom', 'carom', 'striker', '2 player', 'physics', 'family', 'classic', 'computer', 'indian'],
    difficulty: 'medium', controls: ALL, keyBindings: [{ keys: 'A / D', action: 'Slide the striker' }, { keys: 'Left / Right', action: 'Aim' }, { keys: 'Up / Down', action: 'Set power' }, { keys: 'Space', action: 'Shoot' }],
    instructions: ['Drag the striker along your baseline.', 'Tap or drag on the board to aim.', 'Pull the power bar and let go to shoot.', 'Pocket all nine of your coins. Cover the red queen by pocketing one of your own coins with it or on the next shot.'],
    duration: 'medium', multiplayer: true, featured: true, curatedRank: 0.1, releaseDate: date, art: { pattern: 'target', hue: 25 },
  }),
  original({
    slug: '8-ball-pool', title: '8 Ball Pool', tagline: 'Solids or stripes, then the 8. Real spin, real rolls.',
    description: 'Eight-ball pool on a full table, with balls that roll, collide and spin the way they should. Aim with a guide line, choose draw, centre or follow for cue ball control, and play the computer at three levels or a friend on the same screen.',
    category: 'sports', subcategory: 'Pool', tags: ['pool', 'billiards', '8 ball', 'snooker', 'cue', '2 player', 'physics', 'computer'],
    difficulty: 'medium', controls: ALL, keyBindings: [{ keys: 'Left / Right', action: 'Aim (hold Shift for fine aim)' }, { keys: 'Up / Down', action: 'Set power' }, { keys: 'Space', action: 'Shoot' }],
    instructions: ['Tap or drag on the table to aim.', 'Choose draw, centre or follow, then pull the power bar and let go.', 'The first ball pocketed after the break decides who has solids and who has stripes.', 'Clear your group, then sink the 8. After a foul the other player places the cue ball anywhere.'],
    aspectRatio: 16 / 10, duration: 'medium', multiplayer: true, featured: true, curatedRank: 0.2, releaseDate: date, art: { pattern: 'golf', hue: 165 },
  }),
  original({
    slug: 'snakes-and-ladders', title: 'Snakes and Ladders', tagline: 'Up the ladders, down the snakes, first to 100.',
    description: 'The family dice race on a bright illustrated board. Tokens hop square by square, climb ladders and slide down patterned snakes. Play one or three computer opponents, or pass the device between two, three or four people. The game is saved if you leave.',
    category: 'board', subcategory: 'Dice', tags: ['snakes and ladders', 'dice', 'kids', 'family', '2 player', '4 player', 'classic', 'computer', 'indian'],
    difficulty: 'easy', controls: ALL, keyBindings: [{ keys: 'Space', action: 'Roll the dice' }],
    instructions: ['Tap the dice to roll and move.', 'Land at the foot of a ladder to climb it.', 'Land on a snake’s head to slide to its tail.', 'A six rolls again. Reach 100 by exact count to win.'],
    duration: 'medium', multiplayer: true, players: '1–4 on one screen', featured: true, curatedRank: 0.3, releaseDate: date, art: { pattern: 'grid', hue: 320 },
  }),
  original({
    slug: 'mahjong-solitaire', title: 'Mahjong Solitaire', tagline: 'Match free tiles and clear the stack. Every board can be solved.',
    description: 'Tile-matching mahjong with 144 hand-drawn tiles and three layouts: Turtle, Bridge and a tall Tower made for phones. Each board is dealt so that a solution exists. Take hints, undo as far as you like, and shuffle if you run out of pairs.',
    category: 'puzzle', subcategory: 'Matching', tags: ['mahjong', 'mahjongg', 'tiles', 'matching', 'solitaire', 'relaxing', 'classic', 'chinese'],
    difficulty: 'medium', controls: ALL, keyBindings: [{ keys: 'Tab / Enter', action: 'Move between free tiles / select' }],
    instructions: ['Tap two matching tiles to remove them.', 'A tile is free when nothing lies on top of it and its left or right side is open.', 'Any flower matches any flower, and any season matches any season.', 'Clear all 144 tiles to win.'],
    duration: 'medium', featured: true, curatedRank: 0.4, releaseDate: date, art: { pattern: 'tiles', hue: 150 },
  }),
  original({
    slug: 'backgammon', title: 'Backgammon', tagline: 'Race, block and hit on an inlaid wooden board.',
    description: 'Full backgammon rules with 3D dice, highlighted moves and undo until you finish your turn. The computer plays at three levels, from relaxed to careful, or two people can share the board. Gammons and backgammons are scored.',
    category: 'board', subcategory: 'Backgammon', tags: ['backgammon', 'tavla', 'dice', '2 player', 'strategy', 'classic', 'computer', 'turkish', 'persian'],
    difficulty: 'medium', controls: ALL, keyBindings: [{ keys: 'Tab / Enter', action: 'Choose a checker / point' }],
    instructions: ['Roll, then drag a checker to a highlighted point, or tap both.', 'White moves from point 24 down to point 1.', 'Land on a single rival checker to send it to the bar.', 'Bring all fifteen checkers into your last six points, then bear them off first.'],
    duration: 'long', multiplayer: true, featured: true, curatedRank: 1.1, releaseDate: date, art: { pattern: 'flip', hue: 10 },
  }),
  original({
    slug: 'dominoes', title: 'Dominoes', tagline: 'Draw or block, one opponent or three, first to 100.',
    description: 'Double-six dominoes on a cloth table. Play Draw or Block against one computer opponent, or Block at a table of four. The chain turns at the edges and always fits your screen, and scores add up over rounds to 100.',
    category: 'board', subcategory: 'Dominoes', tags: ['dominoes', 'domino', 'tiles', 'family', 'classic', 'computer', 'spanish'],
    difficulty: 'easy', instructions: ['Tap a highlighted tile, or flick it up, to play it on a matching end.', 'If it fits both ends, tap the end you want.', 'In Draw, take from the boneyard when nothing fits. In Block, pass.', 'Go out first to score the pips left in the other hands.'],
    duration: 'medium', curatedRank: 1.2, releaseDate: date, art: { pattern: 'tiles', hue: 205 },
  }),
  original({
    slug: 'call-break', title: 'Call Break', tagline: 'Bid your tricks, trump with spades, five rounds.',
    description: 'The trick-taking card game loved across Nepal, India and Bangladesh. Bid how many tricks you will win, follow suit, and trump with spades against three computer players. Five rounds, scored in the usual way with a tenth of a point for every extra trick.',
    category: 'board', subcategory: 'Cards', tags: ['call break', 'callbreak', 'cards', 'spades', 'trick taking', 'computer', 'nepali', 'indian'],
    difficulty: 'medium', instructions: ['Bid the number of tricks you expect to win.', 'Follow the suit led, and beat the best card if you can.', 'With none of that suit, play a spade if it would win.', 'Make your bid to score it. Miss it and you lose the same amount.'],
    duration: 'long', featured: true, curatedRank: 1.3, releaseDate: date, art: { pattern: 'cards', hue: 145 },
  }),
  original({
    slug: 'spider-solitaire', title: 'Spider Solitaire', tagline: 'One, two or four suits. Eight runs to clear.',
    description: 'Spider solitaire with two full decks. Choose one suit for a gentle game, two for a challenge or four for the real thing. Tap a card to send its run to the best place or drag it yourself, with hints and unlimited undo.',
    category: 'board', subcategory: 'Solitaire', tags: ['spider solitaire', 'spider', 'solitaire', 'cards', 'patience', 'classic', 'relaxing'],
    difficulty: 'medium', instructions: ['Build columns downward, from king to ace.', 'Move several cards together when they are one suit in order.', 'Tap the stock to deal ten more cards. No column may be empty.', 'A full run in one suit leaves the table. Clear eight to win.'],
    duration: 'medium', featured: true, curatedRank: 2.1, releaseDate: date, art: { pattern: 'cards', hue: 270 },
  }),
  original({
    slug: 'freecell', title: 'FreeCell', tagline: 'Every card face up. 32,000 numbered deals.',
    description: 'FreeCell is solitaire with nothing hidden, so it is almost all skill. Pick up runs in one move, let safe cards go to the foundations by themselves, undo freely, and replay or share any of 32,000 numbered deals.',
    category: 'board', subcategory: 'Solitaire', tags: ['freecell', 'free cell', 'solitaire', 'cards', 'patience', 'classic', 'brain'],
    difficulty: 'medium', instructions: ['Build columns downward in alternating colours.', 'Park single cards in the four free cells.', 'More free cells and empty columns let you move longer runs.', 'Build each suit from ace to king to win.'],
    duration: 'medium', curatedRank: 2.2, releaseDate: date, art: { pattern: 'cards', hue: 200 },
  }),
  original({
    slug: 'gomoku', title: 'Gomoku', tagline: 'Five in a row on a 15 × 15 wooden board.',
    description: 'Place black and white stones on the crossings and be first to line up five. Simple to learn and surprisingly deep. The hard computer level looks several moves ahead, and two people can share the board.',
    category: 'board', subcategory: 'Two player', tags: ['gomoku', 'five in a row', 'gobang', '2 player', 'strategy', 'brain', 'computer', 'japanese', 'chinese'],
    difficulty: 'medium', controls: ALL, keyBindings: [{ keys: 'Arrows', action: 'Move the cursor' }, { keys: 'Enter', action: 'Place a stone' }],
    instructions: ['Black goes first. Tap a crossing to place a stone.', 'Stones never move once placed.', 'Five or more in a row wins, in any direction.'],
    multiplayer: true, curatedRank: 7.1, releaseDate: date, aspectRatio: 1, art: { pattern: 'target', hue: 40 },
  }),
  original({
    slug: 'mancala', title: 'Mancala', tagline: 'Scoop, sow and capture glass seeds.',
    description: 'One of the oldest board games, played with the popular Kalah rules on a carved wooden board. Watch the seeds drop one by one, chain extra turns and set up captures. Three computer levels, or two people on one screen.',
    category: 'board', subcategory: 'Two player', tags: ['mancala', 'kalah', 'oware', 'seeds', '2 player', 'strategy', 'brain', 'computer', 'african', 'arabic'],
    difficulty: 'easy', controls: ALL, keyBindings: [{ keys: '1 – 6', action: 'Sow a pit' }],
    instructions: ['Tap one of your pits to sow its seeds one by one.', 'Finish in your store to take another turn.', 'Finish in your own empty pit to capture that seed and the ones opposite.', 'When one side is empty, the most seeds wins.'],
    multiplayer: true, curatedRank: 7.2, releaseDate: date, aspectRatio: 16 / 10, art: { pattern: 'orbit', hue: 30 },
  }),
];
