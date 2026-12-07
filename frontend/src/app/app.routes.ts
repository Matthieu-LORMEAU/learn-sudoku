import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', title: 'Sudoku', loadComponent: () => import('./game/play').then((m) => m.Play) },
  {
    path: 'techniques',
    title: 'Techniques · Sudoku',
    loadComponent: () => import('./techniques/techniques').then((m) => m.Techniques),
  },
];
