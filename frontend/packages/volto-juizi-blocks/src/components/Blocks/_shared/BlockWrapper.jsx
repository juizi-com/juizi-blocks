/**
 * The block's outer container, from @kitconcept/volto-bm3-compat.
 *
 * Under block model 2 (today) it renders `<div class="block {@type}
 * {className}">` around the block; under block model 3 it renders nothing
 * and VLT draws the containers. Every Juizi block view is wrapped in it, so
 * switching the site to block model 3 later needs no block changes. Put the
 * block's modifiers (type-*, align-*, tone-*) in `className`.
 *
 * It also adds the hidden marker of a block left out of the Hero's heading
 * buttons ("Leave out of the page header’s buttons",
 * config/headerButtons.js), as the block's own last child, so the Hero skips
 * this block's headings and no other's. Here, because every Juizi view goes
 * through it: Volto adds no element of its own around a block, so a marker
 * outside the view would sit beside the neighbouring blocks.
 *
 * Imported from here so there's one place to change if the package moves.
 */
import React from 'react';
import { BlockWrapper as CompatBlockWrapper } from '@kitconcept/volto-bm3-compat';
import { LEAVE_OUT_FIELD } from '../../../config/headerButtons';
import { LEFT_OUT_MARKER } from '../HeroBlock/tocHeadings';

const BlockWrapper = ({ children, ...props }) => (
  <CompatBlockWrapper {...props}>
    {children}
    {props.data?.[LEAVE_OUT_FIELD] && (
      <span hidden {...{ [LEFT_OUT_MARKER]: '' }} />
    )}
  </CompatBlockWrapper>
);

export default BlockWrapper;
