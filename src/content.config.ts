import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { withBase } from './scripts/with-base';

const site = defineCollection({
  loader: glob({ pattern: 'site*.json', base: './src/content' }),
  schema: ({ image }) =>
    z.object({
      lang: z.string(),
      title: z.string(),
      description: z.string(),
      favicon: image(),
      ogImage: z.object({ src: image(), alt: z.string() }),
      // text — речення перед посиланням на політику
      cookies: z.object({
        label: z.string(),
        text: z.string(),
        policy: z.object({ label: z.string(), href: z.string().transform(withBase) }),
        accept: z.string(),
        decline: z.string(),
      }),
    }),
});

const homeSchema = ({ image }: SchemaContext) => {
  const text = z.string();
  const href = text.transform(withBase);
  const link = z.object({ label: text, href });
  const picture = z.object({ src: image(), alt: text });
  const headline = { label: text, title: text, text };

  return z.object({
    header: z.object({ menuLabel: text, menuCloseLabel: text, locale: z.object({ label: text, ariaLabel: text }), logo: picture, phone: link, cta: link }),
    hero: z.object({
      ...headline,
      primaryCta: link,
      secondaryCta: link,
      image: picture,
      figures: z.array(z.object({ value: text, label: text })),
      testimonial: z.object({
        rating: z.number(),
        ratingLabel: text,
        items: z.array(z.object({ text, author: text, model: text })),
      }),
    }),
    advantages: z.object({
      ...headline,
      items: z.array(
        z.discriminatedUnion('type', [
          // mobileOrder — місце картки в мобільній каруселі, фото там немає
          z.object({ type: z.literal('card'), mobileOrder: z.number(), title: text, text, image: picture }),
          z.object({ type: z.literal('photo'), image: picture }),
        ]),
      ),
    }),
    catalog: z.object({
      ...headline,
      // Рядок, що рухається позаду картки
      ticker: text,
      progressLabel: text,
      models: z.array(
        z.object({
          name: text,
          area: text,
          layout: text,
          details: z.array(z.object({ label: text, value: text })),
          price: text,
          cta: link,
          // Широкий будинок зменшується, щоб не перекривати опис
          wide: z.boolean().default(false),
          image: picture,
        }),
      ),
      banner: z.object({
        title: text,
        text,
        offer: z.object({ before: text, accent: text, after: text }),
        cta: link,
      }),
    }),
    gallery: z.object({
      ...headline,
      prevLabel: text,
      nextLabel: text,
      cta: link,
      items: z.array(z.object({ name: text, area: text, image: picture })),
    }),
    faq: z.object({
      ...headline,
      cta: link,
      items: z.array(z.object({ question: text, answer: text })),
    }),
    contact: z.object({
      ...headline,
      // interest має збігатися з пунктом form.interests
      tour: z.object({ title: text, text, cta: link, interest: text }),
      phone: link,
      email: link,
      form: z.object({
        title: text,
        name: text,
        phone: text,
        interest: text,
        interests: z.array(text),
        submit: text,
        consent: text,
        policy: link,
        closeLabel: text,
        success: z.object({ title: text, text }),
      }),
      image: picture,
    }),
    footer: z.object({
      logo: picture,
      tagline: text,
      menu: z.array(link),
      social: z.array(link),
      info: z.array(z.object({ label: text, text, href: href.optional() })),
      policies: z.array(link),
      copyright: text,
      author: link,
      wordmark: text,
    }),
  });
};

const home = defineCollection({
  loader: glob({ pattern: 'home*.json', base: './src/content' }),
  schema: homeSchema,
});

const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  // lang — мова тексту сторінки, якщо вона відрізняється від мови сайту
  schema: z.object({ title: z.string(), description: z.string(), lang: z.string().optional() }),
});

export const collections = { site, home, legal };
