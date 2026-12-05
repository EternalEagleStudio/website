/**
 * The geometry of a merged cell, in visual indexes.
 */
export interface MergedCellArea {
    row: number;
    col: number;
    rowspan: number;
    colspan: number;
}
/**
 * What `MergedCellsWidths` needs from the grid. Every index it passes is a visual index.
 */
export interface MergedCellsWidthsHost {
    /**
     * Returns every merged cell the grid draws, or an empty array when there are none.
     */
    getMergedAreas(): MergedCellArea[];
    /**
     * Tells whether a visual row is hidden.
     */
    isRowHidden(row: number): boolean;
    /**
     * Tells whether a visual column is hidden.
     */
    isColumnHidden(column: number): boolean;
    /**
     * Translates a visual row index to a physical one.
     */
    toPhysicalRow(row: number): number | null;
    /**
     * Translates a visual column index to a physical one.
     */
    toPhysicalColumn(column: number): number | null;
    /**
     * Translates a physical column index to a visual one.
     */
    toVisualColumn(column: number): number | null;
    /**
     * Returns the width a column renders with before any stretch, including the demand this class
     * reports for it.
     */
    getColumnWidth(column: number): number;
    /**
     * Returns a cell's value formatted the way the renderer draws it.
     */
    formatCellText(row: number, column: number): unknown;
    /**
     * Measures the given texts as cells of their column and returns the widest one per visual column.
     */
    measureTexts(groups: Array<{
        column: number;
        texts: Array<{
            row: number;
            value: unknown;
        }>;
    }>): Map<number, number>;
}
/**
 * The result of a fit.
 */
export interface MergedCellsFitResult {
    /**
     * `true` when any column's demand changed.
     */
    changed: boolean;
    /**
     * The visual columns spanned by a merge that appeared or went away since the last fit. Their samples
     * were taken under the previous merges, so they need a rescan.
     */
    mergesChangedIn: number[];
}
/**
 * Tells whether a merged cell spans more than one column.
 *
 * @param {*} colspan The `colspan` value.
 * @returns {boolean}
 */
export declare function isMultiColumnMerge(colspan: unknown): boolean;
/**
 * Tracks the width that merged cells spanning several columns need from the column they are drawn in.
 *
 * A merge spanning several columns cannot size one column from its text alone, so its demand is the
 * text width minus the widths of the other columns it spans, and it lands on the first column of the
 * span that is not hidden (the one MergeCells draws the merge from). Demands are read only from columns
 * to the right of that column, so resolving them from the rightmost column leftwards lets a merge that
 * starts inside another one's span be sized first.
 *
 * A fit is not free (it reads every merge and may measure text), so it runs only when something it
 * depends on changed: a column width, a merge's text, the set of merges, or the hidden rows.
 *
 * The formatted text of each merge is kept by physical row and column, and the measured width of each
 * group of merges (same lead column, same span) by a signature of its rows and texts. Hiding or showing
 * rows changes which merges a group holds and re-measures only the groups that changed, from texts
 * already read; an edit re-reads one text.
 */
export declare class MergedCellsWidths {
    #private;
    /**
     * Creates the tracker for one grid.
     *
     * @param {MergedCellsWidthsHost} host What the tracker reads from the grid.
     */
    constructor(host: MergedCellsWidthsHost);
    /**
     * Tells whether the grid may have a merge spanning several columns. It answers `false` only when
     * none can exist, so a caller can skip reading cell meta per change.
     *
     * @returns {boolean}
     */
    mayHaveMultiColumnMerges(): boolean;
    /**
     * Returns the demand of a column.
     *
     * @param {number} physicalColumn The physical column index.
     * @returns {number|undefined}
     */
    getWidth(physicalColumn: number): number | undefined;
    /**
     * Records that some column widths changed, so the demands that read them are fitted again.
     */
    markWidthsChanged(): void;
    /**
     * Records that the text of one merge's first cell may have changed.
     *
     * @param {number} visualRow The visual row index.
     * @param {number} visualColumn The visual column index.
     */
    invalidateCell(visualRow: number, visualColumn: number): void;
    /**
     * Records that the text of the merges starting in a column may have changed, or that the set of
     * merges covering it did.
     *
     * @param {number} visualColumn The visual column index.
     */
    invalidateColumn(visualColumn: number): void;
    /**
     * Records that merges were added or removed in a column through a merge hook.
     *
     * @param {number} visualColumn The visual column index.
     */
    markMergesChanged(visualColumn: number): void;
    /**
     * Records the merges as they are now and asks for a fit, which reports the columns of every merge
     * that appeared or went away since. Call it right before a change that can add or remove merges with
     * no merge hook.
     */
    snapshotMerges(): void;
    /**
     * Records that the texts may have changed anywhere. The next fit reads and measures every merge's
     * text again.
     */
    markStale(): void;
    /**
     * Records that the physical row or column numbering may have changed. Like `markStale()`, and a
     * snapshot waiting for a fit is dropped, since its keys no longer name the same cells.
     */
    markRenumbered(): void;
    /**
     * Records that the styles may have changed: every group of merges is measured again from the kept
     * texts, without reading a cell.
     */
    markStylesChanged(): void;
    /**
     * Records that the drawn merges may have changed without a text change: rows or columns hidden,
     * shown, or trimmed.
     */
    markLayoutChanged(): void;
    /**
     * Forgets every demand and every measurement.
     */
    clear(): void;
    /**
     * Forgets the demand and the measurements of one column.
     *
     * @param {number} physicalColumn The physical column index.
     */
    clearColumn(physicalColumn: number): void;
    /**
     * Fits the demands again when an input changed since the last fit.
     *
     * @returns {MergedCellsFitResult}
     */
    fit(): MergedCellsFitResult;
}
