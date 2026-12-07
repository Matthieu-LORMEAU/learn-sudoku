import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';

describe('Techniques', () => {
  async function render(url = '/techniques') {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    const page = harness.routeNativeElement as HTMLElement;
    const link = (name: string) =>
      [...page.querySelectorAll('section a')].find((a) => a.textContent?.trim() === name);
    return { page, link, stable: () => harness.fixture.whenStable() };
  }

  it('lists every technique by level, each with its own page', async () => {
    const { page, link } = await render();
    const levels = [...page.querySelectorAll('h3')].map((h) => h.textContent?.trim());
    expect(levels).toEqual(['Easy', 'Medium', 'Hard', 'Expert']);
    expect(page.querySelectorAll('section a')).toHaveLength(14);
    expect(link('X-Wing')?.getAttribute('href')).toBe('/techniques/x-wing');
    expect(page.textContent).toContain('the same two columns');
  });

  it('links to the pages in its own language', async () => {
    const { link } = await render('/fr/techniques');
    expect(link('X-Wing')?.getAttribute('href')).toBe('/fr/techniques/x-wing');
  });

  it('defines the words the lessons use', async () => {
    const { page, stable } = await render();
    const glossary = page.querySelector<HTMLElement>('.glossary');
    glossary?.querySelector<HTMLElement>('mat-expansion-panel-header')?.click();
    await stable();
    const terms = [...(glossary?.querySelectorAll('dt') ?? [])].map((t) => t.textContent?.trim());
    expect(terms).toContain('House');
    expect(glossary?.textContent).toContain('a row, a column or a box');
  });
});
