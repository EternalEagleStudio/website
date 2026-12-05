import type { AsyncValueProp } from './types';
/**
 * One value to write: a row (visual or physical, by the write path), a column property, and the value.
 */
export type Change = [number, AsyncValueProp, unknown];
/**
 * Turns a rejection reason into the message shown on the cell.
 *
 * @param {*} error The rejection reason.
 * @returns {string}
 */
export declare function toErrorMessage(error: unknown): string;
/**
 * Tells whether a value is a column property the plugin can address.
 *
 * @param {*} prop The value.
 * @returns {boolean}
 */
export declare function isProp(prop: unknown): prop is AsyncValueProp;
/**
 * Builds the key that names a cell within one write: its row and column property.
 *
 * @param {number} row The row of the change.
 * @param {string|number} prop The column property of the change.
 * @returns {string}
 */
export declare function getChangeKey(row: number, prop: AsyncValueProp): string;
/**
 * Tells whether a value is array-like: an array, or an object with a non-negative integer `length`.
 *
 * @param {*} value The value.
 * @returns {boolean}
 */
export declare function isArrayLike(value: unknown): value is ArrayLike<unknown>;
