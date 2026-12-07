/**
 * The usual way to write a sudoku as text: 81 characters row by row, a digit or a dot (or 0)
 * for an empty cell. Most sudoku sites and apps read and write it.
 */

export function toStandard(cells: readonly number[]): string {
  return cells.map((v) => (v === 0 ? '.' : String(v))).join('');
}

/** The 81 cells of a puzzle written on one line or over nine, borders allowed; null if not. */
export function parseStandard(text: string): number[] | null {
  const cells = text.replace(/[\s|+\-=]/g, '');
  if (!/^[0-9.]{81}$/.test(cells)) return null;
  return [...cells].map((c) => (c === '.' ? 0 : Number(c)));
}
