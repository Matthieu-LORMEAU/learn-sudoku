import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Board } from '../game/board';
import { HintLegend } from '../game/hint-legend';
import { CELLS } from '../game/grid';
import { I18n } from '../i18n/i18n';
import { explain } from '../i18n/explain';
import { Example } from './example';

type Stage = 'find' | 'show' | 'applied';

/** Walks through one technique on real positions: find it, see it, apply it. */
@Component({
  selector: 'app-technique-example',
  imports: [Board, HintLegend, MatButton],
  templateUrl: './technique-example.html',
  styleUrl: './technique-example.css',
})
export class TechniqueExample {
  readonly examples = input.required<Example[]>();
  readonly name = input.required<string>();

  protected readonly t = inject(I18n).t;
  protected readonly index = signal(0);
  protected readonly stage = signal<Stage>('find');
  protected readonly example = computed(() => this.examples()[this.index()]);
  protected readonly explanation = computed(() =>
    explain(this.example().hint, this.example().values, this.t()),
  );
  protected readonly hint = computed(() => (this.stage() === 'show' ? this.example().hint : null));

  protected readonly values = computed(() => {
    const { values, hint } = this.example();
    const placed = this.stage() === 'applied' ? hint.placement : null;
    return placed ? values.map((v, c) => (c === placed.cell ? placed.digit : v)) : values;
  });

  protected readonly notes = computed(() => {
    const { hint } = this.example();
    if (!hint.candidates.length) return CELLS.map(() => []);
    const removed = this.stage() === 'applied' ? hint.eliminations : [];
    return hint.candidates.map((digits, cell) =>
      digits.filter((d) => !removed.some((e) => e.cell === cell && e.digit === d)),
    );
  });

  protected show(): void {
    this.stage.set('show');
  }

  protected apply(): void {
    this.stage.set('applied');
  }

  protected restart(): void {
    this.stage.set('find');
  }

  protected next(): void {
    this.index.update((i) => (i + 1) % this.examples().length);
    this.stage.set('find');
  }
}
