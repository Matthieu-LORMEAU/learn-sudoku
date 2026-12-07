import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { englishPath, LANGS, localize } from './i18n/i18n';

const ORIGIN = 'https://learn-sudoku.org';

/**
 * Gives search engines each page's title, description (route `data.description`), address and
 * the same page in the other languages.
 */
@Injectable()
export class SeoStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot);
    if (title !== undefined) {
      this.title.setTitle(title);
      this.meta.updateTag({ property: 'og:title', content: title });
    }

    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    const description: unknown = route.data['description'];
    if (typeof description === 'string') {
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
    }

    // Without query or #section, so each page is indexed once.
    const url = ORIGIN + snapshot.url.split(/[?#]/)[0];
    this.meta.updateTag({ property: 'og:url', content: url });
    this.link({ rel: 'canonical' }, url);
    const path = englishPath(snapshot.url);
    for (const lang of LANGS)
      this.link({ rel: 'alternate', hreflang: lang }, ORIGIN + localize(path, lang));
    this.link({ rel: 'alternate', hreflang: 'x-default' }, ORIGIN + path);
  }

  /** Points the head's `<link>` with these attributes at `href`, adding it the first time. */
  private link(attributes: Record<string, string>, href: string): void {
    const selector = Object.entries(attributes)
      .map(([k, v]) => `[${k}="${v}"]`)
      .join('');
    let link = this.document.head.querySelector(`link${selector}`);
    if (!link) {
      link = this.document.createElement('link');
      for (const [k, v] of Object.entries(attributes)) link.setAttribute(k, v);
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}
