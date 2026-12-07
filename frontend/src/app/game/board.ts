import { Component, ElementRef, computed, inject } from '@angular/core';
import { CELLS, DIGITS, ROWS, colOf, inHouse, rowOf, sees } from './grid';
import { GameState } from './game-state';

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

@Component({
  selector: 'app-board',
  templateUrl: './board.html',
  styleUrl: './board.css',
})
export class Board {
  protected readonly state = inject(GameState);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly rows = ROWS;
  protected readonly digits = DIGITS;

  /** The cell keyboard focus enters the grid on. */
  protected readonly focusCell = computed(() => this.state.selected() ?? 0);

  protected readonly cells = computed<CellView[]>(() => {
    const values = this.state.values();
    const selected = this.state.selected();
    const conflicts = this.state.conflicts();
    const hint = this.state.hintShown() ? this.state.hint() : null;
    const notes = hint?.candidates.length ? hint.candidates : this.state.notes();
    const at = (list: { cell: number; digit: number }[] | undefined, cell: number) =>
      new Set((list ?? []).filter((c) => c.cell === cell).map((c) => c.digit));
    return CELLS.map((index) => {
      const value = values[index];
      const given = this.state.isGiven(index);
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
    this.state.selected.set(cell);
  }

  protected onKey(event: KeyboardEvent): void {
    const cell = this.state.selected() ?? 0;
    const move = KEYS_TO_MOVES[event.key];
    if (move !== undefined) {
      const next = cell + move;
      const wraps = Math.abs(move) === 1 && rowOf(next) !== rowOf(cell);
      if (next >= 0 && next < CELLS.length && !wraps) this.focus(next);
    } else if (/^[1-9]$/.test(event.key)) {
      this.state.selected.set(cell);
      this.state.enter(Number(event.key));
    } else if (['Backspace', 'Delete', '0'].includes(event.key)) {
      this.state.erase();
    } else if (event.key.toLowerCase() === 'n') {
      this.state.notesMode.update((on) => !on);
    } else {
      return;
    }
    event.preventDefault();
  }

  private focus(cell: number): void {
    this.state.selected.set(cell);
    this.host.nativeElement.querySelector<HTMLElement>(`[data-cell="${cell}"]`)?.focus();
  }

  private label(cell: number, value: number, given: boolean, notes: number[]): string {
    const where = `Row ${rowOf(cell) + 1}, column ${colOf(cell) + 1}`;
    if (value !== 0) return `${where}: ${value}${given ? ', given' : ''}`;
    return notes.length ? `${where}: empty, notes ${notes.join(' ')}` : `${where}: empty`;
  }
}
