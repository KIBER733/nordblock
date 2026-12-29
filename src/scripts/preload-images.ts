const PARALLEL = 2;

/**
 * Коли перший екран готовий, завантажує решту фото наперед, по два за раз і в порядку сторінки.
 * На повільному інтернеті вони не змагаються між собою і здебільшого готові до того, як до них догортають.
 */
const preload = async () => {
  const queue = [...document.querySelectorAll<HTMLImageElement>('main img[srcset][loading="lazy"]')]
    // Частини фото на мобільному немає (display: none), їх не вантажимо
    .filter((image) => image.checkVisibility());
  const next = async (): Promise<void> => {
    const image = queue.shift();
    if (!image) return;
    if (!image.complete) {
      await new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
        image.loading = 'eager';
      });
    }
    return next();
  };
  await Promise.all(Array.from({ length: PARALLEL }, next));
};

if (document.readyState === 'complete') preload();
else window.addEventListener('load', preload, { once: true });
