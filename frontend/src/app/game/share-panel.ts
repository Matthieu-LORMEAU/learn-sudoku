import { Component, computed, inject, signal } from '@angular/core';
import { FormField, form, required, submit, validate } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { GameState } from './game-state';
import { parseStandard, toStandard } from './standard-format';

/** Load a puzzle written as text, or copy this one, in the standard sudoku format. */
@Component({
  selector: 'app-share-panel',
  imports: [FormField, MatButton, MatFormField, MatInput, MatLabel],
  templateUrl: './share-panel.html',
  styleUrl: './share-panel.css',
})
export class SharePanel {
  protected readonly state = inject(GameState);
  protected readonly puzzle = computed(() => toStandard(this.state.givens()));
  protected readonly grid = computed(() => toStandard(this.state.values()));

  protected readonly toLoad = form(signal({ text: '' }), (f) => {
    required(f.text, { message: 'Paste a puzzle first.' });
    validate(f.text, ({ value }) =>
      value() && !parseStandard(value())
        ? {
            kind: 'format',
            message:
              'This is not a puzzle: write its 81 cells row by row, a digit or a dot for each.',
          }
        : null,
    );
  });

  protected async load(): Promise<void> {
    await submit(this.toLoad, async (f) => {
      const givens = parseStandard(f().value().text);
      if (givens && (await this.state.load(givens))) f().reset({ text: '' });
      return undefined;
    });
  }

  protected copy(text: string): void {
    void navigator.clipboard.writeText(text);
  }
}
