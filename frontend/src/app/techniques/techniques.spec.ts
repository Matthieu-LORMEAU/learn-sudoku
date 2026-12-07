import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Techniques } from './techniques';

describe('Techniques', () => {
  it('explains every technique, grouped by level', async () => {
    TestBed.configureTestingModule({ imports: [Techniques], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Techniques);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const levels = [...page.querySelectorAll('h3')].map((h) => h.textContent?.trim());
    expect(levels).toEqual(['Easy', 'Medium', 'Hard', 'Expert']);
    const names = [...page.querySelectorAll('h4')].map((h) => h.textContent?.trim());
    expect(names).toHaveLength(14);
    expect(names).toContain('X-Wing');
    expect(names).toContain('Hidden pair');
  });
});
