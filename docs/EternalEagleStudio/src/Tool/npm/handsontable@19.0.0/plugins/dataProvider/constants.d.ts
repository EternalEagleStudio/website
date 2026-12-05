import type { DataProviderConfig } from './dataProvider';
export declare const PLUGIN_KEY = "dataProvider";
export declare const PLUGIN_PRIORITY = 950;
export declare const DEFAULT_PAGE_SIZE = 10;
export declare const DEFAULT_SETTINGS: {
    rowId: string | ((rowData: unknown) => unknown) | undefined;
    fetchRows: DataProviderConfig['fetchRows'] | undefined;
    onRowsCreate: DataProviderConfig['onRowsCreate'] | undefined;
    onRowsUpdate: DataProviderConfig['onRowsUpdate'] | undefined;
    onRowsRemove: DataProviderConfig['onRowsRemove'] | undefined;
    refetchAfterCreate: boolean;
};
/**
 * Per-key validators run by `BasePlugin#updatePluginSettings` for every key present on the `dataProvider`
 * object. `satisfies` keeps the literal key union, so `REQUIRED_CONFIG_KEYS` cannot name a key that has
 * no validator (a typo there would otherwise compile and throw at runtime for every grid with a `dataProvider`).
 *
 * `refetchAfterCreate` accepts an explicit `undefined`: the base plugin validates a key that is `in` the object
 * even when its value is `undefined`, and wrapper props such as `refetchAfterCreate: skip ? false : undefined`
 * produce exactly that. `undefined` reads as the default (refetch).
 */
export declare const SETTINGS_VALIDATORS: {
    rowId: (value: unknown) => value is string | ((...args: unknown[]) => unknown);
    fetchRows: (value: unknown) => value is (...args: unknown[]) => unknown;
    onRowsCreate: (value: unknown) => value is (...args: unknown[]) => unknown;
    onRowsUpdate: (value: unknown) => value is (...args: unknown[]) => unknown;
    onRowsRemove: (value: unknown) => value is (...args: unknown[]) => unknown;
    refetchAfterCreate: (value: unknown) => value is boolean | undefined;
};
/**
 * Keys that must be present and valid for a `dataProvider` object to count as a complete server-backed
 * configuration (`hasExternalDataSource` returns `true`). Optional keys such as `refetchAfterCreate` have
 * validators too, but they are not required for completeness.
 *
 * @package
 */
export declare const REQUIRED_CONFIG_KEYS: readonly (keyof typeof SETTINGS_VALIDATORS)[];
/**
 * Message used when an in-flight `fetchRows` is aborted because a newer request started.
 *
 * @package
 */
export declare const ABORT_REASON_MESSAGE = "DataProvider fetch superseded by a newer request";
/**
 * Default query parameters before the first successful fetch.
 *
 * @package
 */
export declare const INITIAL_QUERY_PARAMETERS: Readonly<{
    page: 1;
    pageSize: 10;
    sort: null;
    filters: null;
}>;
/**
 * The settings that reset the state of the plugins the query reads. A payload that carries `pagination`,
 * `columnSorting`, or `filters` re-applies that plugin, which drops the state the last response gave it
 * (Pagination's server total, Filters' conditions); one that carries `columns` re-initializes the index maps,
 * which clears ColumnSorting's sort. Such a payload runs the full update cycle even when it sends the same
 * `dataProvider` object again, so the query is read from those plugins and refetched.
 *
 * @package
 */
export declare const QUERY_PLUGIN_SETTING_KEYS: readonly string[];
/**
 * Change sources that batch into one `onRowsUpdate` call. DataProvider also returns `false` from
 * `beforeUndoStackChange` for these sources when `onRowsUpdate` is set, so local undo does not fight server-backed state.
 *
 * @package
 */
export declare const DATA_PROVIDER_BATCH_UPDATE_SOURCES: Set<string | undefined>;
/**
 * Error message when a batched or programmatic update cannot run because `rowId` is missing on a row.
 *
 * @package
 */
export declare const DATA_PROVIDER_ERROR_UPDATE_MISSING_ROW_ID = "DataProvider: cannot send row update because `rowId` resolves to null or undefined for that row.";
/**
 * @param {number} visualIndex Visual row index.
 * @returns {string} Error message for remove_row when `rowId` is missing.
 * @package
 */
export declare function dataProviderErrorRemoveMissingRowId(visualIndex: number): string;
/**
 * Thrown by {@link DataProvider#updateRows} when an entry has no `id`.
 *
 * @package
 */
export declare const DATA_PROVIDER_ERROR_UPDATE_ROWS_MISSING_ID = "DataProvider: `updateRows` requires every entry to include a non-null `id`.";
/**
 * Thrown by {@link DataProvider#removeRows} when an id is null or undefined.
 *
 * @package
 */
export declare const DATA_PROVIDER_ERROR_REMOVE_ROWS_MISSING_ID = "DataProvider: `removeRows` requires every id to be non-null.";
