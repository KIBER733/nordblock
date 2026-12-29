import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

/**
 * Ефекти появи. До запуску елемент ховає лише `opacity: 0`: так він зберігає місце,
 * а ліниві зображення встигають завантажитися.
 */
export const hide = (targets: Element[]) => gsap.set(targets, { opacity: 0 });

/**
 * Заголовки, пункти меню і напис у футері: літери по черзі виїжджають справа з-під маски.
 * У `vars` — затримка або ScrollTrigger, за яким це запускається.
 */
export function revealLetters(element: HTMLElement, vars: gsap.TweenVars = {}) {
  const { chars } = SplitText.create(element, {
    // Слова теж окремо, щоб вони не розривалися між рядками
    type: 'words,chars',
    // Зберігає ручні переноси рядків там, де вони діють
    reduceWhiteSpace: !getComputedStyle(element).whiteSpace.startsWith('pre'),
  });
  gsap.set(element, { clearProps: 'opacity' });
  return gsap.fromTo(
    chars,
    // Літери ширші за свою комірку, бо заходять одна на одну. Маска на 100% ширша з обох боків,
    // а на старті закрита повністю (200%), щоб краї літер не виглядали завчасно
    { xPercent: 100, clipPath: 'inset(-30% -100% -30% 200%)' },
    {
      xPercent: 0,
      clipPath: 'inset(-30% -100% -30% -100%)',
      duration: 0.9,
      // У довгих заголовках літери йдуть щільніше, щоб поява не затягувалась
      stagger: { amount: Math.min(0.6, chars.length * 0.03) },
      ease: 'power3.inOut',
      ...vars,
    },
  );
}

/** Опис: проявляється і під'їжджає справа */
export const revealText = (element: HTMLElement) =>
  gsap.fromTo(
    element,
    { opacity: 0, xPercent: 10 },
    { opacity: 1, xPercent: 0, duration: 0.5, ease: 'power1.inOut', clearProps: 'transform,opacity' },
  );

// Скільки чекати на фото, перш ніж показати замість нього кольорову підкладку
const IMAGE_TIMEOUT = 600;

/** Зображення або форма: квадратик 1×1 px у верхньому лівому куті розтягується на всю ширину й висоту */
export async function revealImage(element: HTMLElement) {
  const image = element instanceof HTMLImageElement ? element : element.querySelector<HTMLImageElement>('img[srcset]');
  if (image && !image.complete) {
    const loaded = new Promise<void>((resolve) => {
      image.addEventListener('load', () => resolve(), { once: true });
      image.addEventListener('error', () => resolve(), { once: true });
    });
    // На повільному інтернеті блок не лишається порожнім: росте підкладка, а фото з'являється на ній
    image.style.background = 'var(--color-400)';
    loaded.then(() => image.style.removeProperty('background'));
    await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, IMAGE_TIMEOUT))]);
  }

  gsap.set(element, { clearProps: 'opacity' });
  gsap.fromTo(
    element,
    { clipPath: `inset(0px ${element.offsetWidth - 1}px ${element.offsetHeight - 1}px 0px)` },
    {
      clipPath: 'inset(0px 0px 0px 0px)',
      duration: 1.5,
      delay: 0.15,
      ease: 'power3.inOut',
      overwrite: true,
      clearProps: 'clipPath',
    },
  );
}

/** Число в тексті («400+», «12 років») рахується від нуля. Повертає функцію запуску */
export function counter(element: HTMLElement) {
  const text = element.textContent ?? '';
  const target = Number(text.match(/\d+/)?.[0] ?? 0);
  const state = { value: 0 };
  const render = () => {
    element.textContent = text.replace(/\d+/, String(Math.round(state.value)));
  };

  render();
  return () => gsap.to(state, { value: target, duration: 1.5, ease: 'power1.out', onUpdate: render });
}
