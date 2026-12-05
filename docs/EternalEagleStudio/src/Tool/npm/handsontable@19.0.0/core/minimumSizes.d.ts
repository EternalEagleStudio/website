/**
 * The four options that make the grid add empty rows and columns at its end.
 */
export interface MinimumSizes {
    minRows: number;
    minSpareRows: number;
    minCols: number;
    minSpareCols: number;
}
/**
 * The state of one axis, and the minimum sizes that axis is sized by before and after a settings update.
 */
export interface SurplusTrailingItemsInput {
    /**
     * The number of rows or columns on the axis.
     */
    count: number;
    /**
     * The number of empty rows or columns at the end of the axis.
     */
    trailingEmpty: number;
    /**
     * The new `minRows` or `minCols` value.
     */
    minimum: number;
    /**
     * The new `minSpareRows` or `minSpareCols` value.
     */
    spare: number;
}
/**
 * Checks whether a settings update lowered a minimum size option, reading both values the way the grid applies
 * them.
 *
 * @param {*} previous The option value before the update.
 * @param {*} current The option value after the update.
 * @returns {boolean}
 */
export declare function isSizeLowered(previous: unknown, current: unknown): boolean;
/**
 * Counts the rows or columns at the end of an axis that its minimum sizes no longer require.
 *
 * An axis sized by a minimum and a spare count holds `max(minimum, filled + spare)` items, where `filled` is
 * everything up to the last item that is not empty. Anything past that is surplus.
 *
 * The result never reaches into the filled part, because the requirement is never below `filled`, so it can
 * never exceed `trailingEmpty`. It does not know which of those empty items the options added - the caller
 * narrows it to those.
 *
 * @param {SurplusTrailingItemsInput} input The axis state and its minimum sizes.
 * @returns {number} The number of items to remove from the end of the axis, `0` when there is nothing to remove.
 */
export declare function countSurplusTrailingItems({ count, trailingEmpty, minimum, spare, }: SurplusTrailingItemsInput): number;
/**
 * Counts how many of the last items of an axis pass a check, walking back from the end, stopping at the first
 * item that fails it or once the limit is reached.
 *
 * @param {number} count The number of items on the axis.
 * @param {number} limit The most items to count.
 * @param {Function} isIncluded Called with an item's visual index, returns whether the item counts.
 * @returns {number}
 */
export declare function countTrailingItems(count: number, limit: number, isIncluded: (index: number) => boolean): number;
