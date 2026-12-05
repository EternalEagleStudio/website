import type { HotInstance } from '../../core/types';
import type { ColumnSummary } from './columnSummary';
/**
 * `HotInstance` augmented with the internal `_setCellMetaDeclarative` method. The method exists on the
 * Core runtime object but is intentionally NOT part of the public `HotInstance` type, so it is not
 * exposed to third-party code (it is an implementation detail of how built-in plugins apply
 * configuration-derived cell meta that must survive the viewport meta eviction but reset on
 * `updateSettings`, without firing the public `setCellMeta` hooks). ColumnSummary is an internal
 * consumer and reaches it through this local type.
 */
type HotInstanceInternal = HotInstance & {
    _setCellMetaDeclarative(row: number, column: number, key: string, value: unknown): void;
};
export interface EndpointConfig {
    ranges?: number[][];
    reversedRowCoords?: boolean;
    destinationRow?: number;
    destinationColumn?: number;
    sourceColumn?: number;
    type?: string;
    forceNumeric?: boolean;
    suppressDataTypeErrors?: boolean;
    customFunction?: ((endpoint: Record<string, unknown>) => number | string) | null;
    readOnly?: boolean;
    roundFloat?: number | boolean;
    includeSummaryResults?: boolean;
    result?: number | string;
    alterRowOffset?: number;
    alterColumnOffset?: number;
    [key: string]: unknown;
}
/**
 * Class used to make all endpoint-related operations.
 *
 * @private
 * @class Endpoints
 */
declare class Endpoints {
    #private;
    /**
     * The main plugin instance.
     */
    plugin: ColumnSummary;
    /**
     * Handsontable instance. Typed as `HotInstanceInternal` so this internal consumer can call the
     * non-public `_setCellMetaDeclarative` method (see the type's note).
     *
     * @type {object}
     */
    hot: HotInstanceInternal;
    /**
     * Array of declared plugin endpoints (calculation destination points).
     *
     * @type {Array}
     * @default {Array} Empty array.
     */
    endpoints: EndpointConfig[];
    /**
     * The plugin settings, taken from Handsontable configuration.
     *
     * @type {object|Function}
     * @default null
     */
    settings: EndpointConfig[] | ((...args: unknown[]) => EndpointConfig[]);
    /**
     * Settings type. Can be either 'array' or 'function'.
     *
     * @type {string}
     * @default {'array'}
     */
    settingsType: string;
    /**
     * The current endpoint (calculation destination point) in question.
     *
     * @type {object}
     * @default null
     */
    currentEndpoint: EndpointConfig | null;
    /**
     * Array containing a list of changes to be applied.
     *
     * @private
     * @type {Array}
     * @default {[]}
     */
    cellsToSetCache: [number, number | undefined, unknown][];
    /**
     * Initializes the endpoints manager with a reference to the ColumnSummary plugin and the summary endpoint configuration.
     */
    constructor(plugin: ColumnSummary, settings: EndpointConfig[] | ((...args: unknown[]) => EndpointConfig[]));
    /**
     * Initialize the endpoints provided in the settings.
     */
    initEndpoints(): void;
    /**
     * Returns the endpoints in the form of the plugin's settings, at the positions they hold now. A row or
     * column alteration shifts an endpoint's destination and ranges, and the settings still name the
     * positions they declared, so a caller that applies the settings again later (the sheets bar, on a
     * return to a sheet) applies these instead. A destination counted from the bottom is given back as the
     * offset it has now, which differs from the declared one once a removal left the summary parked above a
     * data row, and a whole-table range is left out so it keeps following the table. Returns `null` for the
     * function form, which reads its settings again on every pass, and before the endpoints are parsed.
     *
     * @returns {object[]|null}
     */
    exportSettings(): EndpointConfig[] | null;
    /**
     * Get a single endpoint object.
     *
     * @param {number} index Index of the endpoint.
     * @returns {object}
     */
    getEndpoint(index: number): EndpointConfig;
    /**
     * Returns the number of physical rows the dataset holds, ignoring trimming.
     *
     * Endpoint destination rows and calculation ranges are physical indexes, so they must never be
     * compared against `countRows()` - that counts only the *visible* rows and shrinks whenever a
     * plugin trims rows (NestedRows collapsing a group, TrimRows, the Filters plugin).
     *
     * @returns {number}
     */
    countPhysicalRows(): number;
    /**
     * Returns the number of rows an endpoint may address, that is the physical row count capped by
     * `maxRows`. Used for the settings defaults that need a row count rather than a bounds check.
     *
     * `maxRows` is normalized the same way `DataMap#getLength` does it: `0` or less means zero rows,
     * anything falsy means no cap.
     *
     * @returns {number}
     */
    countAddressableRows(): number;
    /**
     * Checks whether an endpoint points outside the table.
     *
     * A *trimmed* destination row is not out of bounds - the row exists, it is only hidden - so it is
     * deliberately not reported here. A row that is visible but sits past `maxRows` is out of bounds,
     * because the grid renders no cell for it.
     *
     * @param {object} endpoint Contains the endpoint information.
     * @param {number} [rowOffset=0] Row offset to apply before the check.
     * @param {number} [colOffset=0] Column offset to apply before the check.
     * @returns {boolean}
     */
    isEndpointOutOfBounds(endpoint: EndpointConfig, rowOffset?: number, colOffset?: number): boolean;
    /**
     * Get an array with all the endpoints.
     *
     * @returns {Array}
     */
    getAllEndpoints(): EndpointConfig[];
    /**
     * Records the destinations of the endpoints a refresh pass is about to calculate.
     *
     * The resolved endpoints are passed in rather than read through `getAllEndpoints()`, which would
     * re-invoke a settings function and could describe a different layout than the pass is working on.
     *
     * @param {object[]} endpoints The endpoints the current pass will calculate.
     */
    cacheSummaryDestinations(endpoints: EndpointConfig[]): void;
    /**
     * Returns the endpoint whose result a physical cell receives, from the endpoints of the current
     * pass. When two endpoints share a destination, the last one wins, as in `isSummaryDestination()`.
     *
     * @param {number} physicalRow Physical row index.
     * @param {number} physicalColumn Physical column index.
     * @returns {object|undefined}
     */
    getDestinationEndpoint(physicalRow: number, physicalColumn: number): EndpointConfig | undefined;
    /**
     * Returns the result an endpoint writes into its destination cell, for an `includeSummaryResults`
     * endpoint that has that cell in its range. The endpoint is calculated once per pass, so the value
     * is fresh whatever the declaration order, and it is read from the endpoint, not from the cell: the
     * cell writes are batched, and a trimmed destination is never written.
     *
     * The value is rounded the way `setEndpointValue()` rounds it, and the rounded value is kept on the
     * endpoint, so `endpoint.result` matches the cell whether or not the endpoint is refreshed in this
     * pass. A result that holds no number (`'Not enough data'`) answers `null`, and so does an endpoint
     * whose calculation is already running (two endpoints include each other), which warns once per pass.
     *
     * @param {object} endpoint The endpoint whose result is included.
     * @returns {number|string|null}
     */
    resolveDependencyResult(endpoint: EndpointConfig): number | string | null;
    /**
     * Checks whether a physical cell holds the result of an endpoint.
     *
     * `getCellValue` normally recognizes a result by its `columnSummaryResult` class, but cell meta is
     * addressed by visual coordinates, so a trimmed row has no readable class. Without this check a
     * hidden summary row is summed as if it were plain data and inflates every summary covering it.
     *
     * @param {number} physicalRow Physical row index.
     * @param {number} column Column index.
     * @returns {boolean}
     */
    isSummaryDestination(physicalRow: number, column: number): boolean;
    /**
     * Checks whether a physical cell holds the result of an endpoint configured as `readOnly`.
     *
     * The plugin owns the `readOnly` state of such a cell, so it is locked against any other write
     * (see `ColumnSummary#isLockedSummaryCell`). An endpoint configured `readOnly: false` is not
     * reported, which leaves its cell as toggleable as any other.
     *
     * @param {number} physicalRow Physical row index.
     * @param {number} column Column index.
     * @returns {boolean}
     */
    isReadOnlyDestination(physicalRow: number, column: number): boolean;
    /**
     * Used to fill the blanks in the endpoint data provided by a settings function.
     *
     * @private
     * @param {Function} func Function provided in the HOT settings.
     * @returns {Array} An array of endpoints.
     */
    fillMissingEndpointData(func: (...args: unknown[]) => EndpointConfig[]): EndpointConfig[];
    /**
     * Parse plugin's settings.
     *
     * @param {Array} settings The settings array.
     * @returns {object[]}
     */
    parseSettings(settings?: EndpointConfig[]): EndpointConfig[] | undefined;
    /**
     * Setter for the internal setting objects.
     *
     * @param {object} settings Object with the settings.
     * @param {object} endpoint Contains information about the endpoint for the the calculation.
     * @param {string} name Settings name.
     * @param {object} defaultValue Default value for the settings.
     */
    assignSetting(settings: EndpointConfig, endpoint: EndpointConfig, name: string, defaultValue: unknown): void;
    /**
     * Resets the endpoint setup before the structure alteration (like inserting or removing rows/columns). Used for settings provided as a function.
     *
     * @private
     * @param {string} action Type of the action performed.
     * @param {number} index Row/column index.
     * @param {number} number Number of rows/columns added/removed.
     */
    resetSetupBeforeStructureAlteration(action: string, index: number, number: number): void;
    /**
     * AfterCreateRow/afterCreateCol/afterRemoveRow/afterRemoveCol hook callback. Reset and reenables the summary functionality
     * after changing the table structure.
     *
     * @private
     * @param {string} action Type of the action performed.
     * @param {number} index Visual row/column index the alteration hook reported.
     * @param {number} number Number of rows/columns added/removed.
     * @param {Array} [removedPhysicalIndexes] Physical indexes a removal took out.
     * @param {string} [source] Source of change.
     * @param {boolean} [forceRefresh] `true` of the endpoints should refresh after completing the function.
     */
    resetSetupAfterStructureAlteration(action: string, index: number, number: number, removedPhysicalIndexes: number[] | null | undefined, source: string, forceRefresh?: boolean): void;
    /**
     * Moves every coordinate of an endpoint on the altered axis to the physical index it holds after a
     * structure alteration. Each coordinate is shifted on its own, because the destination, the source column
     * and the range bounds can sit on different sides of the alteration.
     *
     * A range start is shifted as a start: when its own row is removed, it moves onto the next surviving row
     * rather than the previous one. A range whose rows were all removed is dropped.
     *
     * @private
     * @param {object} endpoint Endpoint object.
     * @param {string} axis The altered axis, `'row'` or `'col'`.
     * @param {Function} shiftIndex Maps a physical index from before the alteration to the one it holds after it.
     */
    shiftEndpointCoordinates(endpoint: EndpointConfig, axis: 'row' | 'col', shiftIndex: (index: number, isRangeStart?: boolean) => number): void;
    /**
     * Resets (removes) the endpoints from the table.
     *
     * @param {Array} [endpoints] Array containing the endpoints.
     * @param {boolean} [useOffset=true] Use the cell offset value.
     */
    resetAllEndpoints(endpoints?: EndpointConfig[], useOffset?: boolean): void;
    /**
     * Calculate and refresh all defined endpoints.
     */
    refreshAllEndpoints(): void;
    /**
     * Calculate and refresh endpoints only in the changed columns.
     *
     * @param {Array} changes Array of changes from the `afterChange` hook.
     */
    refreshChangedEndpoints(changes: unknown[][]): void;
    /**
     * Calculate and refresh endpoints whose `sourceColumn` (physical) matches any of the provided columns.
     *
     * @param {Set<number>|number[]} physicalColumns Physical column indexes to match against.
     */
    refreshEndpointsBySourceColumns(physicalColumns: Set<number> | number[]): void;
    /**
     * Refreshes the cell meta information for the all endpoints after the `updateSettings` method call which in some
     * cases (call with `columns` option) can reset the cell metas to the initial state.
     */
    refreshCellMetas(): void;
    /**
     * Calculate and refresh a single endpoint.
     *
     * The refresh can run inside another endpoint's calculation: a cell read there can run a pending
     * Formulas resync, whose values update refreshes the endpoints again. The endpoint it replaced is
     * therefore put back on exit, not cleared, or the outer calculation reads a `null` endpoint.
     *
     * @param {object} endpoint Contains the endpoint information.
     */
    refreshEndpoint(endpoint: EndpointConfig): void;
    /**
     * Reset the endpoint value.
     *
     * @param {object} endpoint Contains the endpoint information.
     * @param {boolean} [useOffset=true] Use the cell offset value.
     */
    resetEndpointValue(endpoint: EndpointConfig, useOffset?: boolean): void;
    /**
     * Set the endpoint value.
     *
     * @param {object} endpoint Contains the endpoint information.
     * @param {string} [source] Source of the call information.
     * @param {boolean} [render=false] `true` if it needs to render the table afterwards.
     */
    setEndpointValue(endpoint: EndpointConfig, source: string | undefined, render?: boolean): void;
    /**
     * Throw an error for the calculation range being out of boundaries.
     *
     * @private
     */
    throwOutOfBoundsWarning(): void;
    /**
     * Returns the range an endpoint without `ranges` sums: the whole table, or no range at all when the table has
     * no rows (a `[0, -1]` range would read row `-1`).
     *
     * @returns {number[][]}
     */
    getDefaultRanges(): number[][];
}
export default Endpoints;
