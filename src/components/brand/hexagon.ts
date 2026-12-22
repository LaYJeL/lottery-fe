/** Pointed hexagon in a 48 × 48 box: the shape of the level medals, the brand mark, icon tiles and the streak days. */
export const HEXAGON_PATH = 'M24 2 43 13v22L24 46 5 35V13Z';

/** An upward chevron in the same box, `top` px from the top. */
export const chevronPath = (top: number) => `m16 ${top + 6} 8-6 8 6`;
