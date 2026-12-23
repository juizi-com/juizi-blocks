import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import config from '@plone/volto/registry';
import { renderWithIntl } from '../../components/Blocks/_shared/testUtils';
import { setInstalled, setRuntimeSettings } from '../../settings/runtime';
import installTableExtension from './index';
import { fromFormData, tableSchema, toFormData } from './schema';
import { parseTable } from './parseTable';

jest.mock('../../components/Blocks/_shared/BlockWrapper');
jest.mock('../../editorLanguage/EditorLanguage', () => ({
  withEditorLanguage: (Edit) => Edit,
}));
jest.mock('@plone/volto-slate/editor/render', () => ({
  serializeNodes: (nodes) => {
    const text = (node) =>
      node.text ?? (node.children || []).map(text).join('');
    return nodes.map((node, i) => <p key={i}>{text(node)}</p>);
  },
}));
const BaseView = () => <p>Volto view</p>;
const BaseEdit = ({ block, data, onChangeBlock }) => (
  <>
    <p>Volto edit</p>
    <button onClick={() => onChangeBlock(block, { ...data })}>no change</button>
    <button
      onClick={() =>
        onChangeBlock(block, { ...data, displayMode: 'cards-side' })
      }
    >
      choose cards
    </button>
  </>
);

const pasted = parseTable({
  html: '<table><tr><td></td><td colspan=2>Domains</td></tr><tr><td>Level</td><td>Skills</td><td>Context</td></tr><tr><td></td><td>About skills</td><td>About context</td></tr><tr><td><b>Level 1:</b> outcomes</td><td>Simple</td><td>Structured</td></tr><tr><td>Level 2</td><td>Basic</td><td>Varied</td></tr></table>',
});
const makeData = (settings) => ({
  '@type': 'slateTable',
  table: pasted.table,
  juiziTable: { columns: pasted.columns, displayMode: 'table', ...settings },
});

const block = () => config.blocks.blocksConfig.slateTable;
const renderView = (data) => {
  const View = block().view;
  return renderWithIntl(<View id="b1" data={data} />);
};
const renderEdit = (data, onChangeBlock = jest.fn()) => {
  const Edit = block().edit;
  renderWithIntl(
    <Edit
      block="b1"
      data={data}
      selected
      blocksConfig={config.blocks.blocksConfig}
      onChangeBlock={onChangeBlock}
    />,
  );
  return onChangeBlock;
};

beforeEach(() => {
  config.blocks.blocksConfig = {
    slateTable: { group: 'common', view: BaseView, edit: BaseEdit },
  };
  installTableExtension(config);
  setInstalled(true);
  setRuntimeSettings({ disabled_blocks: [] });
});
afterEach(() => setInstalled(false));

describe('switching the extension', () => {
  it('moves the block to the Juizi group while on', () => {
    expect(block().group).toBe('juizi');
    setRuntimeSettings({ disabled_blocks: ['slateTable-juizi'] });
    expect(block().group).toBe('common');
    setRuntimeSettings({ disabled_blocks: [] });
    expect(block().group).toBe('juizi');
    setInstalled(false);
    expect(block().group).toBe('common');
  });

  it("shows Volto's own block while off", () => {
    setRuntimeSettings({ disabled_blocks: ['slateTable-juizi'] });
    renderView(makeData());
    expect(screen.getByText('Volto view')).toBeInTheDocument();
    renderEdit({ '@type': 'slateTable' });
    expect(screen.getByText('Volto edit')).toBeInTheDocument();
  });

  it('leaves tables made before it alone', () => {
    renderView({ '@type': 'slateTable', table: pasted.table });
    expect(screen.getByText('Volto view')).toBeInTheDocument();
  });
});

describe('view', () => {
  it('shares a heading and opens a row of explanations', () => {
    renderView(makeData());
    expect(screen.getByText('Domains')).toHaveAttribute('colspan', '2');
    expect(screen.queryByText('About skills')).toBeNull();
    const [button] = screen.getAllByRole('button', { name: 'About Skills' });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('About skills')).toBeInTheDocument();
    fireEvent.click(button);
    expect(screen.queryByText('About skills')).toBeNull();
  });

  it('puts the row title and its text apart', () => {
    renderView(makeData());
    const row = screen.getByText('Level 1:').closest('th');
    expect(row).toHaveAttribute('scope', 'row');
    expect(row.querySelector('.juizi-table__row-text').textContent).toContain(
      'outcomes',
    );
  });

  it('drops the header row where every card has its titles', () => {
    const { container } = renderView(
      makeData({ displayMode: 'cards-side', columnTitles: 'inside' }),
    );
    expect(container.querySelectorAll('thead tr')).toHaveLength(1);
  });

  it('has no header at all with row titles on top', () => {
    const { container } = renderView(makeData({ displayMode: 'cards-top' }));
    expect(container.querySelector('thead')).toBeNull();
  });
});

describe('the first column', () => {
  const withFirst = (settings, details) => {
    const { key } = pasted.table.rows[0].cells[0];
    return makeData({
      ...settings,
      columns: { ...pasted.columns, [key]: details },
    });
  };
  const text = { data: '<p>About levels</p>' };

  it('explains itself above the columns', () => {
    const { container } = renderView(withFirst({}, { text }));
    const button = container.querySelector('thead button');
    expect(button).toHaveAccessibleName('About Level');
    fireEvent.click(button);
    expect(screen.getByText('About levels')).toBeInTheDocument();
  });

  it('explains itself at each row title without a header row', () => {
    const { container } = renderView(
      withFirst({ displayMode: 'cards-top' }, { text }),
    );
    expect(container.querySelectorAll('tbody th button')).toHaveLength(2);
    fireEvent.click(container.querySelector('tbody th button'));
    expect(screen.getByText('About levels')).toBeInTheDocument();
  });

  it('can have, or share, a heading', () => {
    renderView(withFirst({}, { group: 'Scale' }));
    expect(screen.getByText('Scale')).toHaveAttribute('colspan', '1');
    renderView(withFirst({}, { group: 'Domains' }));
    expect(screen.getAllByText('Domains')[1]).toHaveAttribute('colspan', '3');
  });
});

describe('edit', () => {
  it('starts with a choice, and an empty table is one click', () => {
    const onChangeBlock = renderEdit({ '@type': 'slateTable' });
    fireEvent.click(screen.getByText('Start with an empty table'));
    const [, data] = onChangeBlock.mock.calls[0];
    expect(data.table.rows).toHaveLength(3);
    expect(data.juiziTable.displayMode).toBe('table');
  });

  it('makes the table as soon as it is pasted', () => {
    const onChangeBlock = renderEdit({ '@type': 'slateTable' });
    fireEvent.click(screen.getByText('Paste from Word or Excel'));
    const box = screen.getByRole('textbox');
    const paste = (text) =>
      fireEvent.paste(box, {
        clipboardData: {
          getData: (type) => (type === 'text/plain' ? text : ''),
        },
      });
    paste('no table');
    expect(screen.getByRole('alert')).toBeInTheDocument();
    paste('A\tB\n1\t2');
    expect(onChangeBlock.mock.calls[0][1].table.rows).toHaveLength(2);
  });

  it('asks before pasting over a table', () => {
    const onChangeBlock = renderEdit(makeData());
    fireEvent.click(screen.getByText('Paste a new version'));
    fireEvent.paste(screen.getByRole('textbox'), {
      clipboardData: {
        getData: (type) => (type === 'text/plain' ? 'L\tSkills\n1\t2' : ''),
      },
    });
    expect(onChangeBlock).not.toHaveBeenCalled();
    expect(screen.getByText('Keep the table I have')).toHaveFocus();
    fireEvent.click(screen.getByText('Replace the table'));
    const [, data] = onChangeBlock.mock.calls[0];
    expect(Object.values(data.juiziTable.columns)[0].group).toBe('Domains');
    expect(screen.getByText(/aren't in the new table.*Context/)).toBeVisible();
  });

  it('shows the preview when the style changes', () => {
    const onChangeBlock = renderEdit(makeData());
    fireEvent.click(screen.getByText('no change'));
    expect(onChangeBlock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('choose cards'));
    expect(onChangeBlock.mock.calls[0][1].juiziTable).toMatchObject({
      displayMode: 'cards-side',
      columnTitles: 'above',
    });
    expect(screen.getByText('Preview')).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('schema', () => {
  it('keeps settings through the form', () => {
    const data = makeData({ stripes: true });
    expect(fromFormData(toFormData(data))).toEqual(data);
  });

  it('names a panel after each column and hides what a style ignores', () => {
    const panels = (settings) =>
      tableSchema({ data: makeData(settings) }).fieldsets;
    expect(panels().map(({ title }) => title)).toEqual([
      'Default',
      'Column: Level',
      'Column: Skills',
      'Column: Context',
      'Colours',
      'Background & spacing',
    ]);
    expect(panels()[4].fields).toEqual(['headerColor', 'stripes']);
    expect(panels({ displayMode: 'cards-top' })[1].fields).toHaveLength(1);
    expect(panels({ displayMode: 'cards-side' })[0].fields).toContain(
      'columnTitles',
    );
  });
});
