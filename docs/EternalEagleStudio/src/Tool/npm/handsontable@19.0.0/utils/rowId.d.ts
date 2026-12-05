import type { SourceRowData } from '../settings';
/**
 * A row key: a property path read from the source row, or a function that returns the id of a source row.
 */
export type RowIdKey = string | ((rowData: SourceRowData) => unknown);
/**
 * A row key, or no key.
 */
export type RowIdOption = RowIdKey | undefined | null;
/**
 * Tells whether a value can be a source row: an object or an array.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */
export declare function isSourceRowData(value: unknown): value is SourceRowData;
/**
 * Reads the id of a source row with a row key. A string key is a property of the row: its own property named
 * exactly the key first, then a dot-separated path into nested objects. A function key is called with the source
 * row.
 *
 * @param {object|Array} rowData The source row.
 * @param {string|Function|undefined|null} rowIdOption The row key.
 * @returns {*} The id, or `undefined` when there is no key, no row, or no value under the key.
 */
export declare function getRowIdFromRowData(rowData: unknown, rowIdOption: RowIdOption): unknown;
