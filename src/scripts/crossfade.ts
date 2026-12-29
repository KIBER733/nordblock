import { gsap } from 'gsap';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Показує елемент з індексом active, решту плавно ховає */
export function crossfade(items: Element[], active: number) {
  items.forEach((item, index) => {
    gsap.to(item, {
      autoAlpha: index === active ? 1 : 0,
      duration: reducedMotion.matches ? 0 : 0.6,
      ease: 'power2.inOut',
      overwrite: true,
    });
  });
}
