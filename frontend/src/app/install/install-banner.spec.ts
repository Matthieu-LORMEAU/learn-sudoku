import { TestBed } from '@angular/core/testing';
import { InstallBanner } from './install-banner';

/** What Chrome and Edge fire when the site can be installed. */
function offerInstall(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn(() => Promise.resolve({ outcome })),
  });
  window.dispatchEvent(event);
  return event;
}

async function render() {
  const fixture = TestBed.createComponent(InstallBanner);
  await fixture.whenStable();
  const page: HTMLElement = fixture.nativeElement;
  const button = (name: string) =>
    [...page.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
  return { fixture, page, button };
}

describe('InstallBanner', () => {
  beforeEach(() => localStorage.clear());

  it('shows nothing while the browser offers no install', async () => {
    const { page } = await render();
    expect(page.textContent?.trim()).toBe('');
  });

  it('installs the app from the banner, then hides it', async () => {
    const { fixture, page, button } = await render();
    const event = offerInstall();
    await fixture.whenStable();
    expect(event.defaultPrevented).toBe(true);
    expect(page.textContent).toContain('Install Learn Sudoku');

    button('Install')?.click();
    await fixture.whenStable();
    expect(event.prompt).toHaveBeenCalled();
    expect(page.textContent?.trim()).toBe('');
  });

  it('hides for good after "Not now"', async () => {
    const first = await render();
    offerInstall();
    await first.fixture.whenStable();
    first.button('Not now')?.click();
    await first.fixture.whenStable();
    expect(first.page.textContent?.trim()).toBe('');
    first.fixture.destroy();

    const again = await render();
    offerInstall();
    await again.fixture.whenStable();
    expect(again.page.textContent?.trim()).toBe('');
  });
});
