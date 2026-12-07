import { Routes } from '@angular/router';
import { Lang, LANGS, language, MESSAGES } from './i18n/i18n';
import { TECHNIQUES, techniquePath } from './techniques/lessons';

/** The site's pages in `lang`, with what search engines show of them. */
function pages(lang: Lang): Routes {
  const t = MESSAGES[lang];
  return [
    {
      path: '',
      title: t.seo.playTitle,
      data: { description: t.seo.playDescription },
      loadComponent: () => import('./game/play').then((m) => m.Play),
    },
    {
      path: 'techniques',
      title: t.seo.techniquesTitle,
      data: { description: t.seo.techniquesDescription },
      loadComponent: () => import('./techniques/techniques').then((m) => m.Techniques),
    },
    ...TECHNIQUES.map((technique) => ({
      path: techniquePath(technique).slice(1),
      title: t.seo.techniqueTitle(t.lessons[technique].name),
      data: { description: t.lessons[technique].idea, technique },
      loadComponent: () => import('./techniques/technique-page').then((m) => m.TechniquePage),
    })),
  ];
}

// English last: its pages have no prefix.
const ORDER: Lang[] = [...LANGS.filter((lang) => lang !== 'en'), 'en'];

/** English at the root, the other languages under their code: /fr/techniques. */
export const routes: Routes = ORDER.map((lang) => ({
  path: lang === 'en' ? '' : lang,
  canActivate: [language(lang)],
  children: pages(lang),
}));
