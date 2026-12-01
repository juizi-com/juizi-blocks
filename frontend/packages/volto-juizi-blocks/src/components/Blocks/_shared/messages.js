import { defineMessages } from 'react-intl';

// Messages shared by several Juizi blocks: common field names, choices and
// the short prompts editors see on the canvas.
export default defineMessages({
  // Lists that can be put in order without dragging (ReorderList.jsx).
  item: { id: 'juizi-reorder-item', defaultMessage: 'Item' },
  position: {
    id: 'juizi-reorder-position',
    defaultMessage: 'Position {number} of {total}',
  },
  moveUp: { id: 'juizi-reorder-move-up', defaultMessage: 'Move up' },
  moveDown: { id: 'juizi-reorder-move-down', defaultMessage: 'Move down' },
  moveUpNamed: {
    id: 'juizi-reorder-move-up-named',
    defaultMessage: 'Move up: {name}',
  },
  moveDownNamed: {
    id: 'juizi-reorder-move-down-named',
    defaultMessage: 'Move down: {name}',
  },
  moved: {
    id: 'juizi-reorder-moved',
    defaultMessage: '{name} is now {number} of {total}',
  },
  default: { id: 'juizi-default', defaultMessage: 'Default' },
  options: { id: 'juizi-options', defaultMessage: 'Options' },
  content: { id: 'juizi-content', defaultMessage: 'Content' },
  background: { id: 'juizi-background', defaultMessage: 'Background' },
  layout: { id: 'juizi-layout', defaultMessage: 'Layout' },
  advanced: { id: 'juizi-advanced', defaultMessage: 'Advanced' },
  appearance: { id: 'juizi-appearance', defaultMessage: 'Appearance' },
  buttons: { id: 'juizi-buttons', defaultMessage: 'Buttons' },
  button: { id: 'juizi-button', defaultMessage: 'Button' },
  title: { id: 'juizi-title', defaultMessage: 'Title' },
  text: { id: 'juizi-text', defaultMessage: 'Text' },
  link: { id: 'juizi-link', defaultMessage: 'Link' },
  linkTitle: { id: 'juizi-link-title', defaultMessage: 'Link text' },
  label: { id: 'juizi-label', defaultMessage: 'Label' },
  heading: { id: 'juizi-heading', defaultMessage: 'Heading' },
  description: { id: 'juizi-description', defaultMessage: 'Description' },
  image: { id: 'juizi-image', defaultMessage: 'Image' },
  icon: { id: 'juizi-icon', defaultMessage: 'Icon' },
  displayStyle: { id: 'juizi-display-style', defaultMessage: 'Display style' },
  chooseStyleStart: {
    id: 'juizi-choose-style-start',
    defaultMessage: 'Choose a display style to get started.',
  },
  selectStylePrompt: {
    id: 'juizi-select-style-prompt',
    defaultMessage: 'Select a display style in the sidebar to get started.',
  },
  backgroundColor: {
    id: 'juizi-background-color',
    defaultMessage: 'Background colour',
  },
  backgroundImage: {
    id: 'juizi-background-image',
    defaultMessage: 'Background image',
  },
  textAlignment: {
    id: 'juizi-text-alignment',
    defaultMessage: 'Text alignment',
  },
  fullWidth: { id: 'juizi-full-width', defaultMessage: 'Full width' },
  topPadding: { id: 'juizi-top-padding', defaultMessage: 'Top padding' },
  bottomPadding: {
    id: 'juizi-bottom-padding',
    defaultMessage: 'Bottom padding',
  },
  paddingHelp: {
    id: 'juizi-padding-help',
    defaultMessage: 'Optional. Leave empty for the usual space.',
  },
  backgroundSpacing: {
    id: 'juizi-background-spacing',
    defaultMessage: 'Background & spacing',
  },
  customClass: {
    id: 'juizi-custom-class',
    defaultMessage: 'Extra style name (for your web team)',
  },
  buttonStyle: { id: 'juizi-button-style', defaultMessage: 'Button style' },
  buttonText: { id: 'juizi-button-text', defaultMessage: 'Button text' },
  autoplay: { id: 'juizi-autoplay', defaultMessage: 'Autoplay' },
  autoplayReducedMotion: {
    id: 'juizi-autoplay-reduced-motion',
    defaultMessage:
      'Automatically turned off for visitors who have asked their device to reduce motion.',
  },
  loop: { id: 'juizi-loop', defaultMessage: 'Loop continuously' },
  hideArrows: { id: 'juizi-hide-arrows', defaultMessage: 'Hide arrows' },
  arrowPosition: {
    id: 'juizi-arrow-position',
    defaultMessage: 'Arrow position',
  },
  arrowStyle: { id: 'juizi-arrow-style', defaultMessage: 'Arrow style' },
  introText: { id: 'juizi-intro-text', defaultMessage: 'Intro text' },
  onMobile: { id: 'juizi-on-mobile', defaultMessage: 'On mobile' },
  textAboveHeading: {
    id: 'juizi-text-above-heading',
    defaultMessage: 'Text above the heading',
  },
  none: { id: 'juizi-none', defaultMessage: 'None' },
  all: { id: 'juizi-all', defaultMessage: 'All' },
  left: { id: 'juizi-left', defaultMessage: 'Left' },
  center: { id: 'juizi-center', defaultMessage: 'Centre' },
  right: { id: 'juizi-right', defaultMessage: 'Right' },
  top: { id: 'juizi-top', defaultMessage: 'Top' },
  middle: { id: 'juizi-middle', defaultMessage: 'Middle' },
  bottom: { id: 'juizi-bottom', defaultMessage: 'Bottom' },
  small: { id: 'juizi-small', defaultMessage: 'Small' },
  medium: { id: 'juizi-medium', defaultMessage: 'Medium' },
  large: { id: 'juizi-large', defaultMessage: 'Large' },
  extraLarge: { id: 'juizi-extra-large', defaultMessage: 'Extra large' },
  extraExtraLarge: {
    id: 'juizi-extra-extra-large',
    defaultMessage: 'Extra extra large',
  },
  normal: { id: 'juizi-normal', defaultMessage: 'Normal' },
  standard: { id: 'juizi-standard', defaultMessage: 'Standard' },
  compact: { id: 'juizi-compact', defaultMessage: 'Compact' },
  spacious: { id: 'juizi-spacious', defaultMessage: 'Spacious' },
  extraSpacious: {
    id: 'juizi-extra-spacious',
    defaultMessage: 'Extra spacious',
  },
  custom: { id: 'juizi-custom', defaultMessage: 'Custom ({label})' },
  customHeight: { id: 'juizi-custom-height', defaultMessage: 'Custom height' },
  customHeightPx: {
    id: 'juizi-custom-height-px',
    defaultMessage: 'Height in pixels',
  },
  customHeightHelp: {
    id: 'juizi-custom-height-help',
    defaultMessage:
      'Between {min} and {max}. The width follows, so each picture keeps its shape.',
  },
  seconds: {
    id: 'juizi-seconds',
    defaultMessage: '{count, plural, one {# second} other {# seconds}}',
  },
  buttonSolid: { id: 'juizi-button-solid', defaultMessage: '{color} — Solid' },
  buttonOutlined: {
    id: 'juizi-button-outlined',
    defaultMessage: '{color} — Outlined',
  },
  buttonTextOnly: {
    id: 'juizi-button-text-only',
    defaultMessage: '{color} — Text only',
  },
  overlayGradient: {
    id: 'juizi-overlay-gradient',
    defaultMessage: 'Gradient (default)',
  },
  overlayTint: {
    id: 'juizi-overlay-tint',
    defaultMessage: '{color} — {strength} ({percent}%)',
  },
  overlayBlack: { id: 'juizi-overlay-black', defaultMessage: 'Black' },
  overlayWhite: { id: 'juizi-overlay-white', defaultMessage: 'White' },
  overlayBrand: { id: 'juizi-overlay-brand', defaultMessage: 'Brand colour' },
  overlayLight: { id: 'juizi-overlay-light', defaultMessage: 'Light' },
  overlayMedium: { id: 'juizi-overlay-medium', defaultMessage: 'Medium' },
  overlayDark: { id: 'juizi-overlay-dark', defaultMessage: 'Dark' },
  readMore: { id: 'juizi-read-more', defaultMessage: 'Read more' },
  viewAll: { id: 'juizi-view-all', defaultMessage: 'View all' },
  home: { id: 'juizi-home', defaultMessage: 'Home' },
  breadcrumb: { id: 'juizi-breadcrumb', defaultMessage: 'Breadcrumb' },
  previousSlide: {
    id: 'juizi-previous-slide',
    defaultMessage: 'Previous slide',
  },
  nextSlide: { id: 'juizi-next-slide', defaultMessage: 'Next slide' },
  goToSlide: {
    id: 'juizi-go-to-slide',
    defaultMessage: 'Go to slide {number}',
  },
  slideNavigation: {
    id: 'juizi-slide-navigation',
    defaultMessage: 'Slide navigation',
  },
  // Screen readers say "carousel" and "slide" for these instead of
  // "region" and "group" (aria-roledescription).
  carousel: {
    id: 'juizi-carousel',
    defaultMessage: 'carousel',
  },
  slide: {
    id: 'juizi-slide',
    defaultMessage: 'slide',
  },
  slideOfTotal: {
    id: 'juizi-slide-of-total',
    defaultMessage: '{number} of {total}',
  },
  pauseSlides: {
    id: 'juizi-pause-slides',
    defaultMessage: 'Stop moving the slides',
  },
  playSlides: {
    id: 'juizi-play-slides',
    defaultMessage: 'Move the slides automatically',
  },
  pauseVideo: {
    id: 'juizi-pause-video',
    defaultMessage: 'Pause the background video',
  },
  playVideo: {
    id: 'juizi-play-video',
    defaultMessage: 'Play the background video',
  },
  previousImage: {
    id: 'juizi-previous-image',
    defaultMessage: 'Previous image',
  },
  nextImage: { id: 'juizi-next-image', defaultMessage: 'Next image' },
  close: { id: 'juizi-close', defaultMessage: 'Close' },
  addLink: { id: 'juizi-add-link', defaultMessage: 'Add a link' },
  addLabel: { id: 'juizi-add-label', defaultMessage: 'Add a label' },
  blockError: {
    id: 'juizi-block-error',
    defaultMessage:
      "This block couldn't be displayed. Try undoing your last change or checking its settings in the sidebar. If it keeps happening, contact your web team.",
  },
});
