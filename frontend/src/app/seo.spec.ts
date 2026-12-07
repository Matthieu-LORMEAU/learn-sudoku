import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { SeoStrategy } from './seo';

describe('SeoStrategy', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', title: 'Home', data: { description: 'Play.' }, children: [] },
          { path: 'guide', title: 'Guide', data: { description: 'Learn.' }, children: [] },
        ]),
        { provide: TitleStrategy, useClass: SeoStrategy },
      ],
    });
  });

  it("sets each page's title, description and canonical address", async () => {
    const router = TestBed.inject(Router);
    const meta = TestBed.inject(Meta);
    await router.navigateByUrl('/guide');
    expect(TestBed.inject(Title).getTitle()).toBe('Guide');
    expect(meta.getTag('name="description"')?.content).toBe('Learn.');
    expect(document.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe(
      `${location.origin}/guide`,
    );

    await router.navigateByUrl('/');
    expect(meta.getTag('name="description"')?.content).toBe('Play.');
    expect(document.querySelectorAll('link[rel=canonical]').length).toBe(1);
  });
});
