// A display style a site adds (siteStyles.js), drawn by the site inside the
// Carousel's own slide, arrows and dots. Its sidebar: siteStyles.schema.test.js
import React from 'react';
import { renderWithIntl as render } from '../_shared/testUtils';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import View from './View';
import config from '@plone/volto/registry';

const SiteSlide = ({ slide, item }) => (
  <div className="site-slide">
    {slide.heading} {item ? 'from query' : 'by hand'}
  </div>
);

vi.mock('../_shared/BlockWrapper');
vi.mock('@plone/volto/components/manage/UniversalLink/UniversalLink', () => ({
  // eslint-disable-next-line jsx-a11y/anchor-has-content
  default: ({ href, ...props }) => <a href={href} {...props} />,
}));
vi.mock('@plone/volto/registry', () => ({
  default: {
    settings: {
      publicURL: 'https://www.example.org',
      apiPath: 'https://www.example.org',
      externalRoutes: [],
    },
    blocks: { blocksConfig: { emblaCarousel: {} } },
  },
}));

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
beforeAll(() => {
  global.IntersectionObserver = global.IntersectionObserver || NoopObserver;
  global.ResizeObserver = global.ResizeObserver || NoopObserver;
  config.blocks.blocksConfig.emblaCarousel.siteStyles = [
    {
      id: 'site-cards',
      title: 'Site cards',
      component: SiteSlide,
      metadataFields: ['_all'],
      cardFields: ['equalHeight'],
    },
  ];
});

describe('Carousel site styles', () => {
  it('draws each slide with the site’s component inside the Carousel', () => {
    const store = configureStore()({ search: { subrequests: {} } });
    const { container } = render(
      <Provider store={store}>
        <View
          id="abcdef123"
          data={{
            '@type': 'emblaCarousel',
            displayMode: 'site-cards',
            title: 'News',
            slides: [
              { '@id': 's1', heading: 'One', link: { '@id': '/one' } },
              { '@id': 's2', heading: 'Two', link: { '@id': '/two' } },
            ],
          }}
        />
      </Provider>,
    );
    const slides = container.querySelectorAll('.embla__slide .site-slide');
    expect(slides).toHaveLength(2);
    expect(slides[0].textContent).toBe('One by hand');
    expect(container.querySelector('.embla__title').textContent).toBe('News');
    expect(container.querySelector('.embla.type-site-cards')).toBeTruthy();
  });
});
