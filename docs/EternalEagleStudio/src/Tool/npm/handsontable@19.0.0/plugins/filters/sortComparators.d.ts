/**
 * Returns a comparator function for sorting `intl-date` cell type values.
 * Source data for `intl-date` is always ISO 8601 ("YYYY-MM-DD").
 * Empty strings sort before valid dates; non-ISO strings sort after valid dates.
 *
 * @returns {Function}
 */
export declare function createISODateSortComparator(): (a: unknown, b: unknown) => number;
/**
 * Returns a comparator for sorting `intl-datetime` cell values chronologically.
 *
 * @returns {Function}
 */
export declare function createISODateTimeSortComparator(): (a: unknown, b: unknown) => number;
/**
 * Returns the comparator that orders a column's "Filter by value" list, or `undefined` if the
 * default order of `unifyColumnValues` applies.
 *
 * Resolution order:
 * 1. `meta.filterValueComparator`, when it is a function – the user's own order for that column.
 * 2. The cell-type comparator (`date`, `intl-date`, `intl-datetime`).
 * 3. `undefined` (default comparator).
 *
 * The comparator only ORDERS the list. `unifyColumnValues` dedupes the values before sorting, so
 * no comparator can add or drop a value, and the filter's result never depends on it.
 *
 * @param {*} meta The cell meta object for the column. Anything that is not an object is treated
 * as "no comparator", so callers may pass a loosely typed data-map entry.
 * @returns {Function|undefined}
 */
export declare function getSortComparatorForMeta(meta: unknown): ((a: unknown, b: unknown) => number) | undefined;
