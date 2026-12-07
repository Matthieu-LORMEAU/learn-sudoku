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
import { LESSONS } from '../techniques/lessons';
import { Board } from './board';
import { GameState } from './game-state';
import { DIGITS } from './grid';

@Component({
  selector: 'app-play',
  imports: [
    Board,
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
})
export class Play {
  protected readonly state = inject(GameState);
  protected readonly digits = DIGITS;
  protected readonly levels: Level[] = ['easy', 'medium', 'hard', 'expert'];
  /** The level the next "New game" starts. */
  protected readonly level = signal<Level>(this.state.difficulty());
  protected readonly lesson = computed(() => {
    const hint = this.state.hint();
    return hint ? LESSONS[hint.technique] : null;
  });

  constructor() {
    if (!this.state.started()) void this.state.newGame(this.level());
  }
}
