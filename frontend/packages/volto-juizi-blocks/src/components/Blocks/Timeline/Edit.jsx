/**
 * The timeline blocks in the editor. The timeline is edited as ordinary
 * blocks; "Preview" on its start swaps them for the finished timeline until
 * the editor switches back. Nothing about the preview is saved. Without an
 * end there is no timeline, so there is nothing to preview.
 */
import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useLocation } from 'react-router-dom';
import { v4 as uuid } from 'uuid';
import makeBlockEdit from '../../BlockEdit/BlockEdit';
import blockMessages from '../../../blocks/messages';
import BlockWrapper from '../_shared/BlockWrapper';
import EditHint from '../_shared/EditHint';
import Marker from './Marker';
import Timeline from './Timeline';
import TimelineHeading from './TimelineHeading';
import messages from './messages';
import {
  barColors,
  dateProblem,
  hasHeading,
  seedTimeline,
  timelineFrom,
  withSearchableText,
} from './model';

const StartMarker = ({ data }) => {
  const intl = useIntl();
  return (
    <Marker label={intl.formatMessage(blockMessages.timelineStart)}>
      {data.title && (
        <p className="juizi-timeline__title juizi-timeline-marker__title">
          {data.title}
        </p>
      )}
      {data.description && <p>{data.description}</p>}
    </Marker>
  );
};

const StartForm = makeBlockEdit(StartMarker, {
  normalizeData: withSearchableText(['title', 'description']),
});

/** Inside another block (columns, an accordion): Volto then passes the page
 * as `metadata`, beside that block's own blocks as `properties`. */
const isNested = ({ metadata, properties }) =>
  !!metadata && metadata !== properties;

export const StartEdit = (props) => {
  const { block, data, metadata, properties, onChangeFormData } = props;
  const intl = useIntl();
  const location = useLocation();
  const [previewing, setPreviewing] = useState(false);
  const isNew = !data.displayMode;
  const nested = isNested(props);

  useEffect(() => {
    if (isNew) onChangeFormData?.(seedTimeline(properties, block, uuid));
    // Once, when the block is added
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finished = !nested && timelineFrom(properties, block);
  const timeline = previewing && finished;

  return (
    <BlockWrapper {...props}>
      <div
        className="juizi-timeline-tools"
        role="group"
        aria-label={intl.formatMessage(messages.tools)}
      >
        {[
          [false, messages.edit],
          [true, messages.preview],
        ].map(([value, label]) => (
          <button
            key={label.id}
            type="button"
            aria-pressed={!!timeline === value}
            disabled={value && !finished}
            onClick={() => setPreviewing(value)}
          >
            {intl.formatMessage(label)}
          </button>
        ))}
      </div>
      <EditHint isEditMode={!isNew && !finished} tone="warning" live>
        {intl.formatMessage(
          nested ? messages.startNested : messages.startNoEnd,
        )}
      </EditHint>
      {timeline && (
        <>
          <style>
            {timeline.members
              .map((id) => `[data-rbd-draggable-id="${id}"]{display:none}`)
              .join('')}
          </style>
          {/* Its links would leave the editor and lose unsaved changes */}
          <div inert="">
            <Timeline
              content={properties}
              timeline={timeline}
              location={location}
              metadata={metadata}
            />
          </div>
        </>
      )}
      {/* Kept while previewing: it also draws the sidebar */}
      <div hidden={!!timeline}>
        <StartForm {...props} />
      </div>
    </BlockWrapper>
  );
};

const DateMarker = (props) => {
  const { data, block, properties } = props;
  const intl = useIntl();
  const problem = isNested(props) ? null : dateProblem(properties, block);
  return (
    <BlockWrapper {...props}>
      <Marker label={intl.formatMessage(blockMessages.timelineDate)}>
        <TimelineHeading
          data={data}
          as="div"
          style={barColors(properties, block)}
        />
        <EditHint isEditMode={!hasHeading(data)}>
          {intl.formatMessage(messages.dateEmpty)}
        </EditHint>
        <EditHint isEditMode={!!problem} tone="warning" live>
          {intl.formatMessage(
            problem === 'outside' ? messages.dateOutside : messages.dateNoEnd,
          )}
        </EditHint>
      </Marker>
    </BlockWrapper>
  );
};

export const DateEdit = makeBlockEdit(DateMarker, {
  normalizeData: withSearchableText(['date', 'subtitle', 'title']),
});

const EndMarker = (props) => {
  const intl = useIntl();
  return (
    <BlockWrapper {...props}>
      <Marker label={intl.formatMessage(blockMessages.timelineEnd)} />
    </BlockWrapper>
  );
};

export const EndEdit = makeBlockEdit(EndMarker);
