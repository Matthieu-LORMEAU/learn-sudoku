import { parseStandard, toStandard } from './standard-format';

const LINE = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79';

describe('standard sudoku format', () => {
  it('writes 81 characters, a dot for each empty cell', () => {
    const cells = [...LINE].map((c) => (c === '.' ? 0 : Number(c)));
    expect(toStandard(cells)).toBe(LINE);
  });

  it('reads dots or zeros for empty cells', () => {
    expect(parseStandard(LINE)?.slice(0, 4)).toEqual([5, 3, 0, 0]);
    expect(parseStandard(LINE.replaceAll('.', '0'))).toEqual(parseStandard(LINE));
  });

  it('reads a grid written over nine lines, with or without borders', () => {
    const rows = LINE.match(/.{9}/g) ?? [];
    expect(parseStandard(rows.join('\n'))).toEqual(parseStandard(LINE));
    const boxed = rows
      .map((r) => `| ${r.slice(0, 3)} | ${r.slice(3, 6)} | ${r.slice(6)} |`)
      .join('\n+-----+-----+-----+\n');
    expect(parseStandard(boxed)).toEqual(parseStandard(LINE));
  });

  it('refuses text that is not 81 cells', () => {
    expect(parseStandard(LINE.slice(1))).toBeNull();
    expect(parseStandard(LINE + '1')).toBeNull();
    expect(parseStandard(LINE.slice(1) + 'x')).toBeNull();
  });
});
