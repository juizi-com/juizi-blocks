/** The block's outer layer: background, padding and the colours chosen, as
 * custom properties. The same around the published table and the editor. */
import {
  colorValueToKey,
  getColorTextStyle,
  isColorDark,
} from '../../config/colors';
import { paddingClasses } from '../../components/Blocks/_shared/choices';
import { getSettings } from './model';

const foreground = (color) =>
  getColorTextStyle(color).color || (isColorDark(color) ? '#fff' : '#111');

export const frameProps = (data, className = '') => {
  const settings = getSettings(data);
  const { backgroundColor, cardColor, headerColor, stripes } = settings;
  const hasBg = !!backgroundColor && backgroundColor !== 'transparent';
  return {
    className: [
      'juizi-table',
      `type-${settings.displayMode}`,
      stripes && 'juizi-table--stripes',
      hasBg && 'juizi-table--has-bg',
      hasBg && `bg-${colorValueToKey(backgroundColor)}`,
      hasBg && `tone-${isColorDark(backgroundColor) ? 'light' : 'dark'}`,
      ...paddingClasses('juizi-table', settings),
      className,
    ]
      .filter(Boolean)
      .join(' '),
    style: {
      ...(hasBg && {
        backgroundColor,
        ...getColorTextStyle(backgroundColor),
        '--juizi-table-background': backgroundColor,
      }),
      ...(headerColor && {
        '--juizi-table-header': headerColor,
        '--juizi-table-header-text': foreground(headerColor),
        // The headings above the columns: a step darker, or lighter when
        // the text on them is dark, so contrast only goes up.
        '--juizi-table-group-shade': isColorDark(headerColor) ? '#000' : '#fff',
      }),
      ...(cardColor && {
        '--juizi-table-card': cardColor,
        '--juizi-table-card-text': foreground(cardColor),
      }),
    },
  };
};
