import { getBlockColorList, getColorChoices } from '../../../config/colors';
import blockMessages from '../../../blocks/messages';
import { getPaddingChoices } from '../_shared/choices';
import { translator } from '../_shared/i18n';
import shared from '../_shared/messages';
import messages from './messages';
import { START } from './model';

// Both blocks offer the colours the dashboard allows for the start.
const colorChoices = () => getColorChoices(getBlockColorList(START));

export const startSchema = ({ intl } = {}) => {
  const t = translator(intl);
  return {
    title: t(blockMessages.timelineStart),
    fieldsets: [
      {
        id: 'default',
        title: t(shared.default),
        fields: ['title', 'description', 'displayMode', 'barColor'],
      },
      {
        id: 'background',
        title: t(shared.backgroundSpacing),
        fields: ['backgroundColor', 'paddingTop', 'paddingBottom'],
      },
    ],
    properties: {
      title: { title: t(shared.heading) },
      description: { title: t(messages.introduction), widget: 'textarea' },
      displayMode: {
        title: t(shared.layout),
        description: t(messages.layoutHelp),
        choices: [
          ['alternating', t(messages.alternating)],
          ['one-side', t(messages.oneSide)],
        ],
        noValueOption: false,
      },
      barColor: {
        title: t(messages.barColor),
        description: t(messages.barColorHelp),
        choices: colorChoices(),
      },
      // 'None' is a real choice, so editors can go back to no background.
      backgroundColor: {
        title: t(shared.backgroundColor),
        description: t(messages.backgroundHelp),
        choices: [['transparent', t(shared.none)], ...colorChoices()],
        placeholder: t(shared.none),
      },
      paddingTop: {
        title: t(shared.topPadding),
        choices: getPaddingChoices(t),
        placeholder: t(shared.default),
      },
      paddingBottom: {
        title: t(shared.bottomPadding),
        choices: getPaddingChoices(t),
        placeholder: t(shared.default),
      },
    },
    required: [],
  };
};

export const dateSchema = ({ intl } = {}) => {
  const t = translator(intl);
  return {
    title: t(blockMessages.timelineDate),
    fieldsets: [
      {
        id: 'default',
        title: t(shared.default),
        fields: ['date', 'subtitle', 'title', 'barColor'],
      },
    ],
    properties: {
      date: { title: t(messages.date), description: t(messages.dateHelp) },
      subtitle: { title: t(messages.subtitle) },
      title: { title: t(shared.title) },
      barColor: {
        title: t(messages.dateBarColor),
        description: t(messages.dateBarColorHelp),
        choices: colorChoices(),
      },
    },
    required: [],
  };
};

export const endSchema = ({ intl } = {}) => {
  const t = translator(intl);
  return {
    title: t(blockMessages.timelineEnd),
    description: t(messages.endHelp),
    fieldsets: [{ id: 'default', title: t(shared.default), fields: [] }],
    properties: {},
    required: [],
  };
};
