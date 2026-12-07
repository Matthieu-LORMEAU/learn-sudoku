import { Component, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { I18n } from '../i18n/i18n';

/** Chrome and Edge's `beforeinstallprompt` event, not in TypeScript's DOM types yet. */
interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}

const isInstallPrompt = (event: Event): event is InstallPrompt => 'prompt' in event;

const DISMISSED = 'sudoku.install-dismissed';

/** Offers to install the site as an app, where the browser allows it. */
@Component({
  imports: [MatButton],
  selector: 'app-install-banner',
  styleUrl: './install-banner.css',
  templateUrl: './install-banner.html',
  host: { '(window:beforeinstallprompt)': 'offer($event)' },
})
export class InstallBanner {
  protected readonly t = inject(I18n).t;
  protected readonly prompt = signal<InstallPrompt | undefined>(undefined);

  protected offer(event: Event): void {
    if (!isInstallPrompt(event) || localStorage.getItem(DISMISSED)) return;
    // Keeps the browser's own mini-infobar away: the banner offers it instead.
    event.preventDefault();
    this.prompt.set(event);
  }

  protected install(): void {
    void this.prompt()?.prompt();
    this.prompt.set(undefined);
  }

  protected dismiss(): void {
    localStorage.setItem(DISMISSED, '1');
    this.prompt.set(undefined);
  }
}
