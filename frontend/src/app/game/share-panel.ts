import { Component, computed, inject, signal } from '@angular/core';
import { FormField, form, submit, validate } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { I18n } from '../i18n/i18n';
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
  protected readonly t = inject(I18n).t;
  protected readonly puzzle = computed(() => toStandard(this.state.givens()));
  protected readonly grid = computed(() => toStandard(this.state.values()));

  // Messages are read when the field is checked, so they follow the language.
  protected readonly toLoad = form(signal({ text: '' }), (f) => {
    validate(f.text, ({ value }) => {
      const share = this.t().share;
      if (!value().trim()) return { kind: 'required', message: share.required };
      return parseStandard(value()) ? null : { kind: 'format', message: share.notAPuzzle };
    });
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
