import { getEntry } from 'astro:content';
import { withBase } from './with-base';

export type Lang = 'uk' | 'en';

/** Мова сторінки та адреси цієї ж сторінки обома мовами. Англійські сторінки лежать у /en */
export const getLocale = (pathname: string) => {
  const path = pathname.slice(withBase('/').length - 1);
  const lang: Lang = /^\/en(\/|$)/.test(path) ? 'en' : 'uk';
  const page = (lang === 'en' ? path.slice('/en'.length) : path) || '/';
  return { lang, paths: { uk: withBase(page), en: withBase(`/en${page}`) } };
};

/** Тексти сайту вибраною мовою */
export const getContent = async (lang: Lang) => {
  const suffix = lang === 'en' ? '-en' : '';
  const site = await getEntry('site', `site${suffix}`);
  const home = await getEntry('home', `home${suffix}`);
  if (!site || !home) throw new Error(`Не знайдено src/content/site${suffix}.json або home${suffix}.json`);
  return { site: site.data, home: home.data };
};
