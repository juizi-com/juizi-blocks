/**
 * Manual Jest mock for _shared/BlockWrapper: @kitconcept/volto-bm3-compat
 * ships TypeScript source that Volto's Jest setup doesn't transpile. Mirrors
 * the package's block model 2 markup: `<div class="block {@type}
 * {className}">`, plus the left-out marker the real one adds. Use with
 * `jest.mock('../_shared/BlockWrapper')`.
 */
import React from 'react';
import { LEAVE_OUT_FIELD } from '../../../../config/headerButtons';
import { LEFT_OUT_MARKER } from '../../HeroBlock/tocHeadings';

const BlockWrapper = ({ data, className, style, children }) => (
  <div
    className={['block', data?.['@type'], className].filter(Boolean).join(' ')}
    style={style}
  >
    {children}
    {data?.[LEAVE_OUT_FIELD] && <span hidden {...{ [LEFT_OUT_MARKER]: '' }} />}
  </div>
);

export default BlockWrapper;
