import React from 'react';
import { render } from '@testing-library/react';
import {
  HALF_WIDTH,
  fieldName,
  halfWidthKey,
  halfWidthCss,
  withHalfWidthField,
  withHalfWidthView,
} from './halfWidth';
import installFormBlockExtension from './index';

vi.mock('@plone/volto/registry', () => ({ default: { settings: {} } }));
vi.mock('react-intl', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useIntl: () => actual.createIntl({ locale: 'en', messages: {} }),
  };
});

// The shape of volto-form-block's field schema: the type's own options, then
// Required, then the visibility conditions.
const FieldSchema = (props) => ({
  title: props?.label || '',
  fieldsets: [
    {
      id: 'default',
      title: 'Default',
      fields: [
        'label',
        'description',
        'field_type',
        ...(props?.field_type === 'static_text'
          ? []
          : [`required-${props?.field_id}`]),
        'visibility_conditions',
      ],
    },
  ],
  properties: { label: {}, field_type: {} },
  required: ['label', 'field_type'],
});
const schema = withHalfWidthField(FieldSchema);

describe('Form block: half-width fields', () => {
  it('adds Half width above Required, unticked', () => {
    const result = schema({ field_type: 'text', field_id: 'a1' });
    expect(result.fieldsets[0].fields).toEqual([
      'label',
      'description',
      'field_type',
      'half_width-a1',
      'required-a1',
      'visibility_conditions',
    ]);
    expect(result.properties['half_width-a1']).toMatchObject({
      title: 'Half width',
      type: 'boolean',
    });
    expect(result.properties['half_width-a1'].default).toBeUndefined();
    expect(result.required).toEqual(['label', 'field_type']);
  });

  it('gives each field its own key, so their tick boxes have their own ids', () => {
    const first = schema({ field_type: 'text', field_id: 'a1' });
    const second = schema({ field_type: 'text', field_id: 'b2' });
    expect(first.properties['half_width-a1']).toBeDefined();
    expect(second.properties['half_width-b2']).toBeDefined();
    expect(second.properties['half_width-a1']).toBeUndefined();
    expect(halfWidthKey({ id: 'c3' })).toBe('half_width-c3');
  });

  it('shows a field saved with the plain key ticked', () => {
    const saved = schema({
      field_type: 'text',
      field_id: 'a1',
      half_width: true,
    });
    expect(saved.properties['half_width-a1'].default).toBe(true);
    const unticked = schema({
      field_type: 'text',
      field_id: 'a1',
      half_width: true,
      'half_width-a1': false,
    });
    expect(unticked.properties['half_width-a1'].default).toBeUndefined();
  });

  it('adds it once when a site add-on already adds it (juizi2026)', () => {
    const twice = withHalfWidthField(schema);
    const fields = twice({ field_type: 'text', field_id: 'a1' }).fieldsets[0]
      .fields;
    expect(fields.filter((f) => f.startsWith(HALF_WIDTH))).toHaveLength(1);
  });

  it('leaves hidden fields and static text full width', () => {
    ['hidden', 'static_text'].forEach((field_type) => {
      const result = schema({ field_type, field_id: 'a1' });
      expect(result.fieldsets[0].fields).not.toContain('half_width-a1');
      expect(result.properties['half_width-a1']).toBeUndefined();
    });
  });

  it('names fields as volto-form-block does', () => {
    expect(fieldName('First name', 'abc')).toBe('first_name_abc');
    expect(fieldName('', 'abc')).toBe('abc');
    expect(fieldName(undefined, 'abc')).toBe('abc');
  });

  it("builds a rule for this form's half-width fields only", () => {
    const css = halfWidthCss('b1', [
      {
        id: 'first',
        label: 'First name',
        field_type: 'text',
        half_width: true,
      },
      { id: 'last', label: 'Surname', field_type: 'text', half_width: true },
      { id: 'mail', label: 'Email', field_type: 'from' },
      { id: 'h', label: 'Hidden', field_type: 'hidden', half_width: true },
    ]);
    expect(css).toBe(
      '@media (min-width:576px){#form-b1 > .ui.grid{column-gap:16px}' +
        '#form-b1 > .ui.grid > .row:has(.field-wrapper-first_name_first),' +
        '#form-b1 > .ui.grid > .row:has(.field-wrapper-surname_last)' +
        '{width:calc(50% - 8px)!important}}',
    );
  });

  it("reads each field's own key first, then the plain one", () => {
    const css = halfWidthCss('b1', [
      { id: 'a', label: 'A', field_type: 'text', 'half_width-a': true },
      // ticked under the plain key, then unticked under its own
      {
        id: 'b',
        label: 'B',
        field_type: 'text',
        half_width: true,
        'half_width-b': false,
      },
      { id: 'c', label: 'C', field_type: 'text', half_width: true },
    ]);
    expect(css).toContain('.field-wrapper-a_a');
    expect(css).not.toContain('.field-wrapper-b_b');
    expect(css).toContain('.field-wrapper-c_c');
  });

  it('builds nothing without half-width fields or a block id', () => {
    expect(
      halfWidthCss('b1', [{ id: 'a', label: 'A', field_type: 'text' }]),
    ).toBe('');
    expect(halfWidthCss('b1')).toBe('');
    expect(
      halfWidthCss(undefined, [{ id: 'a', label: 'A', half_width: true }]),
    ).toBe('');
  });

  it('keeps selectors safe from odd ids', () => {
    const css = halfWidthCss('b1}body{x', [
      { id: 'a"}', label: 'A', field_type: 'text', half_width: true },
    ]);
    expect(css).not.toMatch(/body\{|"/);
    expect(css).toContain('#form-b1bodyx');
  });

  it('adds the rule before the view, and nothing for a saved form without it', () => {
    const View = () => <form id="form-b1" />;
    View.juiziSideText = true;
    const Wrapped = withHalfWidthView(View);
    expect(Wrapped.juiziSideText).toBe(true);
    const half = [
      { id: 'a', label: 'A', field_type: 'text', half_width: true },
    ];
    const { container, rerender } = render(
      <Wrapped id="b1" data={{ subblocks: half }} />,
    );
    expect(container.querySelector('style').textContent).toContain(
      '.field-wrapper-a_a',
    );
    expect(container.querySelector('form#form-b1')).not.toBeNull();
    rerender(
      <Wrapped
        id="b1"
        data={{ subblocks: [{ id: 'a', label: 'A', field_type: 'text' }] }}
      />,
    );
    expect(container.querySelector('style')).toBeNull();
  });

  it('installs with the extension, once, and copes without a field schema', () => {
    const view = () => null;
    const config = {
      blocks: {
        blocksConfig: {
          form: {
            view,
            edit: () => null,
            formSchema: vi.fn(),
            fieldSchema: FieldSchema,
          },
        },
      },
    };
    installFormBlockExtension(config);
    const { form } = config.blocks.blocksConfig;
    expect(
      form.fieldSchema({ field_type: 'from', field_id: 'x' }).properties[
        'half_width-x'
      ],
    ).toBeDefined();
    const wrapped = form.fieldSchema;
    installFormBlockExtension(config);
    expect(form.fieldSchema).toBe(wrapped);

    const noFields = {
      blocks: {
        blocksConfig: {
          form: { view, edit: () => null, formSchema: vi.fn() },
        },
      },
    };
    installFormBlockExtension(noFields);
    expect(noFields.blocks.blocksConfig.form.fieldSchema).toBeUndefined();
  });
});
