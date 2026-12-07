import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { DE } from './de';
import { EN, Messages } from './en';
import { ES } from './es';
import { FR } from './fr';
import { JA } from './ja';
import { ZH } from './zh';

const MESSAGES = { en: EN, fr: FR, es: ES, de: DE, ja: JA, zh: ZH } satisfies Record<
  string,
  Messages
>;
export type Lang = keyof typeof MESSAGES;
export const LANGS = Object.keys(MESSAGES).filter(isLang);

const KEY = 'sudoku.lang';

function isLang(code: string | null): code is Lang {
  return code !== null && code in MESSAGES;
}

/** The site's language: the one chosen last, else the browser's, else English. */
@Injectable({ providedIn: 'root' })
export class I18n {
  readonly lang = signal<Lang>(initial());
  /** The texts of the current language. */
  readonly t = computed(() => MESSAGES[this.lang()]);
  readonly names = Object.fromEntries(LANGS.map((code) => [code, MESSAGES[code].name]));

  constructor() {
    const document = inject(DOCUMENT);
    effect(() => {
      document.documentElement.lang = this.lang();
      localStorage.setItem(KEY, this.lang());
    });
  }

  /** A date and time, written the local way. */
  date(time: number): string {
    return new Intl.DateTimeFormat(this.lang(), { dateStyle: 'short', timeStyle: 'short' }).format(
      time,
    );
  }
}

function initial(): Lang {
  const saved = localStorage.getItem(KEY);
  if (isLang(saved)) return saved;
  const browser = navigator.languages.map((l) => l.slice(0, 2)).find(isLang);
  return browser ?? 'en';
}
