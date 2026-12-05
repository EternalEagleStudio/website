import { DO_NOT_SWAP } from './engine.mjs';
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
/**
 * Declares a compare function as implementing the decorate-sort-undecorate seam.
 *
 * Only a built-in compare function factory calls this. The marker is a module-private `Symbol`
 * rather than the presence of the three methods: `createColumnCompareFunction()` hands the
 * comparator whatever a `compareFunctionFactory` returns, so a probe on property names would let
 * user code route itself down the prepared path - silently sorting by keys that function never
 * produced.
 *
 * @param {Function} compareFunction The compare function that carries `prepare`, `prepareValues`
 *   and `compare`.
 * @returns {Function} The same compare function, marked.
 */ export function markPreparedCompareFn(compareFunction) {
    compareFunction[PREPARED_COMPARE_FN] = true;
    return compareFunction;
}
/**
 * Checks whether a compare function implements the decorate-sort-undecorate seam.
 *
 * @param {Function} compareFunction The compare function to check.
 * @returns {boolean}
 */ export function isPreparedCompareFn(compareFunction) {
    return compareFunction?.[PREPARED_COMPARE_FN] === true;
}
/**
 * Checks whether a root comparator implements the decorate-sort-undecorate seam.
 *
 * Takes `unknown` on purpose: a root comparator factory is arbitrary registered code and may
 * return anything, including nothing at all.
 *
 * @param {*} comparator The value a root comparator factory returned.
 * @returns {boolean}
 */ export function isPreparingRootCompareFn(comparator) {
    return comparator?.[PREPARING_ROOT_COMPARATOR] === true;
}
/**
 * Adds the decorate-sort-undecorate seam to a root comparator when at least one of its per-column
 * compare functions implements it.
 *
 * The raw comparator is returned unchanged, so callers that sort without calling `prepare()` first
 * — and every user-supplied compare function, which never exposes the seam — keep the exact
 * per-comparison path they have today.
 *
 * The decoration is a single numeric slot appended at the end of every row array. It is appended,
 * never inserted, so the documented `[rowIndex, ...values]` shape stays true for slots `0..k`
 * while the sort runs, and `cleanup()` pops it afterwards.
 *
 * @param {Function} rootCompareFn The comparator that compares two rows by their raw values.
 * @param {Array} compareFunctions The per-column compare functions, in sorted-column order.
 * @returns {Function} The comparator, with the seam attached when it can be used.
 */ export function withPreparedKeys(rootCompareFn, compareFunctions) {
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
                if (compareResult !== DO_NOT_SWAP) {
                    return compareResult;
                }
            }
            return DO_NOT_SWAP;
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
