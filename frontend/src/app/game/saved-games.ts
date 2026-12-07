import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Level } from '../api/models/level';

/** A game kept in the browser, to resume later. */
export interface SavedGame {
  id: string;
  /** None for a loaded puzzle that needs more than the techniques taught. */
  difficulty: Level | null;
  givens: number[];
  values: number[];
  notes: number[][];
  /** When it was last played, in milliseconds since 1970. */
  updated: number;
}

const KEY = 'sudoku.games';
/** The oldest games go first once there are more. */
const MAX_GAMES = 30;

/** The games in this browser's local storage, most recently played first. */
@Injectable({ providedIn: 'root' })
export class SavedGames {
  readonly games = signal<SavedGame[]>(isPlatformBrowser(inject(PLATFORM_ID)) ? read() : []);

  save(game: SavedGame): void {
    this.games.update((games) =>
      [game, ...games.filter((g) => g.id !== game.id)].slice(0, MAX_GAMES),
    );
    localStorage.setItem(KEY, JSON.stringify(this.games()));
  }

  remove(id: string): void {
    this.games.update((games) => games.filter((g) => g.id !== id));
    localStorage.setItem(KEY, JSON.stringify(this.games()));
  }
}

/** What local storage holds, keeping only well-formed games (it may be old or edited). */
function read(): SavedGame[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter(isSavedGame) : [];
  } catch {
    return [];
  }
}

function isSavedGame(value: unknown): value is SavedGame {
  if (typeof value !== 'object' || value === null) return false;
  const game = new Map(Object.entries(value));
  const cells = (list: unknown) => Array.isArray(list) && list.length === 81;
  return (
    typeof game.get('id') === 'string' &&
    typeof game.get('updated') === 'number' &&
    (game.get('difficulty') === null || typeof game.get('difficulty') === 'string') &&
    cells(game.get('givens')) &&
    cells(game.get('values')) &&
    cells(game.get('notes'))
  );
}
