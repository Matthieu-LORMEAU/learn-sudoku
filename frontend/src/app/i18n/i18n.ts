import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { DE } from './de';
import { EN, Messages } from './en';
import { ES } from './es';
import { FR } from './fr';
import { JA } from './ja';
import { ZH } from './zh';

export const MESSAGES = { en: EN, fr: FR, es: ES, de: DE, ja: JA, zh: ZH } satisfies Record<
  string,
  Messages
>;
export type Lang = keyof typeof MESSAGES;
export const LANGS = Object.keys(MESSAGES).filter(isLang);

const KEY = 'sudoku.lang';

function isLang(code: string | null | undefined): code is Lang {
  return typeof code === 'string' && code in MESSAGES;
}

/** A page's path in English, the address without a language: /fr/techniques → /techniques. */
export function englishPath(url: string): string {
  const path = url.split(/[?#]/)[0];
  const [, first, ...rest] = path.split('/');
  return isLang(first) && first !== 'en' ? `/${rest.join('/')}` : path;
}

/** An English path in `lang`: /techniques → /fr/techniques, / → /fr. English has no prefix. */
export function localize(path: string, lang: Lang): string {
  if (lang === 'en') return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

/**
 * Enters the pages of `lang`. On landing on an English page, a visitor who chose another
 * language before, or whose browser speaks one, goes to that language's page instead.
 */
export function language(lang: Lang): CanActivateFn {
  return (_route, state) => {
    const router = inject(Router);
    if (lang === 'en' && !router.navigated && isPlatformBrowser(inject(PLATFORM_ID))) {
      const preferred = preferredLang();
      if (preferred !== 'en') return router.parseUrl(localize(englishPath(state.url), preferred));
    }
    inject(I18n).lang.set(lang);
    return true;
  };
}

function preferredLang(): Lang {
  const saved = localStorage.getItem(KEY);
  if (isLang(saved)) return saved;
  return navigator.languages.map((l) => l.slice(0, 2)).find(isLang) ?? 'en';
}

/** The site's language: the one of the page's address. */
@Injectable({ providedIn: 'root' })
export class I18n {
  readonly lang = signal<Lang>('en');
  /** The texts of the current language. */
  readonly t = computed(() => MESSAGES[this.lang()]);
  readonly names = Object.fromEntries(LANGS.map((code) => [code, MESSAGES[code].name]));

  constructor() {
    const document = inject(DOCUMENT);
    effect(() => {
      document.documentElement.lang = this.lang();
    });
  }

  /** An English path (/techniques) in the current language. */
  link(path: string): string {
    return localize(path, this.lang());
  }

  /** Remembers a language the visitor picks, for their next visits. */
  choose(lang: Lang): void {
    localStorage.setItem(KEY, lang);
  }

  /** A date and time, written the local way. */
  date(time: number): string {
    return new Intl.DateTimeFormat(this.lang(), { dateStyle: 'short', timeStyle: 'short' }).format(
      time,
    );
  }
}
