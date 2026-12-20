// A display style a site adds (siteStyles.js): offered under Display style,
// with only the settings it uses.
import emblaCarouselSchema from './schema';

vi.mock('@plone/volto/registry', () => ({
  default: {
    settings: {},
    blocks: {
      blocksConfig: {
        emblaCarousel: {
          siteStyles: [
            {
              id: 'site-cards',
              title: 'Site cards',
              component: () => null,
              metadataFields: ['_all'],
              cardFields: ['equalHeight'],
            },
          ],
        },
      },
    },
  },
}));

const fieldset = (schema, id) =>
  schema.fieldsets.find((entry) => entry.id === id)?.fields;

describe('Carousel site styles: sidebar', () => {
  it('offers the site’s style after the Carousel’s own', () => {
    const schema = emblaCarouselSchema({ formData: {} });
    expect(schema.properties.displayMode.choices.at(-1)).toEqual([
      'site-cards',
      'Site cards',
    ]);
  });

  it('shows only the card settings the style uses, and no button settings', () => {
    const schema = emblaCarouselSchema({
      formData: { displayMode: 'site-cards', useListing: true },
    });
    expect(fieldset(schema, 'card')).toEqual(['equalHeight']);
    const content = fieldset(schema, 'default');
    expect(content).toEqual(expect.arrayContaining(['query']));
    expect(content).not.toContain('listingButtonText');
    expect(content).not.toContain('listingButtonStyle');
    // The rest of the Carousel's settings stay
    expect(fieldset(schema, 'navigation')).toContain('hideDots');
  });
});
