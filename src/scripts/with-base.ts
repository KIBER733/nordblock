/** Додає до внутрішнього посилання («/», «/privacy») базову адресу сайту з astro.config.mjs */
export const withBase = (href: string) =>
  href.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + href : href;
