import { getRootComparator } from './registry.mjs';
import { isPreparingRootCompareFn } from './preparedComparator.mjs';
export const DO_NOT_SWAP = 0;
export const FIRST_BEFORE_SECOND = -1;
export const FIRST_AFTER_SECOND = 1;
/**
 * Sorts the provided indexes with data using the comparator registered under the given id.
 *
 * When the root comparator exposes the decorate-sort-undecorate seam — which happens only when a
 * built-in compare function handles a sorted column — every row's comparison key is extracted once
 * here, before the sort starts, instead of being re-derived from both operands of every single
 * comparison. A comparator without the seam, which is every custom root comparator and every
 * user-supplied compare function, is handed the rows exactly as it is today.
 *
 * @param {Array} indexesWithData The data to sort.
 * @param {string} rootComparatorId The comparator logic to use.
 * @param {Array} argsForRootComparator Additional arguments for comparator function.
 */ export function sort(indexesWithData, rootComparatorId, ...argsForRootComparator) {
    const rootComparator = getRootComparator(rootComparatorId);
    const comparator = rootComparator(...argsForRootComparator);
    if (isPreparingRootCompareFn(comparator)) {
        const keyComparator = comparator.prepare(indexesWithData);
        if (keyComparator !== null) {
            indexesWithData.sort(keyComparator);
            comparator.cleanup(indexesWithData);
            return;
        }
    }
    // Anything else is handed to `Array.prototype.sort` exactly as the registered comparator factory
    // returned it, including nothing at all - a factory that returns `undefined` still sorts in the
    // default order rather than throwing.
    indexesWithData.sort(comparator);
}
