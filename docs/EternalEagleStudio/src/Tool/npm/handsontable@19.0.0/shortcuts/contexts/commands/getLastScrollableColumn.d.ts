import type { HotInstance } from '../../../core/types';
/**
 * Gets the visual index of the last not hidden column that is not frozen at the inline end (`fixedColumnsEnd`).
 * It is the column "the most inline end" navigation shortcuts target: the counterpart of the first column that
 * is not frozen at the inline start, which the "most inline start" shortcuts target. Without end columns
 * it is the last not hidden column of the grid.
 *
 * The end band is cut down by the start band (`fixedColumnsStart`), which has priority, the same way
 * the rendering engine cuts it.
 *
 * @param {Core} hot The Handsontable instance.
 * @returns {number|null} The visual column index, or `null` when no such column exists.
 */
export declare function getLastScrollableColumn(hot: HotInstance): number | null;
