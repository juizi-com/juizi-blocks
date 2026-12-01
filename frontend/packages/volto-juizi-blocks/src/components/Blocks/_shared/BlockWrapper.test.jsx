import React from 'react';
import { render } from '@testing-library/react';
import BlockWrapper from './BlockWrapper';
import { LEAVE_OUT_FIELD } from '../../../config/headerButtons';
import { LEFT_OUT_MARKER } from '../HeroBlock/tocHeadings';

// The package ships TypeScript source Volto's Jest setup doesn't transpile:
// stand in its block model 2 markup (see __mocks__/BlockWrapper.jsx).
jest.mock('@kitconcept/volto-bm3-compat', () => ({
  BlockWrapper: ({ data, className, children }) => (
    <div className={['block', data?.['@type'], className].join(' ')}>
      {children}
    </div>
  ),
}));

describe('BlockWrapper', () => {
  it('adds the hidden marker inside the block when it is left out', () => {
    const { container } = render(
      <BlockWrapper data={{ '@type': 'contentRow', [LEAVE_OUT_FIELD]: true }}>
        <h2>Partners</h2>
      </BlockWrapper>,
    );
    const block = container.querySelector('.block.contentRow');
    expect(block.querySelector(`:scope > [${LEFT_OUT_MARKER}]`)).not.toBe(null);
    expect(block.querySelector(`[${LEFT_OUT_MARKER}]`).hidden).toBe(true);
  });

  it('adds nothing otherwise', () => {
    const { container } = render(
      <BlockWrapper data={{ '@type': 'contentRow' }}>
        <h2>Our work</h2>
      </BlockWrapper>,
    );
    expect(container.querySelector(`[${LEFT_OUT_MARKER}]`)).toBe(null);
  });
});
