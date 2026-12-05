/**
 * The class an exact-height row carries. The stylesheet keys the clipping on it.
 *
 * @type {string}
 */
export declare const EXACT_ROW_CLASS = "htExactRow";
/**
 * Applies the resolved height of one rendered row to its DOM. Runs after the cells rendered, on
 * every draw, and again whenever the engine re-applies heights out of a render (the frozen-column
 * row sync).
 *
 * @param {HTMLElement} TR The row element.
 * @param {number|undefined} rowHeight The LOGICAL row height (including the bottom border), or
 *   `undefined`/`0` when no height applies and the row sizes to its content.
 * @param {boolean} isExact Whether the row renders at exactly `rowHeight` (see `RowUtils#isExact`).
 * @param {boolean} isBorderBox Whether the cells use `box-sizing: border-box`.
 * @param {object} [ownHeights] Answers a row's own height (`getHeight`), without what an overlay listener
 *   adds for a cell spanning several rows, and the default height (`getDefaultHeight`) for a row without one.
 *   Asked only for a row whose first cell cannot carry the height.
 * @param {number} [sourceIndex] The row's source index, for `ownHeights`.
 * @param {boolean} [drawsTopBorder] Whether this row is the first row of a table that draws its own 1px top
 *   border (see `firstRowDrawsTopBorder`). The caller knows the row's position and the table's head row.
 */
export declare function applyRowHeight(TR: HTMLElement, rowHeight: number | undefined, isExact: boolean, isBorderBox: boolean, ownHeights?: OwnRowHeights, sourceIndex?: number, drawsTopBorder?: boolean): void;
/**
 * Answers a row's own height by its source index, and the height of a row without one (`RowUtils`
 * provides both).
 */
interface OwnRowHeights {
    getHeight(sourceIndex: number): number | undefined;
    getDefaultHeight(): number | null;
}
export {};
