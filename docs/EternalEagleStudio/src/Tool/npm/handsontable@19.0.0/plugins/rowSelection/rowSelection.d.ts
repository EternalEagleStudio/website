import { BasePlugin } from '../base';
import { type HeaderCheckboxSummary, type SelectAllScope } from '../../utils/rowScope';
import { type ServerRowSelection } from './rowIdSelection';
export declare const PLUGIN_KEY = "rowSelection";
export declare const PLUGIN_PRIORITY = 385;
/**
 * Who changed the row selection. Passed to the `beforeRowSelectionChange` and
 * `afterRowSelectionChange` hooks.
 */
export type RowSelectionSource = 'checkbox' | 'headerCheckbox' | 'click' | 'keyboard' | 'api' | 'dataChange';
/**
 * The checked rows of one dataset, as {@link RowSelection#_exportViewState} returns them.
 */
export interface RowSelectionViewState {
    /**
     * The physical rows checked in the selection map.
     */
    rows: number[];
    /**
     * The selection by row id of a server-backed grid, or `null` for a grid that holds its own rows.
     */
    server: ServerRowSelection | null;
    /**
     * The number of rows matching the server query.
     */
    serverTotalRows: number;
}
/**
 * A checkbox column whose values are the row selection: its `data` property, or its physical index.
 */
export interface RowSelectionBoundColumn {
    column: string | number;
}
/**
 * How a click on a cell changes the row selection.
 */
export type RowSelectionClickMode = boolean | 'enableSelection' | 'enableDeselection';
/**
 * The `rowSelection` option's object form.
 */
export interface RowSelectionSettings {
    /**
     * `'multiRow'` lets the user select any number of rows, `'singleRow'` at most one.
     */
    mode?: 'multiRow' | 'singleRow';
    /**
     * Shows a checkbox for each row. A function decides it per row.
     */
    checkboxes?: boolean | ((rowData: unknown, physicalRow: number) => boolean);
    /**
     * Shows the "select all" checkbox. Only in the `'multiRow'` mode.
     */
    headerCheckbox?: boolean;
    /**
     * The rows the "select all" checkbox acts on.
     */
    selectAll?: SelectAllScope;
    /**
     * Lets a click on a cell select its row.
     */
    enableClickSelection?: RowSelectionClickMode;
    /**
     * Decides whether a row can be selected.
     */
    isRowSelectable?: (rowData: unknown, physicalRow: number) => boolean;
    /**
     * Hides the checkbox of a row that cannot be selected, instead of disabling it.
     */
    hideDisabledCheckboxes?: boolean;
    /**
     * Where the checkboxes are rendered: an extra row header column, the first visible column, or a
     * checkbox column whose values are the selection (`{ column: 'selected' }`).
     */
    checkboxLocation?: 'rowHeader' | 'firstColumn' | RowSelectionBoundColumn;
    /**
     * How the rows of a [`NestedRows`](@/api/nestedRows.md) tree are selected: a parent through its
     * descendants (`'descendants'`), every row on its own (`'self'`), or only the top-level rows
     * (`'topLevel'`).
     */
    groupSelects?: RowSelectionGroupSelects;
}
/**
 * How the rows of a NestedRows tree are selected.
 *
 * - `'descendants'` - selecting a parent selects every row under it, and a parent shows a mixed
 *   state while only some of the rows under it are selected.
 * - `'self'` - every row, at any level, is selected on its own.
 * - `'topLevel'` - only the top-level rows can be selected.
 */
export type RowSelectionGroupSelects = 'descendants' | 'self' | 'topLevel';
/**
 * @plugin RowSelection
 * @class RowSelection
 *
 * @description
 * The `RowSelection` plugin lets the user select rows with checkboxes, the way a "select all" checkbox
 * works in a mail client or a file manager. The row selection is a state of its own: it is not the
 * cell selection, and the plugin never writes it into the data.
 *
 * By default, the checkboxes are rendered in an extra row header column, and the "select all"
 * checkbox in the corner above it. Set `checkboxLocation` to `'firstColumn'` to render them in the
 * first visible column instead.
 *
 * The selection follows its rows when you sort, filter, move, add, or remove rows.
 * {@link Core#loadData} clears it. {@link Core#updateData} keeps it by row position: the row at each
 * selected position stays selected, whatever record the new data puts there. The framework wrappers
 * call `updateData()` when you pass new `data`, so the selection survives an update that replaces the
 * array. To start over after an update, call {@link RowSelection#deselectAll}. A selection kept in a
 * checkbox column of the data (`checkboxLocation: { column }`) is read from the new data instead.
 *
 * You can set the following configuration options:
 *
 * | Option | Required | Type | Default | Description |
 * |---|---|---|---|---|
 * | `mode` | No | String | `'multiRow'` | `'multiRow'` lets the user select many rows, `'singleRow'` at most one |
 * | `checkboxes` | No | Boolean \| Function | `true` | Shows the row checkboxes. A function `(rowData, physicalRow) => boolean` decides per row |
 * | `headerCheckbox` | No | Boolean | `true` | Shows the "select all" checkbox (`'multiRow'` mode only) |
 * | `selectAll` | No | String | `'all'` | The rows "select all" acts on: `'all'`, `'filtered'`, or `'currentPage'` |
 * | `enableClickSelection` | No | Boolean \| String | `false` | Lets a click on a cell select its row: `true`, `'enableSelection'`, or `'enableDeselection'` |
 * | `isRowSelectable` | No | Function | - | `(rowData, physicalRow) => boolean`. A row that returns `false` cannot be selected |
 * | `hideDisabledCheckboxes` | No | Boolean | `false` | Hides the checkboxes of the rows that cannot be selected, instead of disabling them |
 * | `checkboxLocation` | No | String \| Object | `'rowHeader'` | `'rowHeader'`, `'firstColumn'`, or `{ column }`: a checkbox column whose values are the selection |
 * | `groupSelects` | No | String | `'descendants'` | How the rows of a [`NestedRows`](@/api/nestedRows.md) tree are selected: `'descendants'`, `'self'`, or `'topLevel'` |
 *
 * The "select all" checkbox always describes the rows a click on it acts on. When some of them are
 * selected, it shows the mixed state, and a click selects all of them. Rows hidden by the
 * [`HiddenRows`](@/api/hiddenRows.md) plugin and rows trimmed by the [`TrimRows`](@/api/trimRows.md)
 * plugin are never in its scope, nor in a Shift+click range or a range toggled with Space. With
 * `headerCheckbox: false` or the `'singleRow'` mode, the corner shows no checkbox and a click on it
 * selects nothing.
 *
 * With the [`NestedRows`](@/api/nestedRows.md) plugin, `groupSelects` sets how the rows of the tree
 * are selected. With `'descendants'` (the default), selecting a parent row selects every row under
 * it, and a parent shows a mixed state while only some of the rows under it are selected. With
 * `'self'`, every row is selected on its own. With `'topLevel'`, only the top-level rows can be
 * selected. The `'singleRow'` mode and a bound checkbox column (`checkboxLocation: { column }`) use
 * `'self'` in place of `'descendants'`.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   rowHeaders: true,
 *   rowSelection: {
 *     selectAll: 'filtered',
 *     isRowSelectable: (rowData) => rowData.status !== 'archived',
 *   },
 *   afterRowSelectionChange() {
 *     console.log(hot.getPlugin('rowSelection').getSelectedRowsData());
 *   },
 * });
 *
 * const rowSelectionPlugin = hot.getPlugin('rowSelection');
 *
 * // select the rows at visual indexes 0 and 2
 * rowSelectionPlugin.selectRows([0, 2]);
 *
 * // select every row in the "select all" scope
 * rowSelectionPlugin.selectAll();
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * const hotRef = useRef(null);
 *
 * <HotTable
 *   ref={hotRef}
 *   data={getData()}
 *   rowHeaders={true}
 *   rowSelection={{
 *     selectAll: 'filtered',
 *     isRowSelectable: (rowData) => rowData.status !== 'archived',
 *   }}
 * />
 *
 * const rowSelectionPlugin = hotRef.current.hotInstance.getPlugin('rowSelection');
 *
 * rowSelectionPlugin.selectRows([0, 2]);
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * gridSettings = {
 *   data: this.getData(),
 *   rowHeaders: true,
 *   rowSelection: {
 *     selectAll: 'filtered',
 *   },
 * };
 * ```
 * :::
 */
export declare class RowSelection extends BasePlugin {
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
        mode: string;
        checkboxes: boolean;
        headerCheckbox: boolean;
        selectAll: string;
        enableClickSelection: boolean;
        isRowSelectable: undefined;
        hideDisabledCheckboxes: boolean;
        checkboxLocation: string;
        groupSelects: string;
    };
    /**
     * Returns the validators the plugin settings are checked against.
     */
    static get SETTINGS_VALIDATORS(): {
        mode: (value: unknown) => value is "multiRow" | "singleRow";
        checkboxes: (value: unknown) => value is boolean | ((...args: unknown[]) => unknown);
        headerCheckbox: (value: unknown) => value is boolean;
        selectAll: (value: unknown) => value is SelectAllScope;
        enableClickSelection: (value: unknown) => value is boolean | "enableSelection" | "enableDeselection";
        isRowSelectable: (value: unknown) => value is ((...args: unknown[]) => unknown) | undefined;
        hideDisabledCheckboxes: (value: unknown) => value is boolean;
        groupSelects: (value: unknown) => value is "descendants" | "self" | "topLevel";
        checkboxLocation: (value: unknown) => boolean;
    };
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link RowSelection#enablePlugin} method is called.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Updates the plugin's state.
     *
     * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
     *  - [`rowSelection`](@/api/options.md#rowselection)
     */
    updatePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Checks whether the row is selected.
     *
     * @param {number} row Visual row index.
     * @returns {boolean}
     */
    isRowSelected(row: number): boolean;
    /**
     * Checks whether the row can be selected. A row cannot be selected when the `isRowSelectable`
     * function returns `false` for it or for a parent above it, when it is a nested row and
     * `groupSelects` is `'topLevel'`, when it is a parent with no selectable row under it
     * (`groupSelects: 'descendants'`), or when its cell in a bound checkbox column is read-only.
     *
     * @param {number} row Visual row index.
     * @returns {boolean}
     */
    isRowSelectable(row: number): boolean;
    /**
     * Selects the rows. Rows that cannot be selected are skipped. In the `'singleRow'` mode, only the
     * last row of the list is selected, and every other row is deselected.
     *
     * @param {number[]} rows Visual row indexes.
     * @returns {boolean} `true` if the selection changed.
     */
    selectRows(rows: number[]): boolean;
    /**
     * Deselects the rows.
     *
     * @param {number[]} rows Visual row indexes.
     * @returns {boolean} `true` if the selection changed.
     */
    deselectRows(rows: number[]): boolean;
    /**
     * Toggles the selection of the row.
     *
     * @param {number} row Visual row index.
     * @returns {boolean} `true` if the selection changed.
     */
    toggleRow(row: number): boolean;
    /**
     * Selects every selectable row in the scope.
     *
     * @param {string} [scope] `'all'`, `'filtered'`, or `'currentPage'`. Defaults to the `selectAll` setting.
     * @returns {boolean} `true` if the selection changed.
     */
    selectAll(scope?: SelectAllScope): boolean;
    /**
     * Deselects every row in the scope.
     *
     * @param {string} [scope] `'all'`, `'filtered'`, or `'currentPage'`. Defaults to `'all'`, so that
     * a call clears the whole selection, rows filtered out included.
     * @returns {boolean} `true` if the selection changed.
     */
    deselectAll(scope?: SelectAllScope): boolean;
    /**
     * Returns the visual indexes of the selected rows, in visual order. Selected rows the
     * [`Filters`](@/api/filters.md) plugin filtered out have no visual index and are not listed - use
     * {@link RowSelection#getSelectedPhysicalRows} or {@link RowSelection#getSelectedRowsData} for them.
     *
     * @returns {number[]}
     */
    getSelectedRows(): number[];
    /**
     * Returns the physical indexes of the selected rows, including the rows the
     * [`Filters`](@/api/filters.md) plugin filtered out.
     *
     * @returns {number[]}
     */
    getSelectedPhysicalRows(): number[];
    /**
     * Returns the source data of the selected rows, in physical order, including the rows the
     * [`Filters`](@/api/filters.md) plugin filtered out. With a server-backed grid (the
     * [`DataProvider`](@/api/dataProvider.md) plugin), only the loaded rows have data: use
     * {@link RowSelection#getServerSelection} for the rest.
     *
     * @returns {Array}
     */
    getSelectedRowsData(): unknown[];
    /**
     * Returns the state of the "select all" checkbox: `'checked'`, `'unchecked'`, `'mixed'`, or
     * `'disabled'` (no row in the scope can be selected), with the number of selected and selectable
     * rows in the scope.
     *
     * @returns {{ state: string, selected: number, total: number }}
     */
    getHeaderCheckboxState(): HeaderCheckboxSummary;
    /**
     * Toggles every selectable row in the scope, the way a click on the "select all" checkbox does:
     * a checked checkbox deselects them, an unchecked or mixed one selects them.
     *
     * @returns {boolean} `true` if the selection changed.
     */
    toggleAll(): boolean;
    /**
     * Removes the selected rows from the grid, in one undo step. Only rows with a visual index are
     * removed: selected rows the [`Filters`](@/api/filters.md) plugin filtered out stay. With a
     * server-backed grid after a "select all", the rows on other pages cannot be removed from the
     * client, so nothing is removed and the method returns `false`.
     *
     * @returns {boolean} `true` if any row was removed.
     */
    removeSelectedRows(): boolean;
    /**
     * Returns the visual index of the checkbox column whose values are the selection
     * (`checkboxLocation: { column }`), or `null` when the selection is not bound to a column.
     *
     * @returns {number|null}
     */
    getBoundColumn(): number | null;
    /**
     * Returns the number of selected rows. With a server-backed grid (the
     * [`DataProvider`](@/api/dataProvider.md) plugin) and a "select all" scope other than
     * `'currentPage'`, it counts the rows matching the server query, including the rows on other pages.
     *
     * @returns {number}
     */
    getSelectedCount(): number;
    /**
     * Returns the selection of a server-backed grid (the [`DataProvider`](@/api/dataProvider.md)
     * plugin) in a form your server can apply to the rows it did not send: `selectAll: false` with the
     * ids of the selected rows, or `selectAll: true` with the ids of the rows deselected after "select
     * all". The ids come from the `dataProvider.rowId` option. Returns `null` without a server-backed grid.
     *
     * @returns {{ selectAll: boolean, toggledRowIds: Array }|null}
     */
    getServerSelection(): ServerRowSelection | null;
    /**
     * Replaces the selection of a server-backed grid (the [`DataProvider`](@/api/dataProvider.md)
     * plugin), for example to restore one you saved with {@link RowSelection#getServerSelection}.
     *
     * @param {object} selection The selection.
     * @param {boolean} selection.selectAll Whether every row is selected, except `toggledRowIds`.
     * @param {Array} selection.toggledRowIds The row ids that differ from `selectAll`.
     * @returns {boolean} `true` if the selection was applied.
     */
    setServerSelection(selection: ServerRowSelection): boolean;
    /**
     * Returns the checked rows of the loaded dataset, for the sheets bar to keep with a sheet the user
     * leaves: the physical rows checked in the selection map, and with a server-backed grid the selection
     * by row id and the row count of the server query, which belong to that sheet's server. `null` when
     * the plugin is off or the selection lives in a bound checkbox column, whose values travel with the
     * data.
     *
     * @private
     * @returns {object|null}
     */
    _exportViewState(): RowSelectionViewState | null;
    /**
     * Puts back the checked rows {@link RowSelection#_exportViewState} returned, or clears them for
     * `null`. The sheets bar calls it on a switch, so it runs no selection hook and announces nothing:
     * the user checked those rows on that sheet before. The selection by row id and the server row count
     * are replaced too, so the rows a server-backed sheet checked never show, or get removed, on another
     * sheet. A physical row past the end of the data is dropped. A bound checkbox column is left alone.
     * In the `'singleRow'` mode at most one row stays selected, by the rule a switch to that mode follows,
     * because the mode may have changed while the sheet was hidden.
     *
     * @private
     * @param {object|null} state The checked rows.
     */
    _importViewState(state: RowSelectionViewState | null): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
