import type { PreparedCompareFn } from '../sortService/preparedComparator';
/**
 * The comparison keys of one sorted column, stored column by column rather than as one record per
 * row. Three parallel arrays retain about half of what a per-row record shape costs, and the two
 * flag arrays plus the number array are dense typed arrays, so nothing here is a pointer except
 * the normalized values themselves.
 */
interface DefaultSortKeys {
    /**
     * The normalized value of every row: booleans as numbers, strings lowercased, everything else
     * untouched. Read for the identity short-circuit and for comparing two non-numeric values.
     */
    normalizedValues: unknown[];
    /**
     * `1` when the normalized value is `null`, `undefined` or an empty string.
     */
    emptyFlags: Uint8Array;
    /**
     * `1` when the normalized value does not coerce to a number. Meaningless for an empty row,
     * which never reaches the numeric branch.
     */
    notANumberFlags: Uint8Array;
    /**
     * `parseFloat(String(normalizedValue))`, filled only for a row that coerces to a number.
     */
    numbers: Float64Array;
}
/**
 * Default sorting compare function factory. Method get as parameters `sortOrder` and `columnMeta` and return compare function.
 *
 * The returned compare function is callable with two raw cell values, exactly as before. It also
 * carries the `prepare`/`compare` seam, so the sort engine can extract every row's comparison key
 * once instead of re-normalizing both operands of every comparison.
 *
 * @param {string} sortOrder Sort order (`asc` for ascending, `desc` for descending).
 * @param {object} columnMeta Column meta object.
 * @param {object} columnPluginSettings Plugin settings for the column.
 * @returns {Function} The compare function.
 */
export declare function compareFunctionFactory(sortOrder: string, columnMeta: Record<string, unknown>, columnPluginSettings: Record<string, unknown>): PreparedCompareFn<DefaultSortKeys>;
export declare const COLUMN_DATA_TYPE = "default";
export {};
