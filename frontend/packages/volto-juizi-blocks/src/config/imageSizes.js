import { hasVLT } from './vlt';

/**
 * How wide Volto's Image block is drawn on the left or right of text, so the
 * browser fetches a picture that is sharp enough. Volto's own answer is too
 * small in Volto Light Theme, which gives these pictures half the width (a
 * quarter when small) and the full width on phones: they looked blurry.
 * Every other picture, and a site without the theme, keeps Volto's answer. A
 * site add-on listed after this one can still set its own `getSizes`.
 */
export const withSharpSideImages = (image) => {
  if (!image) return;
  const original = image.getSizes;
  image.getSizes = (data) =>
    ['left', 'right'].includes(data?.align) && hasVLT()
      ? `(max-width: 768px) 100vw, ${data.size === 's' ? '25vw' : '50vw'}`
      : original?.(data);
};
