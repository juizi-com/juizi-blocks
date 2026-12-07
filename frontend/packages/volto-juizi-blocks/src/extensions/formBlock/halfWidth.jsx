/**
 * "Half width" for the Form block's fields: two half-width fields in a row
 * sit side by side from 576px wide (First name and Surname, say) and stack on
 * phones.
 *
 * The option is added to the form's field schema; the form's view is wrapped
 * to put a style rule for that form's half-width fields before it. No
 * volto-form-block file is shadowed (see README.md). Moved here from the
 * juizi2026 site add-on, with the same saved key (`half_width`), so forms
 * saved there keep working.
 */
import React from 'react';
import { useIntl } from 'react-intl';
import messages from './messages';

export const HALF_WIDTH = 'half_width';

// Saved per field as `half_width-<field id>`, as volto-form-block saves its
// own Required (`required-<field id>`). One shared name gave every field's
// tick box the same HTML id (Volto's checkbox id is `field-<name>`), and
// the sidebar keeps every field's panel in the page, so a click on any of
// them ticked the first field's. Forms saved with the plain `half_width`
// key (juizi2026, earlier juizi-blocks) still read it until re-ticked.
export const halfWidthKey = (field) =>
  `${HALF_WIDTH}-${field?.field_id ?? field?.id}`;

export const isHalfWidth = (field) =>
  !!(field?.[halfWidthKey(field)] ?? field?.[HALF_WIDTH]);

// Field types that have no box to narrow.
const FULL_WIDTH_TYPES = ['hidden', 'static_text'];

// volto-form-block's own name rule (components/utils.js getFieldName),
// mirrored rather than imported: juizi-blocks must build on sites without
// volto-form-block. The field's wrapper class is `field-wrapper-<name>`.
export const fieldName = (label, id) =>
  label?.length > 0
    ? label.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_') + '_' + id
    : id;

// Class and id characters only: the names go into a selector.
const safe = (value) => String(value).replace(/[^A-Za-z0-9_-]/g, '');

export const withHalfWidthField = (FieldSchema) => {
  // The form block calls the field schema like a hook (it uses useIntl), so
  // this does too.
  const FieldSchemaWithHalfWidth = (props) => {
    const intl = useIntl();
    const schema = FieldSchema(props);
    if (FULL_WIDTH_TYPES.includes(props?.field_type)) return schema;
    const [first, ...rest] = schema.fieldsets;
    const key = halfWidthKey(props);
    // Already there (a site add-on with its own copy, as juizi2026 had)
    if (first.fields.includes(HALF_WIDTH) || first.fields.includes(key))
      return schema;
    // Directly under the field type and its own options, above Required.
    const fields = [...first.fields];
    const required = fields.findIndex((f) => f.startsWith('required-'));
    fields.splice(required === -1 ? fields.length : required, 0, key);
    return {
      ...schema,
      fieldsets: [{ ...first, fields }, ...rest],
      properties: {
        ...schema.properties,
        [key]: {
          title: intl.formatMessage(messages.halfWidth),
          description: intl.formatMessage(messages.halfWidthHelp),
          type: 'boolean',
          // A field saved with the plain key shows ticked (the sidebar then
          // saves it under the field's own key)
          ...(props?.[HALF_WIDTH] && props?.[key] === undefined
            ? { default: true }
            : {}),
        },
      },
    };
  };
  return FieldSchemaWithHalfWidth;
};

/**
 * The style rule for one form: each half-width field's row (found by the
 * field's wrapper class) takes half the row, less half the gap, from 576px.
 * Semantic's grid rows are 100% wide with !important; the grid wraps, so two
 * halves share a line. '' when the form has none.
 */
export const halfWidthCss = (blockId, subblocks = []) => {
  const rows = subblocks
    .filter((f) => isHalfWidth(f) && !FULL_WIDTH_TYPES.includes(f.field_type))
    .map(
      (f) =>
        `#form-${safe(blockId)} > .ui.grid > .row:has(.field-wrapper-${safe(
          fieldName(f.label, f.id),
        )})`,
    );
  if (!blockId || !rows.length) return '';
  const grid = `#form-${safe(blockId)} > .ui.grid`;
  return `@media (min-width:576px){${grid}{column-gap:16px}${rows.join(
    ',',
  )}{width:calc(50% - 8px)!important}}`;
};

export const withHalfWidthView = (View) => {
  const ViewWithHalfWidth = (props) => {
    // The published form's id is `form-<block id>`.
    const css = halfWidthCss(props.id, props.data?.subblocks);
    return (
      <>
        {css && (
          <style
            // Built from the block id and field names, both made safe above.
            dangerouslySetInnerHTML={{ __html: css }}
          />
        )}
        <View {...props} />
      </>
    );
  };
  // Keep the extension's marker, so it never wraps twice.
  ViewWithHalfWidth.juiziSideText = View.juiziSideText;
  return ViewWithHalfWidth;
};
