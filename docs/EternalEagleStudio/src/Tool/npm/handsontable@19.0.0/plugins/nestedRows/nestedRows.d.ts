import { BasePlugin } from '../base';
import DataManager from './data/dataManager';
import CollapsingUI from './ui/collapsing';
import HeadersUI from './ui/headers';
import ContextMenuUI from './ui/contextMenu';
import type { TrimmingMap } from '../../translations';
import RowMoveController from './utils/rowMoveController';
export declare const PLUGIN_KEY = "nestedRows";
export declare const PLUGIN_PRIORITY = 300;
/**
 * @plugin NestedRows
 * @class NestedRows
 *
 * @description
 * Plugin responsible for displaying and operating on data sources with nested structures.
 */
export declare class NestedRows extends BasePlugin {
    #private;
    /**
     * Returns the plugin key used to identify and access this plugin within Handsontable.
     */
    static get PLUGIN_KEY(): string;
    /**
     * Returns the priority value that determines the plugin's initialization order relative to other plugins.
     */
    static get PLUGIN_PRIORITY(): number;
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Reference to the DataManager instance.
     *
     * @private
     * @type {object}
     */
    dataManager: DataManager | null;
    /**
     * Reference to the HeadersUI instance.
     *
     * @private
     * @type {object}
     */
    headersUI: HeadersUI | null;
    /**
     * Reference to the CollapsingUI instance.
     *
     * @private
     * @type {object}
     */
    collapsingUI: CollapsingUI | null;
    /**
     * Reference to the ContextMenuUI instance.
     *
     * @private
     * @type {object}
     */
    contextMenuUI: ContextMenuUI | null;
    /**
     * Reference to the RowMoveController instance.
     *
     * @private
     * @type {object}
     */
    rowMoveController: RowMoveController | null;
    /**
     * Map of skipped rows by plugin.
     *
     * @private
     * @type {null|TrimmingMap}
     */
    collapsedRowsMap: TrimmingMap | null;
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link NestedRows#enablePlugin} method is called.
     *
     * It answers `false` while the plugin waits for data it can handle, so a settings update that does not
     * carry `nestedRows` does not turn it on over the same data.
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
     *
     * The header decoration is stripped last, after the hooks are gone. `afterGetRowHeader` is the
     * only code that ever removes it, and Walkontable recycles `<th>` elements, so anything left in
     * one once that hook is unregistered stays for the instance's life (DEV-2982). Stripping before
     * the teardown would leave a window: `unregisterMap()` fires the public
     * `afterRowSequenceCacheUpdate` hook, and a consumer rendering from it would re-decorate the
     * headers while `afterGetRowHeader` is still registered.
     */
    disablePlugin(): void;
    /**
     * Updates the plugin's state.
     *
     * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
     *  - [`nestedRows`](@/api/options.md#nestedrows)
     *
     * Whenever the data manager is empty – which is every enable transition, because `enablePlugin()`
     * builds a fresh one – the source data is taken from the settings. See the plugin's `AGENTS.md` for
     * why it cannot come from `getSourceData()`.
     */
    updatePlugin(): void;
    /**
     * Sizes the row header to the depth of the tree. Core runs it once after each enable or update, when the
     * data is loaded, before the next render: `enablePlugin()` builds a new `HeadersUI` whose width cache starts
     * empty, and left empty the header keeps the grid default and clips the indentation and the collapse button.
     *
     * @private
     */
    onGridReady(): void;
    /**
     * Keeps the row index maps in step with a plugin that `updateSettings()` just turned on or off.
     *
     * @private
     * @param {object} newSettings New set of settings passed to the `updateSettings()` method.
     */
    onUpdateSettings(newSettings: Record<string, unknown>): void;
    /**
     * Register shortcuts responsible for toggling collapsible columns.
     *
     * @private
     */
    registerShortcuts(): void;
    /**
     * Collapses or expands a parent row in answer to a user gesture - the row header button, or a key
     * pressed on a focused row header - and announces the result to assistive technologies through a
     * polite live region.
     *
     * The public methods do not announce: an app calling them knows what it changed and can tell the
     * user itself, and `collapseAll()` would otherwise queue one message per parent.
     *
     * The <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+arrow keys reach this method too. On a focused row header they
     * replace the grid's own jump to the row's edge outright - with nothing to expand, collapse, or walk
     * up to, they do nothing - so the chord means one thing on a tree row's header. From a cell the jump
     * is untouched. The plain arrows are left to the grid's navigation, which is the WAI-ARIA treegrid
     * pattern's cell-focus mode: there the arrows only move the focus. The number of rows shown counts
     * rendered rows, so rows the `HiddenRows` plugin hides are left out.
     *
     * @private
     * @param {number} physicalRow Physical index of the parent row.
     * @param {'collapse'|'expand'} action The change to make.
     * @returns {boolean} `true` when the state changed.
     */
    toggleParentByUser(physicalRow: number, action: 'collapse' | 'expand'): boolean;
    /**
     * Unregister shortcuts responsible for toggling collapsible columns.
     *
     * @private
     */
    unregisterShortcuts(): void;
    /**
     * Collapses every top-level parent row, which hides all of their descendants.
     *
     * A parent that was already collapsed inside another one stays collapsed.
     *
     * @fires Hooks#beforeRowCollapse
     * @fires Hooks#afterRowCollapse
     */
    collapseAll(): void;
    /**
     * Expands every collapsed parent row at every nesting level, so no row stays hidden.
     *
     * @fires Hooks#beforeRowExpand
     * @fires Hooks#afterRowExpand
     */
    expandAll(): void;
    /**
     * Collapses a parent row, which hides its children.
     *
     * @param {number} row Visual row index of the parent.
     * @returns {boolean} `true` if the collapsed state changed. `false` when the row is not a parent,
     * when it is already collapsed, or when the {@link Hooks#beforeRowCollapse} hook blocked the action.
     * @fires Hooks#beforeRowCollapse
     * @fires Hooks#afterRowCollapse
     */
    collapseParent(row: number): boolean;
    /**
     * Expands a parent row, which shows its children again.
     *
     * @param {number} row Visual row index of the parent.
     * @returns {boolean} `true` if the collapsed state changed. `false` when the row is not a parent,
     * when it is already expanded, or when the {@link Hooks#beforeRowExpand} hook blocked the action.
     * @fires Hooks#beforeRowExpand
     * @fires Hooks#afterRowExpand
     */
    expandParent(row: number): boolean;
    /**
     * Collapses an expanded parent row, or expands a collapsed one. This is the same action as clicking
     * the button in the row header or pressing Enter on it.
     *
     * @param {number} row Visual row index of the parent.
     * @returns {boolean} `true` if the collapsed state changed.
     * @fires Hooks#beforeRowCollapse
     * @fires Hooks#afterRowCollapse
     * @fires Hooks#beforeRowExpand
     * @fires Hooks#afterRowExpand
     */
    toggleParent(row: number): boolean;
    /**
     * Returns the physical row indexes of every parent row that is collapsed.
     *
     * The indexes are physical, not visual, because a parent collapsed inside another collapsed parent
     * is trimmed and therefore has no visual index at all. Physical indexes are also what you want to
     * store when saving the state. Convert one with {@link Core#toVisualRow}.
     *
     * @returns {number[]} Physical row indexes, sorted ascending.
     */
    getCollapsedParents(): number[];
    /**
     * Checks whether a parent row is collapsed.
     *
     * @param {number} row Visual row index of the parent.
     * @returns {boolean} `true` if the row is a parent and its children are hidden.
     */
    isParentCollapsed(row: number): boolean;
    /**
     * Checks whether a row has children.
     *
     * @param {number} row Visual row index.
     * @returns {boolean}
     */
    isParent(row: number): boolean;
    /**
     * Returns how deeply a row is nested. Top-level rows are at level `0`.
     *
     * @param {number} row Visual row index.
     * @returns {number|null} The nesting level, or `null` when the row does not exist.
     */
    getRowLevel(row: number): number | null;
    /**
     * Returns the parent of a row.
     *
     * A visible row always has visible ancestors, so the returned index is visual like the argument.
     *
     * @param {number} row Visual row index.
     * @returns {number|null} Visual row index of the parent, or `null` for a top-level row.
     */
    getRowParent(row: number): number | null;
    /**
     * Counts the children of a row.
     *
     * @param {number} row Visual row index.
     * @param {boolean} [recursive=false] `true` counts every descendant, `false` counts only the direct
     * children.
     * @returns {number}
     */
    countChildren(row: number, recursive?: boolean): number;
    /**
     * Expands every ancestor of a row, so that a row hidden inside collapsed parents becomes visible.
     *
     * Takes a physical row index, because the row you want to reveal is hidden and therefore has no
     * visual index.
     *
     * @param {number} row Physical row index of the row to reveal.
     * @returns {boolean} `true` if anything was expanded.
     * @fires Hooks#beforeRowExpand
     * @fires Hooks#afterRowExpand
     */
    expandToRow(row: number): boolean;
    /**
     * Shows rows down to the given nesting level and collapses everything deeper.
     *
     * Level `0` leaves only the top-level rows visible.
     *
     * This runs as two steps - an expand and a collapse - so it fires both pairs of hooks. Returning
     * `false` from {@link Hooks#beforeRowExpand} cancels the whole call and leaves the grid as it was.
     * Returning `false` from {@link Hooks#beforeRowCollapse} blocks only the collapse step, so the
     * expand step stays applied.
     *
     * @param {number} level The deepest nesting level that stays expanded.
     * @fires Hooks#beforeRowCollapse
     * @fires Hooks#afterRowCollapse
     * @fires Hooks#beforeRowExpand
     * @fires Hooks#afterRowExpand
     */
    expandToLevel(level: number): void;
    /**
     * Clears a column range, including the rows that collapsed parents hide.
     *
     * A collapsed parent's descendants are trimmed, so they have no visual index, and a clear that
     * walks the visual rows of a column - the predefined "Clear column" menu item - never reaches them
     * (DEV-150). `clearVisibleRows` clears the visual rows exactly as it would without this plugin,
     * with its validators, its `beforeChange`/`afterChange` hooks, and its selection untouched. The
     * rows hidden under a collapsed parent that is visible at or above `endRow` are then cleared in the
     * source data, by row object, so a listener that restructures the tree during the visible clear
     * cannot redirect the write. They report through `afterSetSourceDataAtCell`, not `afterChange`,
     * and are not validated, as every `setSourceDataAtCell()` write. Read-only cells and rows trimmed
     * by another plugin (TrimRows) are skipped, as the visible clear skips them.
     *
     * Both writes run in one `change` operation, so UndoRedo records them as one undo step.
     *
     * @private
     * @param {number} endRow The last visual row the clear reaches.
     * @param {number} startColumn The first visual column to clear.
     * @param {number} endColumn The last visual column to clear.
     * @param {string} source The change source both writes carry.
     * @param {Function} clearVisibleRows Clears the visual rows.
     */
    clearCollapsedRows(endRow: number, startColumn: number, endColumn: number, source: string, clearVisibleRows: () => void): void;
    /**
     * Tells whether a column range holds an editable cell in a row that a collapsed parent hides.
     * The "Clear column" item reads it to stay enabled when every visible cell is read-only.
     *
     * @private
     * @param {number} endRow The last visual row to look under.
     * @param {number} startColumn The first visual column.
     * @param {number} endColumn The last visual column.
     * @returns {boolean}
     */
    hasEditableCollapsedRowCell(endRow: number, startColumn: number, endColumn: number): boolean;
    /**
     * Enable the modify hook skipping flag - allows retrieving the data from Handsontable without this plugin's
     * modifications.
     *
     * @private
     */
    disableCoreAPIModifiers(): void;
    /**
     * Disable the modify hook skipping flag.
     *
     * @private
     */
    enableCoreAPIModifiers(): void;
    /**
     * The modifyRowData hook callback.
     *
     * @private
     * @param {number} row Visual row index.
     * @returns {boolean}
     */
    onModifyRowData(row: number): unknown;
    /**
     * Modify the source data length to match the length of the nested structure.
     *
     * @private
     * @returns {number}
     */
    onModifySourceLength(): number | undefined;
    /**
     * Returns the shape of the nested source, for UndoRedo. When it did not change since the previous
     * capture, the previous shape itself is returned.
     *
     * @private
     * @param {*} previous The value the previous capture returned.
     * @returns {object|undefined}
     */
    captureSourceStructure(previous: unknown): unknown;
    /**
     * Puts the nested source back into a shape `captureSourceStructure()` returned.
     *
     * @private
     * @param {*} state The recorded shape.
     */
    restoreSourceStructure(state: unknown): void;
    /**
     * Returns the parents the user collapsed, for UndoRedo. The rows they trim are restored with the
     * rest of the index maps. When the list did not change since the previous capture, the previous
     * state itself is returned.
     *
     * @private
     * @param {*} previous The value the previous capture returned.
     * @returns {object|undefined}
     */
    captureState(previous: unknown): unknown;
    /**
     * Puts back the collapsed parents a `captureState()` call recorded.
     *
     * @private
     * @param {*} state The recorded state.
     */
    restoreState(state: unknown): void;
    /**
     * The collapsed parents are rows, so a `columns` settings update never makes a collapse unsafe to
     * undo.
     *
     * @private
     * @returns {number[]}
     */
    getStateColumns(): readonly number[];
    /**
     * @private
     * @param {number} index The index where the data was spliced.
     * @param {number} amount An amount of items to remove.
     * @param {object} element An element to add.
     * @returns {boolean}
     */
    onBeforeDataSplice(index: number, amount: number, element: Record<string, unknown>): boolean;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
