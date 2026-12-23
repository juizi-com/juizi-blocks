/**
 * Juizi additions to Volto's own table block (`slateTable`): a start screen,
 * pasting from Word and Excel, two card layouts, column explanations and
 * headings, colours and padding. Volto's view and edit are wrapped in the
 * block config, no files are shadowed, and which one shows is decided when
 * it renders, so it doesn't matter whether Volto Light Theme (which replaces
 * the block's schemaEnhancer) loads before or after. See README.md.
 *
 * Nothing changes until juizi.blocks is installed on the site, or while
 * "Juizi options for tables" is switched off in the dashboard.
 */
import React from 'react';
import { isExtensionOn, registerBlockExtension } from '../../settings/runtime';
import { withEditorLanguage } from '../../editorLanguage/EditorLanguage';
import { JUIZI_GROUP } from '../../config/group';
import { BLOCK_ID, EXTENSION_ID, getSettings } from './model';
import TableView from './View';
import TableEdit from './Edit';
import messages from './messages';

export default function installTableExtension(config) {
  const table = config.blocks?.blocksConfig?.[BLOCK_ID];
  if (!table || table.view?.juiziTable) return config;
  const { view: BaseView, edit: BaseEdit } = table;

  const View = (props) =>
    isExtensionOn(EXTENSION_ID) && getSettings(props.data).displayMode ? (
      <TableView {...props} />
    ) : (
      <BaseView {...props} />
    );
  View.juiziTable = true;

  const JuiziEdit = withEditorLanguage((props) => (
    <TableEdit {...props} BaseEdit={BaseEdit} />
  ));
  const Edit = (props) =>
    isExtensionOn(EXTENSION_ID) ? (
      <JuiziEdit {...props} />
    ) : (
      <BaseEdit {...props} />
    );

  table.view = View;
  table.edit = Edit;
  registerBlockExtension({
    id: EXTENSION_ID,
    blockType: BLOCK_ID,
    group: JUIZI_GROUP,
    title: messages.switchTitle,
    description: messages.switchHelp,
  });
  return config;
}
