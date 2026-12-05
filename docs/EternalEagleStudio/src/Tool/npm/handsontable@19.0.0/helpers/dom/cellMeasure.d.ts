/**
 * Resolves and measures the rendered cells of a grid. The pointer-to-cell lookups below are shared
 * by the core (which works in visual indexes) and Walkontable (which works in renderable indexes), so
 * they reach the grid only through this seam and never import either of them.
 */
export interface CellMeasurer {
    /**
     * Returns the rendered cell of the topmost overlay that draws it, or `null` when it is not rendered.
     * A slave of a merge resolves to the element of the merge's anchor.
     */
    getCell(row: number, column: number): HTMLElement | null;
    /**
     * Returns the height of a rendered cell in pixels.
     */
    getHeight(cell: HTMLElement): number;
    /**
     * Returns the width of a rendered cell in pixels.
     */
    getWidth(cell: HTMLElement): number;
    /**
     * Returns the number of rows the cell spans. A value above 1 marks the cell as part of a vertical merge;
     * `undefined` or 1 means it is not known to be. The anchor reports it, a slave may not, so the scans never
     * rely on a slave reporting it.
     */
    getRowspan(row: number, column: number, cell: HTMLElement | null): number | undefined;
    /**
     * Returns the number of columns the cell spans. A value above 1 marks the cell as part of a horizontal merge;
     * `undefined` or 1 means it is not known to be. The anchor reports it, a slave may not, so the scans never
     * rely on a slave reporting it.
     */
    getColspan(row: number, column: number, cell: HTMLElement | null): number | undefined;
}
/**
 * Finds which column the mouse is over within a given column range.
 *
 * @param {CellMeasurer} measurer Resolves and measures the rendered cells.
 * @param {number} row Row to use for measuring cell widths.
 * @param {number} startColumn First column in the range.
 * @param {number} endColumn Last column in the range (inclusive).
 * @param {number} relativeX Mouse X position relative to the first cell's edge.
 * @returns {number | null} Column index, or null if mouse is outside the range.
 */
export declare function findColumnAtX(measurer: CellMeasurer, row: number, startColumn: number, endColumn: number, relativeX: number): number | null;
/**
 * Finds which row the mouse is over within a given row range.
 *
 * @param {CellMeasurer} measurer Resolves and measures the rendered cells.
 * @param {number} column Column to use for measuring cell heights.
 * @param {number} startRow First row in the range.
 * @param {number} endRow Last row in the range (inclusive).
 * @param {number} relativeY Mouse Y position relative to the first cell's edge.
 * @returns {number | null} Row index, or null if mouse is outside the range.
 */
export declare function findRowAtY(measurer: CellMeasurer, column: number, startRow: number, endRow: number, relativeY: number): number | null;
/**
 * Finds a column suitable for mapping a Y coordinate to a row: the first column in the range
 * whose cells across the scanned rows each occupy their own single row. `findRowAtY` walks one
 * column's cell heights and skips a merged cell's spanned rows, so it is distorted by a cell
 * that spans multiple rows - a vertical-merge anchor or any of its slaves. Such a column is
 * detected two ways: a row span above 1 reported by the measurer, and element identity, since every row
 * inside a vertical merge resolves to the same rendered cell. A purely horizontal merge resolves
 * to a distinct, single-row master cell per row, so its columns stay valid. A merge in one column
 * must not distort the row lookup used for other columns.
 *
 * The scanned row range must match the range the returned column will be walked over (the frozen
 * overlays and the scrollable body are resolved separately), so a merge confined to frozen rows
 * cannot leak into the body lookup or vice versa.
 *
 * @param {CellMeasurer} measurer Resolves and measures the rendered cells.
 * @param {number} startColumn First column to consider.
 * @param {number} endColumn Last column to consider (inclusive).
 * @param {number} startRow First row of the scanned range.
 * @param {number} endRow Last row of the scanned range (inclusive).
 * @returns {number} A column index free of vertical-merge distortion, or `startColumn` if none qualifies.
 */
export declare function findRowReferenceColumn(measurer: CellMeasurer, startColumn: number, endColumn: number, startRow: number, endRow: number): number;
/**
 * Finds a row suitable for mapping an X coordinate to a column: the first row in the range
 * whose cells across the scanned columns each occupy their own single column. `findColumnAtX`
 * walks one row's cell widths and skips a merged cell's spanned columns, so it is distorted by a
 * cell that spans multiple columns - a horizontal-merge anchor or any of its slaves. Such a row
 * is detected two ways: a column span above 1 reported by the measurer, and element identity, since every
 * column inside a horizontal merge resolves to the same rendered cell. A purely vertical merge
 * resolves to a distinct, single-column master cell per column, so its rows stay valid. A merge
 * in one row must not distort the column lookup used for other rows.
 *
 * The scanned column range must match the range the returned row will be walked over (the frozen
 * overlays and the scrollable body are resolved separately), so a merge confined to frozen
 * columns cannot leak into the body lookup or vice versa.
 *
 * @param {CellMeasurer} measurer Resolves and measures the rendered cells.
 * @param {number} startRow First row to consider.
 * @param {number} endRow Last row to consider (inclusive).
 * @param {number} startColumn First column of the scanned range.
 * @param {number} endColumn Last column of the scanned range (inclusive).
 * @returns {number} A row index free of horizontal-merge distortion, or `startRow` if none qualifies.
 */
export declare function findColumnReferenceRow(measurer: CellMeasurer, startRow: number, endRow: number, startColumn: number, endColumn: number): number;
