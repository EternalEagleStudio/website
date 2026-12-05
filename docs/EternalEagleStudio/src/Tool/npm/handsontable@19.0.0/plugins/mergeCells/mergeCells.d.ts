import type { default as CellRange } from '../../3rdparty/walkontable/src/cell/range';
import { BasePlugin, defaultMainSettingSymbol, type PluginRestoreContext } from '../base';
import MergedCellsCollection from './cellsCollection';
import AutofillCalculations from './calculations/autofill';
import SelectionCalculations from './calculations/selection';
import { type MergeAreaGeometry } from '../../utils/mergeAreas';
export declare const PLUGIN_KEY = "mergeCells";
export declare const PLUGIN_PRIORITY = 150;
/**
 * A merged cell as `MergeCells#_exportMergedAreas()` reports it: the geometry it draws with, plus the anchor that
 * is its authoritative description (see `MergeAnchor`). `MergeCells#restoreMergedAreas()` places such an entry
 * from the anchor, against the row and column order in force when it runs.
 */
export interface PhysicalRowMergeSnapshot extends MergeAreaGeometry {
    physicalRows: number[];
    physicalColumn: number;
}
/**
 * @plugin MergeCells
 * @class MergeCells
 *
 * @description
 * Plugin, which allows merging cells in the table (using the initial configuration, API or context menu).
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(document.getElementById('example'), {
 *  data: getData(),
 *  mergeCells: [
 *    {row: 0, col: 3, rowspan: 3, colspan: 3},
 *    {row: 2, col: 6, rowspan: 2, colspan: 2},
 *    {row: 4, col: 8, rowspan: 3, colspan: 3}
 *  ],
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={getData()}
 *   // enable plugin
 *   mergeCells={[
 *    {row: 0, col: 3, rowspan: 3, colspan: 3},
 *    {row: 2, col: 6, rowspan: 2, colspan: 2},
 *    {row: 4, col: 8, rowspan: 3, colspan: 3}
 *   ]}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * settings = {
 *   data: getData(),
 *   // Enable plugin
 *   mergeCells: [
 *     { row: 0, col: 3, rowspan: 3, colspan: 3 },
 *     { row: 2, col: 6, rowspan: 2, colspan: 2 },
 *     { row: 4, col: 8, rowspan: 3, colspan: 3 },
 *   ],
 * };
 * ```
 *
 * ```html
 * <hot-table [settings]="settings"></hot-table>
 * ```
 * :::
 */
export declare class MergeCells extends BasePlugin {
    #private;
    /**
     * Returns the plugin key used to identify this plugin in Handsontable settings.
     */
    static get PLUGIN_KEY(): string;
    /**
     * Returns the priority order used to determine the order in which plugins are initialized.
     */
    static get PLUGIN_PRIORITY(): number;
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Returns the default settings applied when the plugin is enabled without explicit configuration.
     */
    static get DEFAULT_SETTINGS(): {
        [defaultMainSettingSymbol]: string;
        virtualized: boolean;
        cells: {
            row: number;
            col: number;
            rowspan: number;
            colspan: number;
        }[];
    };
    /**
     * A container for all the merged cells.
     *
     * @private
     * @type {MergedCellsCollection}
     */
    mergedCellsCollection: MergedCellsCollection;
    /**
     * Instance of the class responsible for all the autofill-related calculations.
     *
     * @private
     * @type {AutofillCalculations}
     */
    autofillCalculations: AutofillCalculations;
    /**
     * Instance of the class responsible for the selection-related calculations.
     *
     * @private
     * @type {SelectionCalculations}
     */
    selectionCalculations: SelectionCalculations;
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link MergeCells#enablePlugin} method is called.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Destroys the plugin instance. Removes the row index mapper local hook explicitly, because
     * `BasePlugin#destroy` only clears `addHook`-managed hooks, not raw `addLocalHook` registrations,
     * and releases the per-paste state, which `BasePlugin#destroy` cannot reach either - its
     * `objectEach` sweep only sees enumerable own properties, never `#` fields.
     */
    destroy(): void;
    /**
     * Updates the plugin's state.
     *
     * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the
     * following configuration options:
     *  - [`mergeCells`](@/api/options.md#mergecells)
     */
    updatePlugin(): void;
    /**
     * Runs the settings pass that `updatePlugin()` held back while core's `_applySettingsAndData()`
     * applied the settings before loading their data (`isDataLoadPending()`); an update made later in that
     * call, once the data is loaded, builds its merges at once. With `apply` set, the declared merges are built against the data the grid holds now,
     * so they are validated against its size and their covered cells are cleared in it. Without it,
     * no merge is built and no cell is written, and the areas applied before stay recorded as
     * applied. Does nothing when no pass is pending.
     *
     * @private
     * @param {boolean} apply Whether to build the declared merges.
     */
    runDeferredSettingsPass(apply: boolean): void;
    /**
     * Runs the settings pass of an enable that nothing else ran: at init, and after a direct `enablePlugin()`
     * call. Core runs it once after each enable or update, when the data is loaded and the editor manager
     * exists. `updatePlugin()` runs its own pass, or hands it to the sheets bar, so the step does nothing then.
     *
     * Applying the declared merges used to draw the grid twice: `generateFromSettings()` clears the cells each
     * area covers through `setDataAtCell()`, which renders on its own, and the merge then needs a render of its
     * own to span them. Batching collapses the two into a single draw, and at init core holds even that one for
     * the first render. With no declared area there is nothing to apply, so no draw is asked for (#5687).
     *
     * @private
     */
    onGridReady(): void;
    /**
     * If the browser is recognized as Chrome, force an additional repaint to prevent showing the effects of a Chrome bug.
     *
     * Issue described in https://github.com/handsontable/dev-handsontable/issues/521.
     *
     * @private
     */
    ifChromeForceRepaint(): void;
    /**
     * Validates a single setting object, represented by a single merged cell information object.
     *
     * @private
     * @param {object} setting An object with `row`, `col`, `rowspan` and `colspan` properties.
     * @returns {boolean}
     */
    validateSetting(setting: {
        row: number;
        col: number;
        rowspan: number;
        colspan: number;
    }): boolean;
    /**
     * Generates the merged cells from the settings provided to the plugin.
     *
     * @private
     * @param {Set<string>} [alreadyAppliedMerges] Keys of the merge areas that were already applied before
     * this call, in the {@link toMergeAreaKey} form — normally a copy of `#appliedMergeKeys` taken before
     * `disablePlugin()` cleared it. Those areas keep their merge but skip the data population, because
     * their cells were cleared when they were first applied. Defaults to an empty set, so a first
     * application populates every area.
     * @param {Set<string>} [keptMergeKeys] Keys of the areas whose merges `updatePlugin()` kept as they
     * were, so they are neither validated nor applied again.
     */
    generateFromSettings(alreadyAppliedMerges?: Set<string>, keptMergeKeys?: Set<string>): void;
    /**
     * Clears the merged cells from the merged cell container.
     */
    clearCollections(): void;
    /**
     * Returns the geometry of every merged cell the lookup matrix holds, as plain
     * `{ row, col, rowspan, colspan }` records. A merge whose rows are all trimmed stays in the
     * merge list at its last visual position, but the lookup matrix no longer holds it, so it is
     * left out: restored at that stale position it would come back over unrelated rows.
     *
     * @private
     * @returns {MergeAreaGeometry[]}
     */
    getVisibleMergedAreas(): MergeAreaGeometry[];
    /**
     * Describes the block that a covered cell is drawn for, when the block's top-left cell is hidden. A merge
     * is drawn from the first row and the first column of it that are not hidden, so a block whose first row
     * or first column is hidden has no cell of its own to draw on: the renderer draws it on the covered cell
     * at that row and column. That cell carries the block's text, and the rows it sits in must be as tall as
     * the text needs, so a reader that sizes rows from the cells (AutoRowSize) asks which block a cell
     * carries.
     *
     * Answers `null` for a cell no block is drawn on: one that no merge covers, the block's own top-left
     * cell (nothing is hidden there), a covered cell of a block drawn elsewhere, and a block whose rows or
     * columns are all hidden (nothing is drawn).
     *
     * @private
     * @param {number} row Visual row index of the cell.
     * @param {number} column Visual column index of the cell.
     * @returns {object|null} The block's top-left cell (`row`, `col`), and `colspan`, the number of columns the
     * block spans from `column` on, or `null`.
     */
    getBlockDrawnOn(row: number, column: number): {
        row: number;
        col: number;
        colspan: number;
    } | null;
    /**
     * Lists the covered cells that merged blocks are drawn on, one for each block whose top-left cell is
     * hidden (see {@link MergeCells#getBlockDrawnOn}). A block in the lookup matrix only: one whose rows are
     * all trimmed is left out, as it is drawn nowhere.
     *
     * @private
     * @returns {Array<object>} The visual `row` and `col` of each cell, `colspan`, the number of columns its block
     * spans from `col` on, and `originRow` and `originCol`, the block's top-left cell.
     */
    getCellsBlocksAreDrawnOn(): Array<{
        row: number;
        col: number;
        colspan: number;
        originRow: number;
        originCol: number;
    }>;
    /**
     * Returns every merged cell the plugin holds, each with the physical rows it owns and its physical left
     * column when the plugin has captured them. Its visual coordinates only describe it under the row and
     * column order they were read with; the anchor still names the same cells after a sort, a move, or a data
     * load that renumbered the visual rows. A merge whose rows are all trimmed is kept when it has an anchor,
     * which still names its cells. Without one, the lookup matrix no longer holds it and its stale position
     * would name unrelated rows, so it is left out, as {@link MergeCells#getVisibleMergedAreas} leaves it out.
     *
     * @private
     * @returns {Array<MergeAreaGeometry|PhysicalRowMergeSnapshot>}
     */
    _exportMergedAreas(): Array<MergeAreaGeometry | PhysicalRowMergeSnapshot>;
    /**
     * Restores the given areas. An area that carries a physical anchor ({@link MergeCells#_exportMergedAreas})
     * comes back the way the grid holds a live merge, the way an undo puts one back: it is added to the
     * collection with that anchor, drawn where the anchor places it under the index cache in force now (see
     * {@link MergeCells#reanchorMergesToVisibleRows}), and kept outside the lookup matrix while none of its rows
     * is visible, so it is drawn again once they return. A merge whose rows a sort drew past the last row, one a
     * filter left with a single visible cell, and one whose rows a filter hid all come back whole. An area whose
     * anchor names a row or column past the data, or whose columns run past the last one (the data shrank while it
     * was stored), is skipped, and so is one drawn over a merge that was in the lookup matrix before this call or
     * that a listener made during it. Anchored areas of this call never turn each other away: two that the current
     * order draws over each other both come back, as the live grid holds them. A restored merge that is drawn fires
     * `beforeMergeCells`/`afterMergeCells` with `auto: true`, and no cell is written.
     *
     * An area without an anchor is merged by its visual geometry through the automatic path, the one the
     * settings use: no cell is written, and the hooks report `auto: true`. It is skipped, without the settings
     * validation's warning, when it does not fit the grid or overlaps a merge already in the lookup matrix.
     *
     * Call it with the row and column order the merges belong to already in the cache: inside a batch the cache
     * still holds the order from before it.
     *
     * @private
     * @param {Array<MergeAreaGeometry|PhysicalRowMergeSnapshot>} areas The areas to merge, by visual indexes or
     * by their physical anchors.
     */
    restoreMergedAreas(areas: Array<MergeAreaGeometry | PhysicalRowMergeSnapshot>): void;
    /**
     * Returns `true` if a range is mergeable.
     *
     * @private
     * @param {object} newMergedCellInfo Merged cell information object to test.
     * @param {boolean} [auto=false] `true` if triggered at initialization.
     * @returns {boolean}
     */
    canMergeRange(newMergedCellInfo: {
        row: number;
        col: number;
        rowspan: number;
        colspan: number;
    }, auto?: boolean): boolean;
    /**
     * Merges the selection provided as a cell range.
     *
     * @param {CellRange} [cellRange] Selection cell range.
     */
    mergeSelection(cellRange?: CellRange | undefined): void;
    /**
     * Unmerges the selection provided as a cell range.
     *
     * @param {CellRange} [cellRange] Selection cell range.
     */
    unmergeSelection(cellRange?: CellRange | undefined): void;
    /**
     * Merges cells in the provided cell range.
     *
     * @private
     * @param {CellRange} cellRange Cell range to merge.
     * @param {boolean} [auto=false] `true` if is called automatically, e.g. At initialization.
     * @param {boolean} [preventPopulation=false] `true`, if the method should not run `populateFromArray` at the end,
     *   but rather return its arguments.
     * @returns {Array|boolean|null} Returns an array of [row, column, dataUnderCollection] if preventPopulation is set to
     *   true. Otherwise, it returns `null` when the range was merged and `false` when the merge was refused.
     * @fires Hooks#beforeMergeCells
     * @fires Hooks#afterMergeCells
     */
    mergeRange(cellRange: CellRange, auto?: boolean, preventPopulation?: boolean): false | (number | unknown[][])[] | null;
    /**
     * Unmerges the selection provided as a cell range. If no cell range is provided, it uses the current selection.
     *
     * @private
     * @param {CellRange} cellRange Selection cell range.
     * @param {boolean} [auto=false] `true` if called automatically by the plugin.
     * @fires Hooks#beforeUnmergeCells
     * @fires Hooks#afterUnmergeCells
     */
    unmergeRange(cellRange: CellRange, auto?: boolean): void;
    /**
     * Returns the merges and their anchors, for UndoRedo. When they did not change since the previous
     * capture, the previous list itself is returned.
     *
     * @private
     * @param {*} previous The value the previous capture returned.
     * @returns {Array|undefined}
     */
    captureState(previous: unknown): unknown;
    /**
     * Lists the physical columns of the merges that differ between the two sides of an undo step, for
     * the UndoRedo check of a `columns` settings update.
     *
     * @private
     * @param {*} state The merges on one side of the step.
     * @param {*} other The merges on the other side.
     * @returns {number[]|null} `null` when a merge's columns are not known.
     */
    getStateColumns(state: unknown, other: unknown): readonly number[] | null;
    /**
     * Puts back the merges a `captureState()` call recorded. It runs after UndoRedo restored the index
     * maps, so the recorded geometry addresses the same cells again; the merged cells' meta travels in
     * the UndoRedo journal. No merge hook fires: the merges are restored, not made.
     *
     * Given the step's other side, only the merges the step changed are written back, so a merge made
     * outside any step since – an `updateSettings({ mergeCells })` – survives the undo. After a replay
     * that inserted or removed rows or columns the live merges are numbered like the restored side, not
     * like the other one, so the whole list is restored instead.
     *
     * @private
     * @param {*} state The recorded merges.
     * @param {object} [context] The step being restored.
     */
    restoreState(state: unknown, context?: PluginRestoreContext): void;
    /**
     * Merges or unmerges, based on the cell range provided as `cellRange`.
     *
     * @private
     * @param {CellRange} cellRange The cell range to merge or unmerged.
     */
    toggleMerge(cellRange: CellRange): void;
    /**
     * Merges the specified range.
     *
     * @param {number} startRow Visual start row of the merged cell.
     * @param {number} startColumn Visual start column of the merged cell.
     * @param {number} endRow Visual end row of the merged cell.
     * @param {number} endColumn Visual end column of the merged cell.
     * @fires Hooks#beforeMergeCells
     * @fires Hooks#afterMergeCells
     */
    merge(startRow: number, startColumn: number, endRow: number, endColumn: number): void;
    /**
     * Unmerges the merged cell in the provided range.
     *
     * @param {number} startRow Visual start row of the merged cell.
     * @param {number} startColumn Visual start column of the merged cell.
     * @param {number} endRow Visual end row of the merged cell.
     * @param {number} endColumn Visual end column of the merged cell.
     * @fires Hooks#beforeUnmergeCells
     * @fires Hooks#afterUnmergeCells
     */
    unmerge(startRow: number, startColumn: number, endRow: number, endColumn: number): void;
    /**
     * Register shortcuts responsible for toggling a merge.
     *
     * @private
     */
    registerShortcuts(): void;
    /**
     * Unregister shortcuts responsible for toggling a merge.
     *
     * @private
     */
    unregisterShortcuts(): void;
    /**
     * Modify viewport start when needed.
     *
     * @private
     * @param {object} calc The row calculator object.
     * @param {number} nrOfColumns Number of visual columns.
     */
    modifyViewportRowStart(calc: {
        startRow: number;
        endRow: number;
    }, nrOfColumns: number): void;
    /**
     * Modify viewport end when needed.
     *
     * @private
     * @param {object} calc The row calculator object.
     * @param {number} nrOfColumns Number of visual columns.
     */
    modifyViewportRowEnd(calc: {
        startRow: number;
        endRow: number;
    }, nrOfColumns: number): void;
    /**
     * Modify viewport start when needed.
     *
     * @private
     * @param {object} calc The column calculator object.
     * @param {number} nrOfRows Number of visual rows.
     */
    modifyViewportColumnStart(calc: {
        startColumn: number;
        endColumn: number;
    }, nrOfRows: number): void;
    /**
     * Modify viewport end when needed.
     *
     * @private
     * @param {object} calc The column calculator object.
     * @param {number} nrOfRows Number of visual rows.
     */
    modifyViewportColumnEnd(calc: {
        startColumn: number;
        endColumn: number;
    }, nrOfRows: number): void;
    /**
     * Translates merged cell coordinates to renderable indexes.
     *
     * @private
     * @param {number} parentRow Visual row index.
     * @param {number} rowspan Rowspan.
     * @param {number} parentColumn Visual column index.
     * @param {number} colspan Colspan.
     * @returns {Array<number>} A two-element array of `[renderableRow, renderableColumn]`.
     */
    translateMergedCellToRenderable(parentRow: number, rowspan: number, parentColumn: number, colspan: number): [number, number];
}
