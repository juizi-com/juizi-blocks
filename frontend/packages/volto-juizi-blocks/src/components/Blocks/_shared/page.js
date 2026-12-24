/**
 * The whole page a block is on, from its `properties`.
 *
 * A block in a timeline card is drawn with only its card's blocks in
 * `properties`; the full page is kept beside them (Timeline/model.js). Code
 * that counts or looks at the blocks before this one needs the full page.
 */
export const WHOLE_PAGE = 'juiziWholePage';

export const wholePage = (properties) => properties?.[WHOLE_PAGE] || properties;
