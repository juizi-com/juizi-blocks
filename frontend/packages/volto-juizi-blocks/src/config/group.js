/** Block chooser group holding every Juizi block (and, through the block
 * extensions, the donation, membership sign-up and Buy blocks). Its own
 * module so the extensions can use it without loading the blocks. */
export const JUIZI_GROUP = 'juizi';

/** The three timeline blocks have a section of their own: they only make
 * sense together. */
export const TIMELINE_GROUP = 'timeline';
