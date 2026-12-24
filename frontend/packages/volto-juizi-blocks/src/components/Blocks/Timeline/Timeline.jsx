/**
 * A timeline as visitors see it, on the page and in the editor's preview.
 * Its blocks are drawn by the site's own RenderBlocks, whichever theme or
 * add-on that comes from.
 */
import React from 'react';
import cx from 'classnames';
import RenderBlocks from '@plone/volto/components/theme/View/RenderBlocks';
import {
  colorValueToKey,
  getColorTextStyle,
  isColorDark,
} from '../../../config/colors';
import { siteTitleLevel } from '../_shared/headingLevel';
import TimelineHeading from './TimelineHeading';
import { barColors, getBlock, hasHeading, withOnly } from './model';

const Timeline = ({ content, timeline, ...props }) => {
  const { start, intro, dates } = timeline;
  const data = getBlock(content, start) || {};
  const { title, description, displayMode, backgroundColor } = data;
  const hasBackground = !!backgroundColor && backgroundColor !== 'transparent';
  const headingId = `timeline-${start}`;
  const level = siteTitleLevel({ block: start, properties: content, data });
  const Title = `h${level}`;
  const cards = dates.filter(
    ({ id, ids }) => ids.length || hasHeading(getBlock(content, id)),
  );
  const blocks = (ids) => (
    <div className="juizi-timeline__content">
      <RenderBlocks {...props} content={withOnly(content, ids)} />
    </div>
  );
  if (!cards.length && !title && !description && !intro.length) return null;

  return (
    <section
      className={cx(
        'juizi-timeline',
        displayMode === 'one-side' && 'juizi-timeline--one-side',
        `juizi-timeline--pad-top-${data.paddingTop || 'default'}`,
        `juizi-timeline--pad-bottom-${data.paddingBottom || 'default'}`,
        hasBackground && [
          `bg-${colorValueToKey(backgroundColor)}`,
          isColorDark(backgroundColor) ? 'bg-dark' : 'bg-light',
        ],
      )}
      style={
        hasBackground
          ? {
              backgroundColor,
              '--timeline-band': backgroundColor,
              '--timeline-ink': getColorTextStyle(backgroundColor).color,
              ...getColorTextStyle(backgroundColor),
            }
          : undefined
      }
      aria-labelledby={title ? headingId : undefined}
    >
      <div className="juizi-timeline__inner">
        {title && (
          <Title className="juizi-timeline__title" id={headingId}>
            {title}
          </Title>
        )}
        {description && (
          <p className="juizi-timeline__description">{description}</p>
        )}
        {intro.length > 0 && blocks(intro)}
        {cards.length > 0 && (
          <ol className="juizi-timeline__items">
            {cards.map(({ id, ids }) => (
              <li className="juizi-timeline__item" key={id}>
                <div
                  className="juizi-timeline__card"
                  style={barColors(content, id)}
                >
                  <TimelineHeading
                    data={getBlock(content, id)}
                    as={title ? `h${level + 1}` : `h${level}`}
                  />
                  {ids.length > 0 && blocks(ids)}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};

export default Timeline;
