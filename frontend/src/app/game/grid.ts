/** Grid geometry: 81 cells numbered row by row, as the API numbers them. */

import { House } from '../api/models/house';

export const CELLS = Array.from({ length: 81 }, (_, i) => i);
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const ROWS = DIGITS.map((d) => d - 1);

export const rowOf = (cell: number): number => Math.floor(cell / 9);
export const colOf = (cell: number): number => cell % 9;
const boxOf = (cell: number): number =>
  Math.floor(rowOf(cell) / 3) * 3 + Math.floor(colOf(cell) / 3);

export function inHouse(house: House, cell: number): boolean {
  const index = { row: rowOf, column: colOf, box: boxOf }[house.kind](cell);
  return index === house.index;
}

/** Two different cells sharing a row, a column or a box. */
export function sees(a: number, b: number): boolean {
  return a !== b && (rowOf(a) === rowOf(b) || colOf(a) === colOf(b) || boxOf(a) === boxOf(b));
}

/** Cells holding a digit that another cell of their row, column or box holds too. */
export function conflicts(values: readonly number[]): Set<number> {
  return new Set(
    CELLS.filter(
      (a) => values[a] !== 0 && CELLS.some((b) => sees(a, b) && values[a] === values[b]),
    ),
  );
}

/** The digits an empty cell can still take: none already in its row, column or box. */
export function candidates(values: readonly number[], cell: number): number[] {
  if (values[cell] !== 0) return [];
  const seen = new Set(CELLS.filter((c) => c !== cell && sees(c, cell)).map((c) => values[c]));
  return DIGITS.filter((d) => !seen.has(d));
}
