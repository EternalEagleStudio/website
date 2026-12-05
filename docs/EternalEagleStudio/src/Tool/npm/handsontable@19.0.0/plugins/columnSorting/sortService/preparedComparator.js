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
    get isPreparedCompareFn () {
        return isPreparedCompareFn;
    },
    get isPreparingRootCompareFn () {
        return isPreparingRootCompareFn;
    },
    get markPreparedCompareFn () {
        return markPreparedCompareFn;
    },
    get withPreparedKeys () {
        return withPreparedKeys;
    }
});
const _engine = require("./engine");
/**
 * Marks a compare function that implements the seam. Module-private and never exported, so a
 * compare function that arrives from user code cannot carry it: the fast path is opted into by the
 * built-in factory alone, and the `prepare`, `prepareValues` and `compare` property names stay free
 * for anyone else to use for their own purposes.
 */ const PREPARED_COMPARE_FN = Symbol('preparedCompareFn');
/**
 * Marks a root comparator that carries the seam. A separate marker from the one above: a root
 * comparator and a compare function answer different calls, so one marker would let a compare
 * function reach `sortService/engine.ts` as if it were a root comparator.
 */ const PREPARING_ROOT_COMPARATOR = Symbol('preparingRootComparator');
function markPreparedCompareFn(compareFunction) {
    compareFunction[PREPARED_COMPARE_FN] = true;
    return compareFunction;
}
function isPreparedCompareFn(compareFunction) {
    return compareFunction?.[PREPARED_COMPARE_FN] === true;
}
function isPreparingRootCompareFn(comparator) {
    return comparator?.[PREPARING_ROOT_COMPARATOR] === true;
}
function withPreparedKeys(rootCompareFn, compareFunctions) {
    if (!compareFunctions.some(isPreparedCompareFn)) {
        return rootCompareFn;
    }
    const columnCount = compareFunctions.length;
    const preparingRootCompareFn = rootCompareFn;
    preparingRootCompareFn.prepare = (rows)=>{
        const rowCount = rows.length;
        if (rowCount === 0) {
            return null;
        }
        // Every row the gather loop emits has the same length, so one slot index serves them all.
        const keySlot = rows[0].length;
        const keyStores = [];
        const keyCompareFns = [];
        for(let column = 0; column < columnCount; column++){
            const compareFunction = compareFunctions[column];
            if (isPreparedCompareFn(compareFunction)) {
                keyStores.push(compareFunction.prepare(rows, column + 1));
                keyCompareFns.push(compareFunction.compare);
            } else {
                keyStores.push(null);
                keyCompareFns.push(null);
            }
        }
        for(let row = 0; row < rowCount; row++){
            rows[row].push(row);
        }
        return function(row, nextRow) {
            const index = row[keySlot];
            const nextIndex = nextRow[keySlot];
            for(let column = 0; column < columnCount; column++){
                const keyCompareFn = keyCompareFns[column];
                const compareResult = keyCompareFn === null ? compareFunctions[column](row[column + 1], nextRow[column + 1]) : keyCompareFn(keyStores[column], index, nextIndex);
                if (compareResult !== _engine.DO_NOT_SWAP) {
                    return compareResult;
                }
            }
            return _engine.DO_NOT_SWAP;
        };
    };
    preparingRootCompareFn.cleanup = (rows)=>{
        for(let row = 0; row < rows.length; row++){
            rows[row].pop();
        }
    };
    preparingRootCompareFn[PREPARING_ROOT_COMPARATOR] = true;
    return preparingRootCompareFn;
}
