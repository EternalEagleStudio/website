"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get COLUMN_DATA_TYPE () {
        return COLUMN_DATA_TYPE;
    },
    get compareFunctionFactory () {
        return compareFunctionFactory;
    }
});
const _mixed = require("../../../helpers/mixed");
const _sortService = require("../sortService");
const _string = require("../../../helpers/string");
const _preparedComparator = require("../sortService/preparedComparator");
/**
 * Normalizes a cell value for comparison by converting booleans to numbers and strings to lowercase.
 *
 * Lowercased strings are memoized in the provided cache. The compare function is created once per
 * sort run, so each distinct string pays the locale-aware lowercasing once instead of on every
 * comparison (~2*log(n) times per row in a sort).
 *
 * @param {unknown} value The value to normalize.
 * @param {string | undefined} locale The locale to use for string lowercasing.
 * @param {Map} lowerCaseCache Per-sort-run cache mapping original strings to lowercased ones.
 * @returns {unknown} The normalized value.
 */ function normalizeValue(value, locale, lowerCaseCache) {
    if (typeof value === 'boolean') {
        return Number(value);
    }
    if (typeof value === 'string') {
        let lowerCasedValue = lowerCaseCache.get(value);
        if (lowerCasedValue === undefined) {
            lowerCasedValue = (0, _string.localeLowerCase)(value, locale);
            lowerCaseCache.set(value, lowerCasedValue);
        }
        return lowerCasedValue;
    }
    return value;
}
/**
 * Compares two non-empty values, handling NaN and numeric coercion.
 *
 * @param {unknown} value The first value.
 * @param {unknown} nextValue The second value.
 * @param {string} sortOrder The sort order (`asc` or `desc`).
 * @returns {number} The comparison result.
 */ function compareNonEmptyValues(value, nextValue, sortOrder) {
    const valueIsNaN = isNaN(value);
    const nextValueIsNaN = isNaN(nextValue);
    if (valueIsNaN && !nextValueIsNaN) {
        return sortOrder === 'asc' ? _sortService.FIRST_AFTER_SECOND : _sortService.FIRST_BEFORE_SECOND;
    }
    if (!valueIsNaN && nextValueIsNaN) {
        return sortOrder === 'asc' ? _sortService.FIRST_BEFORE_SECOND : _sortService.FIRST_AFTER_SECOND;
    }
    let comparableValue = value;
    let comparableNextValue = nextValue;
    if (!valueIsNaN && !nextValueIsNaN) {
        comparableValue = parseFloat(String(value));
        comparableNextValue = parseFloat(String(nextValue));
    }
    const a = comparableValue;
    const b = comparableNextValue;
    if (a < b) {
        return sortOrder === 'asc' ? _sortService.FIRST_BEFORE_SECOND : _sortService.FIRST_AFTER_SECOND;
    }
    if (a > b) {
        return sortOrder === 'asc' ? _sortService.FIRST_AFTER_SECOND : _sortService.FIRST_BEFORE_SECOND;
    }
    return _sortService.DO_NOT_SWAP;
}
function compareFunctionFactory(sortOrder, columnMeta, columnPluginSettings) {
    const locale = columnMeta.locale;
    const lowerCaseCache = new Map();
    const compareFunction = function(value, nextValue) {
        const { sortEmptyCells } = columnPluginSettings;
        const normalizedValue = normalizeValue(value, locale, lowerCaseCache);
        const normalizedNextValue = normalizeValue(nextValue, locale, lowerCaseCache);
        if (normalizedValue === normalizedNextValue) {
            return _sortService.DO_NOT_SWAP;
        }
        if ((0, _mixed.isEmpty)(normalizedValue)) {
            if ((0, _mixed.isEmpty)(normalizedNextValue)) {
                return _sortService.DO_NOT_SWAP;
            }
            // Just fist value is empty and `sortEmptyCells` option was set
            if (sortEmptyCells) {
                return sortOrder === 'asc' ? _sortService.FIRST_BEFORE_SECOND : _sortService.FIRST_AFTER_SECOND;
            }
            return _sortService.FIRST_AFTER_SECOND;
        }
        if ((0, _mixed.isEmpty)(normalizedNextValue)) {
            // Just second value is empty and `sortEmptyCells` option was set
            if (sortEmptyCells) {
                return sortOrder === 'asc' ? _sortService.FIRST_AFTER_SECOND : _sortService.FIRST_BEFORE_SECOND;
            }
            return _sortService.FIRST_BEFORE_SECOND;
        }
        return compareNonEmptyValues(normalizedValue, normalizedNextValue, sortOrder);
    };
    /**
   * Extracts every row's comparison key in one pass over the sorted column.
   *
   * The per-run lowercase cache the pairwise path needs is deliberately not used here: this loop
   * lowercases each row exactly once, so a memo would only add a `Map` lookup per row plus a
   * row-sized `Map` held alive for the whole sort.
   *
   * @param {Array} rows The rows being sorted, each one a `[rowIndex, ...values]` array.
   * @param {number} valueIndex The slot this column's value sits at inside a row array.
   * @returns {object} The columnar key store.
   */ compareFunction.prepare = function(rows, valueIndex) {
        const rowCount = rows.length;
        // The tuple path hands over rows, so the column is read out first and the one extraction loop
        // below serves both paths. One value-sized array next to the tuples the caller already built.
        const values = new Array(rowCount);
        for(let row = 0; row < rowCount; row++){
            values[row] = rows[row][valueIndex];
        }
        return compareFunction.prepareValues(values);
    };
    /**
   * Extracts every row's comparison key in one pass over the column's values.
   *
   * @param {Array} values The column's cell values, indexed by position.
   * @returns {object} The columnar key store.
   */ compareFunction.prepareValues = function(values) {
        const rowCount = values.length;
        const normalizedValues = new Array(rowCount);
        const emptyFlags = new Uint8Array(rowCount);
        const notANumberFlags = new Uint8Array(rowCount);
        const numbers = new Float64Array(rowCount);
        for(let row = 0; row < rowCount; row++){
            const value = values[row];
            let normalizedValue = value;
            if (typeof value === 'boolean') {
                normalizedValue = Number(value);
            } else if (typeof value === 'string') {
                normalizedValue = (0, _string.localeLowerCase)(value, locale);
            }
            normalizedValues[row] = normalizedValue;
            // An empty value never reaches the numeric branch, so its number and NaN flag are never
            // read — and skipping them keeps `isNaN` off values the pairwise path never coerces either.
            if ((0, _mixed.isEmpty)(normalizedValue)) {
                emptyFlags[row] = 1;
            } else if (isNaN(normalizedValue)) {
                notANumberFlags[row] = 1;
            } else {
                numbers[row] = parseFloat(String(normalizedValue));
            }
        }
        return {
            normalizedValues,
            emptyFlags,
            notANumberFlags,
            numbers
        };
    };
    /**
   * Compares two rows by their extracted keys. Every branch mirrors the pairwise path above, so
   * the sort order is identical.
   *
   * @param {object} keys The key store returned by `prepare()`.
   * @param {number} index The first row's position in the prepared rows.
   * @param {number} nextIndex The second row's position in the prepared rows.
   * @returns {number} The comparison result.
   */ compareFunction.compare = function(keys, index, nextIndex) {
        const { normalizedValues, emptyFlags, notANumberFlags, numbers } = keys;
        const normalizedValue = normalizedValues[index];
        const normalizedNextValue = normalizedValues[nextIndex];
        if (normalizedValue === normalizedNextValue) {
            return _sortService.DO_NOT_SWAP;
        }
        // Read per comparison, not hoisted: `sortEmptyCells` is an inherited column property and the
        // pairwise path above reads it the same way.
        const { sortEmptyCells } = columnPluginSettings;
        if (emptyFlags[index] === 1) {
            if (emptyFlags[nextIndex] === 1) {
                return _sortService.DO_NOT_SWAP;
            }
            if (sortEmptyCells) {
                return sortOrder === 'asc' ? _sortService.FIRST_BEFORE_SECOND : _sortService.FIRST_AFTER_SECOND;
            }
            return _sortService.FIRST_AFTER_SECOND;
        }
        if (emptyFlags[nextIndex] === 1) {
            if (sortEmptyCells) {
                return sortOrder === 'asc' ? _sortService.FIRST_AFTER_SECOND : _sortService.FIRST_BEFORE_SECOND;
            }
            return _sortService.FIRST_BEFORE_SECOND;
        }
        const valueIsNaN = notANumberFlags[index] === 1;
        const nextValueIsNaN = notANumberFlags[nextIndex] === 1;
        if (valueIsNaN && !nextValueIsNaN) {
            return sortOrder === 'asc' ? _sortService.FIRST_AFTER_SECOND : _sortService.FIRST_BEFORE_SECOND;
        }
        if (!valueIsNaN && nextValueIsNaN) {
            return sortOrder === 'asc' ? _sortService.FIRST_BEFORE_SECOND : _sortService.FIRST_AFTER_SECOND;
        }
        // Both operands took the same branch, so either both coerce to a number or neither does —
        // exactly the pair-dependent decision `compareNonEmptyValues()` makes.
        const a = valueIsNaN ? normalizedValue : numbers[index];
        const b = valueIsNaN ? normalizedNextValue : numbers[nextIndex];
        if (a < b) {
            return sortOrder === 'asc' ? _sortService.FIRST_BEFORE_SECOND : _sortService.FIRST_AFTER_SECOND;
        }
        if (a > b) {
            return sortOrder === 'asc' ? _sortService.FIRST_AFTER_SECOND : _sortService.FIRST_BEFORE_SECOND;
        }
        return _sortService.DO_NOT_SWAP;
    };
    return (0, _preparedComparator.markPreparedCompareFn)(compareFunction);
}
const COLUMN_DATA_TYPE = 'default';
