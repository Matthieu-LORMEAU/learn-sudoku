import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Learn Sudoku · Play free sudoku with hints that teach you',
    data: {
      description:
        'Play free sudoku puzzles from easy to expert. Stuck? Get a hint that explains the ' +
        'technique to use, step by step, and become a better solver.',
    },
    loadComponent: () => import('./game/play').then((m) => m.Play),
  },
  {
    path: 'techniques',
    title: 'Sudoku solving techniques, with examples · Learn Sudoku',
    data: {
      description:
        'Learn sudoku solving techniques with worked examples: hidden and naked singles, ' +
        'pairs, pointing, X-Wing, Swordfish, XY-Wing and more.',
    },
    loadComponent: () => import('./techniques/techniques').then((m) => m.Techniques),
  },
];
