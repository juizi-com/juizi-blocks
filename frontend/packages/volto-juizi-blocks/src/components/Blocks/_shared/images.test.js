import { getImageUrl, getListingImageUrl, getPickedImageUrl } from './images';

const entry = (ext, type) => ({
  base_path: `/logos/logo.${ext}`,
  'content-type': type,
  download: `@@images/image-711.${ext}`,
  width: 711,
  height: 219,
  scales: {
    mini: { download: `@@images/image-200.${ext}`, width: 200, height: 61 },
    preview: { download: `@@images/image-400.${ext}`, width: 400, height: 123 },
  },
});
const svg = entry('svg', 'image/svg+xml');
const png = entry('png', 'image/png');

describe('getImageUrl', () => {
  it('uses the original file for an SVG, whatever the size asked for', () => {
    const linked = {
      image_field: 'preview_image_link',
      image_scales: { preview_image_link: [svg] },
    };
    const own = {
      '@id': '/logos/logo.svg',
      image_field: 'image',
      image_scales: { image: [svg] },
    };
    [undefined, 48, 1200].forEach((size) => {
      expect(getImageUrl(linked, size)).toBe(
        '/logos/logo.svg/@@images/image-711.svg',
      );
      expect(getListingImageUrl({ '@type': 'Image', ...own }, size)).toBe(
        '/logos/logo.svg/@@images/image-711.svg',
      );
    });
  });

  it('still picks a scale for other images', () => {
    const item = {
      image_field: 'preview_image_link',
      image_scales: { preview_image_link: [png] },
    };
    expect(getImageUrl(item, 48)).toBe(
      '/logos/logo.png/@@images/image-200.png',
    );
    expect(getImageUrl(item)).toBe('/logos/logo.png/@@images/image-400.png');
  });
});

describe('getPickedImageUrl', () => {
  it('adds the named scale, except for an SVG', () => {
    expect(getPickedImageUrl([{ '@id': '/logos/logo.png' }], 'large')).toBe(
      '/logos/logo.png/@@images/image/large',
    );
    [
      { '@id': '/logos/logo.svg' },
      { '@id': '/logos/logo', mime_type: 'image/svg+xml' },
      {
        '@id': '/logos/logo',
        image_field: 'image',
        image_scales: { image: [svg] },
      },
    ].forEach((item) =>
      expect(getPickedImageUrl([item], 'large')).toBe(
        `${item['@id']}/@@images/image`,
      ),
    );
  });
});
