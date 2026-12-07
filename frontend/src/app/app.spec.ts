import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(() => localStorage.clear());

  /** The site opened at `url`, as a visitor arriving there. */
  async function open(url: string) {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const nav = () =>
      [...page.querySelectorAll('nav a')].map((a) => [
        a.textContent?.trim(),
        a.getAttribute('href'),
      ]);
    return { fixture, router, page, nav };
  }

  it('shows the app name and links to the game and the techniques', async () => {
    const { page, nav } = await open('/techniques');
    expect(page.querySelector('header h1')?.textContent?.trim()).toBe('Learn Sudoku');
    expect(nav()).toEqual([
      ['Play', '/'],
      ['Techniques', '/techniques'],
    ]);
  });

  it('speaks the language of the address, links included', async () => {
    const { nav } = await open('/fr/techniques');
    expect(nav()).toEqual([
      ['Jouer', '/fr'],
      ['Techniques', '/fr/techniques'],
    ]);
    expect(document.documentElement.lang).toBe('fr');
  });

  it('the language menu leads to the same page in another language, and remembers it', async () => {
    const { fixture, router, page } = await open('/techniques');
    page.querySelector<HTMLButtonElement>('button.lang')?.click();
    await fixture.whenStable();
    const french = [...document.querySelectorAll<HTMLAnchorElement>('a[mat-menu-item]')].find(
      (a) => a.textContent?.trim() === 'Français',
    );
    expect(french?.getAttribute('href')).toBe('/fr/techniques');
    french?.click();
    await fixture.whenStable();
    expect(router.url).toBe('/fr/techniques');
    expect(localStorage.getItem('sudoku.lang')).toBe('fr');
  });

  it('a first visit to an English page goes to the language chosen last', async () => {
    localStorage.setItem('sudoku.lang', 'ja');
    const { router, nav } = await open('/techniques');
    expect(router.url).toBe('/ja/techniques');
    expect(nav()[0]).toEqual(['プレイ', '/ja']);
  });

  it("a first visit to another language's page stays in it", async () => {
    localStorage.setItem('sudoku.lang', 'ja');
    const { router } = await open('/de/techniques');
    expect(router.url).toBe('/de/techniques');
  });
});
