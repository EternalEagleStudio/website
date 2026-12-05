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
    get positionComparator () {
        return positionComparator;
    },
    get rootComparator () {
        return rootComparator;
    }
});
const _sortService = require("./sortService");
const _preparedComparator = require("./sortService/preparedComparator");
/**
 * Creates the compare function for a single sorted column. Resolved once per sort run — the
 * factory result is reused for every comparison, so any per-run caching inside the returned
 * compare function (e.g. normalized-value memoization) stays effective.
 *
 * @param {unknown} sortingOrder Sort order (`asc` for ascending, `desc` for descending).
 * @param {unknown} columnMeta Column meta object.
 * @returns {Function} The compare function.
 */ function createColumnCompareFunction(sortingOrder, columnMeta) {
    const typedMeta = columnMeta;
    const pluginSettings = typedMeta.columnSorting;
    const compareFunctionFactory = pluginSettings?.compareFunctionFactory ? pluginSettings.compareFunctionFactory : (0, _sortService.getCompareFunctionFactory)(typedMeta.type ?? '');
    return compareFunctionFactory(sortingOrder, columnMeta, pluginSettings);
}
function rootComparator(sortingOrders, columnMetas) {
    // The compare function is created once per sort run, not once per comparison. Re-invoking the
    // factory inside the comparator would allocate a fresh closure ~n*log(n) times and defeat the
    // per-run value caches the built-in compare functions rely on.
    const compareFunction = createColumnCompareFunction(sortingOrders[0], columnMetas[0]);
    // The comparator handed back is the raw, per-comparison one. `withPreparedKeys` only adds the
    // `prepare`/`cleanup` seam next to it, which `sortService/engine.ts` uses when the compare
    // function extracts its keys in one pass; calling the comparator directly keeps working.
    return (0, _preparedComparator.withPreparedKeys)((rowIndexWithValues, nextRowIndexWithValues)=>{
        // We sort array of arrays. Single array is in form [rowIndex, ...values],
        // so the value of the only sorted column is stored at index 1.
        return compareFunction(rowIndexWithValues[1], nextRowIndexWithValues[1]);
    }, [
        compareFunction
    ]);
}
function positionComparator(sortingOrders, columnMetas, columnValues) {
    const compareFunction = createColumnCompareFunction(sortingOrders[0], columnMetas[0]);
    // The only sorted column's values. In the tuple form this is what sits at index 1 of each row.
    const values = columnValues[0];
    // The same decorate-sort-undecorate seam `sortService/engine.ts` uses on the tuple path, minus
    // the decoration: a position already *is* the row's index into the key store, so the keys are
    // extracted straight from the value array and nothing has to be appended to, or popped off, a
    // row. A user-supplied compare function never exposes the seam and keeps the pairwise path.
    if ((0, _preparedComparator.isPreparedCompareFn)(compareFunction)) {
        const keys = compareFunction.prepareValues(values);
        const compare = compareFunction.compare;
        return function(position, nextPosition) {
            return compare(keys, position, nextPosition);
        };
    }
    return function(position, nextPosition) {
        return compareFunction(values[position], values[nextPosition]);
    };
}
