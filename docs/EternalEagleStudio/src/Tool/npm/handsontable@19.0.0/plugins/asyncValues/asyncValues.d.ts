import { BasePlugin } from '../base';
import type { AsyncCellInfo, AsyncCellRef, AsyncRowRef, AsyncValueBatchOptions, AsyncValueBatchSource, AsyncValueContext, AsyncValueOptions, AsyncValueProp, AsyncValueResult, AsyncValueSource, AsyncValueState, AsyncValuesSettings } from './types';
export declare const PLUGIN_KEY = "asyncValues";
export declare const PLUGIN_PRIORITY = 340;
/**
 * The source the plugin writes a resolved value with, unless a request names its own.
 */
export declare const ASYNC_VALUES_SOURCE = "AsyncValues.resolve";
export { PENDING_CLASS_NAME, ERROR_CLASS_NAME, INDICATOR_CLASS_NAME, ERROR_MESSAGE_CLASS_NAME, PENDING_MESSAGE_CLASS_NAME, ERROR_MARKER_CLASS_NAME, } from './decoration';
/**
 * @plugin AsyncValues
 * @class AsyncValues
 *
 * @description
 * The AsyncValues plugin lets you compute cell values asynchronously, from promises: a remote lookup,
 * a server-computed column, or an AI model filling a column row by row. While a request is pending,
 * the cell shows a pending indicator. When the promise resolves, the plugin writes the value into the
 * cell. When it rejects, the cell keeps its previous value and shows an error state with the rejection
 * message.
 *
 * Start requests by visual coordinates ({@link AsyncValues#setAsyncValue}, {@link AsyncValues#setAsyncValues}),
 * by physical row or row id ({@link AsyncValues#setAsyncValueAt}, {@link AsyncValues#setAsyncValuesForRows}),
 * or many cells per call of one source ({@link AsyncValues#setAsyncValuesInBatches}).
 *
 * A pending request is canceled, and its `AbortSignal` aborted, when:
 * - the cell's value changes (an edit, a paste, an autofill, an undo, or an API write),
 * - the value of a cell listed in `dependsOn` changes,
 * - a new request starts for the same cell,
 * - the row is removed, or the data is replaced with rows that no longer hold it,
 * - a column is inserted or removed at or before the cell's column, in array data.
 *
 * A late result of a canceled request is ignored. Requests follow their row's physical index, so
 * sorting, filtering, or moving rows on the client while a request is pending still lands the result
 * on the right record. With row ids (the `rowId` option, or `dataProvider.rowId`), requests also follow
 * their rows through `loadData()` and `updateData()`. The plugin cannot be enabled together with the
 * `NestedRows` plugin.
 *
 * The plugin writes a resolved value with the `'AsyncValues.resolve'` source (or the request's own
 * `source`), and by default without an undo step. The write goes through `beforeChange` and the cell's
 * validator, so either can still change or reject the value. A cell's state is available in its cell
 * meta as `asyncState` (`'pending'`, `'error'`, or `null`) and `asyncError` (the error message, or `null`).
 *
 * To enable the plugin, set the {@link Options#asyncValues} option to `true` or to an object.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(container, {
 *   data: [{ id: 1, sku: 'A-100', name: null }],
 *   columns: [{ data: 'sku' }, { data: 'name' }],
 *   rowId: 'id',
 *   asyncValues: { concurrency: 4 },
 * });
 *
 * const asyncValues = hot.getPlugin('asyncValues');
 *
 * asyncValues.setAsyncValuesForRows('all', 'name', async({ physicalRow, signal }) => {
 *   const sku = hot.getSourceDataAtCell(physicalRow, 'sku');
 *   const response = await fetch(`/api/products/${sku}`, { signal });
 *
 *   return (await response.json()).name;
 * }, { dependsOn: ['sku'] });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * const hotRef = useRef(null);
 *
 * <HotTable
 *   ref={hotRef}
 *   data={[{ id: 1, sku: 'A-100', name: null }]}
 *   columns={[{ data: 'sku' }, { data: 'name' }]}
 *   rowId="id"
 *   asyncValues={{ concurrency: 4 }}
 * />
 *
 * const asyncValues = hotRef.current.hotInstance.getPlugin('asyncValues');
 *
 * asyncValues.setAsyncValuesForRows(
 *   'all',
 *   'name',
 *   ({ physicalRow, signal }) => fetchProductName(physicalRow, signal),
 *   { dependsOn: ['sku'] },
 * );
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * gridSettings = {
 *   data: [{ id: 1, sku: 'A-100', name: null }],
 *   columns: [{ data: 'sku' }, { data: 'name' }],
 *   rowId: 'id',
 *   asyncValues: { concurrency: 4 },
 * };
 *
 * const asyncValues = this.hotTable.hotInstance.getPlugin('asyncValues');
 *
 * asyncValues.setAsyncValuesForRows(
 *   'all',
 *   'name',
 *   ({ physicalRow, signal }) => fetchProductName(physicalRow, signal),
 *   { dependsOn: ['sku'] },
 * );
 * ```
 *
 * ```html
 * <hot-table [settings]="gridSettings"></hot-table>
 * ```
 * :::
 */
export declare class AsyncValues extends BasePlugin {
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
        flush: AsyncValuesSettings["flush"];
        concurrency: number;
        copyPendingAs: AsyncValuesSettings["copyPendingAs"];
        saveToDataProvider: boolean;
    };
    /**
     * Returns an object of validator functions used to type-check each settings property at runtime.
     */
    static get SETTINGS_VALIDATORS(): {
        flush: (value: unknown) => boolean;
        concurrency: (value: unknown) => boolean;
        copyPendingAs: (value: unknown) => value is "previous" | "empty";
        saveToDataProvider: (value: unknown) => value is boolean;
    };
    /**
     * Checks if the plugin is enabled in the Handsontable settings.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Updates the plugin's state. This method is executed when `updateSettings()` is invoked with the
     * `asyncValues` option. The requests keep running, because the framework wrappers send the option
     * again on every update; a raised `concurrency` starts the queued sources that now fit.
     */
    updatePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance. Cancels every pending request
     * and clears every error state.
     */
    disablePlugin(): void;
    /**
     * Starts an asynchronous computation of a cell's value, by visual coordinates.
     *
     * The cell shows the pending state until the request settles. A request already pending for the
     * cell is canceled first, and an error state is cleared.
     *
     * The returned promise resolves with `{ status: 'resolved' }` once the plugin passes the value to
     * the grid. A `beforeChange` listener or the cell's validator can still change or reject it, and an
     * asynchronous validator delays the write.
     *
     * @since 19.0.0
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @param {Function|Promise} source A function that returns a promise of the value, or the promise
     * itself. The function receives an object with the `signal` (an `AbortSignal`), `row`, `column`,
     * `physicalRow`, `prop`, and `rowId` of the cell.
     * @param {object} [options] The request options: `dependsOn`, `source`, `meta`, `undo`, and `keepSource`.
     * @fires Hooks#beforeAsyncValueStart
     * @fires Hooks#afterAsyncValueCancel
     * @fires Hooks#afterAsyncValueStart
     * @throws {Error} When the plugin is disabled, or the coordinates point outside the grid.
     * A hook listener's error is thrown too, once the call has started its other cells.
     * @returns {Promise<object>} A promise that never rejects. It resolves with an object that describes
     * how the request ended: `{ status: 'resolved', value }`, `{ status: 'rejected', error, message }`,
     * or `{ status: 'canceled', reason }`.
     */
    setAsyncValue(row: number, column: number, source: AsyncValueSource, options?: AsyncValueOptions): Promise<AsyncValueResult>;
    /**
     * Starts an asynchronous computation of a cell's value, by visual coordinates (`{ row, column }`), by
     * physical row (`{ physicalRow, prop }`), or by row id (`{ rowId, prop }`). A physical row or a row id
     * also reaches a row that is filtered out or trimmed.
     *
     * @since 19.0.0
     * @param {object} cell The cell.
     * @param {Function|Promise} source A function that returns a promise of the value, or the promise itself
     * (see {@link AsyncValues#setAsyncValue}).
     * @param {object} [options] The request options (see {@link AsyncValues#setAsyncValue}).
     * @fires Hooks#beforeAsyncValueStart
     * @fires Hooks#afterAsyncValueCancel
     * @fires Hooks#afterAsyncValueStart
     * @throws {Error} When the plugin is disabled, or the cell does not exist.
     * A hook listener's error is thrown too, once the call has started its other cells.
     * @returns {Promise<object>} A promise of how the request ended (see {@link AsyncValues#setAsyncValue}).
     */
    setAsyncValueAt(cell: AsyncCellRef, source: AsyncValueSource, options?: AsyncValueOptions): Promise<AsyncValueResult>;
    /**
     * Starts an asynchronous computation for every cell of a range of visual coordinates, and renders
     * once. The `source` function is called once per cell.
     *
     * @since 19.0.0
     * @param {number} rowFrom Visual index of the first row.
     * @param {number} columnFrom Visual index of the first column.
     * @param {number} rowTo Visual index of the last row.
     * @param {number} columnTo Visual index of the last column.
     * @param {Function} source A function that returns a promise of a cell's value (see
     * {@link AsyncValues#setAsyncValue}).
     * @param {object} [options] The request options, shared by every cell (see {@link AsyncValues#setAsyncValue}).
     * @fires Hooks#beforeAsyncValueStart
     * @fires Hooks#afterAsyncValueCancel
     * @fires Hooks#afterAsyncValueStart
     * @throws {Error} When the plugin is disabled, or the range reaches outside the grid.
     * A hook listener's error is thrown too, once the call has started its other cells.
     * @returns {Promise<object[]>} A promise of the results, one per cell, in row-major order.
     */
    setAsyncValues(rowFrom: number, columnFrom: number, rowTo: number, columnTo: number, source: (context: AsyncValueContext) => PromiseLike<unknown>, options?: AsyncValueOptions): Promise<AsyncValueResult[]>;
    /**
     * Starts an asynchronous computation of one column for many rows, by physical row or by row id.
     * `'all'` takes every row of the data, the rows that are filtered out or trimmed included. The
     * `source` function is called once per cell.
     *
     * @since 19.0.0
     * @param {string|Array} rows `'all'`, or the rows as `{ physicalRow }` or `{ rowId }` objects.
     * @param {string|number} prop The property of the column.
     * @param {Function} source A function that returns a promise of a cell's value (see
     * {@link AsyncValues#setAsyncValue}).
     * @param {object} [options] The request options, shared by every cell (see {@link AsyncValues#setAsyncValue}).
     * @fires Hooks#beforeAsyncValueStart
     * @fires Hooks#afterAsyncValueCancel
     * @fires Hooks#afterAsyncValueStart
     * @throws {Error} When the plugin is disabled, a row does not exist, or the column cannot hold values.
     * A hook listener's error is thrown too, once the call has started its other cells.
     * @returns {Promise<object[]>} A promise of the results, one per row, in the order of `rows`.
     */
    setAsyncValuesForRows(rows: 'all' | AsyncRowRef[], prop: AsyncValueProp, source: (context: AsyncValueContext) => PromiseLike<unknown>, options?: AsyncValueOptions): Promise<AsyncValueResult[]>;
    /**
     * Starts an asynchronous computation of one column for many rows, with one call of `source` per batch
     * of up to `batchSize` cells (default `25`). Rows are given as in {@link AsyncValues#setAsyncValuesForRows}.
     *
     * `source` receives the cells' contexts and the batch's `AbortSignal`, and resolves with an array aligned
     * with the cells: an element that is an `Error` rejects that cell, and a missing element rejects it with
     * an empty message. A rejection, or an answer that is not an array, rejects every cell of the batch. Each
     * cell settles on its own, and the batch's signal aborts only when every cell of the batch was canceled.
     * A batch takes one concurrency slot. A row listed twice is computed once.
     *
     * @since 19.0.0
     * @param {string|Array} rows `'all'`, or the rows as `{ physicalRow }` or `{ rowId }` objects.
     * @param {string|number} prop The property of the column.
     * @param {Function} source A function that receives the cells and a signal, and returns a promise of
     * their values.
     * @param {object} [options] The request options (see {@link AsyncValues#setAsyncValue}), and `batchSize`.
     * @fires Hooks#beforeAsyncValueStart
     * @fires Hooks#afterAsyncValueCancel
     * @fires Hooks#afterAsyncValueStart
     * @throws {Error} When the plugin is disabled, a row does not exist, or the column cannot hold values.
     * A hook listener's error is thrown too, once the call has started its other cells.
     * @returns {Promise<object[]>} A promise of the results, one per row, in the order of `rows`.
     */
    setAsyncValuesInBatches(rows: 'all' | AsyncRowRef[], prop: AsyncValueProp, source: AsyncValueBatchSource, options?: AsyncValueBatchOptions): Promise<AsyncValueResult[]>;
    /**
     * Cancels the pending request of a cell, or clears its error state.
     *
     * @since 19.0.0
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @fires Hooks#afterAsyncValueCancel
     */
    cancel(row: number, column: number): void;
    /**
     * Cancels the pending request of a cell, or clears its error state, by visual coordinates, physical
     * row, or row id (see {@link AsyncValues#setAsyncValueAt}).
     *
     * @since 19.0.0
     * @param {object} cell The cell.
     * @fires Hooks#afterAsyncValueCancel
     */
    cancelAt(cell: AsyncCellRef): void;
    /**
     * Cancels every pending request and clears every error state.
     *
     * @since 19.0.0
     * @fires Hooks#afterAsyncValueCancel
     */
    cancelAll(): void;
    /**
     * Starts a failed cell's request again, with the source and the options it failed with.
     *
     * @since 19.0.0
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @fires Hooks#beforeAsyncValueStart
     * @fires Hooks#afterAsyncValueStart
     * @throws {Error} When a hook listener throws, once the cells are started.
     * @returns {Promise<object>|null} A promise of how the new request ended, or `null` when the cell has
     * no error, or no source to retry (a plain promise, or `keepSource: false`).
     */
    retry(row: number, column: number): Promise<AsyncValueResult> | null;
    /**
     * Starts a failed cell's request again, by visual coordinates, physical row, or row id (see
     * {@link AsyncValues#retry}).
     *
     * @since 19.0.0
     * @param {object} cell The cell.
     * @fires Hooks#beforeAsyncValueStart
     * @fires Hooks#afterAsyncValueStart
     * @throws {Error} When a hook listener throws, once the cells are started.
     * @returns {Promise<object>|null} A promise of how the new request ended, or `null`.
     */
    retryAt(cell: AsyncCellRef): Promise<AsyncValueResult> | null;
    /**
     * Starts the requests of every failed cell again. Cells that failed in one batch are retried in batches
     * again.
     *
     * @since 19.0.0
     * @fires Hooks#beforeAsyncValueStart
     * @fires Hooks#afterAsyncValueStart
     * @throws {Error} When a hook listener throws, once the cells are started.
     * @returns {Promise<object[]>} A promise of the results of the retried cells.
     */
    retryErrors(): Promise<AsyncValueResult[]>;
    /**
     * Returns the state of a cell: `{ status: 'pending' }`, `{ status: 'error', error, message }`, or
     * `null` when the cell has no pending request and no error.
     *
     * @since 19.0.0
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @returns {object|null}
     */
    getAsyncState(row: number, column: number): AsyncValueState | null;
    /**
     * Returns the state of a cell, by visual coordinates, physical row, or row id (see
     * {@link AsyncValues#getAsyncState}).
     *
     * @since 19.0.0
     * @param {object} cell The cell.
     * @returns {object|null}
     */
    getAsyncStateAt(cell: AsyncCellRef): AsyncValueState | null;
    /**
     * Checks whether a cell has a pending request.
     *
     * @since 19.0.0
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @returns {boolean}
     */
    isPending(row: number, column: number): boolean;
    /**
     * Checks whether a cell has a pending request, by visual coordinates, physical row, or row id (see
     * {@link AsyncValues#setAsyncValueAt}).
     *
     * @since 19.0.0
     * @param {object} cell The cell.
     * @returns {boolean}
     */
    isPendingAt(cell: AsyncCellRef): boolean;
    /**
     * Lists the cells that have a pending request.
     *
     * @since 19.0.0
     * @returns {object[]} The cells, as `{ physicalRow, prop, rowId }` objects.
     */
    getPendingCells(): AsyncCellInfo[];
    /**
     * Lists the cells whose last request failed.
     *
     * @since 19.0.0
     * @returns {object[]} The cells, as `{ physicalRow, prop, rowId }` objects.
     */
    getErrorCells(): AsyncCellInfo[];
    /**
     * Returns the number of cells that have a pending request.
     *
     * @since 19.0.0
     * @returns {number}
     */
    countPending(): number;
    /**
     * Returns the number of cells whose last request failed.
     *
     * @since 19.0.0
     * @returns {number}
     */
    countErrors(): number;
    /**
     * Destroys the plugin instance. Pending requests and batches are aborted, and their promises resolve
     * as canceled with the `'disabled'` reason.
     */
    destroy(): void;
}
