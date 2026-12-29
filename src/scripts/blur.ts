import type { ImageMetadata } from 'astro';
import sharp from 'sharp';

/**
 * Розмита мініатюра фото (до 1 КБ), вбудована просто в сторінку. Її видно одразу, доки вантажиться саме фото.
 * Виконується лише під час збірки.
 */
export const blur = async (image: ImageMetadata) => {
  // Astro зберігає шлях до оригіналу, але не описує його в типах
  const { fsPath } = image as ImageMetadata & { fsPath: string };
  const preview = await sharp(fsPath).resize(24).webp({ quality: 40 }).toBuffer();
  return `background: url(data:image/webp;base64,${preview.toString('base64')}) center / cover no-repeat`;
};
