import { HintKind } from '../api/models/hint-kind';
import { HouseKind } from '../api/models/house-kind';
import { Level } from '../api/models/level';
import { Technique } from '../api/models/technique';

interface LessonText {
  name: string;
  /** The idea behind it. */
  idea: string;
  /** How to find one on a grid. */
  spot: string;
}

/** Hint explanations, filled with the hint's cells ("R1C5"), houses and digits. */
interface Explanations {
  house: (kind: HouseKind, index: number) => string;
  /** "a, b and c". */
  list: (items: string[]) => string;
  /** One group of removals: "3 from R1C1 and R1C2". */
  removal: (digit: number, cells: string) => string;
  /** A note to put back: "4 in R2C3". */
  notePart: (digit: number, cell: string) => string;
  lastCell: (cell: string, house: string, digit: number) => string;
  hiddenSingle: (cell: string, house: string, digit: number) => string;
  nakedSingle: (cell: string, digit: number) => string;
  /** Pointing candidates and box/line reduction. */
  locked: (house: string, digit: number, places: string, other: string, removed: string) => string;
  nakedSubset: (
    cells: string,
    digits: string,
    n: number,
    houses: string,
    removals: string,
  ) => string;
  hiddenSubset: (
    house: string,
    digits: string,
    cells: string,
    n: number,
    removals: string,
  ) => string;
  /** X-Wing, Swordfish, Jellyfish: `rows` when the bases are rows. */
  fish: (f: {
    n: number;
    rows: boolean;
    bases: string;
    covers: string;
    places: string;
    digit: number;
    removed: string;
  }) => string;
  xyWing: (w: {
    pivot: string;
    a: string;
    b: string;
    x: number;
    y: number;
    z: number;
    removed: string;
  }) => string;
  wrongDigits: (cells: string, count: number) => string;
  wrongNotes: (parts: string) => string;
  reveal: (cell: string, digit: number) => string;
}

export interface Messages {
  /** The language's own name, in the language picker. */
  name: string;
  nav: { main: string; play: string; techniques: string; language: string };
  install: { label: string; text: string; install: string; dismiss: string };
  /** What search engines show of each page. */
  seo: {
    playTitle: string;
    playDescription: string;
    techniquesTitle: string;
    techniquesDescription: string;
    techniqueTitle: (name: string) => string;
  };
  levels: Record<Level, string>;
  error: string;
  play: {
    level: string;
    newGame: string;
    loadOrExport: string;
    puzzle: (level: string) => string;
    beyond: string;
    creating: (level: string) => string;
    solved: string;
    techniqueOf: (level: string) => string;
    tryFirst: string;
    howToSpot: string;
    showMe: string;
    apply: string;
    close: string;
    more: string;
    digits: string;
    digit: (digit: number) => string;
    note: (digit: number) => string;
    undo: string;
    redo: string;
    erase: string;
    fillNotes: string;
    clearNotes: string;
    notes: string;
    teachMe: string;
    help: {
      title: string;
      write: string;
      writeTouch: string;
      switch: string;
      switchTouch: string;
      move: string;
      erase: string;
      undoRedo: string;
      space: string;
      ctrl: string;
      fill: string;
    };
    yourGames: string;
  };
  board: {
    grid: string;
    cell: (row: number, column: number) => string;
    given: string;
    empty: string;
    notes: (digits: string) => string;
  };
  legend: {
    house: string;
    pattern: string;
    blocking: string;
    clear: string;
    addNote: string;
    removed: string;
    place: string;
  };
  games: {
    title: string;
    beyond: string;
    complete: string;
    filled: (count: number) => string;
    delete: string;
    deleteLabel: (when: string) => string;
    empty: string;
  };
  share: {
    region: string;
    toLoad: string;
    load: string;
    thisPuzzle: string;
    copyPuzzle: string;
    yourGrid: string;
    copyGrid: string;
    format: string;
    required: string;
    notAPuzzle: string;
  };
  techniques: {
    title: string;
    /** The link back to the list. */
    all: string;
    introBefore: string;
    teachMe: string;
    introAfter: string;
    glossaryTitle: string;
    /** The words the lessons use, defined in a few words each. */
    glossary: { term: string; meaning: string }[];
    howToSpot: string;
    rare: string;
    find: string;
    findText: (name: string) => string;
    see: string;
    applied: string;
    placed: (digit: number) => string;
    gone: (count: number) => string;
    narrows: string;
    showMe: string;
    apply: string;
    startOver: string;
    another: string;
  };
  lessons: Record<Technique, LessonText>;
  otherHints: Record<Exclude<HintKind, 'step'>, { name: string; idea: string }>;
  explain: Explanations;
}

/** "a, b and c", with the language's word for "and" and separator. */
export const joinList = (items: string[], and: string, separator = ', '): string =>
  items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(separator)}${and}${items.at(-1) ?? ''}`;

export const EN: Messages = {
  name: 'English',
  nav: { main: 'Main', play: 'Play', techniques: 'Techniques', language: 'Language' },
  seo: {
    playTitle: 'Learn Sudoku · Play free sudoku with hints that teach you',
    playDescription:
      'Play free sudoku puzzles from easy to expert. Stuck? Get a hint that explains the technique to use, step by step, and become a better solver.',
    techniquesTitle: 'Sudoku solving techniques, with examples · Learn Sudoku',
    techniquesDescription:
      'Learn sudoku solving techniques with worked examples: hidden and naked singles, pairs, pointing, X-Wing, Swordfish, XY-Wing and more.',
    techniqueTitle: (name) => `${name}: sudoku technique explained, with an example · Learn Sudoku`,
  },
  install: {
    label: 'Install the app',
    text: 'Install Learn Sudoku: play in one tap, even offline.',
    install: 'Install',
    dismiss: 'Not now',
  },
  levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' },
  error: 'Something went wrong. Please try again.',
  play: {
    level: 'Level',
    newGame: 'New game',
    loadOrExport: 'Load or export',
    puzzle: (level) => `${level} puzzle`,
    beyond: 'Puzzle beyond Expert',
    creating: (level) => `Creating a new ${level.toLowerCase()} puzzle…`,
    solved: 'Solved, well done! Start a new game to keep going.',
    techniqueOf: (level) => `${level} technique`,
    tryFirst: 'Try to find it on the grid before you press “Show me”.',
    howToSpot: 'How to spot it:',
    showMe: 'Show me',
    apply: 'Apply',
    close: 'Close',
    more: 'More on this technique',
    digits: 'Digits',
    digit: (digit) => `Digit ${digit}`,
    note: (digit) => `Note ${digit}`,
    undo: 'Undo',
    redo: 'Redo',
    erase: 'Erase',
    fillNotes: 'Fill notes',
    clearNotes: 'Clear notes',
    notes: 'Notes',
    teachMe: 'Teach me',
    help: {
      title: 'How to play',
      write: 'Type a digit in the selected cell',
      writeTouch: 'Tap a cell, then a digit',
      switch: 'Switch between digits and notes',
      switchTouch: 'Tap the selected cell again to switch between digits and notes',
      move: 'Move',
      erase: 'Erase',
      undoRedo: 'Undo / redo',
      space: 'Space',
      ctrl: 'Ctrl',
      fill: 'Fill notes writes every digit each empty cell can still take; placing a digit removes it from the notes it rules out. Clear notes then erases them all.',
    },
    yourGames: 'Your games',
  },
  board: {
    grid: 'Sudoku grid',
    cell: (row, column) => `Row ${row}, column ${column}`,
    given: 'given',
    empty: 'empty',
    notes: (digits) => `notes ${digits}`,
  },
  legend: {
    house: 'Where to look',
    pattern: 'The pattern',
    blocking: 'Digits that rule out the other cells',
    clear: 'Digit to clear',
    addNote: 'Note to put back',
    removed: 'Candidates to remove',
    place: 'Digit to place',
  },
  games: {
    title: 'Your games',
    beyond: 'Beyond Expert',
    complete: 'Complete',
    filled: (count) => `${count}/81 filled`,
    delete: 'Delete',
    deleteLabel: (when) => `Delete the game played ${when}`,
    empty: 'Games you play are saved in this browser.',
  },
  share: {
    region: 'Load or export',
    toLoad: 'Puzzle to load',
    load: 'Load',
    thisPuzzle: 'This puzzle',
    copyPuzzle: 'Copy the puzzle',
    yourGrid: 'Your grid now',
    copyGrid: 'Copy your grid',
    format:
      'Standard format: 81 characters row by row, a digit or a dot for an empty cell. Most ' +
      'sudoku sites and apps read it.',
    required: 'Paste a puzzle first.',
    notAPuzzle: 'This is not a puzzle: write its 81 cells row by row, a digit or a dot for each.',
  },
  techniques: {
    title: 'Solving techniques',
    all: 'All techniques',
    introBefore:
      "Every puzzle here can be solved with logic alone, using the techniques below: a puzzle's " +
      'level is the hardest one it needs. Open a technique to try it on a real position. Stuck ' +
      'in a game?',
    teachMe: 'Teach me',
    introAfter: 'finds the easiest technique that works on your grid.',
    glossaryTitle: 'Words used here',
    glossary: [
      { term: 'Cell', meaning: 'one of the 81 squares, named like R1C5: row 1, column 5.' },
      {
        term: 'Row, column',
        meaning: 'a line of 9 cells across or down, numbered from the top and from the left.',
      },
      {
        term: 'Box',
        meaning: 'one of the nine 3×3 squares, numbered row by row from the top left.',
      },
      { term: 'House', meaning: 'a row, a column or a box: each holds every digit exactly once.' },
      { term: 'Candidate', meaning: 'a digit a cell can still take.' },
      { term: 'Note', meaning: 'a candidate written small in a cell.' },
      { term: 'Given', meaning: 'a digit printed in the puzzle from the start.' },
      {
        term: 'Sees',
        meaning:
          "two cells see each other when they share a house, so they can't hold the same digit.",
      },
    ],
    howToSpot: 'How to spot it:',
    rare: 'No example yet: this technique is so rare that none of 1,600 generated puzzles needed it.',
    find: '1. Find it',
    findText: (name) =>
      `This position comes from a real puzzle. Can you find the ${name.toLowerCase()}? Look for ` +
      'it, then check with “Show me”.',
    see: '2. See why it works',
    applied: '3. Applied',
    placed: (digit) => `The ${digit} is placed.`,
    gone: (count) => `${count} candidates are gone.`,
    narrows: 'Each step like this narrows the grid down until every cell has one answer.',
    showMe: 'Show me',
    apply: 'Apply',
    startOver: 'Start over',
    another: 'Another example',
  },
  lessons: {
    hiddenSingle: {
      name: 'Hidden single',
      idea: 'Every row, column and box needs each digit once. When a digit can go in only one cell of a house, it goes there, even if that cell has other candidates.',
      spot: 'Pick a digit and a box (or a row, or a column). Cross out every cell that already sees that digit. If only one empty cell is left, you found it. The last empty cell of a house is the simplest case.',
    },
    nakedSingle: {
      name: 'Naked single',
      idea: 'A cell whose row, column and box already hold eight different digits can only take the ninth.',
      spot: 'Look for cells in crowded rows, columns and boxes. List what they still allow: when only one digit is left, place it. With notes, it is a cell with a single note.',
    },
    pointingCandidates: {
      name: 'Pointing pair / triple',
      idea: 'If inside a box a digit can only go on one row (or column), that box will put its digit on that line. So the rest of that line, outside the box, cannot have it.',
      spot: 'In each box, look at where a digit can go. When all those spots line up on one row or column, remove the digit from that line in the other two boxes.',
    },
    boxLineReduction: {
      name: 'Box/line reduction',
      idea: 'The mirror of the pointing pair: if in a row (or column) a digit can only go inside one box, that row takes the box’s copy of the digit. The other cells of the box cannot have it.',
      spot: 'In each row and column, look at where a digit can go. When all those spots fall inside one box, remove the digit from the rest of that box.',
    },
    nakedPair: {
      name: 'Naked pair',
      idea: 'Two cells of a house with the same two candidates must take those two digits, one each. No other cell of that house can hold either digit.',
      spot: 'With notes, look for two cells in a row, column or box with exactly the same two notes. Remove both digits from the other cells they both see.',
    },
    hiddenPair: {
      name: 'Hidden pair',
      idea: 'If two digits can only go in the same two cells of a house, those cells are theirs. Any other candidate in those two cells can go.',
      spot: 'In a house, find two digits that each appear in exactly two cells, the same two. Clear every other note from those cells: the pair becomes naked.',
    },
    nakedTriple: {
      name: 'Naked triple',
      idea: 'Three cells of a house whose candidates, all together, are only three digits must hold those three digits. The rest of the house cannot. Each cell may show just two of the three.',
      spot: 'Look for three cells of a house with two or three notes each, using only three digits in total (for example 1-2, 2-3, 1-3). Remove those digits from the other cells of the house.',
    },
    hiddenTriple: {
      name: 'Hidden triple',
      idea: 'If three digits of a house can only go in the same three cells, those cells hold those digits and nothing else.',
      spot: 'In a house, find three digits whose possible cells together are just three cells. Clear the other notes from those cells.',
    },
    xWing: {
      name: 'X-Wing',
      idea: 'If in two rows a digit can only go in the same two columns, the two copies sit on opposite corners of a rectangle. Either way, both columns get their digit from these two rows, so the rest of those columns cannot have it.',
      spot: 'Pick a digit. Find two rows where it has exactly two spots, in the same two columns: a rectangle. Remove the digit from the rest of those two columns. It works with rows and columns swapped, too.',
    },
    nakedQuad: {
      name: 'Naked quad',
      idea: 'The naked pair with four cells: four cells of a house whose candidates are only four digits in all take those digits.',
      spot: 'Look for four cells of a house using only four digits between them. Remove those digits from the rest of the house.',
    },
    hiddenQuad: {
      name: 'Hidden quad',
      idea: 'The hidden pair with four digits: four digits of a house confined to the same four cells claim those cells.',
      spot: 'In a house, find four digits whose possible cells together are four cells. Clear every other note from those cells.',
    },
    xyWing: {
      name: 'XY-Wing',
      idea: 'A pivot cell with two candidates X and Y sees two cells, the pincers: one with X and Z, one with Y and Z. Whatever the pivot holds, one pincer becomes Z. A cell that sees both pincers cannot be Z.',
      spot: 'Look for cells with exactly two notes. Find one (the pivot) that sees two others sharing one digit each with it and a third digit (Z) with each other. Remove Z from the cells that see both pincers.',
    },
    swordfish: {
      name: 'Swordfish',
      idea: 'The X-Wing with three rows: if in three rows a digit can only go in the same three columns, those rows fill those columns with the digit. The rest of the three columns cannot have it.',
      spot: 'Pick a digit. Find three rows where it has two or three spots, all within the same three columns. Remove the digit from the rest of those columns (or swap rows and columns).',
    },
    jellyfish: {
      name: 'Jellyfish',
      idea: 'The same fish with four rows and four columns: four rows whose spots for a digit fit in four columns supply all four columns.',
      spot: 'Pick a digit. Find four rows whose spots for it fit in only four columns. Remove the digit from the rest of those columns.',
    },
  },
  otherHints: {
    mistake: {
      name: 'A mistake to fix',
      idea: 'Every next step builds on what is on the grid: a wrong digit, or a note missing a digit that is still possible, leads every later step astray.',
    },
    reveal: {
      name: 'A revealed answer',
      idea: 'No technique in this guide applies here. Real experts use more advanced chains at this point; here, one answer gets you moving again.',
    },
  },
  explain: {
    house: (kind, index) => `${kind} ${index}`,
    list: (items) => joinList(items, ' and '),
    removal: (digit, cells) => `${digit} from ${cells}`,
    notePart: (digit, cell) => `${digit} in ${cell}`,
    lastCell: (cell, house, digit) =>
      `${cell} is the last empty cell of ${house}, so it takes the one digit ${house} is missing: ${digit}.`,
    hiddenSingle: (cell, house, digit) =>
      `In ${house}, ${digit} fits in only one cell: ${cell}. Every other empty cell of ${house} ` +
      `already sees a ${digit} in its row, column or box (or it was ruled out). So ${cell} must ` +
      `be ${digit}.`,
    nakedSingle: (cell, digit) =>
      `${cell} has a single candidate left: ${digit}. Its row, column and box already hold ` +
      `every other digit (or they were ruled out), so ${cell} must be ${digit}.`,
    locked: (house, digit, places, other, removed) =>
      `In ${house}, ${digit} can only go in ${places}, which all lie in ${other}. Whichever of ` +
      `them holds the ${digit}, ${other} gets its ${digit} from ${house}. So no other cell of ` +
      `${other} can be ${digit}: remove it from ${removed}.`,
    nakedSubset: (cells, digits, n, houses, removals) =>
      `Between them, ${cells} only have the candidates ${digits}. These ${n} cells must take ` +
      `these ${n} digits, so no other cell of ${houses} can hold them: remove ${removals}.`,
    hiddenSubset: (house, digits, cells, n, removals) =>
      `In ${house}, the digits ${digits} only fit in ${cells}. These ${n} cells must hold these ` +
      `${n} digits, so they can't hold anything else: remove ${removals}.`,
    fish: ({ n, rows, bases, covers, places, digit, removed }) => {
      const [baseName, coverName] = rows ? ['rows', 'columns'] : ['columns', 'rows'];
      return (
        `In ${bases}, ${digit} can only go in ${covers} (${places}). Each of these ${n} ` +
        `${baseName} needs a ${digit}, and no two can share a column or row, so these ${n} ` +
        `${baseName} supply the ${digit} of all ${n} ${coverName}. No other cell of ${covers} ` +
        `can be ${digit}: remove it from ${removed}.`
      );
    },
    xyWing: ({ pivot, a, b, x, y, z, removed }) =>
      `The pivot ${pivot} can only be ${x} or ${y}. It sees ${a} (${x} or ${z}) and ${b} ` +
      `(${y} or ${z}). If ${pivot} is ${x}, ${a} must be ${z}; if it is ${y}, ${b} must be ` +
      `${z}. Either way one of them is ${z}, so a cell that sees both ${a} and ${b} can't be ` +
      `${z}: remove it from ${removed}.`,
    wrongDigits: (cells, count) =>
      `${cells} ${count === 1 ? 'holds' : 'hold'} a digit that isn't in the solution. Clear ` +
      `${count === 1 ? 'it' : 'them'}, then ask again: every next step builds on the digits ` +
      'already placed.',
    wrongNotes: (parts) =>
      `Your notes rule out ${parts}, but the solution needs it. Notes must keep every digit ` +
      'that is still possible: put it back.',
    reveal: (cell, digit) =>
      `None of the techniques taught here applies at this point. The answer of ${cell} is ` +
      `${digit}: with it placed, the techniques work again.`,
  },
};
