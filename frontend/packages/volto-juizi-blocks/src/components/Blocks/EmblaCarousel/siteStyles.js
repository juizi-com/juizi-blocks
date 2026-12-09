/**
 * Display styles a site adds to the Carousel, in its own add-on:
 *
 *   config.blocks.blocksConfig.emblaCarousel.siteStyles = [
 *     {
 *       id: 'my-cards',          // saved as the block's displayMode
 *       title: 'My cards',       // shown under "Display style"
 *       component: MySlide,      // draws the inside of one slide
 *       metadataFields: ['_all'], // extra fields for pages found by query
 *       cardFields: ['equalHeight'], // "Card layout" settings it uses
 *     },
 *   ];
 *
 * The Carousel draws everything else as for its own styles (title, arrows,
 * "more" button, dots, pause, sizing, background), so only the slide
 * differs. The component gets `slide` (the Carousel's slide: heading,
 * content, link, image fields, isFromListing), `item` (for a slide from the
 * query, the page as the search returned it), `data` (the block's settings),
 * `clickable` and `isEditMode`.
 */
import config from '@plone/volto/registry';

export const getSiteStyles = () =>
  config.blocks?.blocksConfig?.emblaCarousel?.siteStyles || [];

export const getSiteStyle = (displayMode) =>
  displayMode
    ? getSiteStyles().find((style) => style.id === displayMode)
    : undefined;
