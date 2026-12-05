/**
 * Maps an index of one axis of a sheet to another index of the same axis.
 */
export type IndexMap = (index: number) => number;
/**
 * Rewrites the references a formula makes to cells of one sheet, the cells of its own sheet when they name no
 * sheet: each row and column index goes through the maps, absolute or relative alike, as a row or column move
 * moves every reference to the cells it moves. References to other sheets, strings, error literals, and
 * function names are left as they are. A range has both ends rewritten; a column range (`A:C`) and a row range
 * (`1:3`) have their columns or rows rewritten.
 *
 * @param {string} formula The formula text, starting with `=`.
 * @param {Function} isOwnSheet Tells whether a sheet name a reference carries is the formula's own sheet.
 * @param {Function} mapRow Maps a row index of the formula's sheet.
 * @param {Function} mapColumn Maps a column index of the formula's sheet.
 * @returns {string}
 */
export declare function remapOwnSheetReferences(formula: string, isOwnSheet: (name: string) => boolean, mapRow: IndexMap, mapColumn: IndexMap): string;
