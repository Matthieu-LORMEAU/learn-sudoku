import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';

describe('TechniquePage', () => {
  async function render(url: string) {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    const page = harness.routeNativeElement as HTMLElement;
    const button = (name: string) =>
      [...page.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
    return { page, button, stable: () => harness.fixture.whenStable() };
  }

  it('teaches the technique and walks through a real example: find it, show it, apply it', async () => {
    const { page, button, stable } = await render('/techniques/x-wing');
    expect(page.querySelector('h2')?.textContent?.trim()).toBe('X-Wing');
    expect(page.textContent).toContain('How to spot it');
    expect(page.textContent).toContain('Find it');
    expect(page.querySelector('.in-house')).toBeNull();

    button('Show me')?.click();
    await stable();
    expect(page.querySelector('.in-house')).not.toBeNull();
    expect(page.querySelector('.removed')).not.toBeNull();

    button('Apply')?.click();
    await stable();
    expect(page.textContent).toContain('candidates are gone');
    expect(page.querySelector('.removed')).toBeNull();

    button('Another example')?.click();
    await stable();
    expect(page.textContent).toContain('Find it');
  });

  it('says when a technique is too rare to have an example', async () => {
    const { page } = await render('/techniques/jellyfish');
    expect(page.textContent).toContain('No example yet');
  });

  it('is written in the language of its address, and links back to the list', async () => {
    const { page } = await render('/fr/techniques/x-wing');
    expect(page.textContent).toContain('Comment la repérer');
    const back = page.querySelector('a[href="/fr/techniques"]');
    expect(back).not.toBeNull();
  });
});
