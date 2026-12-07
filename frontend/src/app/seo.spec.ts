import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { SeoStrategy } from './seo';

describe('SeoStrategy', () => {
  beforeEach(() => {
    const guide = (title: string, description: string) => ({
      path: 'guide',
      title,
      data: { description },
      children: [],
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'fr', children: [guide('Guide FR', 'Apprendre.')] },
          { path: '', children: [guide('Guide', 'Learn.')] },
        ]),
        { provide: TitleStrategy, useClass: SeoStrategy },
      ],
    });
  });

  const href = (selector: string) =>
    [...document.querySelectorAll(selector)].map((link) => link.getAttribute('href'));

  it("sets each page's title, description and address, and its other languages", async () => {
    const router = TestBed.inject(Router);
    const meta = TestBed.inject(Meta);
    await router.navigateByUrl('/fr/guide#x');
    expect(TestBed.inject(Title).getTitle()).toBe('Guide FR');
    expect(meta.getTag('name="description"')?.content).toBe('Apprendre.');
    expect(meta.getTag('property="og:title"')?.content).toBe('Guide FR');
    expect(href('link[rel=canonical]')).toEqual(['https://learn-sudoku.org/fr/guide']);
    expect(href('link[hreflang=en]')).toEqual(['https://learn-sudoku.org/guide']);
    expect(href('link[hreflang=ja]')).toEqual(['https://learn-sudoku.org/ja/guide']);
    expect(href('link[hreflang=x-default]')).toEqual(['https://learn-sudoku.org/guide']);

    await router.navigateByUrl('/guide');
    expect(meta.getTag('name="description"')?.content).toBe('Learn.');
    expect(href('link[rel=canonical]')).toEqual(['https://learn-sudoku.org/guide']);
    expect(document.querySelectorAll('link[rel=alternate]')).toHaveLength(7);
  });
});
