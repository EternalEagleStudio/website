import type { HotInstance } from '../../core/types';
import type { MergeAreaGeometry } from '../mergeAreas';
import type { SelectionState } from '../../selection/types';
/**
 * One key of the cell meta a sheet's rows carried when the user left it: a key set through
 * `setCellMeta()`, or `valid: false` for a cell whose last validation failed. The indexes are
 * physical, so each entry goes back onto its record whatever row and column order the sheet
 * returns with.
 */
export interface TrackedCellMeta {
    row: number;
    col: number;
    key: string;
    value: unknown;
}
/**
 * One merged area of a {@link ViewState}: where it is drawn, by visual indexes, and, when MergeCells knows
 * them, the physical rows it owns and its physical left column. The restore places an area that carries
 * them from those, so it covers the same cells whatever row and column order the sheet returns with.
 */
export interface MergedAreaState extends MergeAreaGeometry {
    /**
     * The physical rows the area owns. Internal to the sheets bar, and its shape may change.
     */
    physicalRows?: number[];
    /**
     * The physical left column of the area. Internal to the sheets bar, and its shape may change.
     */
    physicalColumn?: number;
}
/**
 * One sorted column of a {@link ViewState}, by its physical index.
 */
export interface SortedColumn {
    column: number;
    sortOrder: 'asc' | 'desc';
}
/**
 * Snapshot of the runtime-mutable view state of one sheet. The manual size overrides are
 * sparse `[physicalIndex, size]` pairs — a dense array the length of the row count would
 * retain one slot per row per sheet for the session, and a visual index would lose every
 * trimmed row's size.
 */
export interface ViewState {
    rowSequence: number[];
    /**
     * The row header number of every physical row, kept by the `'strict'` BindRowsWithHeaders strategy. Absent
     * when that strategy is off, since the other one numbers each row by its physical index. Part of the row
     * order. Internal to the sheets bar, and its shape may change.
     */
    rowHeaders?: number[];
    unsortedRowSequence: number[];
    columnSequence: number[];
    hiddenRows: number[];
    hiddenColumns: number[];
    trimmedRows: number[];
    collapsedParents: number[][];
    colWidths: Array<[number, number]>;
    rowHeights: Array<[number, number]>;
    /**
     * The sort, each column by its physical index.
     */
    sortConfig: SortedColumn[];
    filterConditions: unknown[] | null;
    /**
     * The merged areas on screen. Each carries its visual geometry, for a listener to read, and the physical
     * rows and left column it owns when MergeCells has captured them; the restore places an area by those
     * when they are present, and by its visual geometry otherwise.
     */
    mergedCells: MergedAreaState[];
    fixedColumnsStart: number | undefined;
    fixedColumnsEnd: number | undefined;
    fixedRowsTop?: number | undefined;
    fixedRowsBottom?: number | undefined;
    /**
     * The custom borders on screen, by visual coordinates, for a listener to read. A sheets bar return
     * does not replay it: the borders come back with the sheet's kept cell meta, so a change made to this
     * list is not applied.
     */
    customBorders: Array<Record<string, unknown>>;
    /**
     * The cell meta the sheet keeps, by physical indexes. Absent when a server response replaced the
     * sheet's rows while it was hidden, because the meta described the old rows.
     */
    cellMeta?: TrackedCellMeta[];
    pagination: PaginationState | null;
    /**
     * The selection as `getSelected()` reports it. Restored through `selectCells()` when
     * `selectionState` describes a plain cell selection.
     */
    selection: number[][] | undefined;
    /**
     * The full selection, as copies: every layer, the focus, and the header and grid-span flags.
     * It wins over `selection` for a selection made from a header or spanning a whole axis, and
     * supplies the focus for a plain one.
     */
    selectionState: SelectionState | null;
    scroll: {
        row: number;
        col: number;
    };
    /**
     * The collapsed CollapsibleColumns groups, or `null` when the plugin is off.
     * Absent from a view state the `ViewState` plugin built, which does not restore it. Internal to the sheets
     * bar, and its shape may change.
     */
    collapsedColumns?: CollapsedColumnsState | null;
    /**
     * The header group a moved column joined, per NestedHeaders level, or `null` when the plugin is off.
     * Captured and restored with `collapsedColumns`, and put back only together with the column order it
     * was recorded for. Absent from a view state the `ViewState` plugin built, which does not restore it.
     */
    columnMembership?: ColumnMembershipState | null;
    /**
     * The rows checked through RowSelection, or `null` when the plugin is off or a bound checkbox column
     * holds them. Absent from a view state the `ViewState` plugin built, which does not restore it. Internal to
     * the sheets bar, and its shape may change.
     */
    checkedRows?: CheckedRowsState | null;
}
/**
 * The collapsed CollapsibleColumns groups of one sheet, by header level and authored group identity.
 * The columns they hide are derived on the restore, against the column order and the group membership
 * the sheet comes back with.
 */
export interface CollapsedColumnsState {
    groups: Array<{
        headerLevel: number;
        authoredColumnIndex: number;
    }>;
}
/**
 * The header group membership column moves left behind on one sheet, as
 * `[physicalColumn, [[headerLevel, ownerIdentity], ...]]` entries.
 */
export type ColumnMembershipState = Array<[number, Array<[number, number]>]>;
/**
 * The rows one sheet checked through RowSelection: the physical rows of its selection map and, for a
 * server-backed sheet, its selection by row id and the row count of its server query.
 */
export interface CheckedRowsState {
    rows: number[];
    server: {
        selectAll: boolean;
        toggledRowIds: unknown[];
    } | null;
    serverTotalRows: number;
}
/**
 * The page and page size of one sheet, or `null` in a view state captured while the Pagination
 * plugin was off.
 */
export interface PaginationState {
    page: number;
    pageSize: number | 'auto';
}
/**
 * One independently restorable part of a view state. A restore given a set of parts runs only
 * their steps, in the usual order; a restore given none runs every step. `collapsedColumns` and
 * `checkedRows` are the sheets bar's own: the `ViewState` plugin never passes them.
 */
export type ViewStatePart = 'columnOrder' | 'rowOrder' | 'sort' | 'filters' | 'trimmedRows' | 'hiddenRows' | 'hiddenColumns' | 'collapsedRows' | 'collapsedColumns' | 'checkedRows' | 'columnWidths' | 'rowHeights' | 'mergedCells' | 'frozen' | 'customBorders' | 'pagination' | 'selection' | 'scroll';
/**
 * Every part, in the order a restore applies them.
 */
export declare const VIEW_STATE_PARTS: readonly ViewStatePart[];
/**
 * Returns the plugin instance for `name` only when it is registered and enabled;
 * `undefined` otherwise. Keeps every capture/restore helper safe when a feature
 * plugin is absent from the grid's configuration.
 */
export declare function getEnabledPlugin(hot: HotInstance, name: string): {
    enabled: boolean;
} | undefined;
/**
 * Whether every range of a captured selection, and its focus, still fits the grid.
 */
export declare function fitsGrid(hot: HotInstance, state: SelectionState): boolean;
/**
 * Captures the current runtime view state of the grid.
 */
export declare function captureViewState(hot: HotInstance, trackedCellMeta: TrackedCellMeta[], parts?: ReadonlySet<ViewStatePart>): ViewState;
/**
 * Drops every merged cell of the sheet on screen. Must run while that sheet's data is still
 * loaded: MergeCells does not react to `loadData`, and clearing a merge resets the cell meta
 * of every cell it covers, so run against a shorter sheet it addresses rows that no longer
 * exist and throws.
 */
export declare function clearMergedCells(hot: HotInstance): void;
/**
 * Restores custom borders from the `borders` cell meta, which is the record of a sheet's borders: the sheets
 * bar keeps it with the sheet's other cell meta and core writes it back with the rows. The border list the
 * view state captures (`customBorders`) is not replayed, because it holds visual coordinates only and so
 * misses a border on a row the filters hide. The model keeps visual coordinates, so CustomBorders only marks
 * it for a rebuild here, and the rebuild runs on the next model read or render, once the restore's batch
 * has resumed the index cache with the restored sort and moves.
 */
export declare function rebuildCustomBordersFromCellMeta(hot: HotInstance): void;
/**
 * Removes every custom border, from the model and from the cell meta. The sheets bar runs it before a sheet
 * comes back, while the grid still holds the departing sheet's rows: the arriving sheet's borders come back
 * as its kept cell meta, and a departing border left in the model would be written onto the arriving rows
 * when CustomBorders applies its settings.
 */
export declare function clearCustomBorders(hot: HotInstance): void;
/**
 * Restores a previously captured view state. Order matters: row/column order and sort first,
 * since later steps address cells by that reordered position; then filters and trimming,
 * which decide the visual space; then the hidden sets, which are addressed in it; then the
 * collapsed NestedRows parents, after the hidden sets because collapsing trims the children out
 * of that visual space and a hidden child would no longer be found by its visual index; then
 * sizes, freeze, and borders, none of which depend on each other. After the batch come the merges,
 * which are placed through the index cache and need the restored order in it (see {@link restoreMergedCells}),
 * then the collapsed column groups, whose header tree is derived through the same cache, and the checked rows.
 *
 * The kept cell meta (`state.cellMeta`) is not replayed here: the sheets bar hands it to core's
 * `_applySettingsAndData()` together with the sheet's rows, which writes it back before the cell
 * types expand, so a `type` comes back with its renderer and validator.
 *
 * The selection and the scroll position are left to {@link restoreViewport}: both need the
 * grid painted with the arriving sheet's sizes, and this runs inside a render batch.
 *
 * With `parts` given, only those parts' steps run, still in this order, and every other part of
 * the grid is left as it is. Returns the order parts that were not written because their stored
 * sequence no longer matched the data's length.
 */
export declare function restoreViewState(hot: HotInstance, state: ViewState, parts?: ReadonlySet<ViewStatePart>): ViewStatePart[];
/**
 * Puts the page, the selection, and the scroll position back. Runs after the render batch the
 * rest of the restore happens in: scrolling to a column while rendering is suspended measures
 * the widths of the sheet that has just left, and lands short by the difference. The page goes
 * first, because the rows of every other page are hidden, and a selection or a scroll aimed at a
 * hidden row does nothing. Returns whether the captured selection was put back, which decides
 * what {@link keepSelectionOnPage} may do with it. With `parts` given, only the page, the
 * selection, and the scroll position those parts name are put back; a selection left out counts
 * as not restored.
 */
export declare function restoreViewport(hot: HotInstance, state: ViewState, parts?: ReadonlySet<ViewStatePart>): boolean;
/**
 * Opens a never-visited sheet on the configured initial page and page size, and scrolled to its first
 * row and column, instead of the page, the page size, and the scroll offset the previous sheet left
 * behind: `loadData` keeps the holder's scroll offset. Runs after the render batch, like
 * {@link restoreViewport}, so the page count and the column widths are the arriving sheet's. With
 * `parts` given, only the page and the scroll position those parts name are reset.
 */
export declare function resetViewport(hot: HotInstance, parts?: ReadonlySet<ViewStatePart>): void;
/**
 * Keeps the focused cell on the page Pagination shows, once the arriving sheet is painted. With a
 * `'auto'` page size the page boundaries depend on row heights measured in that paint, so the
 * restored page can end a row short of the selection; a host can also veto the page change. A
 * restored selection is followed to its page (`follow`); one that was not restored (made by a
 * plugin or a listener during the switch) is not, and a selection still off the page is dropped
 * rather than left on a hidden row.
 */
export declare function keepSelectionOnPage(hot: HotInstance, follow: boolean): void;
/**
 * Returns the view state a never-visited sheet opens with: nothing hidden, trimmed,
 * sorted, filtered, merged, bordered, collapsed, checked, or manually sized. The row/column sequences are
 * left empty because `loadData` has already reset both mappers by the time this runs.
 */
export declare function createNeutralViewState(): ViewState;
/**
 * The four frozen counts of a sheet, as the grid had them before any sheet was applied.
 */
export type NeutralFrozenCounts = Partial<Record<FrozenCountKey, number | undefined>>;
export type FrozenCountKey = 'fixedColumnsStart' | 'fixedColumnsEnd' | 'fixedRowsTop' | 'fixedRowsBottom';
export declare const FROZEN_COUNT_KEYS: readonly FrozenCountKey[];
/**
 * Removes the count a plugin or an action wrote on the table meta. The freeze bar, `ManualColumnFreeze`, `alter()` and
 * undo write a frozen count there, where it shadows the grid-level setting, and `updateSettings()` leaves a shadow
 * alone when the new value equals the previous grid-level one. A sheet's count must win over what another sheet left
 * behind, so the shadow goes first.
 *
 * @param {object} hot The Handsontable instance.
 * @param {string} key The frozen count option.
 */
export declare function clearFrozenCountShadow(hot: HotInstance, key: FrozenCountKey): void;
/**
 * Returns the grid to a neutral baseline. Switching to a sheet that carries no captured
 * view state must not inherit the previous sheet's filters, hidden or trimmed indexes,
 * sort, merges, borders, manual sizes, or a freeze set at runtime (`fixedColumnsStart`
 * carries the value the grid started with): `loadData` resets the index mappers and
 * ColumnSorting clears itself on `afterLoadData`, but every other collection survives it.
 * Every caller loads the arriving sheet's data right after the reset, which also empties the
 * filter conditions, so the reset runs no filter pass of its own.
 *
 * The merges are cleared first. MergeCells takes the span attributes off the rendered cells it
 * finds through `getCell()` at their visual coordinates, and those coordinates hold only while
 * the index maps still match the drawn rows: cleared after the trimmed and hidden rows came back,
 * the attributes were taken off another cell and the merged one kept its `rowspan`. With
 * MergeCells disabled for the arriving sheet, no render repaired it.
 *
 * With `parts` given, only those parts are reset, and every other part of the grid is left as it is.
 */
export declare function resetViewState(hot: HotInstance, neutral?: NeutralFrozenCounts, parts?: ReadonlySet<ViewStatePart>): void;
