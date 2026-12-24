/**
 * A card's coloured bar: the date in its box, then the subtitle over the
 * title. One heading, so it's read out as "1992, Subtitle, Title".
 */
import React from 'react';
import cx from 'classnames';
import { hasHeading } from './model';

const TimelineHeading = ({ data = {}, as: Tag = 'h3', style }) => {
  if (!hasHeading(data)) return null;
  const { date, subtitle, title } = data;
  return (
    <Tag className="juizi-timeline__heading" style={style}>
      {date && (
        <span
          className={cx('juizi-timeline__date', {
            'juizi-timeline__date--long': `${date}`.length > 5,
          })}
        >
          {date}
        </span>
      )}{' '}
      {(subtitle || title) && (
        <span className="juizi-timeline__words">
          {subtitle && (
            <span className="juizi-timeline__subtitle">{subtitle}</span>
          )}{' '}
          {title && <span className="juizi-timeline__name">{title}</span>}
        </span>
      )}
    </Tag>
  );
};

export default TimelineHeading;
