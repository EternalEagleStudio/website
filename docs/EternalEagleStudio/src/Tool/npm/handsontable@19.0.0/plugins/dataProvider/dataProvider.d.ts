import { BasePlugin } from '../base';
import type { HotInstance } from '../../core/types';
import type { RowIdKey } from '../../utils/rowId';
/**
 * Sort descriptor in query parameters (`fetchRows` and DataProvider getters).
 *
 * @typedef {object} DataProviderSortDescriptor
 * @property {string} prop Column data key.
 * @property {'asc'|'desc'} order Sort direction.
 */
/**
 * Single filter condition entry (same shape as Filters `exportConditions` items).
 *
 * @typedef {object} DataProviderFilterCondition
 * @property {string} [name] Condition name (omitted for some stack entries).
 * @property {Array<*>} args Condition arguments.
 */
/**
 * Server filter column (`prop` replaces physical column index). Same shape as in `types/plugins/dataProvider/dataProvider.d.ts`.
 *
 * @typedef {object} DataProviderFilterColumn
 * @property {string} prop Column data key.
 * @property {'conjunction'|'disjunction'|'disjunctionWithExtraCondition'} operation Filters stack operation (same values as {@link Filters#exportConditions}).
 * @property {Array<DataProviderFilterCondition>} conditions Filter conditions (same shape as Filters `exportConditions`).
 */
/**
 * Query parameters passed to `fetchRows` and exposed by DataProvider.
 *
 * @typedef {object} DataProviderQueryParameters
 * @property {number} page 1-based page index.
 * @property {number} pageSize Rows per page.
 * @property {DataProviderSortDescriptor|null} sort Primary sort or null.
 * @property {Array<DataProviderFilterColumn>|null} filters Server-side filters or null.
 */
export interface DataProviderSortDescriptor {
    prop: string;
    order: 'asc' | 'desc';
}
export interface DataProviderFilterCondition {
    name?: string;
    args: unknown[];
}
export interface DataProviderFilterColumn {
    prop: string;
    operation: string;
    conditions: DataProviderFilterCondition[];
}
export interface DataProviderQueryParameters {
    page: number;
    pageSize: number;
    sort: DataProviderSortDescriptor | null;
    filters: DataProviderFilterColumn[] | null;
}
export interface DataProviderBeforeFetchParameters extends DataProviderQueryParameters {
    skipLoading?: boolean;
}
export type DataProviderFetchDataOverrides = Partial<DataProviderQueryParameters> & {
    skipLoading?: boolean;
};
/**
 * Which DataProvider request a result or a failure belongs to: `fetchRows`, `onRowsCreate`, `onRowsUpdate`, or
 * `onRowsRemove`. Internal: part of the context owner contract.
 */
export type DataProviderRequestKind = 'fetch' | 'create' | 'update' | 'remove';
/**
 * How a request made for a context the grid no longer shows ended: with a normalized `fetchRows` response
 * (`{ rows, totalRows, queryParameters }`, no ColumnSorting or Filters state), or with a failure. Internal: part
 * of the context owner contract.
 */
export type DataProviderDetachedOutcome = {
    result: DataProviderFetchResult;
} | {
    error: unknown;
};
/**
 * The plugin that shows several views of the grid, each backed by its own requests (SheetsBar). Internal: the
 * owner registers itself through `DataProvider#_setContextOwner()`; nothing here is public API.
 */
export interface DataProviderContextOwner {
    /**
     * Returns the context the grid shows: an object the owner never reuses for another view, or `null`.
     */
    getContext(): object | null;
    /**
     * Receives the outcome of a request made for a context the grid no longer shows. The plugin does nothing else
     * with it: no rows are loaded, no hook fires, and no error notification is shown.
     */
    onDetachedRequest(kind: DataProviderRequestKind, outcome: DataProviderDetachedOutcome, context: object): void;
    /**
     * Receives a normalized response the plugin has just loaded for the context the grid shows, before any hook
     * fires, so no hook listener can change what the owner keeps.
     */
    onShownResponse(result: DataProviderFetchResult, context: object): void;
    /**
     * Returns the latest response the owner keeps for a context the grid no longer shows. An off-screen refetch asks
     * for its query, and a remove's follow-up counts its rows. When the owner has none, both use what the request was
     * queued with.
     */
    getContextResult?(context: object): DataProviderFetchResult | null | undefined;
}
export interface DataProviderFetchResult {
    rows: unknown[];
    totalRows: number;
    queryParameters?: DataProviderQueryParameters;
    columnSortConfig?: unknown[];
    filtersConditionsStack?: unknown[];
}
export interface DataProviderFetchOptions {
    signal: AbortSignal;
}
export interface RowsCreatePayload {
    position: 'above' | 'below';
    referenceRowId?: unknown;
    rowsAmount: number;
}
export interface RowUpdatePayload {
    id: unknown;
    changes: Record<string | number, unknown>;
    rowData?: Record<string, unknown> | unknown[];
}
export interface RowMutationCreatePayload {
    rowsCreate: RowsCreatePayload;
}
export interface RowMutationUpdatePayload {
    rows: RowUpdatePayload[];
}
export interface RowMutationRemovePayload {
    rowsRemove: unknown[];
}
export type RowMutationPayload = RowMutationCreatePayload | RowMutationUpdatePayload | RowMutationRemovePayload;
export interface DataProviderConfig {
    rowId: RowIdKey;
    fetchRows: (queryParameters: DataProviderQueryParameters, options: DataProviderFetchOptions) => Promise<DataProviderFetchResult>;
    onRowsCreate?: (payload: RowsCreatePayload) => Promise<unknown[]>;
    onRowsUpdate?: (payload: RowUpdatePayload[]) => Promise<void>;
    onRowsRemove?: (payload: unknown[]) => Promise<void>;
    /**
     * Whether a successful `onRowsCreate` is followed by an automatic `fetchRows` refetch of the current query.
     * Set to `false` to apply the server response yourself (for example inside `onRowsCreate`), which keeps a new
     * row visible on the current page when the grid is sorted. Defaults to `true`.
     *
     * With Pagination enabled, a skipped refetch leaves the row total and the page count stale until the next
     * `fetchRows` call; reconcile them yourself. When a `fetchRows` request is still in flight when the create
     * finishes (for example a sort or filter change made just before the insert), the plugin refetches anyway, so
     * the pending response cannot overwrite the rows you applied.
     */
    refetchAfterCreate?: boolean;
}
export { PLUGIN_KEY, PLUGIN_PRIORITY, } from './constants';
/**
 * @plugin DataProvider
 * @class DataProvider
 *
 * @description
 * A truthy {@link Options#dataProvider} value enables this plugin. Each key (`rowId`, `fetchRows`, `onRowsCreate`, `onRowsUpdate`, `onRowsRemove`, and the optional `refetchAfterCreate`) is validated like other plugin options.
 * When the object is a **complete** server-backed configuration (the five required keys `rowId`, `fetchRows`, `onRowsCreate`, `onRowsUpdate`, and `onRowsRemove` present and valid; `refetchAfterCreate` is optional), Handsontable loads rows via `fetchRows`, runs mutations through the callbacks, and the {@link Hooks#hasExternalDataSource} hook returns `true` so plugins such as Filters and Pagination can treat the grid as server-driven.
 * If required callbacks are missing or invalid, `fetchRows` and the affected mutation paths no-op until the configuration is valid.
 * Valid edits apply to the grid immediately; if `onRowsUpdate` fails, if validation fails later, or if `beforeRowsMutation` cancels, those cells revert to their previous values.
 * After a successful `onRowsCreate`, the plugin refetches the current query; set `refetchAfterCreate: false` to skip that refetch and apply the server response yourself. The refetch still runs when another `fetchRows` request is in flight at that moment, so its late response cannot drop the rows you applied.
 * When the {@link Options#notification} plugin is enabled, failed `fetchRows`, `onRowsCreate`, `onRowsUpdate`, or `onRowsRemove` requests (including a refetch after a successful mutation) show an error notification toast with the same translated titles and description text as before.
 *
 * If `trimRows`, `manualRowMove`, `manualColumnMove`, or `multiColumnSorting` is enabled, the DataProvider plugin does not enable. Handsontable logs a console warning when you still set a complete `dataProvider` configuration.
 * Use {@link Options#columnSorting} for server-driven sort (single column). Query `sort` uses `prop` (column data key).
 *
 * With the {@link SheetsBar} plugin, declare `dataProvider` in the `settings` of each sheet that loads from a server.
 * Each sheet keeps its own requests: a response or a failure that settles after you switched to another sheet never
 * touches the sheet you see.
 */
export declare class DataProvider extends BasePlugin {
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
     * Returns the setting keys that trigger a plugin update when changed via `updateSettings`. Besides its own key,
     * the settings of the plugins the query reads: re-applying one of them resets the page, sort, or filters, so the
     * query has to be read again and the rows fetched for it. The framework wrappers pass only the settings that
     * changed, so such a setting usually arrives without `dataProvider`.
     */
    static get SETTING_KEYS(): string[];
    /**
     * Returns the default settings applied when the plugin is enabled without explicit configuration.
     */
    static get DEFAULT_SETTINGS(): {
        rowId: string | ((rowData: unknown) => unknown) | undefined;
        fetchRows: DataProviderConfig["fetchRows"] | undefined;
        onRowsCreate: DataProviderConfig["onRowsCreate"] | undefined;
        onRowsUpdate: DataProviderConfig["onRowsUpdate"] | undefined;
        onRowsRemove: DataProviderConfig["onRowsRemove"] | undefined;
        refetchAfterCreate: boolean;
    };
    /**
     * Returns validator functions for each plugin setting to verify their values are valid before applying them.
     */
    static get SETTINGS_VALIDATORS(): {
        rowId: (value: unknown) => value is string | ((...args: unknown[]) => unknown);
        fetchRows: (value: unknown) => value is (...args: unknown[]) => unknown;
        onRowsCreate: (value: unknown) => value is (...args: unknown[]) => unknown;
        onRowsUpdate: (value: unknown) => value is (...args: unknown[]) => unknown;
        onRowsRemove: (value: unknown) => value is (...args: unknown[]) => unknown;
        refetchAfterCreate: (value: unknown) => value is boolean | undefined;
    };
    /**
     * @param {object} hotInstance Handsontable instance.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Check if the plugin is enabled in the handsontable settings.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin, syncs query parameters from Pagination, ColumnSorting, and Filters, and registers hooks.
     */
    enablePlugin(): void;
    /**
     * Re-applies settings and refetches when the instance is already initialized. Two payloads leave the
     * configuration in place: one whose `dataProvider` is no longer the grid's (an earlier `afterUpdateSettings`
     * listener replaced it with a nested `updateSettings()` call, which already re-applied the plugin), and one that
     * sends the `dataProvider` object whose rows the plugin already fetched, which would otherwise abort the running
     * fetch and refetch the same rows. A payload that also re-applies a plugin the query reads (Pagination,
     * ColumnSorting, Filters, or `columns`, which clears the sort) runs the full cycle, because that plugin's state
     * was reset and the query has to be read from it again.
     *
     * @param {object} [newSettings] The settings passed to `updateSettings()`.
     */
    updatePlugin(newSettings?: Record<string, unknown>): void;
    /**
     * Starts the fetch an update left for this step. Core's `_applySettingsAndData()` applies settings
     * ahead of their data, and `fetchRows` is called as soon as a fetch starts, so a fetch started then
     * would run before the call has loaded its data.
     *
     * @private
     */
    onDataReady(): void;
    /**
     * Starts the fetch of an enable or update. Core runs it once the call returns, when the grid exists: at init
     * before the `init` hook, and on a live grid before the render that ends the call. An enable or update made
     * inside `_runWithoutFetching()` owes no fetch, even when the step runs after that scope has ended.
     *
     * @private
     */
    onGridReady(): void;
    /**
     * Disables the plugin, aborts the fetch the grid is waiting for, and resets query state. With the
     * {@link SheetsBar} plugin, fetches of the sheets you do not see keep running.
     * Hook listeners registered with `addHook` are removed by `super.disablePlugin()` via `clearHooks()`.
     * The constructor registers {@link Hooks#hasExternalDataSource} for the period before the first `enablePlugin()`;
     * `enablePlugin()` registers it again so it survives each `updatePlugin()` cycle.
     */
    disablePlugin(): void;
    /**
     * @returns {DataProviderQueryParameters} Copy of current query parameters (`sort` and `filters` are cloned when non-null).
     */
    getQueryParameters(): DataProviderQueryParameters;
    /**
     * @param {number} visualRow Visual row index.
     * @returns {*} Row id from `rowId` option, or undefined.
     */
    getRowId(visualRow: number): unknown;
    /**
     * Fetches rows from `fetchRows` with current or overridden query parameters. With the {@link SheetsBar} plugin, it
     * fetches the sheet you see.
     *
     * @param {object} [overrides] Partial query overrides (e.g. `{ page: 2 }`, `{ pageSize: 20, page: 1 }`, `{ sort }`, `{ filters }`).
     * Pass `{ skipLoading: true }` to mark internal refetches (for example sort or CRUD); {@link Hooks#beforeDataProviderFetch} receives it, and it is not passed to `fetchRows`.
     * Numeric `page` is clamped to at least 1.
     * When the response `totalRows` implies fewer pages than the requested `page`, fetches again at the last valid page without applying the out-of-range result (avoids redundant `afterPageChange` loads and aborted duplicate requests after row removal on the last page).
     * @returns {Promise<{ rows: Array<*>, totalRows: number }|null>}
     *
     * @fires Hooks#afterDataProviderFetch when data loads.
     * @fires Hooks#afterDataProviderFetchError when `fetchRows` throws a non-abort error.
     * @fires Hooks#afterDataProviderFetchAbort when the request is superseded, aborted, or ends with `AbortError`.
     */
    fetchData(overrides?: DataProviderFetchDataOverrides): Promise<{
        rows: unknown[];
        totalRows: number;
    } | null>;
    /**
     * Server create via `onRowsCreate`. Use `rowsAmount` to insert more than one row in one call.
     * After a successful `onRowsCreate`, refetches the current query unless `refetchAfterCreate` is `false`;
     * {@link Hooks#afterRowsMutation} fires in both cases. With the refetch off, a `fetchRows` request that is
     * still in flight when the create finishes (a sort or filter change made just before) would otherwise resolve
     * later and `loadData()` the rows `onRowsCreate` applied out of the grid, so that one case refetches anyway
     * (superseding the pending request, which fires {@link Hooks#afterDataProviderFetchAbort}). With the
     * {@link SheetsBar} plugin, a create that finishes while its sheet is not shown refetches that sheet anyway too:
     * the grid shows another sheet then, so `onRowsCreate` has no grid to apply the rows to.
     *
     * @param {object} [options] `position`, `referenceRowId`, `rowsAmount`.
     * @returns {Promise<void>}
     */
    createRows(options?: {
        position?: string;
        referenceRowId?: unknown;
        rowsAmount?: number;
    }): Promise<void>;
    /**
     * Server remove via `onRowsRemove`. Pass one row id or an array of ids.
     *
     * After a successful `onRowsRemove`, refetches from the server. When the remove clears every row currently
     * loaded (typical when emptying the last page) and the current page is greater than 1, loads the previous page
     * in one request. Otherwise refetches the current page, then loads the previous page when that response is empty
     * and the current page is still greater than 1.
     *
     * @param {Array<*>|*} rowIds Row id or ids.
     * @returns {Promise<void>}
     * @throws {Error} When any id is `null` or `undefined`.
     */
    removeRows(rowIds: unknown[] | unknown): Promise<void>;
    /**
     * Server update via `onRowsUpdate`. Pass an array of `{ id, changes, rowData? }` (same shape as `onRowsUpdate`).
     *
     * @param {object[]} rows Row update payloads (one or more).
     * @returns {Promise<void>}
     * @throws {Error} When any payload omits `id` or `id` is `null`.
     */
    updateRows(rows: Array<{
        id?: unknown;
        changes?: Record<string, unknown>;
        rowData?: Record<string, unknown>;
    }>): Promise<void>;
    /**
     * Tells whether the grid is waiting for a `fetchRows` response that shows the loading overlay. A fetch that passes
     * `skipLoading: true` does not count. The answer is already `false` inside the {@link Hooks#afterDataProviderFetch},
     * {@link Hooks#afterDataProviderFetchError}, and {@link Hooks#afterDataProviderFetchAbort} listeners of the fetch
     * that settled, unless another fetch has started in the meantime. With the sheets bar, it answers for the sheet
     * you see.
     *
     * @returns {boolean}
     */
    isFetching(): boolean;
    /**
     * Registers the plugin that names the context the grid shows (SheetsBar), or removes it with `null`. Internal:
     * part of the context owner contract described in the plugin's `AGENTS.md`; not public API.
     *
     * @private
     * @param {object|null} owner The context owner.
     */
    _setContextOwner(owner: DataProviderContextOwner | null): void;
    /**
     * Drops a context for good: aborts its running `fetchRows` request, which fires
     * {@link Hooks#afterDataProviderFetchAbort} only, and drops the work still queued for it. A queued mutation still
     * calls its callback and fires its mutation hooks, and its failure is still logged, but its refetch, its cell
     * revert, and the report to the owner are skipped. The default context, `null`, is never dropped: releasing it
     * only aborts its running request. EmptyDataState's loading overlay is synced afterwards, since an aborted fetch
     * fires no hook that would hide it. The error notifications of a dropped context are hidden, since a Refetch action
     * could no longer fetch it and the failures describe a view that is gone. Internal: part of the context owner
     * contract; not public API.
     *
     * @private
     * @param {object|null} context The context to drop.
     */
    _releaseContext(context: object | null): void;
    /**
     * Runs `callback` while the plugin stays passive, and returns what it returns. While the callback runs:
     *
     * - an `updateSettings()` call that changes `dataProvider` applies the new configuration without aborting any
     * running `fetchRows` request and without refetching, and disabling the plugin aborts nothing;
     * - a ColumnSorting or Filters change is not sent to the server: applying a sort or a filter is canceled (the rows
     * come from the server, and a local pass could disagree with `fetchRows`), while clearing them runs locally
     * (clearing the sort only resets ColumnSorting's sort state, and the rows keep the order the server gave them);
     * - an explicit `fetchData()` call still fetches.
     *
     * When the plugin is enabled inside the callback while a `fetchRows` request of the current context is still
     * running, that request's query parameters become the current ones. The passive state ends when the callback
     * returns or throws; an async callback therefore leaves it at its first `await`, so pass synchronous work only.
     * Calls nest. Internal: part of the context owner contract; not public API.
     *
     * @private
     * @param {Function} callback The synchronous work to run.
     * @returns {*} The value `callback` returns.
     */
    _runWithoutFetching<T>(callback: () => T): T;
    /**
     * Runs the owner's change of the view the grid shows, `callback`, inside `_runWithoutFetching()`, and brings the
     * per-view state of the plugins this plugin drives in line with it, since no DataProvider hook fires while a
     * view changes:
     *
     * - before `callback`, Pagination forgets the server row total, which described the view being left;
     * - after `callback` (also when it throws), the error notifications still on screen for the view that was left are
     * hidden and their failures handed back to the owner (its latest fetch failure, and every mutation failure: a
     * Refetch action would otherwise fetch the new view, and a mutation failure would describe it), the query parameters are derived again from the plugins, which the
     * change has brought to the new view's state (page 1, or the query of the new context's running fetch),
     * EmptyDataState shows its loading overlay exactly when the new context has a fetch in flight that shows
     * loading, and Filters takes the conditions on screen as the ones a failed server fetch rolls back to.
     *
     * The owner brings the new view's response back afterwards (`_restoreFetchResult()`, which re-applies the same
     * Filters rule once the replayed conditions are on screen) or starts its first fetch. Internal: part of the
     * context owner contract; not public API.
     *
     * @private
     * @param {Function} callback The synchronous work that changes the view.
     * @returns {*} The value `callback` returns.
     */
    _runContextChange<T>(callback: () => T): T;
    /**
     * Shows a response kept from an earlier `fetchRows` call as if it had just loaded, without calling `fetchRows`
     * and without reloading rows: the response's `queryParameters` become the current query parameters, and
     * {@link Hooks#afterDataProviderFetch} fires with the response and `isRestored: true`. The payload carries the rows
     * the grid shows, not rows from `result` (so the grid must already show the rows the response returned), and the
     * ColumnSorting and Filters states that match the query, mapped through the columns the grid has now. Does
     * nothing while the plugin is disabled. Once the replayed conditions are on screen, Filters takes them as the
     * ones a failed server fetch rolls back to. The page and page size Pagination takes from the replay fetch
     * nothing. Internal: part of the context owner contract; not public API.
     *
     * @private
     * @param {object} result The kept response: `{ totalRows, queryParameters }`; its `rows`, if any, are ignored.
     *
     * @fires Hooks#afterDataProviderFetch
     */
    _restoreFetchResult(result: Omit<DataProviderFetchResult, 'rows'>): void;
    /**
     * Shows the built-in error notification for a failed request, the one the plugin shows when a request fails
     * while the Notification plugin is enabled. A `'fetch'` notification carries a **Refetch** action that fetches
     * the grid's current query again. Does nothing while the Notification plugin is disabled. Internal: part of the
     * context owner contract; not public API.
     *
     * @private
     * @param {'fetch'|'create'|'update'|'remove'} kind Which request failed.
     * @param {Error|*} error The rejection reason.
     */
    _showRequestError(kind: DataProviderRequestKind, error: unknown): void;
    /**
     * Destroys the plugin.
     */
    destroy(): void;
}
