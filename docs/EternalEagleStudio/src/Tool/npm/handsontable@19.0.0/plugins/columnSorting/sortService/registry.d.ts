declare const registerRootComparator: (name: string, item: unknown) => void, getRootComparator: (name: string) => unknown;
type CompareFunctionFactory = (sortOrder: unknown, columnMeta: unknown, columnPluginSettings: unknown) => (value: unknown, nextValue: unknown) => number;
export type PositionComparatorFactory = (sortingOrders: unknown[], columnMetas: unknown[], columnValues: unknown[][]) => (position: number, nextPosition: number) => number;
/**
 * Gets sort function for the particular column basing on it's data type.
 *
 * @param {string} type The data type.
 * @returns {Function}
 */
export declare function getCompareFunctionFactory(type: string): CompareFunctionFactory;
/**
 * Declares a root comparator as built-in and pairs it with the comparator factory that compares
 * two positions against parallel value arrays instead of two `[rowIndex, ...values]` tuples.
 *
 * @param {Function} rootComparator The built-in root comparator function.
 * @param {Function} positionComparatorFactory The equivalent factory working on parallel value arrays.
 */
declare function markBuiltInRootComparator(rootComparator: unknown, positionComparatorFactory: unknown): void;
/**
 * Gets the parallel-value-arrays comparator factory equivalent to the root comparator registered
 * under the given id, or `undefined` when that comparator is not a built-in one.
 *
 * Call it on every sort run - the registry is global and mutable, so the answer can change between
 * two sorts of the same table.
 *
 * @param {string} rootComparatorId The comparator logic to look up.
 * @returns {Function|undefined}
 */
declare function getBuiltInPositionComparator(rootComparatorId: string): PositionComparatorFactory | undefined;
export { registerRootComparator, getRootComparator, markBuiltInRootComparator, getBuiltInPositionComparator };
