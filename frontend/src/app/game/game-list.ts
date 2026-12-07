import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { I18n } from '../i18n/i18n';
import { GameState } from './game-state';
import { SavedGame, SavedGames } from './saved-games';

/** The games saved in this browser: resume one, or delete it. */
@Component({
  selector: 'app-game-list',
  imports: [MatButton],
  templateUrl: './game-list.html',
  styleUrl: './game-list.css',
})
export class GameList {
  protected readonly state = inject(GameState);
  protected readonly saved = inject(SavedGames);
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  protected filled(game: SavedGame): number {
    return game.values.filter((v) => v !== 0).length;
  }
}
