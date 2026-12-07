import { Level } from '../api/models/level';
import { Technique } from '../api/models/technique';

/** What the "Teach me" panel and the techniques guide say about each kind of hint. */
export interface Lesson {
  name: string;
  /** The puzzle level that first needs it; none for mistakes and revealed answers. */
  level: Level | null;
  /** The idea behind it. */
  idea: string;
  /** How to find one on a grid. */
  spot: string;
}

export const LESSONS: Record<Technique, Lesson> = {
  hiddenSingle: {
    name: 'Hidden single',
    level: 'easy',
    idea: 'Every row, column and box needs each digit once. When a digit can go in only one cell of a house, it goes there, even if that cell has other candidates.',
    spot: 'Pick a digit and a box (or a row, or a column). Cross out every cell that already sees that digit. If only one empty cell is left, you found it. The last empty cell of a house is the simplest case.',
  },
  nakedSingle: {
    name: 'Naked single',
    level: 'easy',
    idea: 'A cell whose row, column and box already hold eight different digits can only take the ninth.',
    spot: 'Look for cells in crowded rows, columns and boxes. List what they still allow: when only one digit is left, place it. With notes, it is a cell with a single note.',
  },
  pointingCandidates: {
    name: 'Pointing pair / triple',
    level: 'medium',
    idea: 'If inside a box a digit can only go on one row (or column), that box will put its digit on that line. So the rest of that line, outside the box, cannot have it.',
    spot: 'In each box, look at where a digit can go. When all those spots line up on one row or column, remove the digit from that line in the other two boxes.',
  },
  boxLineReduction: {
    name: 'Box/line reduction',
    level: 'medium',
    idea: 'The mirror of the pointing pair: if in a row (or column) a digit can only go inside one box, that row takes the box’s copy of the digit. The other cells of the box cannot have it.',
    spot: 'In each row and column, look at where a digit can go. When all those spots fall inside one box, remove the digit from the rest of that box.',
  },
  nakedPair: {
    name: 'Naked pair',
    level: 'medium',
    idea: 'Two cells of a house with the same two candidates must take those two digits, one each. No other cell of that house can hold either digit.',
    spot: 'With notes, look for two cells in a row, column or box with exactly the same two notes. Remove both digits from the other cells they both see.',
  },
  hiddenPair: {
    name: 'Hidden pair',
    level: 'medium',
    idea: 'If two digits can only go in the same two cells of a house, those cells are theirs. Any other candidate in those two cells can go.',
    spot: 'In a house, find two digits that each appear in exactly two cells, the same two. Clear every other note from those cells: the pair becomes naked.',
  },
  nakedTriple: {
    name: 'Naked triple',
    level: 'hard',
    idea: 'Three cells of a house whose candidates, all together, are only three digits must hold those three digits. The rest of the house cannot. Each cell may show just two of the three.',
    spot: 'Look for three cells of a house with two or three notes each, using only three digits in total (for example 1-2, 2-3, 1-3). Remove those digits from the other cells of the house.',
  },
  hiddenTriple: {
    name: 'Hidden triple',
    level: 'hard',
    idea: 'If three digits of a house can only go in the same three cells, those cells hold those digits and nothing else.',
    spot: 'In a house, find three digits whose possible cells together are just three cells. Clear the other notes from those cells.',
  },
  xWing: {
    name: 'X-Wing',
    level: 'hard',
    idea: 'If in two rows a digit can only go in the same two columns, the two copies sit on opposite corners of a rectangle. Either way, both columns get their digit from these two rows, so the rest of those columns cannot have it.',
    spot: 'Pick a digit. Find two rows where it has exactly two spots, in the same two columns: a rectangle. Remove the digit from the rest of those two columns. It works with rows and columns swapped, too.',
  },
  nakedQuad: {
    name: 'Naked quad',
    level: 'hard',
    idea: 'The naked pair with four cells: four cells of a house whose candidates are only four digits in all take those digits.',
    spot: 'Look for four cells of a house using only four digits between them. Remove those digits from the rest of the house.',
  },
  hiddenQuad: {
    name: 'Hidden quad',
    level: 'hard',
    idea: 'The hidden pair with four digits: four digits of a house confined to the same four cells claim those cells.',
    spot: 'In a house, find four digits whose possible cells together are four cells. Clear every other note from those cells.',
  },
  xyWing: {
    name: 'XY-Wing',
    level: 'expert',
    idea: 'A pivot cell with two candidates X and Y sees two cells, the pincers: one with X and Z, one with Y and Z. Whatever the pivot holds, one pincer becomes Z. A cell that sees both pincers cannot be Z.',
    spot: 'Look for cells with exactly two notes. Find one (the pivot) that sees two others sharing one digit each with it and a third digit (Z) with each other. Remove Z from the cells that see both pincers.',
  },
  swordfish: {
    name: 'Swordfish',
    level: 'expert',
    idea: 'The X-Wing with three rows: if in three rows a digit can only go in the same three columns, those rows fill those columns with the digit. The rest of the three columns cannot have it.',
    spot: 'Pick a digit. Find three rows where it has two or three spots, all within the same three columns. Remove the digit from the rest of those columns (or swap rows and columns).',
  },
  jellyfish: {
    name: 'Jellyfish',
    level: 'expert',
    idea: 'The same fish with four rows and four columns: four rows whose spots for a digit fit in four columns supply all four columns.',
    spot: 'Pick a digit. Find four rows whose spots for it fit in only four columns. Remove the digit from the rest of those columns.',
  },
  wrongDigits: {
    name: 'A digit to fix',
    level: null,
    idea: 'Every next step builds on the digits already on the grid, so a wrong digit leads every later step astray.',
    spot: 'The highlighted cells hold digits that are not in the solution. Clear them.',
  },
  wrongNotes: {
    name: 'A note to put back',
    level: null,
    idea: 'Notes must keep every digit that is still possible in a cell. When a needed digit is missing, the techniques stop working.',
    spot: 'The highlighted cells lost a note they need. Put it back.',
  },
  reveal: {
    name: 'A revealed answer',
    level: null,
    idea: 'No technique in this guide applies here. Real experts use more advanced chains at this point; here, one answer gets you moving again.',
    spot: 'The highlighted cell shows its answer.',
  },
};
