import { Injectable, computed, inject, signal } from '@angular/core';
import { Api } from '../api/api';
import { getHint } from '../api/fn/sudoku/get-hint';
import { newPuzzle } from '../api/fn/sudoku/new-puzzle';
import { Hint } from '../api/models/hint';
import { Level } from '../api/models/level';
import { CELLS, candidates, conflicts, sees } from './grid';

const empty = (): number[] => CELLS.map(() => 0);
const noNotes = (): number[][] => CELLS.map(() => []);

/** The game in progress: kept while the player visits other pages. */
@Injectable({ providedIn: 'root' })
export class GameState {
  private readonly api = inject(Api);

  readonly difficulty = signal<Level>('easy');
  readonly givens = signal<number[]>(empty());
  readonly values = signal<number[]>(empty());
  readonly notes = signal<number[][]>(noNotes());
  readonly selected = signal<number | null>(null);
  readonly notesMode = signal(false);
  readonly loading = signal(false);
  /** The level of the puzzle being created, until it arrives. */
  readonly creating = signal<Level | null>(null);
  readonly hint = signal<Hint | null>(null);
  /** The hint first names its technique; "Show me" then reveals where it applies. */
  readonly hintShown = signal(false);

  readonly started = computed(() => this.givens().some((v) => v !== 0));
  readonly conflicts = computed(() => conflicts(this.values()));
  readonly solved = computed(
    () => this.started() && this.values().every((v) => v !== 0) && this.conflicts().size === 0,
  );

  async newGame(difficulty: Level): Promise<void> {
    this.loading.set(true);
    this.creating.set(difficulty);
    try {
      const puzzle = await this.api.invoke(newPuzzle, { difficulty });
      this.difficulty.set(puzzle.difficulty);
      this.givens.set(puzzle.cells);
      this.values.set([...puzzle.cells]);
      this.notes.set(noNotes());
      this.selected.set(null);
      this.closeHint();
    } catch {
      // The problem interceptor already shows the error to the user.
    } finally {
      this.loading.set(false);
      this.creating.set(null);
    }
  }

  isGiven(cell: number): boolean {
    return this.givens()[cell] !== 0;
  }

  /** A digit typed into the selected cell: a note in notes mode, else its value. */
  enter(digit: number): void {
    const cell = this.selected();
    if (cell === null || this.isGiven(cell) || this.solved()) return;
    this.closeHint();
    if (this.notesMode() && this.values()[cell] === 0) {
      this.toggleNote(cell, digit);
    } else {
      this.place(cell, digit);
    }
  }

  erase(): void {
    const cell = this.selected();
    if (cell === null || this.isGiven(cell)) return;
    this.closeHint();
    this.setValue(cell, 0);
    this.setNotes(cell, []);
  }

  /** Writes every candidate the row, column and box allow in each empty cell. */
  fillNotes(): void {
    this.closeHint();
    const values = this.values();
    this.notes.set(CELLS.map((c) => (values[c] === 0 ? candidates(values, c) : [])));
  }

  async teachMe(): Promise<void> {
    this.loading.set(true);
    try {
      const hint = await this.api.invoke(getHint, {
        body: { puzzle: this.givens(), progress: this.values(), notes: this.notes() },
      });
      this.hint.set(hint);
      // A mistake or a revealed answer has no technique to guess first.
      this.hintShown.set(hint.kind !== 'step');
    } catch {
      // The problem interceptor already shows the error to the user.
    } finally {
      this.loading.set(false);
    }
  }

  showHint(): void {
    this.hintShown.set(true);
  }

  closeHint(): void {
    this.hint.set(null);
    this.hintShown.set(false);
  }

  applyHint(): void {
    const hint = this.hint();
    if (!hint) return;
    for (const cell of hint.clear) this.setValue(cell, 0);
    for (const { cell, digit } of hint.addNotes) this.addNote(cell, digit);
    if (hint.candidates.length) {
      // The step reasoned on these candidates: they become the notes, minus what it removed.
      const removed = new Set(hint.eliminations.map(({ cell, digit }) => cell * 10 + digit));
      this.notes.set(
        hint.candidates.map((digits, cell) => digits.filter((d) => !removed.has(cell * 10 + d))),
      );
    }
    if (hint.placement) this.place(hint.placement.cell, hint.placement.digit);
    this.closeHint();
  }

  /** Places a digit and drops it from the notes of every cell that sees it. */
  private place(cell: number, digit: number): void {
    this.setValue(cell, digit);
    this.notes.update((notes) =>
      notes.map((digits, c) =>
        c === cell ? [] : sees(c, cell) ? digits.filter((d) => d !== digit) : digits,
      ),
    );
  }

  private toggleNote(cell: number, digit: number): void {
    const digits = this.notes()[cell];
    if (digits.includes(digit)) {
      this.setNotes(
        cell,
        digits.filter((d) => d !== digit),
      );
    } else {
      this.addNote(cell, digit);
    }
  }

  private addNote(cell: number, digit: number): void {
    this.setNotes(
      cell,
      [...this.notes()[cell], digit].sort((a, b) => a - b),
    );
  }

  private setValue(cell: number, digit: number): void {
    this.values.update((values) => values.map((v, c) => (c === cell ? digit : v)));
  }

  private setNotes(cell: number, digits: number[]): void {
    this.notes.update((notes) => notes.map((d, c) => (c === cell ? digits : d)));
  }
}
