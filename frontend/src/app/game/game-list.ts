import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { GameState } from './game-state';
import { SavedGame, SavedGames } from './saved-games';

/** The games saved in this browser: resume one, or delete it. */
@Component({
  selector: 'app-game-list',
  imports: [DatePipe, MatButton, TitleCasePipe],
  templateUrl: './game-list.html',
  styleUrl: './game-list.css',
})
export class GameList {
  protected readonly state = inject(GameState);
  protected readonly saved = inject(SavedGames);

  protected filled(game: SavedGame): number {
    return game.values.filter((v) => v !== 0).length;
  }
}
