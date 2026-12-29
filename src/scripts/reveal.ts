import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { counter, hide, revealImage, revealLetters, revealText } from './effects';

gsap.registerPlugin(ScrollTrigger);

const START = 'clamp(top 85%)';
// `data-scene` — блок із власною анімацією, вона описана в його компоненті
const SCENE = '[data-scene], [data-scene] *';

const find = (selector: string) =>
  gsap.utils
    .toArray<HTMLElement>(selector)
    .filter((element) => element.checkVisibility({ visibilityProperty: true }));

// Перший екран і весь hero (`data-reveal-now`) з'являються одразу, без скролу
const isInstant = (element: HTMLElement) =>
  element.closest('[data-reveal-now]') !== null ||
  element.getBoundingClientRect().top + window.scrollY < window.innerHeight;

const onEnter = (elements: HTMLElement[], play: (element: HTMLElement) => void) =>
  elements.forEach((trigger) => {
    if (isInstant(trigger)) play(trigger);
    else ScrollTrigger.create({ trigger, start: START, once: true, onEnter: () => play(trigger) });
  });

const rise = (targets: HTMLElement[], stagger = 0) =>
  gsap.fromTo(
    targets,
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out', stagger, clearProps: 'transform,opacity' },
  );

/**
 * Поява при скролі. Заголовки (`.h1`–`.h3`) й описи (`p.body`) анімуються самі, решта — за атрибутом:
 * `data-reveal` — блок, `data-reveal-item` — картка сітки (по черзі),
 * `data-reveal-image` — зображення або форма, `data-reveal-letters` — напис літерами, `data-counter` — число.
 */
const init = () => {
  const headings = find(`main :is(.h1, .h2, .h3):not(${SCENE}, dd, [data-reveal-image] *), [data-reveal-letters]`);
  const texts = find(`main p.body:not(${SCENE}, details *, .counter)`);
  const images = find('[data-reveal-image]');
  const blocks = find('[data-reveal]');
  const cards = find('[data-reveal-item]');
  const counters = find('[data-counter]');

  hide([...texts, ...images, ...blocks, ...cards]);

  headings.forEach((trigger) => {
    if (isInstant(trigger)) revealLetters(trigger);
    // При скролі назад літери ховаються
    else revealLetters(trigger, { scrollTrigger: { trigger, start: 'clamp(top 95%)', toggleActions: 'play none none reverse' } });
  });
  onEnter(texts, revealText);
  onEnter(images, revealImage);
  onEnter(blocks, (block) => rise([block]));

  const originals = counters.map((element) => element.textContent);
  const runs = new Map(counters.map((element) => [element, counter(element)]));
  onEnter(counters, (element) => runs.get(element)!());

  ScrollTrigger.batch(cards, {
    start: START,
    once: true,
    onEnter: (batch) => {
      // Порядок на екрані може відрізнятися від порядку в розмітці
      const position = new Map((batch as HTMLElement[]).map((card) => [card, card.getBoundingClientRect()]));
      const sorted = [...position.keys()].sort((a, b) => {
        const [first, second] = [position.get(a)!, position.get(b)!];
        return Math.round(first.top - second.top) || first.left - second.left;
      });
      rise(sorted, 0.1);
    },
  });

  return () => counters.forEach((element, i) => (element.textContent = originals[i]));
};

// Розміри заголовків залежать від шрифту, тому чекаємо на нього
document.fonts.ready.then(() => {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', init);
  document.documentElement.classList.add('reveal-ready');
});
