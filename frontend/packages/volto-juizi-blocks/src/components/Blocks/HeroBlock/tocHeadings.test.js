import {
  LEFT_OUT_MARKER,
  isSectionHeading,
  sectionPreheader,
  tocContainer,
} from './tocHeadings';

const page = (html) => {
  document.body.innerHTML = html;
  return (text) =>
    Array.from(document.querySelectorAll('h2, h3')).find(
      (h) => h.textContent.trim() === text,
    );
};

describe('Hero TOC: which headings count', () => {
  it('counts typed headings (VLT renders text blocks without a wrapper)', () => {
    const h = page(
      `<h2>About</h2><div class="block slate"><h3>Goals</h3></div>`,
    );
    expect(isSectionHeading(h('About'))).toBe(true);
    expect(isSectionHeading(h('Goals'))).toBe(true);
  });

  it('counts a carousel title but not its slides (a news carousel)', () => {
    const h = page(`
      <div class="block emblaCarousel">
        <h2 class="embla__title">Latest news</h2>
        <div class="embla__container">
          <div class="embla__slide"><h3>Budget vote</h3></div>
          <div class="embla__slide"><h3>New report</h3></div>
        </div>
      </div>`);
    expect(isSectionHeading(h('Latest news'))).toBe(true);
    expect(isSectionHeading(h('Budget vote'))).toBe(false);
    expect(isSectionHeading(h('New report'))).toBe(false);
  });

  it('skips the first slide when the carousel has no title', () => {
    const h = page(`
      <div class="block emblaCarousel"><div class="embla__container">
        <div class="embla__slide"><h3>Budget vote</h3></div>
        <div class="embla__slide"><h3>New report</h3></div>
      </div></div>`);
    expect(isSectionHeading(h('Budget vote'))).toBe(false);
  });

  it('counts only the headline of listing, search and teaser blocks', () => {
    const h = page(`
      <div class="block listing"><h2 class="headline">News</h2>
        <div class="listing-item"><h2>One story</h2></div></div>
      <div class="block teaser"><h2>A teased page</h2></div>`);
    expect(isSectionHeading(h('News'))).toBe(true);
    expect(isSectionHeading(h('One story'))).toBe(false);
    expect(isSectionHeading(h('A teased page'))).toBe(false);
  });

  it('skips cards, list entries and later headings inside a block', () => {
    const h = page(`
      <div class="block contentRow"><h2 class="content-row__heading">Services</h2>
        <div class="content-row-item"><h3>Research</h3></div>
        <div class="content-row-item"><h3>Training</h3></div></div>
      <div class="block juiziMap"><h3>All places</h3><ul><li><h3>Kuruman</h3></li></ul></div>
      <div class="block callout"><h2>Note</h2><h3>Inside the note</h3></div>`);
    expect(isSectionHeading(h('Services'))).toBe(true);
    expect(isSectionHeading(h('Research'))).toBe(false);
    expect(isSectionHeading(h('Kuruman'))).toBe(false);
    expect(isSectionHeading(h('Note'))).toBe(true);
    expect(isSectionHeading(h('Inside the note'))).toBe(false);
  });

  it('skips hidden and opted-out headings', () => {
    const h = page(`
      <div class="block slate"><div aria-hidden="true"><h2>Collapsed</h2></div></div>
      <div class="block juiziMap"><h3 data-no-toc>All places</h3></div>`);
    expect(isSectionHeading(h('Collapsed'))).toBe(false);
    expect(isSectionHeading(h('All places'))).toBe(false);
  });

  it('counts text headings nested in a grid column', () => {
    const h = page(`
      <div class="block gridBlock"><div class="column"><div class="block slate"><h2>Left</h2></div></div>
      <div class="column"><div class="block slate"><h2>Right</h2></div></div></div>`);
    expect(isSectionHeading(h('Left'))).toBe(true);
    expect(isSectionHeading(h('Right'))).toBe(true);
  });
});

describe('Hero TOC: where it looks', () => {
  const sectionHeadings = (el) =>
    Array.from(el.querySelectorAll('h2'))
      .filter(isSectionHeading)
      .map((h) => h.textContent.trim());
  const hasOther = (el) => sectionHeadings(el).length > 0;

  it('searches the whole page in view mode, across VLT background groups (a long page with several bands)', () => {
    document.body.innerHTML = `
      <main><div id="page-document">
        <div class="blocks-group-wrapper default">
          <div class="block juiziHero"><div id="hero"></div></div>
          <div class="block emblaCarousel"><h2 class="embla__title">Our associates</h2></div>
        </div>
        <div class="blocks-group-wrapper lightgrey"><h2>Nominations</h2></div>
        <div class="blocks-group-wrapper default"><h2>Contact us</h2></div>
      </div></main>`;
    const container = tocContainer(document.getElementById('hero'), hasOther);
    expect(container.id).toBe('page-document');
    expect(sectionHeadings(container)).toEqual([
      'Our associates',
      'Nominations',
      'Contact us',
    ]);
  });

  it('searches the whole edit form', () => {
    document.body.innerHTML = `
      <div id="page-edit"><div class="blocks-form">
        <div class="block juiziHero"><div id="hero"></div></div>
        <div class="block slate"><h2>Nominations</h2></div>
      </div></div>`;
    expect(tocContainer(document.getElementById('hero'), hasOther).id).toBe(
      'page-edit',
    );
  });

  it('falls back to the nearest container with another heading', () => {
    document.body.innerHTML = `
      <div id="outer"><div id="inner">
        <div id="hero"></div><h2>Section</h2>
      </div></div>`;
    expect(tocContainer(document.getElementById('hero'), hasOther).id).toBe(
      'inner',
    );
  });
});

describe('Hero TOC: left-out blocks and preheader labels', () => {
  it('skips headings in a block an editor left out, and only that block', () => {
    const h = page(`
      <div class="blocks-group-wrapper">
        <div class="block contentRow"><section><h2>Partners</h2></section><span hidden ${LEFT_OUT_MARKER}></span></div>
        <div class="block contentRow"><section><h2>Our work</h2></section></div>
      </div>`);
    expect(isSectionHeading(h('Partners'))).toBe(false);
    expect(isSectionHeading(h('Our work'))).toBe(true);
  });

  it("finds a block's own preheader, not a card's", () => {
    const h = page(`
      <div class="block contentRow">
        <div class="content-row__preheader juizi-preheader">FLN framework</div>
        <h2 class="content-row__heading">How the programme works</h2>
        <div class="content-row-item"><p class="juizi-preheader juizi-preheader--item">Card</p><h3>One</h3></div>
        <div class="content-row-item"><p class="juizi-preheader juizi-preheader--item">Card</p><h3>Two</h3></div>
      </div>`);
    expect(sectionPreheader(h('How the programme works')).textContent).toBe(
      'FLN framework',
    );
  });

  it('has no preheader for a block without one or a typed heading', () => {
    const h = page(`
      <div class="block contentRow"><h2>No label</h2></div>
      <div class="block slate"><h2>Typed</h2></div>`);
    expect(sectionPreheader(h('No label'))).toBe(null);
    expect(sectionPreheader(h('Typed'))).toBe(null);
  });

  it("doesn't take a nested block's preheader", () => {
    const h = page(`
      <div class="block columnsBlock"><h2>Outer</h2>
        <div class="block juiziHero"><div class="juizi-preheader">Inner</div><h2>Inner title</h2></div>
      </div>`);
    expect(sectionPreheader(h('Outer'))).toBe(null);
    expect(sectionPreheader(h('Inner title')).textContent).toBe('Inner');
  });
});
