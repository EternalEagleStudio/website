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
const _registry = require("../columnSorting/sortService/registry");
const _engine = require("../columnSorting/sortService/engine");
const _preparedComparator = require("../columnSorting/sortService/preparedComparator");
/**
 * Creates the compare function for a single sorted column. Resolved once per sort run — the
 * factory result is reused for every comparison, so any per-run caching inside the returned
 * compare function (e.g. normalized-value memoization) stays effective.
 *
 * @param {string} sortingOrder Sort order (`asc` for ascending, `desc` for descending).
 * @param {object} columnMeta Column meta object.
 * @returns {Function} The compare function.
 */ function createColumnCompareFunction(sortingOrder, columnMeta) {
    const pluginSettings = columnMeta.multiColumnSorting;
    const compareFunctionFactory = pluginSettings.compareFunctionFactory ? pluginSettings.compareFunctionFactory : (0, _registry.getCompareFunctionFactory)(columnMeta.type);
    return compareFunctionFactory(sortingOrder, columnMeta, pluginSettings);
}
function rootComparator(sortingOrders, columnMetas) {
    // One compare function per sorted column, created once per sort run, not once per comparison.
    // Re-invoking the factories inside the comparator would allocate fresh closures ~n*log(n) times
    // and defeat the per-run value caches the built-in compare functions rely on.
    const compareFunctions = columnMetas.map((columnMeta, column)=>createColumnCompareFunction(sortingOrders[column], columnMeta));
    // The comparator handed back is the raw, per-comparison one. `withPreparedKeys` only adds the
    // `prepare`/`cleanup` seam next to it, which `sortService/engine.ts` uses when at least one
    // compare function extracts its keys in one pass; calling the comparator directly keeps working.
    return (0, _preparedComparator.withPreparedKeys)((rowIndexWithValues, nextRowIndexWithValues)=>{
        // We sort array of arrays. Single array is in form [rowIndex, ...values],
        // so the value of sorted column N is stored at index N + 1. Columns after the first act as
        // tie-breakers: they are consulted only while the previous columns compare as equal.
        for(let column = 0; column < compareFunctions.length; column += 1){
            const compareResult = compareFunctions[column](rowIndexWithValues[column + 1], nextRowIndexWithValues[column + 1]);
            if (compareResult !== _engine.DO_NOT_SWAP) {
                return compareResult;
            }
        }
        return _engine.DO_NOT_SWAP;
    }, compareFunctions);
}
function positionComparator(sortingOrders, columnMetas, columnValues) {
    const compareFunctions = columnMetas.map((columnMeta, column)=>createColumnCompareFunction(sortingOrders[column], columnMeta));
    const columnCount = compareFunctions.length;
    // Resolved per column, exactly as `withPreparedKeys()` resolves it on the tuple path: a column
    // whose compare function extracts its keys in one pass reads them by position, a column with a
    // user-supplied compare function keeps the pairwise path, in the same sort. A position already
    // *is* the row's index into a key store, so no row decoration is involved.
    const keyStores = [];
    const keyCompareFns = [];
    for(let column = 0; column < columnCount; column += 1){
        const compareFunction = compareFunctions[column];
        if ((0, _preparedComparator.isPreparedCompareFn)(compareFunction)) {
            keyStores.push(compareFunction.prepareValues(columnValues[column]));
            keyCompareFns.push(compareFunction.compare);
        } else {
            keyStores.push(null);
            keyCompareFns.push(null);
        }
    }
    return function(position, nextPosition) {
        for(let column = 0; column < columnCount; column += 1){
            const keyCompareFn = keyCompareFns[column];
            let compareResult;
            if (keyCompareFn === null) {
                const values = columnValues[column];
                compareResult = compareFunctions[column](values[position], values[nextPosition]);
            } else {
                compareResult = keyCompareFn(keyStores[column], position, nextPosition);
            }
            if (compareResult !== _engine.DO_NOT_SWAP) {
                return compareResult;
            }
        }
        return _engine.DO_NOT_SWAP;
    };
}
