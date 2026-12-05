import { parseToLocalDate, parseToLocalDateTime } from '../../helpers/dateTime.mjs';
/**
 * Returns a comparator function for sorting `intl-date` cell type values.
 * Source data for `intl-date` is always ISO 8601 ("YYYY-MM-DD").
 * Empty strings sort before valid dates; non-ISO strings sort after valid dates.
 *
 * @returns {Function}
 */ export function createISODateSortComparator() {
    return (aVal, bVal)=>{
        const a = aVal;
        const b = bVal;
        if (a === '' && b === '') {
            return 0;
        }
        if (a === '') {
            return -1;
        }
        if (b === '') {
            return 1;
        }
        const dateA = parseToLocalDate(a);
        const dateB = parseToLocalDate(b);
        if (dateA === null && dateB === null) {
            return 0;
        }
        if (dateA === null) {
            return 1;
        }
        if (dateB === null) {
            return -1;
        }
        return dateA - dateB;
    };
}
/**
 * Returns a comparator for sorting `intl-datetime` cell values chronologically.
 *
 * @returns {Function}
 */ export function createISODateTimeSortComparator() {
    return (aVal, bVal)=>{
        const a = aVal;
        const b = bVal;
        if (a === '' && b === '') {
            return 0;
        }
        if (a === '') {
            return -1;
        }
        if (b === '') {
            return 1;
        }
        const dateA = parseToLocalDateTime(a);
        const dateB = parseToLocalDateTime(b);
        if (dateA === null && dateB === null) {
            return 0;
        }
        if (dateA === null) {
            return 1;
        }
        if (dateB === null) {
            return -1;
        }
        return dateA - dateB;
    };
}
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
 */ export function getSortComparatorForMeta(meta) {
    if (meta === null || typeof meta !== 'object') {
        return undefined;
    }
    const { filterValueComparator } = meta;
    if (typeof filterValueComparator === 'function') {
        return filterValueComparator;
    }
    if (!('type' in meta)) {
        return undefined;
    }
    if (meta.type === 'date' || meta.type === 'intl-date') {
        return createISODateSortComparator();
    }
    if (meta.type === 'intl-datetime') {
        return createISODateTimeSortComparator();
    }
    return undefined;
}
