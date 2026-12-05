/**
 * Returns an object with `rows` and `columns` keys: the rows and the columns of the copied ranges, each
 * listed once, in the order the CopyPaste plugin lays out the copied data (`beforeCopy` and `beforeCut`
 * receive that layout).
 *
 * @param {Array<{startRow: number, startCol: number, endRow: number, endCol: number}>} ranges The range to process.
 * @returns {{rows: number[], columns: number[]}}
 */
export declare function normalizeRanges(ranges: Record<string, number>[]): {
    rows: number[];
    columns: number[];
};
