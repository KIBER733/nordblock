import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Поекранний скрол. Усередині екрана сторінка гортається вільно, доки він не закінчиться,
 * а проміжок між екранами докручується сам: вниз — до початку наступного, вгору — до кінця попереднього.
 */
export function screenScroll(screens: HTMLElement[]) {
  gsap.matchMedia().add('(min-width: 1280px) and (prefers-reduced-motion: no-preference)', () => {
    const snapTo = (progress: number, self?: ScrollTrigger) => {
      if (!self?.end) return progress;

      // Той самий відступ під navbar, що й при переході за посиланням
      const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const position = progress * self.end;
      const ranges = screens.map((screen, i) => {
        const { top, bottom } = screen.getBoundingClientRect();
        // Без зсуву, який додає анімація появи
        const scroll = window.scrollY - Number(gsap.getProperty(screen, 'y'));
        const start = i === 0 ? 0 : Math.min(self.end, top + scroll - offset);
        const end = i === screens.length - 1 ? self.end : bottom + scroll - window.innerHeight;
        return { start, end: Math.max(start, end) };
      });

      const next = ranges.findIndex(({ start }) => start > position + 1);
      // Останній екран або ще не закінчився поточний
      if (next < 1 || position <= ranges[next - 1].end + 1) return progress;
      return (self.direction > 0 ? ranges[next].start : ranges[next - 1].end) / self.end;
    };

    ScrollTrigger.create({
      start: 0,
      end: 'max',
      snap: { snapTo, inertia: false, delay: 0.05, duration: { min: 0.4, max: 0.9 }, ease: 'power2.inOut' },
    });

    // Відкрите питання FAQ змінює висоту сторінки
    const refresh = () => ScrollTrigger.refresh();
    document.addEventListener('toggle', refresh, true);
    return () => document.removeEventListener('toggle', refresh, true);
  });
}
