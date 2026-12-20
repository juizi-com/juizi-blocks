/**
 * Manual mock for _shared/BlockWrapper, so the tests don't depend on
 * @kitconcept/volto-bm3-compat's markup (Volto 18's Jest setup couldn't
 * transpile its TypeScript source either). Mirrors
 * the package's block model 2 markup: `<div class="block {@type}
 * {className}">`, plus the left-out marker the real one adds. Use with
 * `vi.mock('../_shared/BlockWrapper')`.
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
