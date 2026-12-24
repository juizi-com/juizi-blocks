/**
 * "Leave out of the page header’s buttons": a setting on every Juizi block
 * with a title, so an editor can keep a section out of a Hero's "Buttons to
 * each heading on this page".
 *
 * The Hero finds its headings on the rendered page (HeroBlock/tocHeadings.js),
 * so the setting only has to mark the block on the page: a ticked block
 * renders a hidden marker element as its own last child (_shared/
 * BlockWrapper, which every Juizi view uses), in view and edit, and the Hero
 * skips headings beside it. A marker rather than a class on the block:
 * Volto Light Theme replaces Volto's style class extenders when it loads
 * after juizi-blocks, so a class added that way depends on the site's
 * add-on order.
 *
 * The field is added once, at registration (config/blocks.ts), not in each
 * block's schema, so a new block gets it too.
 */
import { defineMessages } from 'react-intl';

export const LEAVE_OUT_FIELD = 'leaveOutOfHeaderButtons';

// Blocks with nothing a Hero could link to.
export const WITHOUT_TITLES = [
  'redirectBlock',
  'printReport',
  // A date is part of its timeline, which has the setting on its start.
  'timelineDate',
  'timelineEnd',
];

const messages = defineMessages({
  leaveOut: {
    id: 'juizi-leave-out-of-header-buttons',
    defaultMessage: 'Leave out of the page header’s buttons',
  },
  leaveOutHelp: {
    id: 'juizi-leave-out-of-header-buttons-help',
    defaultMessage:
      'When a page header shows a button for each heading on the page, this section won’t get one.',
  },
  advanced: { id: 'juizi-advanced', defaultMessage: 'Advanced' },
});

/** Adds the field to the end of the schema's Advanced panel (made if missing). */
export const addLeaveOutField = (schema, intl) => {
  if (!schema?.properties || schema.properties[LEAVE_OUT_FIELD]) return schema;
  const fieldsets = [...(schema.fieldsets || [])];
  const at = fieldsets.findIndex((fieldset) => fieldset.id === 'advanced');
  if (at === -1) {
    fieldsets.push({
      id: 'advanced',
      title: intl.formatMessage(messages.advanced),
      fields: [LEAVE_OUT_FIELD],
    });
  } else {
    fieldsets[at] = {
      ...fieldsets[at],
      fields: [...fieldsets[at].fields, LEAVE_OUT_FIELD],
    };
  }
  return {
    ...schema,
    fieldsets,
    properties: {
      ...schema.properties,
      [LEAVE_OUT_FIELD]: {
        title: intl.formatMessage(messages.leaveOut),
        description: intl.formatMessage(messages.leaveOutHelp),
        type: 'boolean',
      },
    },
  };
};

/** A block's `juiziSchema` with the field added. */
export const withLeaveOutField = (juiziSchema) => (args) =>
  addLeaveOutField(juiziSchema(args), args.intl);
