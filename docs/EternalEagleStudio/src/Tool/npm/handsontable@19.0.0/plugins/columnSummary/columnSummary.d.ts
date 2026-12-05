import { BasePlugin } from '../base';
import Endpoints, { type EndpointConfig } from './endpoints';
export declare const PLUGIN_KEY = "columnSummary";
export declare const PLUGIN_PRIORITY = 220;
export interface SummaryEndpoint {
    ranges?: number[][];
    sourceColumn?: number;
    destinationRow?: number;
    destinationColumn?: number;
    forceNumeric?: boolean;
    includeSummaryResults?: boolean;
    type?: string;
    result?: number | string;
    customFunction?: ((this: ColumnSummary, endpoint: SummaryEndpoint) => number | string) | null;
    [key: string]: unknown;
}
/**
 * @plugin ColumnSummary
 * @class ColumnSummary
 *
 * @description
 * The `ColumnSummary` plugin lets you [easily summarize your columns](@/guides/columns/column-summary/column-summary.md).
 *
 * You can use the [built-in summary functions](@/guides/columns/column-summary/column-summary.md#built-in-summary-functions),
 * or implement a [custom summary function](@/guides/columns/column-summary/column-summary.md#implement-a-custom-summary-function).
 *
 * For each column summary, you can set the following configuration options:
 *
 * | Option | Required | Type | Default | Description |
 * |---|---|---|---|---|
 * | `sourceColumn` | No | Number | Same as `destinationColumn` | [Selects a column to summarize](@/guides/columns/column-summary/column-summary.md#step-2-select-cells-that-you-want-to-summarize) |
 * | `ranges` | No | Array | - | [Selects ranges of rows to summarize](@/guides/columns/column-summary/column-summary.md#step-2-select-cells-that-you-want-to-summarize) |
 * | `type` | Yes | String | - | [Sets a summary function](@/guides/columns/column-summary/column-summary.md#step-3-calculate-your-summary) |
 * | `destinationRow` | Yes | Number | - | [Sets the destination cell's row coordinate](@/guides/columns/column-summary/column-summary.md#step-4-provide-the-destination-cell-s-coordinates) |
 * | `destinationColumn` | Yes | Number | - | [Sets the destination cell's column coordinate](@/guides/columns/column-summary/column-summary.md#step-4-provide-the-destination-cell-s-coordinates) |
 * | `forceNumeric` | No | Boolean | `false` | [Forces the summary to treat non-numerics as numerics](@/guides/columns/column-summary/column-summary.md#force-numeric-values) |
 * | `reversedRowCoords` | No | Boolean | `false` | [Reverses the row coordinate, count row coordinates backward](@/guides/columns/column-summary/column-summary.md#step-5-make-room-for-the-destination-cell). Useful when displaying summary results at the bottom of the grid, as it allows you to reference rows relative to the last row (e.g., `destinationRow: 0` refers to the last row when this option is enabled) |
 * | `suppressDataTypeErrors` | No | Boolean | `true` | [Suppresses data type errors](@/guides/columns/column-summary/column-summary.md#throw-data-type-errors) |
 * | `readOnly` | No | Boolean | `true` | Makes summary cell [read-only](@/api/options.md#readonly). The plugin keeps the cell read-only: the "Read only" menu item and [`setCellMeta()`](@/api/core.md#setcellmeta) can't make it editable |
 * | `roundFloat` | No | Number/<br>Boolean | - | [Rounds summary result](@/guides/columns/column-summary/column-summary.md#round-a-column-summary-result) |
 * | `includeSummaryResults` | No | Boolean | `false` | [Includes the results of other summaries that sit inside the range](@/guides/columns/column-summary/column-summary.md#include-nested-summary-results) |
 * | `customFunction` | No | Function | - | [Lets you add a custom summary function](@/guides/columns/column-summary/column-summary.md#implement-a-custom-summary-function) |
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   columnSummary: [
 *     {
 *       type: 'min',
 *       destinationRow: 4,
 *       destinationColumn: 1,
 *     },
 *     {
 *       type: 'max',
 *       destinationRow: 0,
 *       destinationColumn: 3,
 *       reversedRowCoords: true
 *     },
 *     {
 *       type: 'sum',
 *       destinationRow: 4,
 *       destinationColumn: 5,
 *       forceNumeric: true
 *     }
 *   ]
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={getData()}
 *   colHeaders={true}
 *   rowHeaders={true}
 *   columnSummary={[
 *     {
 *       type: 'min',
 *       destinationRow: 4,
 *       destinationColumn: 1,
 *     },
 *     {
 *       type: 'max',
 *       destinationRow: 0,
 *       destinationColumn: 3,
 *       reversedRowCoords: true
 *     },
 *     {
 *       type: 'sum',
 *       destinationRow: 4,
 *       destinationColumn: 5,
 *       forceNumeric: true
 *     }
 *   ]}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * settings = {
 *   data: getData(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   columnSummary: [
 *     {
 *       type: "min",
 *       destinationRow: 4,
 *       destinationColumn: 1,
 *     },
 *     {
 *       type: "max",
 *       destinationRow: 0,
 *       destinationColumn: 3,
 *       reversedRowCoords: true,
 *     },
 *     {
 *       type: "sum",
 *       destinationRow: 4,
 *       destinationColumn: 5,
 *       forceNumeric: true,
 *     },
 *   ],
 * };
 * ```
 *
 * ```html
 * <hot-table [settings]="settings"></hot-table>
 * ```
 * :::
 */
export declare class ColumnSummary extends BasePlugin {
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
     * The Endpoints class instance. Used to make all endpoint-related operations.
     *
     * @private
     * @type {null|Endpoints}
     */
    endpoints: Endpoints | null;
    /**
     * Plugin settings provided by the user, or `null` if none were supplied.
     */
    settings: Record<string, unknown> | null;
    /**
     * The endpoint configuration object currently being processed during a summary calculation.
     */
    currentEndpoint: unknown;
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link ColumnSummary#enablePlugin} method is called.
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
     * When the settings turn the plugin off (not the disable step of `updatePlugin()`), the data the grid
     * holds gets its destination values back, so it sums the same input when the plugin comes back.
     */
    disablePlugin(): void;
    /**
     * Updates the plugin's state.
     *
     * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
     *  - [`columnSummary`](@/api/options.md#columnsummary)
     *
     * The endpoints are computed in the ready step, once the call returns and the data is loaded. While
     * core applies the settings ahead of their data (`isDataWorkDeferred()`), `onDataReady()` computes them.
     */
    updatePlugin(): void;
    /**
     * Computes the summaries once the data they describe is loaded. Core's `_applySettingsAndData()`
     * applies settings ahead of their data, and the endpoints wait for this step then: parsed and
     * calculated against the rows the grid still held, they were checked against the wrong size (a
     * false out-of-bounds warning) and their results were written into those rows. Endpoints that were
     * already parsed are recalculated, because the load replaced the rows they read.
     *
     * @private
     */
    onDataReady(): void;
    /**
     * Parses the endpoints and computes the summaries after an enable or update. Core runs it once the call
     * returns, when the data is loaded and the editor manager exists: the results are written through
     * `setDataAtCell()`. At init that is before the `init` hook, with the render held for the first one.
     *
     * @private
     */
    onGridReady(): void;
    /**
     * Puts into a copy of the grid's data the values its destination cells held before the summary
     * results, row for row, so the copy sums its own rows when it is loaded rather than the copied
     * results. The sheets bar calls it on a duplicate of the sheet the grid shows. A copy of other data
     * is left as it is.
     *
     * @private
     * @param {Array} source The data the copy was made from.
     * @param {Array} copy The copy, with the same row order.
     */
    restoreDestinationValuesInCopy(source: unknown[], copy: unknown[]): void;
    /**
     * Returns the endpoints in the form of the plugin's settings, at the positions they hold now, or `null`
     * while the plugin is off or configured with a function. The sheets bar stores them when the user
     * leaves a sheet and applies them on the return, so a summary a row insert moved stays where it went.
     *
     * @private
     * @returns {object[]|null}
     */
    exportEndpointSettings(): EndpointConfig[] | null;
    /**
     * Calculates math for a single endpoint.
     *
     * @private
     * @param {object} endpoint Contains information about the endpoint.
     */
    calculate(endpoint: SummaryEndpoint): void;
    /**
     * Calculates sum of the values contained in ranges provided in the plugin config.
     *
     * @private
     * @param {object} endpoint Contains the endpoint information.
     * @returns {number} Sum for the selected range.
     */
    calculateSum(endpoint: SummaryEndpoint): number;
    /**
     * Returns partial sum of values from a single row range.
     *
     * @private
     * @param {Array} rowRange Range for the sum.
     * @param {number} col Column index.
     * @returns {number} The partial sum.
     */
    getPartialSum(rowRange: number[], col: number): number;
    /**
     * Calculates the minimal value for the selected ranges.
     *
     * @private
     * @param {object} endpoint Contains the endpoint information.
     * @param {string} type `'min'` or `'max'`.
     * @returns {number} Min or Max value.
     */
    calculateMinMax(endpoint: SummaryEndpoint, type: 'min' | 'max'): number | string;
    /**
     * Returns a local minimum of the provided sub-range.
     *
     * @private
     * @param {Array} rowRange Range for the calculation.
     * @param {number} col Column index.
     * @param {string} type `'min'` or `'max'`.
     * @returns {number|null} Min or max value.
     */
    getPartialMinMax(rowRange: number[], col: number, type: 'min' | 'max'): number | null;
    /**
     * Counts empty cells in the provided row range.
     *
     * @private
     * @param {Array} rowRange Row range for the calculation.
     * @param {number} col Column index.
     * @returns {number} Empty cells count.
     */
    countEmpty(rowRange: number[], col: number): number;
    /**
     * Counts the cells that hold a number in the provided row range.
     *
     * @private
     * @param {object} endpoint Contains the endpoint information.
     * @returns {number} Entry count.
     */
    countEntries(endpoint: SummaryEndpoint): number;
    /**
     * Calculates the average value from the cells in the range.
     *
     * @private
     * @param {object} endpoint Contains the endpoint information.
     * @returns {number|string} Average value, or `'Not enough data'` when the range holds no entries.
     */
    calculateAverage(endpoint: SummaryEndpoint): number | string;
    /**
     * Returns a cell value, taking into consideration a basic validation.
     *
     * @private
     * @param {number} row Physical row index.
     * @param {number} col Physical column index.
     * @returns {string} The cell value.
     */
    getCellValue(row: number, col: number): number | string | null;
    /**
     * Checks whether a cell is the destination of a summary configured as `readOnly` (the default).
     *
     * The plugin owns the `readOnly` state of such a cell: it writes it on every recalculation, and
     * nothing else may clear it. The "Read only" menu item leaves these cells out, and a `setCellMeta`
     * that would make one writable, or a `removeCellMeta` of its `readOnly` key, is vetoed.
     *
     * A cache hit alone is not enough: it is keyed by the endpoint's `destinationColumn` as configured
     * and is not re-keyed when a column moves (see the `manualColumnMove` limit in `AGENTS.md`), so it
     * can still name a column a plain cell has since moved into. The cell's own current meta - the
     * `readOnly` flag and the `columnSummaryResult` class the plugin itself writes - confirms the hit.
     *
     * @private
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @returns {boolean}
     */
    isLockedSummaryCell(row: number, column: number): boolean;
}
