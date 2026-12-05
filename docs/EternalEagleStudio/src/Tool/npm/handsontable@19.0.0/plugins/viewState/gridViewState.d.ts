import type { HotInstance } from '../../core/types';
import type { ColumnConditions } from '../filters/filters';
/**
 * The version of the {@link GridViewState} shape this build reads and writes.
 */
export declare const GRID_VIEW_STATE_VERSION = 1;
/**
 * A cell position as `[row, column]`. Header cells carry negative indexes.
 */
export type GridViewStateCoords = [number, number];
/**
 * One selection layer: its start, its end, and the cell the focus is on inside it.
 */
export interface GridViewStateRange {
    from: GridViewStateCoords;
    to: GridViewStateCoords;
    highlight: GridViewStateCoords;
}
/**
 * The selection part of a {@link GridViewState}. Coordinates are visual.
 */
export interface GridViewStateSelection {
    ranges: GridViewStateRange[];
    activeLayer: number;
    selectedByRowHeader: number[];
    selectedByColumnHeader: number[];
    rowExtentSpansGrid: number[];
    columnExtentSpansGrid: number[];
    disableHeadersHighlight: boolean;
}
/**
 * One sorted column of a {@link GridViewState}: its physical index and its order.
 */
export interface GridViewStateSortColumn {
    column: number;
    sortOrder: 'asc' | 'desc';
}
/**
 * A column a {@link GridViewStateInput} names: its physical index, or the property its data is bound to
 * (a `columns[].data` string, or a key of the row objects, such as `'address.city'`). A string is always
 * read as a property, so a numeric string such as `'2'` (as a URL or a JSON source may give it) is not
 * the index `2`, and on a grid over arrays it is reported as `invalid`.
 */
export type GridViewStateColumnKey = number | string;
/**
 * One sorted column of a {@link GridViewStateInput}: its physical index or its property, and its order.
 */
export interface GridViewStateSortColumnInput {
    column: GridViewStateColumnKey;
    sortOrder: 'asc' | 'desc';
}
/**
 * One filter entry of a {@link GridViewStateInput}, with its column as a physical index or a property.
 */
export type GridViewStateFilterInput = Omit<ColumnConditions, 'column'> & {
    column: GridViewStateColumnKey;
};
/**
 * A JSON-serializable snapshot of the grid's view. Every part is optional: a part left out is
 * left as it is on restore.
 *
 * An index that names a record or a column is physical, so a part keeps addressing the same data
 * whatever the row and column order. The positions on screen are visual: the selection, the scroll
 * position, and the frozen counts.
 */
export interface GridViewState {
    version: number;
    /**
     * The physical column indexes in their visual order.
     */
    columnOrder?: number[];
    /**
     * The physical row indexes in their visual order.
     */
    rowOrder?: number[];
    /**
     * The sort configuration. Each entry names a physical column and its order.
     */
    sort?: {
        columns: GridViewStateSortColumn[];
    };
    /**
     * The filter conditions, as `Filters#exportConditions()` returns them.
     */
    filters?: ColumnConditions[];
    /**
     * The hidden rows, as physical indexes.
     */
    hiddenRows?: number[];
    /**
     * The hidden columns, as physical indexes.
     */
    hiddenColumns?: number[];
    /**
     * The trimmed rows, as physical indexes.
     */
    trimmedRows?: number[];
    /**
     * The collapsed `NestedRows` parents, each as its path in the row tree.
     */
    collapsedRows?: number[][];
    /**
     * The manual column widths, as sparse `[physicalColumn, width]` pairs.
     */
    columnWidths?: Array<[number, number]>;
    /**
     * The manual row heights, as sparse `[physicalRow, height]` pairs.
     */
    rowHeights?: Array<[number, number]>;
    frozen?: {
        rowsTop: number;
        rowsBottom: number;
        columnsStart: number;
        columnsEnd: number;
    };
    pagination?: {
        page: number;
        pageSize: number | 'auto';
    };
    /**
     * The selection, or `null` when nothing is selected.
     */
    selection?: GridViewStateSelection | null;
    /**
     * The first fully visible row and column (visual indexes).
     */
    scroll?: {
        row: number;
        col: number;
    };
}
/**
 * A view state as `setViewState()` and `validateViewState()` take it: a {@link GridViewState} whose sort,
 * filters, hidden columns, and column widths can also name a column by its property.
 */
export interface GridViewStateInput extends Omit<GridViewState, 'sort' | 'filters' | 'hiddenColumns' | 'columnWidths'> {
    sort?: {
        columns: GridViewStateSortColumnInput[];
    };
    filters?: GridViewStateFilterInput[];
    hiddenColumns?: GridViewStateColumnKey[];
    columnWidths?: Array<[GridViewStateColumnKey, number]>;
}
/**
 * The name of one part of a {@link GridViewState}.
 */
export type GridViewStatePart = Exclude<keyof GridViewState, 'version'>;
/**
 * Why a part of a {@link GridViewState} was not applied.
 */
export type GridViewStateSkipReason = 'pluginDisabled' | 'externalDataSource' | 'sizeMismatch' | 'outOfRange' | 'invalid' | 'pluginConflict' | 'unsupportedVersion';
/**
 * What `setViewState()` could not apply.
 */
export interface GridViewStateIssue {
    /**
     * The part the issue is about. A key that is not a part of the view state is reported under its own
     * name, so a misspelled part does not pass as valid.
     */
    part: GridViewStatePart | (string & {});
    reason: GridViewStateSkipReason;
    /**
     * Where the problem is, as a path into the state: `filters[2].conditions[0].args`.
     */
    path: string;
    /**
     * What is wrong, in a sentence a caller can use to correct the state and retry.
     */
    message: string;
}
/**
 * Why a whole {@link GridViewState} was rejected, as opposed to one of its parts.
 */
export interface GridViewStateError {
    reason: 'notAnObject' | 'unsupportedVersion' | 'atomicRejected';
    message: string;
}
/**
 * What `setViewState()` did.
 */
export interface GridViewStateRestoreResult {
    /**
     * The parts that were restored. Empty when nothing was applied.
     */
    applied: GridViewStatePart[];
    /**
     * The parts that were not restored, and why. A filter entry whose column cannot offer its condition
     * is listed here while the rest of `filters` is restored, so `filters` can also be in `applied`.
     */
    skipped: GridViewStateIssue[];
    /**
     * Set when the whole state was rejected: it is not an object, it has another `version`, or `atomic`
     * was on and a part was invalid. Nothing was applied then.
     */
    error?: GridViewStateError;
    /**
     * The view the restored parts had before the restore, in the same shape. Pass it to `setViewState()`
     * to revert. Left out when nothing was applied.
     */
    previous?: GridViewState;
}
/**
 * What `validateViewState()` found, without applying anything.
 */
export interface GridViewStateValidationResult {
    /**
     * Whether `setViewState()` with `atomic: true` would apply the whole state.
     */
    valid: boolean;
    /**
     * The parts `setViewState()` would apply.
     */
    applicable: GridViewStatePart[];
    /**
     * The parts it would skip, and why.
     */
    skipped: GridViewStateIssue[];
    /**
     * Set when the whole state would be rejected, as `setViewState()` reports it.
     */
    error?: GridViewStateError;
}
/**
 * The options of `setViewState()`.
 */
export interface GridViewStateSetOptions {
    /**
     * Whether the restore is one undo step (`'record'`) or none (`'skip'`, the default).
     */
    undo?: 'record' | 'skip';
    /**
     * When `true`, nothing is applied if any part cannot be applied. Defaults to `false`: the parts that
     * can be applied are, and the rest are reported.
     */
    atomic?: boolean;
}
/**
 * Captures the grid's view as a {@link GridViewState}. A part whose plugin is off, or that the
 * grid's external data source owns, is left out.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {GridViewState}
 */
export declare function getGridViewState(hot: HotInstance): GridViewState;
/**
 * Checks a {@link GridViewState} against the grid, without applying anything.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {GridViewStateInput} state The state to check.
 * @returns {GridViewStateValidationResult} Whether the whole state can be applied, which parts can, and
 * what is wrong with the others.
 */
export declare function validateGridViewState(hot: HotInstance, state: GridViewStateInput): GridViewStateValidationResult;
/**
 * Applies a {@link GridViewStateInput} to the grid. Only the parts the state carries are applied, in
 * the order a sheet switch applies them. The parts are checked first, and a part that cannot be
 * applied is reported, never thrown on. By default the rest is applied and no undo step is recorded;
 * `options.undo: 'record'` records the restore as one step, and `options.atomic` applies nothing
 * when any part is rejected.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {GridViewStateInput} state The state to apply.
 * @param {GridViewStateSetOptions} [options] The undo and atomic options.
 * @returns {GridViewStateRestoreResult} The parts that were applied and skipped, and the view they replaced.
 */
export declare function setGridViewState(hot: HotInstance, state: GridViewStateInput, options?: GridViewStateSetOptions): GridViewStateRestoreResult;
