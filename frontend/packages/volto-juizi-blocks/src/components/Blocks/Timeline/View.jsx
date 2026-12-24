/** What visitors get from each timeline block. */
import React from 'react';
import { useLocation } from 'react-router-dom';
import BlockErrorBoundary from '../_shared/BlockErrorBoundary';
import BlockWrapper from '../_shared/BlockWrapper';
import { WHOLE_PAGE } from '../_shared/page';
import Timeline from './Timeline';
import TimelineHeading from './TimelineHeading';
import { barColors, timelineFrom } from './model';

/**
 * The start draws the whole timeline. Only pages prepared by pageViews.jsx
 * have one to draw: without an end, or inside another block, the start's
 * texts are ordinary ones and the blocks after it draw themselves.
 */
export const StartView = (props) => {
  const { data, id, metadata, properties } = props;
  const location = useLocation();
  const page = properties?.[WHOLE_PAGE];
  const timeline = page && timelineFrom(page, id);
  if (!timeline && !data.title && !data.description) return null;

  return (
    <BlockErrorBoundary
      blockClass="juizi-timeline"
      resetKey={JSON.stringify(data)}
    >
      <BlockWrapper {...props}>
        {timeline ? (
          <Timeline
            content={page}
            timeline={timeline}
            location={location}
            metadata={metadata}
          />
        ) : (
          <>
            {data.title && (
              <h2 className="juizi-timeline__title">{data.title}</h2>
            )}
            {data.description && <p>{data.description}</p>}
          </>
        )}
      </BlockWrapper>
    </BlockErrorBoundary>
  );
};

/** Only drawn by itself when a date isn't in a finished timeline. */
export const DateView = (props) => (
  <BlockWrapper {...props}>
    <TimelineHeading
      data={props.data}
      as="h2"
      style={barColors(props.properties, props.id)}
    />
  </BlockWrapper>
);

export const EndView = () => null;
