import { TitleCasePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardHeader,
  MatCardSubtitle,
  MatCardTitle,
} from '@angular/material/card';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { RouterLink } from '@angular/router';
import { Level } from '../api/models/level';
import { LESSONS, LEVELS, Lesson, OTHER_HINTS } from '../techniques/lessons';
import { Board } from './board';
import { HintLegend } from './hint-legend';
import { GameState } from './game-state';
import { DIGITS } from './grid';

@Component({
  selector: 'app-play',
  imports: [
    Board,
    HintLegend,
    MatButton,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatCard,
    MatCardActions,
    MatCardContent,
    MatCardHeader,
    MatCardSubtitle,
    MatCardTitle,
    MatSlideToggle,
    RouterLink,
    TitleCasePipe,
  ],
  templateUrl: './play.html',
  styleUrl: './play.css',
  host: {
    '(window:keydown.control.z)': 'state.undo()',
    '(window:keydown.meta.z)': 'state.undo()',
    '(window:keydown.control.y)': 'state.redo()',
    '(window:keydown.control.shift.z)': 'state.redo()',
    '(window:keydown.meta.shift.z)': 'state.redo()',
  },
})
export class Play {
  protected readonly state = inject(GameState);
  protected readonly digits = DIGITS;
  protected readonly levels = LEVELS;
  /** The level the next "New game" starts. */
  protected readonly level = signal<Level>(this.state.difficulty());
  protected readonly lesson = computed((): Lesson | null => {
    const hint = this.state.hint();
    if (hint?.technique) return LESSONS[hint.technique];
    return !hint || hint.kind === 'step' ? null : OTHER_HINTS[hint.kind];
  });

  /** Keys typed on the grid, other than arrows. */
  protected onKey(event: KeyboardEvent): void {
    if (/^[1-9]$/.test(event.key)) {
      this.state.enter(Number(event.key));
    } else if (['Backspace', 'Delete', '0'].includes(event.key)) {
      this.state.erase();
    } else if (event.key.toLowerCase() === 'n' && !event.ctrlKey && !event.metaKey) {
      this.state.notesMode.update((on) => !on);
    } else {
      return;
    }
    event.preventDefault();
  }

  constructor() {
    if (!this.state.started()) void this.state.newGame(this.level());
  }
}
