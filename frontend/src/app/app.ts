import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Errors } from './errors';
import { InstallBanner } from './install/install-banner';
import { I18n, LANGS } from './i18n/i18n';

@Component({
  imports: [
    InstallBanner,
    MatButton,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    MatToolbar,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = 'Learn Sudoku';
  protected readonly errors = inject(Errors);
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly langs = LANGS;
}
