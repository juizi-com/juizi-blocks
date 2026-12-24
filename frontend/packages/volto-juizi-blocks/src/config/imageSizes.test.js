import { withSharpSideImages } from './imageSizes';
import { hasVLT } from './vlt';

jest.mock('./vlt', () => ({ hasVLT: jest.fn() }));

describe('Picture sizes', () => {
  const image = () => {
    const block = { getSizes: () => 'volto' };
    withSharpSideImages(block);
    return block;
  };

  it('are as wide as the theme draws pictures beside text', () => {
    hasVLT.mockReturnValue(true);
    const { getSizes } = image();
    expect(getSizes({ align: 'left', size: 'm' })).toContain('50vw');
    expect(getSizes({ align: 'right', size: 's' })).toContain('25vw');
    expect(getSizes({ align: 'center', size: 'm' })).toBe('volto');
  });

  it("are Volto's own without the theme", () => {
    hasVLT.mockReturnValue(false);
    expect(image().getSizes({ align: 'left', size: 'm' })).toBe('volto');
    expect(() => withSharpSideImages(undefined)).not.toThrow();
  });
});
