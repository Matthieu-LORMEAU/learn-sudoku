import { Hint } from '../api/models/hint';
import { EXAMPLES } from '../techniques/examples';
import { EN } from './en';
import { FR } from './fr';
import { explain } from './explain';

const hint = (fields: Partial<Hint>): Hint => ({
  kind: 'mistake',
  explanation: '',
  houses: [],
  pattern: [],
  because: [],
  eliminations: [],
  clear: [],
  addNotes: [],
  candidates: [],
  ...fields,
});
const values = Array.from({ length: 81 }, () => 0);

describe('explain', () => {
  // The server explains in English too: the same words, built from the same hint.
  it.each(
    Object.entries(EXAMPLES).flatMap(([technique, examples]) =>
      (examples ?? []).map((example, i) => [`${technique} #${i + 1}`, example] as const),
    ),
  )('says %s in the server’s words', (_, example) => {
    expect(explain(example.hint, example.values, EN)).toBe(example.hint.explanation);
  });

  it('names wrong digits', () => {
    expect(explain(hint({ clear: [0, 10] }), values, EN)).toBe(
      'R1C1 and R2C2 hold a digit that isn’t in the solution. Clear them, then ask again: every next step builds on the digits already placed.'.replace(
        '’',
        "'",
      ),
    );
  });

  it('names notes to put back', () => {
    expect(explain(hint({ addNotes: [{ cell: 2, digit: 4 }] }), values, EN)).toBe(
      'Your notes rule out 4 in R1C3, but the solution needs it. Notes must keep every digit that is still possible: put it back.',
    );
  });

  it('names a revealed answer', () => {
    expect(explain(hint({ kind: 'reveal', placement: { cell: 80, digit: 9 } }), values, EN)).toBe(
      'None of the techniques taught here applies at this point. The answer of R9C9 is 9: with it placed, the techniques work again.',
    );
  });

  it('explains in the chosen language', () => {
    const [example] = EXAMPLES['pointingCandidates'] ?? [];
    const text = example ? explain(example.hint, example.values, FR) : '';
    expect(text).toMatch(/^Dans le bloc \d, le \d ne peut aller qu’en R\dC\d/);
    expect(text).toContain('retirez-le de');
  });

  it('writes French contractions', () => {
    const single = hint({
      kind: 'step',
      technique: 'hiddenSingle',
      houses: [{ kind: 'box', index: 0 }],
      placement: { cell: 10, digit: 5 },
    });
    const text = explain(single, values, FR);
    expect(text).toContain('Chaque autre case vide du bloc 1');
    expect(text).not.toContain('de le ');
  });
});
