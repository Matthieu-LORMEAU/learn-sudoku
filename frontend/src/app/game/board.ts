import { Component, ElementRef, computed, inject, input, model, output } from '@angular/core';
import { Hint } from '../api/models/hint';
import { I18n } from '../i18n/i18n';
import { CELLS, DIGITS, ROWS, colOf, inHouse, rowOf, sees } from './grid';

interface CellView {
  index: number;
  value: number;
  given: boolean;
  conflict: boolean;
  selected: boolean;
  /** Same row, column or box as the selected cell. */
  peer: boolean;
  /** In a row, column or box the hint points at. */
  inHouse: boolean;
  /** Holds a digit the hint says to clear. */
  wrong: boolean;
  /** Holds a placed digit the hint's reasoning relies on. */
  blocking: boolean;
  /** Ends a box horizontally or vertically: drawn thicker. */
  boxRight: boolean;
  boxBottom: boolean;
  /** The digit the hint places here. */
  placement: number | null;
  notes: Set<number>;
  pattern: Set<number>;
  removed: Set<number>;
  label: string;
}

const KEYS_TO_MOVES: Record<string, number> = {
  ArrowUp: -9,
  ArrowDown: 9,
  ArrowLeft: -1,
  ArrowRight: 1,
};

/** Draws a grid and, if given, a hint on it. Arrow keys move the selection; other keys go to
 * the parent through `cellKey`. */
@Component({
  selector: 'app-board',
  templateUrl: './board.html',
  styleUrl: './board.css',
})
export class Board {
  protected readonly t = inject(I18n).t;
  readonly values = input.required<number[]>();
  readonly givens = input.required<number[]>();
  readonly notes = input<number[][]>(CELLS.map(() => []));
  readonly conflicts = input<Set<number>>(new Set());
  /** The hint to draw: its houses, pattern, candidates and moves. */
  readonly hint = input<Hint | null>(null);
  readonly selected = model<number | null>(null);
  /** Tapping the selected cell again switches it. */
  readonly notesMode = model(false);
  readonly cellKey = output<KeyboardEvent>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly rows = ROWS;
  protected readonly digits = DIGITS;

  /** The cell keyboard focus enters the grid on. */
  protected readonly focusCell = computed(() => this.selected() ?? 0);

  protected readonly cells = computed<CellView[]>(() => {
    const values = this.values();
    const givens = this.givens();
    const selected = this.selected();
    const conflicts = this.conflicts();
    const hint = this.hint();
    const notes = hint?.candidates.length ? hint.candidates : this.notes();
    const at = (list: { cell: number; digit: number }[] | undefined, cell: number) =>
      new Set((list ?? []).filter((c) => c.cell === cell).map((c) => c.digit));
    return CELLS.map((index) => {
      const value = values[index];
      const given = givens[index] !== 0;
      const pattern = new Set([...at(hint?.pattern, index), ...at(hint?.addNotes, index)]);
      const cellNotes = new Set([...notes[index], ...pattern]);
      return {
        index,
        value,
        given,
        conflict: conflicts.has(index),
        selected: selected === index,
        peer: selected !== null && sees(selected, index),
        inHouse: (hint?.houses ?? []).some((h) => inHouse(h, index)),
        wrong: hint?.clear.includes(index) ?? false,
        blocking: hint?.because.includes(index) ?? false,
        boxRight: colOf(index) === 2 || colOf(index) === 5,
        boxBottom: rowOf(index) === 2 || rowOf(index) === 5,
        placement: hint?.placement?.cell === index ? hint.placement.digit : null,
        notes: cellNotes,
        pattern,
        removed: at(hint?.eliminations, index),
        label: this.label(index, value, given, [...cellNotes]),
      };
    });
  });

  protected select(cell: number): void {
    if (this.selected() === cell) this.notesMode.update((on) => !on);
    this.selected.set(cell);
  }

  protected onKey(event: KeyboardEvent): void {
    const cell = this.selected() ?? 0;
    const move = KEYS_TO_MOVES[event.key];
    if (move === undefined) {
      this.selected.set(cell);
      this.cellKey.emit(event);
      return;
    }
    const next = cell + move;
    const wraps = Math.abs(move) === 1 && rowOf(next) !== rowOf(cell);
    if (next >= 0 && next < CELLS.length && !wraps) this.focus(next);
    event.preventDefault();
  }

  private focus(cell: number): void {
    this.selected.set(cell);
    this.host.nativeElement.querySelector<HTMLElement>(`[data-cell="${cell}"]`)?.focus();
  }

  private label(cell: number, value: number, given: boolean, notes: number[]): string {
    const t = this.t().board;
    const where = t.cell(rowOf(cell) + 1, colOf(cell) + 1);
    if (value !== 0) return `${where}: ${value}${given ? `, ${t.given}` : ''}`;
    return notes.length
      ? `${where}: ${t.empty}, ${t.notes(notes.join(' '))}`
      : `${where}: ${t.empty}`;
  }
}
