import { Component, ElementRef, computed, inject } from '@angular/core';
import { CELLS, DIGITS, boxOf, colOf, rowOf, sees } from './grid';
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
  /** Holds a digit the hint says is wrong. */
  wrong: boolean;
  /** Holds the digit that rules out the other cells for a hidden single. */
  blocking: boolean;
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
  protected readonly rows = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  protected readonly digits = DIGITS;

  /** The cell keyboard focus enters the grid on. */
  protected readonly focusCell = computed(() => this.state.selected() ?? 0);

  protected readonly cells = computed<CellView[]>(() => {
    const values = this.state.values();
    const selected = this.state.selected();
    const conflicts = this.state.conflicts();
    const hint = this.state.hintShown() ? this.state.hint() : null;
    // Candidate techniques reason on every candidate; singles are found by scanning digits.
    const notes = hint?.eliminations.length ? hint.candidates : this.state.notes();
    const blocking = hint?.technique === 'hiddenSingle' ? hint.placement?.digit : undefined;
    const at = (list: { cell: number; digit: number }[] | undefined, cell: number) =>
      new Set((list ?? []).filter((c) => c.cell === cell).map((c) => c.digit));
    return CELLS.map((index) => {
      const value = values[index];
      const given = this.state.isGiven(index);
      const pattern = value === 0 ? at(hint?.pattern, index) : new Set<number>();
      const cellNotes = new Set([...notes[index], ...pattern]);
      return {
        index,
        value,
        given,
        conflict: conflicts.has(index),
        selected: selected === index,
        peer: selected !== null && sees(selected, index),
        inHouse: (hint?.houses ?? []).some(
          (h) =>
            h.index ===
            (h.kind === 'row' ? rowOf(index) : h.kind === 'column' ? colOf(index) : boxOf(index)),
        ),
        wrong: hint?.technique === 'wrongDigits' && hint.pattern.some((p) => p.cell === index),
        blocking: value !== 0 && value === blocking,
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
      if (next >= 0 && next < 81 && !wraps) this.focus(next);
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
