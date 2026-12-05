/**
 * The most rows that may differ from the rows of the previous dataset by reference and still be accepted for
 * the values they hold. An immutable update copies the rows it changes, a few at a time, so a bound keeps the
 * value compare to a fixed number of cells. A dataset whose rows were all copied (`rows.map(row => ({ ...row }))`)
 * is another dataset, and ends the walk here instead of reading every cell on every render.
 */
export declare const MAX_COPIED_ROWS = 1000;
/**
 * Copies the row references of a dataset array. A dataset that is not an array (a collection with `push` and
 * `splice`) has no rows to keep.
 *
 * @param {Array|undefined|null} rows The dataset array.
 * @returns {Array|null}
 */
export declare function copyRows(rows: unknown[] | null | undefined): unknown[] | null;
/**
 * Tells whether a dataset holds the rows another one holds, in the same order: the same array, a copy of it
 * (`data.slice()`, `[...data]`), or, with `byValue`, an array whose rows hold the same values as the rows
 * they stand for (an immutable row update that copied the edited row). The grid writes into the rows of its
 * array in place, so the rows of the previous array hold what the grid shows now.
 *
 * Rows are compared by reference first, and the values of a row only when its reference differs and `byValue`
 * is set, for at most `MAX_COPIED_ROWS` rows. The first difference ends the walk.
 *
 * @param {Array|null} previous The rows the history was recorded on.
 * @param {Array} next The rows an `updateData()` call brings.
 * @param {boolean} [byValue] `true` to also accept a row that is another object with the same values.
 * @returns {boolean}
 */
export declare function hasSameRows(previous: unknown[] | null, next: unknown[], byValue?: boolean): boolean;
