import type { default as CellRange } from '../3rdparty/walkontable/src/cell/range';
/**
 * A rectangular group of cells that a cell selection treats as one unit, such as a merged cell.
 * A cell selection never covers only part of a block.
 */
export interface CellBlock {
    /**
     * Visual index of the block's top row.
     */
    row: number;
    /**
     * Visual index of the block's start column.
     */
    col: number;
    /**
     * Number of rows the block spans.
     */
    rowspan: number;
    /**
     * Number of columns the block spans.
     */
    colspan: number;
    /**
     * Returns the block as a cell range.
     */
    getRange(): CellRange;
}
/**
 * Supplies the blocks a cell selection must cover whole. A plugin that groups cells (MergeCells)
 * registers one through `Selection#setCellBlockProvider()` when it is enabled, and passes `null` when
 * it is disabled. Selection then grows ranges over the blocks, snaps the highlight to a block's
 * top-left, and steps arrow keys and Shift+Arrow over blocks, all before the matching public hook runs.
 *
 * Both methods answer in visual coordinates and leave out a block whose rows are all trimmed: its
 * coordinates point at other records, and a selection grown over them reaches cells the block does not
 * cover. A block whose rows are only hidden stays in, because hidden rows keep their visual index.
 */
export interface CellBlockProvider {
    /**
     * Returns the blocks that are not trimmed away, in any order. Read once per range change and once per
     * Shift+Arrow step, so it may build a list.
     */
    getBlocks(): readonly CellBlock[];
    /**
     * Returns the not-trimmed block that covers the cell, or `null` when no block covers it. Read several
     * times per selection change (`Selection#isMultiple()` asks it), so it must be a lookup, not a scan.
     */
    getBlockAt(row: number, column: number): CellBlock | null;
}
/**
 * Grows the range until it cuts none of the blocks. Every block the range touches is added to it
 * whole. Adding one block can make the range touch another one that the walk has already passed,
 * so the walk repeats until a whole pass adds nothing. Each pass that repeats has grown the range,
 * so there are at most `blocks.length + 1` passes, and one pass when the range touches no block.
 *
 * @param {CellRange} range The range to grow. It is changed in place.
 * @param {CellBlock[]} blocks The blocks the range must not cut. Pass only the blocks that are not trimmed away.
 * @param {boolean} changeDirection Passed on to `CellRange#expandByRange()`: `true` lets the range
 * flip its direction when the highlight ends up on its far edge.
 * @returns {boolean} `true` when the range grew.
 */
export declare function expandRangeToBlocks(range: CellRange, blocks: readonly CellBlock[], changeDirection: boolean): boolean;
/**
 * Tells whether the range's corners are exactly the corners of one block, so the range is one cell
 * to the user. Header coordinates count as `0`, so a full column whose only cells are one block
 * counts as that block.
 *
 * @param {CellRange} range The range to test.
 * @param {CellBlock[]} blocks The blocks to compare with. Pass only the blocks that are not trimmed away.
 * @returns {boolean}
 */
export declare function isRangeOneBlock(range: CellRange, blocks: readonly CellBlock[]): boolean;
/**
 * Finds the nearest index along the axis that does not intersect any block within the range. The
 * range's lines are scanned in the given direction; a line emits a candidate index when all of its
 * cells agree on a single index – its own index when no block touches it, or the shared scan extent
 * when blocks cover it uniformly. The first candidate at or past `visualIndex` (in the scan
 * direction) wins. The cost scales with the number of blocks, not with the area of the range.
 *
 * Shift+Arrow uses it to find the line a range's end moves from, so the end never stops inside a block.
 *
 * @param {CellBlock[]} blocks The blocks that are not trimmed away.
 * @param {CellRange} range The range to search within.
 * @param {'row' | 'col'} axis The axis to search within.
 * @param {number} scanDirection The direction to scan the range. `1` for forward, `-1` for backward.
 * @param {number} visualIndex The visual row or column index the search relates to.
 * @returns {number} The found visual index, or `visualIndex` when every line intersects a block.
 */
export declare function findNonIntersectingIndex(blocks: readonly CellBlock[], range: CellRange, axis: 'row' | 'col', scanDirection: number, visualIndex: number): number;
