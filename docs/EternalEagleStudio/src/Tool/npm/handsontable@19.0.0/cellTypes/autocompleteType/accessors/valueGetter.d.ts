import type { CellProperties } from '../../../settings';
/**
 * Defines the value being displayed in an autocomplete-typed cells.
 *
 * A key/value entry displays its `value` half. When that half is an object, the cell's
 * `sourceLabel` option derives the label from it; the stored entry itself is left untouched.
 *
 * @param {*} value The value to be displayed.
 * @param {number} [row] The visual row index.
 * @param {number} [column] The visual column index.
 * @param {object} [cellMeta] The cell meta object, which carries `sourceLabel`.
 * @returns {*} The final value of the cell.
 */
export declare function valueGetter(value: unknown, row?: number, column?: number, cellMeta?: Pick<CellProperties, 'sourceLabel'>): unknown;
