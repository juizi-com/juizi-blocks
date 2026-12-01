import {
  LEAVE_OUT_FIELD,
  addLeaveOutField,
  withLeaveOutField,
} from './headerButtons';

const intl = { formatMessage: (m) => m.defaultMessage };

describe("Leave out of the page header's buttons", () => {
  it('goes at the end of an existing Advanced panel', () => {
    const schema = addLeaveOutField(
      {
        fieldsets: [
          { id: 'default', fields: ['title'] },
          { id: 'advanced', fields: ['customClass'] },
        ],
        properties: { title: {}, customClass: {} },
      },
      intl,
    );
    expect(schema.fieldsets[1].fields).toEqual([
      'customClass',
      LEAVE_OUT_FIELD,
    ]);
    expect(schema.properties[LEAVE_OUT_FIELD].type).toBe('boolean');
  });

  it('makes an Advanced panel when the block has none', () => {
    const schema = addLeaveOutField(
      { fieldsets: [{ id: 'default', fields: ['title'] }], properties: {} },
      intl,
    );
    expect(schema.fieldsets.map((f) => f.id)).toEqual(['default', 'advanced']);
    expect(schema.fieldsets[1].fields).toEqual([LEAVE_OUT_FIELD]);
  });

  it('wraps a block schema without adding the field twice', () => {
    const base = () => ({
      fieldsets: [{ id: 'default', fields: [] }],
      properties: {},
    });
    const once = withLeaveOutField(base)({ intl });
    expect(addLeaveOutField(once, intl)).toBe(once);
  });
});
