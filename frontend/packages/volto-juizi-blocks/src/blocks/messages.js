import { defineMessages } from 'react-intl';

// Block names and descriptions. The id is the English text itself: Volto's
// block chooser looks a block's `title` up as a message id, and the Juizi
// Blocks dashboard does the same for titles and descriptions.
export default defineMessages({
  hero: { id: 'Hero', defaultMessage: 'Hero' },
  heroDescription: {
    id: 'Page header or themed section band with title, background image or video, and buttons.',
    defaultMessage:
      'Page header or themed section band with title, background image or video, and buttons.',
  },
  contentRow: { id: 'Content Row', defaultMessage: 'Content Row' },
  contentRowDescription: {
    id: 'Row of numbered steps, icons, statistics or image cards, with optional mobile carousel.',
    defaultMessage:
      'Row of numbered steps, icons, statistics or image cards, with optional mobile carousel.',
  },
  carousel: { id: 'Carousel', defaultMessage: 'Carousel' },
  carouselDescription: {
    id: 'Slides you add or pages found automatically, shown as a carousel, card row, reviews or scrolling logo strip.',
    defaultMessage:
      'Slides you add or pages found automatically, shown as a carousel, card row, reviews or scrolling logo strip.',
  },
  gallery: { id: 'Gallery', defaultMessage: 'Gallery' },
  galleryDescription: {
    id: 'Pictures from the page or across the site, as a slideshow, even grid or natural grid, with an optional enlarged view.',
    defaultMessage:
      'Pictures from the page or across the site, as a slideshow, even grid or natural grid, with an optional enlarged view.',
  },
  printButton: { id: 'Print button', defaultMessage: 'Print button' },
  printButtonDescription: {
    id: 'A button visitors click to print the page, with the site’s header and footer on the printout.',
    defaultMessage:
      'A button visitors click to print the page, with the site’s header and footer on the printout.',
  },
  redirect: { id: 'Redirect', defaultMessage: 'Redirect' },
  redirectDescription: {
    id: 'Sends anonymous visitors to another page or URL. Editors are not redirected.',
    defaultMessage:
      'Sends anonymous visitors to another page or URL. Editors are not redirected.',
  },
  callout: { id: 'Callout', defaultMessage: 'Callout' },
  calloutDescription: {
    id: 'Highlighted message with an icon and an optional link.',
    defaultMessage: 'Highlighted message with an icon and an optional link.',
  },
  audio: { id: 'Audio', defaultMessage: 'Audio' },
  audioDescription: {
    id: 'A sound recording with a player, title, description and transcript.',
    defaultMessage:
      'A sound recording with a player, title, description and transcript.',
  },
  pricingTiers: { id: 'Pricing tiers', defaultMessage: 'Pricing tiers' },
  pricingTiersDescription: {
    id: 'Price cards side by side, each with a name, price, features and a button.',
    defaultMessage:
      'Price cards side by side, each with a name, price, features and a button.',
  },
  calendar: { id: 'Events calendar', defaultMessage: 'Events calendar' },
  calendarDescription: {
    id: 'A month of events with a list beside it, filtered by the kinds of event you choose.',
    defaultMessage:
      'A month of events with a list beside it, filtered by the kinds of event you choose.',
  },
  // The block chooser's section for the three timeline blocks
  timeline: { id: 'Timeline', defaultMessage: 'Timeline' },
  timelineStart: { id: 'Timeline start', defaultMessage: 'Timeline start' },
  timelineStartDescription: {
    id: 'Begins a timeline: its heading, layout, colours and spacing. Brings a first date and an end with it.',
    defaultMessage:
      'Begins a timeline: its heading, layout, colours and spacing. Brings a first date and an end with it.',
  },
  timelineDate: { id: 'Timeline date', defaultMessage: 'Timeline date' },
  timelineDateDescription: {
    id: 'Begins a card in a timeline. The blocks under it, up to the next date, are what the card shows.',
    defaultMessage:
      'Begins a card in a timeline. The blocks under it, up to the next date, are what the card shows.',
  },
  timelineEnd: { id: 'Timeline end', defaultMessage: 'Timeline end' },
  timelineEndDescription: {
    id: 'Ends a timeline. Every timeline needs one.',
    defaultMessage: 'Ends a timeline. Every timeline needs one.',
  },
  graph: { id: 'Data visualisation', defaultMessage: 'Data visualisation' },
  graphDescription: {
    id: 'Figures from a spreadsheet as a chart, a table or cards, kept up to date with the file.',
    defaultMessage:
      'Figures from a spreadsheet as a chart, a table or cards, kept up to date with the file.',
  },
});
