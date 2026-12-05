/**
 * Sort comparator handled by conventional sort algorithm.
 *
 * @param {Array} sortingOrders Sort orders (`asc` for ascending, `desc` for descending).
 * @param {Array} columnMetas Column meta objects.
 * @returns {Function}
 */
export declare function rootComparator(sortingOrders: string[], columnMetas: Record<string, unknown>[]): (row: unknown[], nextRow: unknown[]) => number;
/**
 * Sort comparator over parallel value arrays - the equivalent of `rootComparator()` for the sort of
 * a plain positions array.
 *
 * `sortByPresetSortStates()` takes this path when the root comparator registered under the plugin's
 * key is still the built-in one, so it must stay behaviorally identical to `rootComparator()`: one
 * compare function per sorted column, created once per sort run, and the same tie-break walk. The
 * k-th column's values live in `columnValues[k]` instead of at index `k + 1` of each tuple.
 *
 * @param {Array} sortingOrders Sort orders (`asc` for ascending, `desc` for descending).
 * @param {Array} columnMetas Column meta objects.
 * @param {Array} columnValues One array of cell values per sorted column, indexed by position.
 * @returns {Function}
 */
export declare function positionComparator(sortingOrders: string[], columnMetas: Record<string, unknown>[], columnValues: unknown[][]): (position: number, nextPosition: number) => number;
