import type { ConfigType } from '@plone/registry';
import { composeSchema } from '@plone/volto/helpers/Extensions';
import { themeStylingSchema } from './vlt';
import { juiziBlocks } from '../blocks';
import { registerJuiziBlocks, registerThemedBlocks } from '../settings/runtime';
import { withEditorLanguage } from '../editorLanguage/EditorLanguage';
import { JUIZI_GROUP, TIMELINE_GROUP } from './group';
import { withSharpSideImages } from './imageSizes';
import { WITHOUT_TITLES, withLeaveOutField } from './headerButtons';
import ReorderList, {
  ITEM_POSITION,
  ItemPosition,
  REORDER_LIST,
} from '../components/Blocks/_shared/ReorderList';

/** First-Time Editor Test: no Styling tab until the first choice is made. */
const hideStylingUntilConfigured =
  (isConfigured: (data: any) => boolean) =>
  ({ schema, formData }: any) =>
    isConfigured(formData)
      ? schema
      : {
          ...schema,
          fieldsets: schema.fieldsets.filter(
            (fieldset: any) => fieldset.id !== 'styling',
          ),
        };

export { JUIZI_GROUP };

export default function install(config: ConfigType) {
  const blocksConfig = config.blocks.blocksConfig as Record<string, any>;

  // Placed right after "Most used" so the Juizi blocks come first.
  const groups = config.blocks.groupBlocksOrder || [];
  if (!groups.some((group) => group.id === JUIZI_GROUP)) {
    const mostUsed = groups.findIndex((group) => group.id === 'mostUsed');
    groups.splice(
      mostUsed + 1,
      0,
      { id: JUIZI_GROUP, title: 'Juizi' },
      { id: TIMELINE_GROUP, title: 'Timeline' },
    );
    config.blocks.groupBlocksOrder = groups;
  }

  // Lists the blocks' editors can put in order by keyboard, not only by
  // dragging (_shared/ReorderList.jsx).
  config.widgets = config.widgets || ({} as any);
  config.widgets.widget = {
    ...config.widgets.widget,
    [REORDER_LIST]: ReorderList,
    [ITEM_POSITION]: ItemPosition,
  } as any;

  juiziBlocks.forEach((definition) => {
    const {
      schemaEnhancer,
      usesColors,
      usesThemes,
      isConfigured,
      widgets,
      ...block
    } = definition;
    // Sidebar widgets a block's schema uses (Data visualisation's picker).
    if (widgets) {
      config.widgets = config.widgets || ({} as any);
      config.widgets.widget = { ...config.widgets.widget, ...widgets };
    }
    // The block's own enhancer runs last so it has the final say.
    const enhancers = [
      usesThemes ? themeStylingSchema : undefined,
      schemaEnhancer,
      isConfigured ? hideStylingUntilConfigured(isConfigured) : undefined,
    ].filter(Boolean);
    // "Leave out of the page header's buttons" (config/headerButtons.js)
    const leaveOut = !!block.juiziSchema && !WITHOUT_TITLES.includes(block.id);
    blocksConfig[block.id] = {
      security: { addPermission: [], view: [] },
      group: JUIZI_GROUP,
      // Juizi blocks live in their own group, not in "Most used" (a fixed
      // list in Volto, not based on what editors actually use).
      mostUsed: false,
      ...block,
      ...(leaveOut
        ? { juiziSchema: withLeaveOutField(block.juiziSchema) }
        : {}),
      // The dashboard's "Editing language" (editorLanguage/)
      edit: withEditorLanguage(block.edit),
      schemaEnhancer: enhancers.length
        ? composeSchema(...enhancers)
        : undefined,
    };
  });

  withSharpSideImages(blocksConfig.image);

  registerJuiziBlocks(juiziBlocks.map((block) => block.id));
  registerThemedBlocks(
    juiziBlocks.filter((block) => block.usesThemes).map((block) => block.id),
  );

  return config;
}
