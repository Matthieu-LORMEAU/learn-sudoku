import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Techniques } from './techniques';

describe('Techniques', () => {
  async function render(url = '/techniques') {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'techniques', component: Techniques }])],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    const page = harness.routeNativeElement as HTMLElement;
    const panel = (name: string) =>
      [...page.querySelectorAll('mat-expansion-panel')].find((p) =>
        p.querySelector('mat-panel-title')?.textContent?.includes(name),
      ) as HTMLElement;
    const button = (within: HTMLElement, name: string) =>
      [...within.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
    const stable = () => harness.fixture.whenStable();
    return { page, panel, button, stable };
  }

  it('lists every technique by level, folded', async () => {
    const { page } = await render();
    const levels = [...page.querySelectorAll('h3')].map((h) => h.textContent?.trim());
    expect(levels).toEqual(['Easy', 'Medium', 'Hard', 'Expert']);
    expect(
      page.querySelectorAll('mat-expansion-panel:not(.glossary) mat-panel-title'),
    ).toHaveLength(14);
    expect(page.querySelector('app-board')).toBeNull();
  });

  it('walks through a real example: find it, show it, apply it', async () => {
    const { panel, button, stable } = await render();
    const xWing = panel('X-Wing');
    xWing.querySelector<HTMLElement>('mat-expansion-panel-header')?.click();
    await stable();
    expect(xWing.querySelector('app-board')).not.toBeNull();
    expect(xWing.textContent).toContain('Find it');
    expect(xWing.querySelector('.in-house')).toBeNull();

    button(xWing, 'Show me')?.click();
    await stable();
    expect(xWing.querySelector('.in-house')).not.toBeNull();
    expect(xWing.querySelector('.removed')).not.toBeNull();

    button(xWing, 'Apply')?.click();
    await stable();
    expect(xWing.textContent).toContain('candidates are gone');
    expect(xWing.querySelector('.removed')).toBeNull();

    button(xWing, 'Another example')?.click();
    await stable();
    expect(xWing.textContent).toContain('Find it');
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

  it('says when a technique is too rare to have an example', async () => {
    const { panel, stable } = await render();
    const jellyfish = panel('Jellyfish');
    jellyfish.querySelector<HTMLElement>('mat-expansion-panel-header')?.click();
    await stable();
    expect(jellyfish.textContent).toContain('No example yet');
  });

  it('opens the technique a link points at', async () => {
    const { panel } = await render('/techniques#xWing');
    expect(panel('X-Wing').querySelector('app-board')).not.toBeNull();
  });
});
