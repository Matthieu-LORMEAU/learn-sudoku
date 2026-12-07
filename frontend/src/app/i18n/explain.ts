import { CellDigit } from '../api/models/cell-digit';
import { Hint } from '../api/models/hint';
import { House } from '../api/models/house';
import { colOf, inHouse, rowOf } from '../game/grid';
import { Messages } from './en';

const cellName = (cell: number): string => `R${rowOf(cell) + 1}C${colOf(cell) + 1}`;
const unique = (items: number[]): number[] => [...new Set(items)];

/** A hint in words, in the language of `t`, from its cells, houses and digits. `values` is the
 * grid the hint was found on. */
export function explain(hint: Hint, values: readonly number[], t: Messages): string {
  const e = t.explain;
  const cells = (list: number[]) => e.list(list.map(cellName));
  const houses = (list: House[]) => e.list(list.map((h) => e.house(h.kind, h.index + 1)));
  const digits = (list: number[]) => e.list(list.map(String));
  const removed = cells(hint.eliminations.map((x) => x.cell));
  const removals = e.list(
    unique(hint.eliminations.map((x) => x.digit).sort((a, b) => a - b)).map((digit) =>
      e.removal(
        digit,
        cells(hint.eliminations.filter((x) => x.digit === digit).map((x) => x.cell)),
      ),
    ),
  );
  const patternCells = unique(hint.pattern.map((p) => p.cell));
  const patternDigits = unique(hint.pattern.map((p) => p.digit)).sort((a, b) => a - b);
  const [digit = 0] = patternDigits;
  const [house = '', other = ''] = hint.houses.map((h) => houses([h]));
  const placed: CellDigit = hint.placement ?? { cell: 0, digit: 0 };

  switch (hint.technique) {
    case 'hiddenSingle': {
      const [first] = hint.houses;
      const empty = values.filter((v, c) => v === 0 && first && inHouse(first, c)).length;
      return (empty === 1 ? e.lastCell : e.hiddenSingle)(
        cellName(placed.cell),
        house,
        placed.digit,
      );
    }
    case 'nakedSingle':
      return e.nakedSingle(cellName(placed.cell), placed.digit);
    case 'pointingCandidates':
    case 'boxLineReduction':
      return e.locked(house, digit, cells(patternCells), other, removed);
    case 'nakedPair':
    case 'nakedTriple':
    case 'nakedQuad':
      return e.nakedSubset(
        cells(patternCells),
        digits(patternDigits),
        patternCells.length,
        houses(hint.houses),
        removals,
      );
    case 'hiddenPair':
    case 'hiddenTriple':
    case 'hiddenQuad':
      return e.hiddenSubset(
        house,
        digits(patternDigits),
        cells(patternCells),
        patternCells.length,
        removals,
      );
    case 'xWing':
    case 'swordfish':
    case 'jellyfish': {
      const n = hint.houses.length / 2;
      return e.fish({
        n,
        rows: hint.houses[0]?.kind === 'row',
        bases: houses(hint.houses.slice(0, n)),
        covers: houses(hint.houses.slice(n)),
        places: cells(patternCells),
        digit,
        removed,
      });
    }
    case 'xyWing': {
      const [pivot = 0, a = 0, b = 0] = patternCells;
      const of = (cell: number) => hint.pattern.filter((p) => p.cell === cell).map((p) => p.digit);
      const [x = 0] = of(a).filter((d) => of(pivot).includes(d));
      const [z = 0] = of(a).filter((d) => !of(pivot).includes(d));
      const [y = 0] = of(pivot).filter((d) => !of(a).includes(d));
      return e.xyWing({ pivot: cellName(pivot), a: cellName(a), b: cellName(b), x, y, z, removed });
    }
  }
  if (hint.kind === 'reveal') return e.reveal(cellName(placed.cell), placed.digit);
  if (hint.clear.length) return e.wrongDigits(cells(hint.clear), hint.clear.length);
  return e.wrongNotes(e.list(hint.addNotes.map((n) => e.notePart(n.digit, cellName(n.cell)))));
}
