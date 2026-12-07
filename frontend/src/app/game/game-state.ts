import { Injectable, WritableSignal, computed, effect, inject, signal } from '@angular/core';
import { Api } from '../api/api';
import { getHint } from '../api/fn/sudoku/get-hint';
import { gradePuzzle } from '../api/fn/sudoku/grade-puzzle';
import { newPuzzle } from '../api/fn/sudoku/new-puzzle';
import { Hint } from '../api/models/hint';
import { Level } from '../api/models/level';
import { CELLS, candidates, conflicts, sees } from './grid';
import { SavedGame, SavedGames } from './saved-games';

const empty = (): number[] => CELLS.map(() => 0);
const noNotes = (): number[][] => CELLS.map(() => []);
const newId = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2);

interface Snapshot {
  values: number[];
  notes: number[][];
}

/** The game in progress, saved in the browser after every move. */
@Injectable({ providedIn: 'root' })
export class GameState {
  private readonly api = inject(Api);
  private readonly saved = inject(SavedGames);

  readonly id = signal<string | null>(null);
  /** None for a loaded puzzle that needs more than the techniques taught. */
  readonly difficulty = signal<Level | null>('easy');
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
  private readonly undoStack = signal<Snapshot[]>([]);
  private readonly redoStack = signal<Snapshot[]>([]);

  readonly started = computed(() => this.givens().some((v) => v !== 0));
  readonly conflicts = computed(() => conflicts(this.values()));
  readonly canUndo = computed(() => this.undoStack().length > 0);
  readonly canRedo = computed(() => this.redoStack().length > 0);
  readonly hasNotes = computed(() => this.notes().some((digits) => digits.length > 0));
  readonly solved = computed(
    () => this.started() && this.values().every((v) => v !== 0) && this.conflicts().size === 0,
  );

  constructor() {
    effect(() => {
      const id = this.id();
      if (!id) return;
      this.saved.save({
        id,
        difficulty: this.difficulty(),
        givens: this.givens(),
        values: this.values(),
        notes: this.notes(),
        updated: Date.now(),
      });
    });
  }

  async newGame(difficulty: Level): Promise<void> {
    this.loading.set(true);
    this.creating.set(difficulty);
    try {
      const puzzle = await this.api.invoke(newPuzzle, { difficulty });
      this.start({ difficulty: puzzle.difficulty, givens: puzzle.cells });
    } catch {
      // The problem interceptor already shows the error to the user.
    } finally {
      this.loading.set(false);
      this.creating.set(null);
    }
  }

  /** Starts a puzzle from elsewhere, once the server checked it has one solution. */
  async load(givens: number[]): Promise<boolean> {
    this.loading.set(true);
    try {
      const grade = await this.api.invoke(gradePuzzle, { body: { cells: givens } });
      this.start({ difficulty: grade.difficulty ?? null, givens });
      return true;
    } catch {
      // The problem interceptor already shows the error to the user.
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  resume(game: SavedGame): void {
    this.start(game);
  }

  private start(game: Pick<SavedGame, 'difficulty' | 'givens'> & Partial<SavedGame>): void {
    this.id.set(game.id ?? newId());
    this.difficulty.set(game.difficulty);
    this.givens.set(game.givens);
    this.values.set(game.values ?? [...game.givens]);
    this.notes.set(game.notes ?? noNotes());
    this.undoStack.set([]);
    this.redoStack.set([]);
    this.selected.set(null);
    this.closeHint();
  }

  isGiven(cell: number): boolean {
    return this.givens()[cell] !== 0;
  }

  /** A digit typed into the selected cell: a note in notes mode (replacing an entered
   * digit), else its value. */
  enter(digit: number): void {
    const cell = this.selected();
    if (cell === null || this.isGiven(cell) || this.solved()) return;
    this.record(() => {
      if (this.notesMode()) {
        this.setValue(cell, 0);
        this.toggleNote(cell, digit);
      } else {
        this.place(cell, digit);
      }
    });
  }

  erase(): void {
    const cell = this.selected();
    if (cell === null || this.isGiven(cell)) return;
    this.record(() => {
      this.setValue(cell, 0);
      this.setNotes(cell, []);
    });
  }

  /** Notes every empty cell with the digits the grid still allows (bookkeeping, not solving:
   * a wrong digit on the grid gives wrong notes). */
  fillNotes(): void {
    if (this.solved()) return;
    this.record(() => {
      const values = this.values();
      this.notes.set(CELLS.map((cell) => candidates(values, cell)));
    });
  }

  clearNotes(): void {
    this.record(() => this.notes.set(noNotes()));
  }

  undo(): void {
    this.travel(this.undoStack, this.redoStack);
  }

  redo(): void {
    this.travel(this.redoStack, this.undoStack);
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
    if (hint) this.record(() => this.apply(hint));
  }

  private apply(hint: Hint): void {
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
  }

  /** Runs a move; if it changed the grid, it can be undone. Any move ends the hint. */
  private record(move: () => void): void {
    this.closeHint();
    const before = this.snapshot();
    move();
    if (JSON.stringify(before) !== JSON.stringify(this.snapshot())) {
      this.undoStack.update((stack) => [...stack, before]);
      this.redoStack.set([]);
    }
  }

  /** Moves back (or forward) one snapshot, keeping the current one on the other stack. */
  private travel(from: WritableSignal<Snapshot[]>, to: WritableSignal<Snapshot[]>): void {
    const target = from().at(-1);
    if (!target) return;
    this.closeHint();
    to.update((stack) => [...stack, this.snapshot()]);
    from.update((stack) => stack.slice(0, -1));
    this.values.set(target.values);
    this.notes.set(target.notes);
  }

  private snapshot(): Snapshot {
    return { values: this.values(), notes: this.notes() };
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
