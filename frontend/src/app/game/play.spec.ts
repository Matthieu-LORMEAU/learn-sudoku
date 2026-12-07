import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Hint } from '../api/models/hint';
import { Play } from './play';

// The first cells, row by row: 5 3 . | . 7 . ...
const PUZZLE = [
  ...'530070000600195000098000060800060003400803001700020006060000280000419005000080079',
].map(Number);
const LINE = PUZZLE.map((v) => (v === 0 ? '.' : v)).join('');
const SOLUTION = [
  ...'534678912672195348198342567859761423426853791713924856961537284287419635345286179',
].map(Number);

describe('Play', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Play],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    backend = TestBed.inject(HttpTestingController);
  });

  async function render(cells = PUZZLE) {
    const fixture = TestBed.createComponent(Play);
    await fixture.whenStable();
    backend
      .expectOne((r) => r.url === '/api/puzzles' && r.params.get('difficulty') === 'easy')
      .flush({ difficulty: 'easy', cells });
    const page = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() => expect(page.querySelector('[data-cell] .value')).not.toBeNull());
    const cell = (index: number) =>
      page.querySelector(`[data-cell="${index}"]`) as HTMLButtonElement;
    const button = (name: string) =>
      [...page.querySelectorAll('button')].find((b) => b.textContent?.trim() === name) as
        HTMLButtonElement | undefined;
    // Clicking the selected cell again would switch notes mode.
    const key = async (index: number, k: string) => {
      if (cell(index).getAttribute('aria-selected') !== 'true') cell(index).click();
      cell(index).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      await fixture.whenStable();
    };
    return { fixture, page, cell, button, key };
  }

  function hint(overrides: Partial<Hint>): Hint {
    return {
      kind: 'step',
      technique: 'hiddenSingle',
      explanation: 'In box 1, 4 fits in only one cell: R1C3.',
      houses: [{ kind: 'box', index: 0 }],
      pattern: [{ cell: 2, digit: 4 }],
      because: [36],
      placement: { cell: 2, digit: 4 },
      eliminations: [],
      clear: [],
      addNotes: [],
      candidates: [],
      ...overrides,
    };
  }

  async function askHint(ui: Awaited<ReturnType<typeof render>>, answer: Hint) {
    ui.button('Teach me')?.click();
    const request = backend.expectOne((r) => r.method === 'POST' && r.url === '/api/hints');
    request.flush(answer);
    await ui.fixture.whenStable();
    return request.request.body;
  }

  it('starts an easy puzzle and shows its givens', async () => {
    const { cell, page } = await render();
    expect(cell(0).querySelector('.value')?.textContent).toBe('5');
    expect(cell(0).querySelector('.label')?.textContent).toBe('Row 1, column 1: 5, given');
    expect(cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty');
    expect(page.querySelector('h2')?.textContent).toContain('Easy puzzle');
  });

  it('types a digit into the selected cell and marks a repeated digit', async () => {
    const { cell, key } = await render();
    await key(2, '4');
    expect(cell(2).querySelector('.value')?.textContent).toBe('4');
    await key(3, '5');
    expect(cell(3).classList).toContain('conflict');
    expect(cell(0).classList).toContain('conflict');
  });

  it('does not change a given', async () => {
    const { cell, key } = await render();
    await key(0, '9');
    expect(cell(0).querySelector('.value')?.textContent).toBe('5');
  });

  it('writes notes in notes mode', async () => {
    const { cell, key } = await render();
    await key(2, ' ');
    await key(2, '1');
    await key(2, '4');
    expect(cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty, notes 1 4');
  });

  it('space switches between digits and notes', async () => {
    const { cell, key } = await render();
    await key(2, ' ');
    await key(2, '1');
    expect(cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty, notes 1');
    await key(2, ' ');
    await key(2, '4');
    expect(cell(2).querySelector('.value')?.textContent).toBe('4');
  });

  it('tapping the selected cell again switches between digits and notes', async () => {
    const { fixture, cell, key } = await render();
    cell(2).click();
    cell(2).click();
    await fixture.whenStable();
    await key(2, '1');
    expect(cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty, notes 1');
    cell(2).click();
    await fixture.whenStable();
    await key(2, '4');
    expect(cell(2).querySelector('.value')?.textContent).toBe('4');
  });

  it('the selected cell shows whether a digit or a note will be written', async () => {
    const { fixture, cell } = await render();
    cell(2).click();
    await fixture.whenStable();
    expect(cell(2).classList).not.toContain('notes-mode');
    cell(2).click();
    await fixture.whenStable();
    expect(cell(2).classList).toContain('notes-mode');
  });

  it('a note replaces a digit entered in the cell', async () => {
    const { cell, key } = await render();
    await key(2, '4');
    await key(2, ' ');
    await key(2, '1');
    expect(cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty, notes 1');
  });

  it('undoes and redoes moves', async () => {
    const { cell, key, button, fixture } = await render();
    expect(button('Undo')?.disabled).toBe(true);
    await key(2, '4');
    await key(3, '6');
    button('Undo')?.click();
    await fixture.whenStable();
    expect(cell(3).querySelector('.label')?.textContent).toBe('Row 1, column 4: empty');
    expect(cell(2).querySelector('.value')?.textContent).toBe('4');
    button('Redo')?.click();
    await fixture.whenStable();
    expect(cell(3).querySelector('.value')?.textContent).toBe('6');
    expect(button('Redo')?.disabled).toBe(true);
  });

  it('undoes with Ctrl+Z and redoes with Ctrl+Y', async () => {
    const { cell, key, fixture } = await render();
    await key(2, '4');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }));
    await fixture.whenStable();
    expect(cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'y', ctrlKey: true }));
    await fixture.whenStable();
    expect(cell(2).querySelector('.value')?.textContent).toBe('4');
  });

  it('a new move clears what could be redone', async () => {
    const { key, button, fixture } = await render();
    await key(2, '4');
    button('Undo')?.click();
    await fixture.whenStable();
    await key(3, '6');
    expect(button('Redo')?.disabled).toBe(true);
  });

  it('fills the notes with the digits the grid still allows, then undoes it', async () => {
    const { cell, key, button, fixture } = await render();
    const label = (index: number) => cell(index).querySelector('.label')?.textContent;
    await key(3, '1');
    button('Fill notes')?.click();
    await fixture.whenStable();
    // From the digits on the grid, even a wrong one (the 1), never from the solution.
    expect(label(2)).toBe('Row 1, column 3: empty, notes 2 4');
    expect(label(3)).toBe('Row 1, column 4: 1');
    button('Undo')?.click();
    await fixture.whenStable();
    expect(label(2)).toBe('Row 1, column 3: empty');
  });

  it('the same button clears the notes once there are some, and undo brings them back', async () => {
    const { cell, button, fixture } = await render();
    const label = (index: number) => cell(index).querySelector('.label')?.textContent;
    expect(button('Clear notes')).toBeUndefined();
    button('Fill notes')?.click();
    await fixture.whenStable();
    expect(button('Fill notes')).toBeUndefined();
    button('Clear notes')?.click();
    await fixture.whenStable();
    expect(label(2)).toBe('Row 1, column 3: empty');
    expect(button('Fill notes')).toBeDefined();
    button('Undo')?.click();
    await fixture.whenStable();
    expect(label(2)).toContain('notes');
  });

  it('placing a digit removes it from the notes of its row, column and box', async () => {
    const { cell, key, button, fixture } = await render();
    button('Fill notes')?.click();
    await fixture.whenStable();
    await key(3, '2');
    expect(cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty, notes 1 4');
  });

  it('starts a puzzle of the chosen level', async () => {
    const { page, button, fixture } = await render();
    expect(page.querySelector('mat-button-toggle-group')).toBeNull();
    button('New game')?.click();
    await fixture.whenStable();
    const hard = [...document.querySelectorAll<HTMLButtonElement>('[mat-menu-item]')].find(
      (b) => b.textContent?.trim() === 'Hard',
    );
    hard?.click();
    await fixture.whenStable();
    expect(page.textContent).toContain('Creating a new hard puzzle');
    expect(page.querySelector('h2')?.textContent).toContain('Easy puzzle');
    backend
      .expectOne((r) => r.url === '/api/puzzles' && r.params.get('difficulty') === 'hard')
      .flush({ difficulty: 'hard', cells: PUZZLE });
    await vi.waitFor(() => expect(page.querySelector('h2')?.textContent).toContain('Hard puzzle'));
  });

  it('teaches the technique first, then shows where, then applies it', async () => {
    const ui = await render();
    await ui.key(3, ' ');
    await ui.key(3, '2');
    const body = await askHint(ui, hint({}));
    expect(body.puzzle).toEqual(PUZZLE);
    expect(body.progress).toEqual(PUZZLE);
    expect(body.notes[3]).toEqual([2]);

    expect(ui.page.querySelector('mat-card-title')?.textContent).toBe('Hidden single');
    expect(ui.page.textContent).toContain('How to spot it');
    const more = [...ui.page.querySelectorAll('mat-card a')].find((a) =>
      a.textContent?.includes('More on this technique'),
    );
    expect(more?.getAttribute('href')).toBe('/techniques#hiddenSingle');
    expect(ui.cell(1).classList).not.toContain('in-house');

    ui.button('Show me')?.click();
    await ui.fixture.whenStable();
    expect(ui.page.textContent).toContain('In box 1, 4 fits in only one cell: R1C3.');
    expect(ui.cell(1).classList).toContain('in-house');
    expect(ui.cell(2).querySelector('.placement')?.textContent).toBe('4');
    expect(ui.cell(36).classList).toContain('blocking');

    ui.button('Apply')?.click();
    await ui.fixture.whenStable();
    expect(ui.cell(2).querySelector('.value')?.textContent).toBe('4');
    expect(ui.page.querySelector('mat-card')).toBeNull();

    ui.button('Undo')?.click();
    await ui.fixture.whenStable();
    expect(ui.cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty');
  });

  it('shows the candidates a step removes and applies them as notes', async () => {
    const ui = await render();
    const candidates = PUZZLE.map(() => [] as number[]);
    candidates[2] = [1, 2, 4];
    await askHint(
      ui,
      hint({
        technique: 'nakedPair',
        placement: null,
        pattern: [],
        because: [],
        eliminations: [{ cell: 2, digit: 1 }],
        candidates,
      }),
    );
    ui.button('Show me')?.click();
    await ui.fixture.whenStable();
    expect(ui.cell(2).querySelector('.removed')?.textContent).toBe('1');
    ui.button('Apply')?.click();
    await ui.fixture.whenStable();
    expect(ui.cell(2).querySelector('.label')?.textContent).toBe(
      'Row 1, column 3: empty, notes 2 4',
    );
  });

  it('shows a mistake right away and clears it on apply', async () => {
    const ui = await render();
    await ui.key(2, '1');
    await askHint(
      ui,
      hint({
        kind: 'mistake',
        technique: null,
        explanation: 'R1C3 holds a wrong digit.',
        houses: [],
        pattern: [],
        because: [],
        placement: null,
        clear: [2],
      }),
    );
    expect(ui.page.querySelector('mat-card-title')?.textContent).toBe('A mistake to fix');
    expect(ui.cell(2).classList).toContain('wrong');
    ui.button('Apply')?.click();
    await ui.fixture.whenStable();
    expect(ui.cell(2).querySelector('.label')?.textContent).toBe('Row 1, column 3: empty');
  });

  it('congratulates when the grid is complete and correct', async () => {
    const almost = [...SOLUTION];
    almost[2] = 0;
    const { page, key, button } = await render(almost);
    await key(2, '4');
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Solved');
    expect(button('Teach me')?.disabled).toBe(true);
  });

  describe('saved games', () => {
    const game = (id: string, overrides: object = {}) => ({
      id,
      difficulty: 'medium',
      givens: PUZZLE,
      values: PUZZLE,
      notes: PUZZLE.map(() => []),
      updated: 1000,
      ...overrides,
    });
    const store = (...games: object[]) =>
      localStorage.setItem('sudoku.games', JSON.stringify(games));
    const stored = () => JSON.parse(localStorage.getItem('sudoku.games') ?? '[]');

    async function resume() {
      const fixture = TestBed.createComponent(Play);
      await fixture.whenStable();
      backend.expectNone('/api/puzzles');
      const page = fixture.nativeElement as HTMLElement;
      const items = () => [...page.querySelectorAll<HTMLElement>('.games li')];
      return { fixture, page, items };
    }

    it('saves each move in the browser', async () => {
      const { key } = await render();
      await key(2, '4');
      expect(stored()[0].values[2]).toBe(4);
    });

    it('resumes the last game played', async () => {
      const values = [...PUZZLE];
      values[2] = 4;
      store(game('recent', { values, updated: 2000 }), game('older'));
      const { page } = await resume();
      expect(page.querySelector('[data-cell="2"] .value')?.textContent).toBe('4');
      expect(page.querySelector('h2')?.textContent).toContain('Medium puzzle');
    });

    it('lists saved games and switches to one', async () => {
      const values = [...PUZZLE];
      values[2] = 4;
      store(game('recent', { difficulty: 'hard' }), game('older', { difficulty: 'easy', values }));
      const { page, items, fixture } = await resume();
      expect(items()).toHaveLength(2);
      expect(items()[0].getAttribute('aria-current')).toBe('true');
      items()[1].querySelector('button')?.click();
      await fixture.whenStable();
      expect(page.querySelector('h2')?.textContent).toContain('Easy puzzle');
      expect(page.querySelector('[data-cell="2"] .value')?.textContent).toBe('4');
    });

    it('deletes a saved game, but not the one being played', async () => {
      store(game('recent'), game('older'));
      const { items, fixture } = await resume();
      expect(items()[0].textContent).not.toContain('Delete');
      [...items()[1].querySelectorAll('button')]
        .find((b) => b.textContent?.includes('Delete'))
        ?.click();
      await fixture.whenStable();
      expect(items()).toHaveLength(1);
      expect(stored()).toHaveLength(1);
    });
  });

  describe('load and export', () => {
    it('folds the panel again with the same button', async () => {
      const ui = await render();
      const toggle = ui.button('Load or export');
      toggle?.click();
      await ui.fixture.whenStable();
      expect(toggle?.getAttribute('aria-expanded')).toBe('true');
      expect(ui.page.querySelector('app-share-panel')).not.toBeNull();
      toggle?.click();
      await ui.fixture.whenStable();
      expect(toggle?.getAttribute('aria-expanded')).toBe('false');
      expect(ui.page.querySelector('app-share-panel')).toBeNull();
    });

    async function openPanel() {
      const ui = await render();
      ui.button('Load or export')?.click();
      await ui.fixture.whenStable();
      const textarea = (label: string) =>
        [...ui.page.querySelectorAll('textarea')].find(
          (t) =>
            t.getAttribute('aria-label') === label || t.labels?.[0]?.textContent?.includes(label),
        ) as HTMLTextAreaElement;
      const type = async (text: string) => {
        const field = textarea('Puzzle to load');
        field.value = text;
        field.dispatchEvent(new Event('input'));
        await ui.fixture.whenStable();
      };
      return { ...ui, textarea, type };
    }

    it('loads a puzzle written in the standard format', async () => {
      const ui = await openPanel();
      await ui.type(LINE);
      ui.button('Load')?.click();
      const grade = backend.expectOne((r) => r.method === 'POST' && r.url === '/api/puzzles/grade');
      expect(grade.request.body).toEqual({ cells: PUZZLE });
      grade.flush({ difficulty: 'hard' });
      await vi.waitFor(() =>
        expect(ui.page.querySelector('h2')?.textContent).toContain('Hard puzzle'),
      );
      expect(ui.page.querySelectorAll('.games li')).toHaveLength(2);
    });

    it('names a loaded puzzle that needs more than these techniques', async () => {
      const ui = await openPanel();
      await ui.type(LINE);
      ui.button('Load')?.click();
      backend.expectOne('/api/puzzles/grade').flush({ difficulty: null });
      await vi.waitFor(() =>
        expect(ui.page.querySelector('h2')?.textContent).toContain('Puzzle beyond Expert'),
      );
    });

    it('refuses text that is not a puzzle', async () => {
      const ui = await openPanel();
      await ui.type('12345');
      ui.button('Load')?.click();
      await ui.fixture.whenStable();
      expect(ui.page.textContent).toContain('81 cells');
      backend.expectNone('/api/puzzles/grade');
    });

    it('exports the puzzle and the grid in the standard format', async () => {
      const ui = await render();
      await ui.key(2, '4');
      ui.button('Load or export')?.click();
      await ui.fixture.whenStable();
      const copied = vi.fn(() => Promise.resolve());
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: copied },
        configurable: true,
      });
      const fields = [...ui.page.querySelectorAll<HTMLTextAreaElement>('textarea[readonly]')];
      expect(fields.map((f) => f.value)).toEqual([LINE, '534' + LINE.slice(3)]);
      ui.button('Copy the puzzle')?.click();
      expect(copied).toHaveBeenCalledWith(LINE);
    });
  });
});
