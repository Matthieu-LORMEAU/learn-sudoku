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
import { I18n } from '../i18n/i18n';
import { explain } from '../i18n/explain';
import { LEVELS, TECHNIQUE_LEVELS } from '../techniques/lessons';
import { Board } from './board';
import { GameList } from './game-list';
import { SavedGames } from './saved-games';
import { SharePanel } from './share-panel';
import { HintLegend } from './hint-legend';
import { GameState } from './game-state';
import { DIGITS } from './grid';

@Component({
  selector: 'app-play',
  imports: [
    Board,
    GameList,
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
    SharePanel,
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
  protected readonly level = signal<Level>(this.state.difficulty() ?? 'easy');
  protected readonly sharing = signal(false);
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  /** What the hint panel says: a technique's lesson and level, or a mistake or reveal. */
  protected readonly lesson = computed(() => {
    const hint = this.state.hint();
    const t = this.t();
    if (hint?.technique) {
      return { ...t.lessons[hint.technique], level: t.levels[TECHNIQUE_LEVELS[hint.technique]] };
    }
    return !hint || hint.kind === 'step'
      ? null
      : { ...t.otherHints[hint.kind], level: null, spot: null };
  });
  /** The hint in words, in the site's language. */
  protected readonly explanation = computed(() => {
    const hint = this.state.hint();
    return hint ? explain(hint, this.state.values(), this.t()) : '';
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
    if (this.state.started()) return;
    const [last] = inject(SavedGames).games();
    if (last) this.state.resume(last);
    else void this.state.newGame(this.level());
  }
}
