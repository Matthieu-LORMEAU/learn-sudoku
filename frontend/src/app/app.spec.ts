import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('shows the app name and links to the game and the techniques', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('header h1')?.textContent?.trim()).toBe('Learn Sudoku');
    const links = [...compiled.querySelectorAll('nav a')].map((a) => a.textContent?.trim());
    expect(links).toEqual(['Play', 'Techniques']);
  });

  it('switches language from the menu and remembers it', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('button.lang')?.click();
    await fixture.whenStable();
    const french = [...document.querySelectorAll<HTMLButtonElement>('[mat-menu-item]')].find(
      (b) => b.textContent?.trim() === 'Français',
    );
    french?.click();
    await fixture.whenStable();
    const links = [...page.querySelectorAll('nav a')].map((a) => a.textContent?.trim());
    expect(links).toEqual(['Jouer', 'Techniques']);
    expect(document.documentElement.lang).toBe('fr');
    expect(localStorage.getItem('sudoku.lang')).toBe('fr');
  });

  it('starts in the language chosen last time', async () => {
    localStorage.setItem('sudoku.lang', 'ja');
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('nav a')?.textContent?.trim()).toBe('プレイ');
  });
});
