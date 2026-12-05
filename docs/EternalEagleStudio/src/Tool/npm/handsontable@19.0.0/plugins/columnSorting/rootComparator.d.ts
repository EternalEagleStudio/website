/**
 * Sort comparator handled by conventional sort algorithm.
 *
 * @param {Array} sortingOrders Sort orders (`asc` for ascending, `desc` for descending).
 * @param {Array} columnMetas Column meta objects.
 * @returns {Function}
 */
export declare function rootComparator(sortingOrders: unknown[], columnMetas: unknown[]): (row: unknown[], nextRow: unknown[]) => number;
/**
 * Sort comparator over parallel value arrays - the equivalent of `rootComparator()` for the sort of
 * a plain positions array.
 *
 * `sortByPresetSortStates()` takes this path when the root comparator registered under the plugin's
 * key is still the built-in one, so it must stay behaviorally identical to `rootComparator()`: the
 * same compare function, created once per sort run, reading the same value.
 *
 * @param {Array} sortingOrders Sort orders (`asc` for ascending, `desc` for descending).
 * @param {Array} columnMetas Column meta objects.
 * @param {Array} columnValues One array of cell values per sorted column, indexed by position.
 * @returns {Function}
 */
export declare function positionComparator(sortingOrders: unknown[], columnMetas: unknown[], columnValues: unknown[][]): (position: number, nextPosition: number) => number;
