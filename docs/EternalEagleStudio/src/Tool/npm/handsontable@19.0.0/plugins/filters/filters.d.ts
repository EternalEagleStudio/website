import type { HotInstance } from '../../core/types';
import { BasePlugin } from '../base';
import ConditionCollection from './conditionCollection';
import DataFilter from './dataFilter';
import ConditionUpdateObserver from './conditionUpdateObserver';
import type { AvailableConditions } from './availableConditions';
import type { DropdownMenu } from '../dropdownMenu/dropdownMenu';
import type { TrimmingMap } from '../../translations';
import type { BaseComponent } from './component/_base';
import { ColumnDataMap } from './columnDataMap';
export type OperationType = 'conjunction' | 'disjunction' | 'disjunctionWithExtraCondition';
export interface ConditionId {
    name: string;
    args: unknown[];
}
export interface ColumnConditions {
    column: number;
    conditions: ConditionId[];
    operation: OperationType;
}
/**
 * A filter condition a column offers, as {@link Filters#getAvailableConditions} returns it.
 */
export interface AvailableCondition {
    /**
     * The condition name that {@link Filters#addCondition} takes and {@link Filters#exportConditions} returns.
     */
    name: string;
    /**
     * The number of arguments the condition takes.
     */
    inputsCount: number;
}
/**
 * The object form of the grid-level `filters` option.
 *
 * A closed interface on purpose: before 19.0 the option was typed `boolean | object`, so a
 * misspelled key or a wrong value type compiled and was silently ignored at runtime.
 */
export interface FiltersSettings {
    /**
     * `'show'` filters only the values shown in the "Filter by value" list, `'apply'` applies the
     * search term as the filter.
     */
    searchMode?: 'show' | 'apply';
    /**
     * `false` leaves the rows frozen by `fixedRowsTop` and `fixedRowsBottom` out of the filter.
     */
    filterFixedRows?: boolean;
    /**
     * The operators the "Filter by condition" lists offer: an allow-list, `{ exclude }`, or one rule
     * per data type.
     */
    availableConditions?: AvailableConditions;
}
/**
 * The `filters` object accepted inside `columns`. Only `availableConditions` is read per column; the
 * other settings are resolved once for the whole grid.
 */
export interface FiltersColumnSettings {
    /**
     * The operators this column's "Filter by condition" lists offer. Replaces the grid-level value.
     */
    availableConditions?: AvailableConditions;
}
export declare const PLUGIN_KEY = "filters";
export declare const PLUGIN_PRIORITY = 250;
/**
 * @plugin Filters
 * @class Filters
 *
 * @description
 * The plugin allows filtering the table data either by the built-in component or with the API.
 *
 * Set the `filters` option to an object to configure the plugin:
 *
 * | Option            | Possible settings                                                                                                                                             |
 * | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
 * | `searchMode`      | `'show'`: Filter only the values shown in the list<br>`'apply'`: Apply the search term as the filter                                                         |
 * | `filterFixedRows` | `true`: Filter the whole dataset, including the frozen rows<br>`false`: Leave the rows frozen by `fixedRowsTop` and `fixedRowsBottom` out of the filter<br>Grid-level only |
 * | `availableConditions` | The operators the **Filter by condition** lists offer: an array of condition names, `{ exclude: [...] }`, or an object keyed by data type<br>Grid level and column level |
 *
 * To turn filtering off for a single column, set `filters` to `false` for that column in the
 * `columns` option. That hides the filter controls in the column's dropdown menu; the API is
 * unaffected, so {@link Filters#addCondition} still filters the column.
 *
 * To choose the operators one column offers, set `filters: { availableConditions: [...] }` for that
 * column in the `columns` option. It replaces the grid-level `availableConditions` for that column.
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   dropdownMenu: true,
 *   filters: true
 * });
 *
 * // keep the frozen rows out of the filter, and turn filtering off for the first column
 * const hot2 = new Handsontable(container2, {
 *   data: getData(),
 *   colHeaders: true,
 *   dropdownMenu: true,
 *   fixedRowsBottom: 1,
 *   filters: {
 *     filterFixedRows: false,
 *   },
 *   columns: [
 *     { filters: false },
 *     {},
 *   ],
 * });
 *
 * // remove "Is not between" from numeric columns, and offer three operators in the first column
 * const hot3 = new Handsontable(container3, {
 *   data: getData(),
 *   colHeaders: true,
 *   dropdownMenu: true,
 *   filters: {
 *     availableConditions: {
 *       numeric: { exclude: ['not_between'] },
 *     },
 *   },
 *   columns: [
 *     { filters: { availableConditions: ['eq', 'contains', 'empty'] } },
 *     { type: 'numeric' },
 *   ],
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
 *   dropdownMenu={true}
 *   filters={true}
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
 *   dropdownMenu: true,
 *   filters: true,
 * };
 * ```
 *
 * ```html
 * <hot-table [settings]="settings"></hot-table>
 * ```
 * :::
 */
export declare class Filters extends BasePlugin {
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
     * Returns the default settings applied when the plugin is enabled without explicit configuration.
     */
    static get DEFAULT_SETTINGS(): {
        searchMode: string;
        filterFixedRows: boolean;
        availableConditions: undefined;
    };
    /**
     * Returns validator functions for each plugin setting to verify their values are valid before applying them.
     */
    static get SETTINGS_VALIDATORS(): {
        searchMode: (value: unknown) => boolean;
        filterFixedRows: (value: unknown) => value is boolean;
        availableConditions: (value: unknown) => boolean;
    };
    /**
     * Returns the list of plugin dependencies required before this plugin can be initialized.
     */
    static get PLUGIN_DEPS(): string[];
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Instance of {@link DropdownMenu}.
     *
     * @private
     * @type {DropdownMenu}
     */
    dropdownMenuPlugin: DropdownMenu | null;
    /**
     * Instance of {@link ConditionCollection}.
     *
     * @private
     * @type {ConditionCollection}
     */
    conditionCollection: ConditionCollection | null;
    /**
     * Instance of {@link ConditionUpdateObserver}.
     *
     * @private
     * @type {ConditionUpdateObserver}
     */
    conditionUpdateObserver: ConditionUpdateObserver | null;
    /**
     * Map, where key is component identifier and value represent `BaseComponent` element or it derivatives.
     *
     * @private
     * @type {Map}
     */
    components: Map<string, BaseComponent | null>;
    /**
     * Map of skipped rows by plugin.
     *
     * @private
     * @type {null|TrimmingMap}
     */
    filtersRowsMap: TrimmingMap | null;
    /**
     * Initializes the plugin and registers the column header hook needed to inject the filter UI.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Makes the conditions on screen the ones a failed DataProvider fetch rolls back to. The DataProvider plugin
     * calls it when the view the grid shows changes: the rollback target is otherwise whatever the last server
     * filter action left, possibly in another view. The conditions on screen also become the previous ones the next
     * filter pass starts from, since that pass derives its rollback target from them. Does nothing while this plugin
     * is disabled. Internal; not public API.
     *
     * @private
     */
    _resetDataProviderRollback(): void;
    /**
     * Tells the plugin that the rows pinned by `fixedRowsTop` and `fixedRowsBottom` changed without an
     * `updateSettings()` call (the freeze bar writes the counts straight on the table meta), so the
     * next full render re-checks which rows `filterFixedRows: false` exempts. Does nothing while this plugin is
     * disabled. Internal; not public API.
     *
     * @private
     */
    _markPinnedRowsStale(): void;
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link Filters#enablePlugin} method is called.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Update plugin state after Handsontable settings update.
     */
    updatePlugin(): void;
    /**
     * Scans the columns for per-column settings that do nothing. Core runs it once after each enable or
     * update, when the column meta is resolvable: the first enable runs before the data loads, where every
     * column reads as carrying nothing.
     *
     * @private
     */
    onGridReady(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Register shortcuts responsible for clearing the filters.
     *
     * @private
     */
    registerShortcuts(): void;
    /**
     * Unregister shortcuts responsible for clearing the filters.
     *
     * @private
     */
    unregisterShortcuts(): void;
    /**
     * @memberof Filters#
     * @function addCondition
     * @description
     * Adds condition to the conditions collection at specified column index.
     *
     * Possible predefined conditions:
     *
     * | Condition | Description | Expected `args` |
     * |---|---|---|
     * | `begins_with` | Begins with | `[value: string]`, e.g. `['de']` |
     * | `between` | Between | `[from: number\|string, to: number\|string]`, e.g. `[10, 50]` |
     * | `by_value` | By value | `[[...values: Array]]`, e.g. `[['ing', 'ed', 'as']]`. The outer array wraps a single inner array that contains all values to **keep** (show) after filtering. |
     * | `contains` | Contains | `[value: string]`, e.g. `['ing']` |
     * | `date_after` | After a date (exclusive) | `[dateString: string]`, e.g. `['1/1/2023']`. The format must match the column's `dateFormat` option. |
     * | `date_after_or_equal` | After or equal to a date (inclusive) | `[dateString: string]`, e.g. `['1/1/2023']`. The format must match the column's `dateFormat` option. |
     * | `date_before` | Before a date (exclusive) | `[dateString: string]`, e.g. `['1/1/2023']`. The format must match the column's `dateFormat` option. |
     * | `date_before_or_equal` | Before or equal to a date (inclusive) | `[dateString: string]`, e.g. `['1/1/2023']`. The format must match the column's `dateFormat` option. |
     * | `date_today` | Today | `[]` |
     * | `date_tomorrow` | Tomorrow | `[]` |
     * | `date_yesterday` | Yesterday | `[]` |
     * | `empty` | Empty | `[]` |
     * | `ends_with` | Ends with | `[value: string]`, e.g. `['ing']` |
     * | `eq` | Equal | `[value: string\|number]`, e.g. `['John']`. On `date` and `intl-date` columns, pass an ISO 8601 date string, e.g. `['2023-01-01']`. |
     * | `gt` | Greater than | `[value: number]`, e.g. `[95]` |
     * | `gte` | Greater than or equal | `[value: number]`, e.g. `[95]` |
     * | `intl_date_after` | After a date, exclusive (locale-aware) | `[dateString: string]`, e.g. `['2023-01-01']` |
     * | `intl_date_after_or_equal` | After or equal to a date, inclusive (locale-aware) | `[dateString: string]`, e.g. `['2023-01-01']` |
     * | `intl_date_before` | Before a date, exclusive (locale-aware) | `[dateString: string]`, e.g. `['2023-01-01']` |
     * | `intl_date_before_or_equal` | Before or equal to a date, inclusive (locale-aware) | `[dateString: string]`, e.g. `['2023-01-01']` |
     * | `intl_date_between` | Between dates (locale-aware) | `[fromDateString: string, toDateString: string]`, e.g. `['2023-01-01', '2023-12-31']` |
     * | `intl_date_today` | Today (locale-aware) | `[]` |
     * | `intl_date_tomorrow` | Tomorrow (locale-aware) | `[]` |
     * | `intl_date_yesterday` | Yesterday (locale-aware) | `[]` |
     * | `intl_time_after` | After a time (locale-aware) | `[timeString: string]`, e.g. `['12:00']` |
     * | `intl_time_before` | Before a time (locale-aware) | `[timeString: string]`, e.g. `['08:00']` |
     * | `intl_time_between` | Between times (locale-aware) | `[fromTimeString: string, toTimeString: string]`, e.g. `['08:00', '12:00']` |
     * | `lt` | Less than | `[value: number]`, e.g. `[10]` |
     * | `lte` | Less than or equal | `[value: number]`, e.g. `[10]` |
     * | `none` | None (no filter) | `[]`. Matches every row, so it has no filtering effect. To clear a column's filter, use [`removeConditions()`](@/api/filters.md#removeconditions) instead. |
     * | `not_between` | Not between | `[from: number\|string, to: number\|string]`, e.g. `[10, 50]` |
     * | `not_contains` | Not contains | `[value: string]`, e.g. `['ing']` |
     * | `not_empty` | Not empty | `[]` |
     * | `neq` | Not equal | `[value: string\|number]`, e.g. `['John']`. On `date` and `intl-date` columns, pass an ISO 8601 date string, e.g. `['2023-01-01']`. |
     *
     * Possible operations on collection of conditions:
     *  * `conjunction` - [**Conjunction**](https://en.wikipedia.org/wiki/Logical_conjunction) on conditions collection (by default), i.e. for such operation: <br/> c1 AND c2 AND c3 AND c4 ... AND cn === TRUE, where c1 ... cn are conditions.
     *  * `disjunction` - [**Disjunction**](https://en.wikipedia.org/wiki/Logical_disjunction) on conditions collection, i.e. for such operation: <br/> c1 OR c2 OR c3 OR c4 ... OR cn === TRUE, where c1, c2, c3, c4 ... cn are conditions.
     *  * `disjunctionWithExtraCondition` - **Disjunction** on first `n - 1`\* conditions from collection with an extra requirement computed from the last condition, i.e. for such operation: <br/> c1 OR c2 OR c3 OR c4 ... OR cn-1 AND cn === TRUE, where c1, c2, c3, c4 ... cn are conditions.
     *
     * \* when `n` is collection size; it's used i.e. for one operation introduced from UI (when choosing from filter's drop-down menu two conditions with OR operator between them, mixed with choosing values from the multiple choice select)
     *
     * **Note**: Mind that you cannot mix different types of operations (for instance, if you use `conjunction`, use it consequently for a particular column).
     *
     * **Note**: If the number of conditions added programmatically via `addCondition()` exceeds the capacity of the
     * filter's dropdown UI (at most 2 regular conditions and 1 `by_value` condition per column), the extra conditions
     * will be applied to the data but will not be visible or editable in the dropdown menu.
     *
     * @example
     * ::: only-for javascript
     * ```js
     * const container = document.getElementById('example');
     * const hot = new Handsontable(container, {
     *   data: getData(),
     *   filters: true
     * });
     *
     * // access to filters plugin instance
     * const filtersPlugin = hot.getPlugin('filters');
     *
     * // add filter "Begins with" with value "de" to column at index 1
     * filtersPlugin.addCondition(1, 'begins_with', ['de']);
     * filtersPlugin.filter();
     *
     * // add filter "Between" 10 and 50 to column at index 1
     * filtersPlugin.addCondition(1, 'between', [10, 50]);
     * filtersPlugin.filter();
     *
     * // add filter "By value" to column at index 1
     * // in this case all values that don't match will be filtered
     * filtersPlugin.addCondition(1, 'by_value', [['ing', 'ed', 'as', 'on']]);
     * filtersPlugin.filter();
     *
     * // add filter "Contains" with value "ing" to column at index 1
     * filtersPlugin.addCondition(1, 'contains', ['ing']);
     * filtersPlugin.filter();
     *
     * // add filter "After a date" with value "1/1/2023" to column at index 1
     * filtersPlugin.addCondition(1, 'date_after', ['1/1/2023']);
     * filtersPlugin.filter();
     *
     * // add filter "Before a date" with value "1/1/2023" to column at index 1
     * filtersPlugin.addCondition(1, 'date_before', ['1/1/2023']);
     * filtersPlugin.filter();
     *
     * // add filter "Today" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'date_today', []);
     * filtersPlugin.filter();
     *
     * // add filter "Tomorrow" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'date_tomorrow', []);
     * filtersPlugin.filter();
     *
     * // add filter "Yesterday" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'date_yesterday', []);
     * filtersPlugin.filter();
     *
     * // add filter "Empty" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'empty', []);
     * filtersPlugin.filter();
     *
     * // add filter "Ends with" with value "ing" to column at index 1
     * filtersPlugin.addCondition(1, 'ends_with', ['ing']);
     * filtersPlugin.filter();
     *
     * // add filter "Equal" with value "John" to column at index 1
     * filtersPlugin.addCondition(1, 'eq', ['John']);
     * filtersPlugin.filter();
     *
     * // add filter "Greater than" 95 to column at index 1
     * filtersPlugin.addCondition(1, 'gt', [95]);
     * filtersPlugin.filter();
     *
     * // add filter "Greater than or equal" 95 to column at index 1
     * filtersPlugin.addCondition(1, 'gte', [95]);
     * filtersPlugin.filter();
     *
     * // add filter "Less than" 10 to column at index 1
     * filtersPlugin.addCondition(1, 'lt', [10]);
     * filtersPlugin.filter();
     *
     * // add filter "Less than or equal" 10 to column at index 1
     * filtersPlugin.addCondition(1, 'lte', [10]);
     * filtersPlugin.filter();
     *
     * // add filter "None" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'none', []);
     * filtersPlugin.filter();
     *
     * // add filter "Not between" 10 and 50 to column at index 1
     * filtersPlugin.addCondition(1, 'not_between', [10, 50]);
     * filtersPlugin.filter();
     *
     * // add filter "Not contains" with value "ing" to column at index 1
     * filtersPlugin.addCondition(1, 'not_contains', ['ing']);
     * filtersPlugin.filter();
     *
     * // add filter "Not empty" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'not_empty', []);
     * filtersPlugin.filter();
     *
     * // add filter "Not equal" with value "John" to column at index 1
     * filtersPlugin.addCondition(1, 'neq', ['John']);
     * filtersPlugin.filter();
     * ```
     * :::
     *
     * ::: only-for react
     * ```jsx
     * const hotRef = useRef(null);
     *
     * ...
     *
     * <HotTable
     *   ref={hotRef}
     *   data={getData()}
     *   filters={true}
     * />
     *
     * // access to filters plugin instance
     * const hot = hotRef.current.hotInstance;
     * const filtersPlugin = hot.getPlugin('filters');
     *
     * // add filter "Begins with" with value "de" to column at index 1
     * filtersPlugin.addCondition(1, 'begins_with', ['de']);
     * filtersPlugin.filter();
     *
     * // add filter "Between" 10 and 50 to column at index 1
     * filtersPlugin.addCondition(1, 'between', [10, 50]);
     * filtersPlugin.filter();
     *
     * // add filter "By value" to column at index 1
     * // in this case all values that don't match will be filtered
     * filtersPlugin.addCondition(1, 'by_value', [['ing', 'ed', 'as', 'on']]);
     * filtersPlugin.filter();
     *
     * // add filter "Contains" with value "ing" to column at index 1
     * filtersPlugin.addCondition(1, 'contains', ['ing']);
     * filtersPlugin.filter();
     *
     * // add filter "After a date" with value "1/1/2023" to column at index 1
     * filtersPlugin.addCondition(1, 'date_after', ['1/1/2023']);
     * filtersPlugin.filter();
     *
     * // add filter "Before a date" with value "1/1/2023" to column at index 1
     * filtersPlugin.addCondition(1, 'date_before', ['1/1/2023']);
     * filtersPlugin.filter();
     *
     * // add filter "Today" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'date_today', []);
     * filtersPlugin.filter();
     *
     * // add filter "Tomorrow" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'date_tomorrow', []);
     * filtersPlugin.filter();
     *
     * // add filter "Yesterday" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'date_yesterday', []);
     * filtersPlugin.filter();
     *
     * // add filter "Empty" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'empty', []);
     * filtersPlugin.filter();
     *
     * // add filter "Ends with" with value "ing" to column at index 1
     * filtersPlugin.addCondition(1, 'ends_with', ['ing']);
     * filtersPlugin.filter();
     *
     * // add filter "Equal" with value "John" to column at index 1
     * filtersPlugin.addCondition(1, 'eq', ['John']);
     * filtersPlugin.filter();
     *
     * // add filter "Greater than" 95 to column at index 1
     * filtersPlugin.addCondition(1, 'gt', [95]);
     * filtersPlugin.filter();
     *
     * // add filter "Greater than or equal" 95 to column at index 1
     * filtersPlugin.addCondition(1, 'gte', [95]);
     * filtersPlugin.filter();
     *
     * // add filter "Less than" 10 to column at index 1
     * filtersPlugin.addCondition(1, 'lt', [10]);
     * filtersPlugin.filter();
     *
     * // add filter "Less than or equal" 10 to column at index 1
     * filtersPlugin.addCondition(1, 'lte', [10]);
     * filtersPlugin.filter();
     *
     * // add filter "None" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'none', []);
     * filtersPlugin.filter();
     *
     * // add filter "Not between" 10 and 50 to column at index 1
     * filtersPlugin.addCondition(1, 'not_between', [10, 50]);
     * filtersPlugin.filter();
     *
     * // add filter "Not contains" with value "ing" to column at index 1
     * filtersPlugin.addCondition(1, 'not_contains', ['ing']);
     * filtersPlugin.filter();
     *
     * // add filter "Not empty" with no arguments to column at index 1
     * filtersPlugin.addCondition(1, 'not_empty', []);
     * filtersPlugin.filter();
     *
     * // add filter "Not equal" with value "John" to column at index 1
     * filtersPlugin.addCondition(1, 'neq', ['John']);
     * filtersPlugin.filter();
     * ```
     * :::
     *
     * ::: only-for angular
     * ```ts
     * import { AfterViewInit, Component, ViewChild } from "@angular/core";
     * import {
     *   GridSettings,
     *   HotTableModule,
     *   HotTableComponent,
     * } from "@handsontable/angular-wrapper";
     *
     * `@Component`({
     *   selector: "app-example",
     *   standalone: true,
     *   imports: [HotTableModule],
     *   template: ` <div>
     *     <hot-table [settings]="gridSettings" />
     *   </div>`,
     * })
     * export class ExampleComponent implements AfterViewInit {
     *   `@ViewChild`(HotTableComponent, { static: false })
     *   readonly hotTable!: HotTableComponent;
     *
     *   readonly gridSettings = <GridSettings>{
     *     data: this.getData(),
     *     filters: true,
     *   };
     *
     *   ngAfterViewInit(): void {
     *     // Access to filters plugin instance
     *     const hot = this.hotTable.hotInstance;
     *     const filtersPlugin = hot.getPlugin("filters");
     *
     *     // Add filter "Begins with" with value "de" to column at index 1
     *     filtersPlugin.addCondition(1, "begins_with", ["de"]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Between" 10 and 50 to column at index 1
     *     filtersPlugin.addCondition(1, "between", [10, 50]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "By value" to column at index 1
     *     // In this case, all values that don't match will be filtered.
     *     filtersPlugin.addCondition(1, "by_value", [["ing", "ed", "as", "on"]]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Contains" with value "ing" to column at index 1
     *     filtersPlugin.addCondition(1, "contains", ["ing"]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "After a date" with value "1/1/2023" to column at index 1
     *     filtersPlugin.addCondition(1, "date_after", ["1/1/2023"]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Before a date" with value "1/1/2023" to column at index 1
     *     filtersPlugin.addCondition(1, "date_before", ["1/1/2023"]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Today" with no arguments to column at index 1
     *     filtersPlugin.addCondition(1, "date_today", []);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Tomorrow" with no arguments to column at index 1
     *     filtersPlugin.addCondition(1, "date_tomorrow", []);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Yesterday" with no arguments to column at index 1
     *     filtersPlugin.addCondition(1, "date_yesterday", []);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Empty" with no arguments to column at index 1
     *     filtersPlugin.addCondition(1, "empty", []);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Ends with" with value "ing" to column at index 1
     *     filtersPlugin.addCondition(1, "ends_with", ["ing"]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Equal" with value "John" to column at index 1
     *     filtersPlugin.addCondition(1, "eq", ["John"]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Greater than" 95 to column at index 1
     *     filtersPlugin.addCondition(1, "gt", [95]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Greater than or equal" 95 to column at index 1
     *     filtersPlugin.addCondition(1, "gte", [95]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Less than" 10 to column at index 1
     *     filtersPlugin.addCondition(1, "lt", [10]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Less than or equal" 10 to column at index 1
     *     filtersPlugin.addCondition(1, "lte", [10]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "None" with no arguments to column at index 1
     *     filtersPlugin.addCondition(1, "none", []);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Not between" 10 and 50 to column at index 1
     *     filtersPlugin.addCondition(1, "not_between", [10, 50]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Not contains" with value "ing" to column at index 1
     *     filtersPlugin.addCondition(1, "not_contains", ["ing"]);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Not empty" with no arguments to column at index 1
     *     filtersPlugin.addCondition(1, "not_empty", []);
     *     filtersPlugin.filter();
     *
     *     // Add filter "Not equal" with value "John" to column at index 1
     *     filtersPlugin.addCondition(1, "neq", ["John"]);
     *     filtersPlugin.filter();
     *   }
     *
     *   private getData(): Array<*> {
     *     // Get some data
     *   }
     * }
     * ```
     * :::
     *
     * @param {number} column Visual column index.
     * @param {string} name Condition short name.
     * @param {Array} args Condition arguments. The expected format depends on the condition - see the table above for details.
     * @param {string} [operationId=conjunction] `id` of operation which is performed on the column.
     */
    addCondition(column: number, name: string, args: unknown[], operationId?: string): void;
    /**
     * Removes conditions at specified column index.
     *
     * This is the programmatic equivalent of selecting the `None` operator in the column menu – both
     * clear the column's filter.
     *
     * @param {number} column Visual column index.
     */
    removeConditions(column: number): void;
    /**
     * Clears all conditions previously added to the collection for the specified column index or, if the column index
     * was not passed, clear the conditions for all columns.
     *
     * @param {number} [column] Visual column index.
     */
    clearConditions(column?: number): void;
    /**
     * Imports filter conditions to all columns to the plugin. The method accepts
     * the array of conditions with the same structure as the {@link Filters#exportConditions} method returns.
     * The `column` property in each condition object must be a physical column index.
     * Importing conditions will replace the current conditions. Once replaced, the state of the condition
     * will be reflected in the UI. To apply the changes and filter the table, call
     * the {@link Filters#filter} method eventually.
     *
     * @param {Array} conditions Array of conditions keyed by physical column indexes.
     */
    importConditions(conditions: ColumnConditions[]): void;
    /**
     * Finds the first entry {@link Filters#importConditions} cannot import on this grid, so that a caller
     * holding input it did not build (a stored view state) can refuse it before the import runs. The
     * import empties the current conditions first and throws on an entry it cannot take, which would
     * leave the grid with none.
     *
     * An entry is refused when its `column` is not a physical column of this grid, its operation or a
     * condition name is not registered, or the arguments of a condition cannot be bound (a condition's
     * own input decorator throws on arguments of the wrong shape). Two entries for one column are
     * refused when they name different operations, which the collection throws on; the same operation
     * twice is imported as one list.
     *
     * @private
     * @param {unknown} conditions The conditions to check.
     * @returns {{ path: string, message: string } | null} Where the first problem is, as a path into the array
     * (`[2].conditions[0].args`), and what is wrong. `null` when every entry can be imported.
     */
    _findInvalidConditions(conditions: unknown): {
        path: string;
        message: string;
    } | null;
    /**
     * Finds the entries of a list that {@link Filters#_findInvalidConditions} accepts but whose column cannot
     * offer one of their conditions, so that a caller restoring a stored state (the `ViewState` plugin) can
     * leave those columns out and restore the rest. Only the names of the stock menu lists are checked:
     * `by_value` and the other conditions no list carries are left alone, so a captured value filter stays
     * valid. {@link Filters#importConditions} itself still takes such conditions.
     *
     * @private
     * @param {Array} conditions The entries to check, already accepted by `_findInvalidConditions()`.
     * @returns {Array<{ index: number, path: string, message: string }>} One problem per entry that names an
     * unavailable condition: the entry's index, the path of its first such condition
     * (`[2].conditions[0].name`), and what is wrong. Empty when every column offers its conditions.
     */
    _findUnavailableConditions(conditions: ColumnConditions[]): Array<{
        index: number;
        path: string;
        message: string;
    }>;
    /**
     * Imports filter conditions and records them as the fallback that a {@link Filters#filter} call
     * canceled by a `beforeFilter` listener restores. Nothing is filtered. {@link Filters#importConditions}
     * leaves that fallback at the conditions of the previous filter pass, which is right for a change
     * to the same dataset, and wrong for a caller that swaps the dataset along with its filter state:
     * a canceled pass would land the other dataset's conditions on it. With the DataProvider plugin
     * active, a canceled pass keeps the imported conditions instead, so the fallback is not used.
     *
     * @private
     * @param {Array} conditions Array of conditions keyed by physical column indexes.
     */
    importBaselineConditions(conditions: ColumnConditions[]): void;
    /**
     * Exports filter conditions for all columns from the plugin.
     * The array represents the filter state for each column and uses physical column indexes in each `column` property.
     * For example:
     *
     * ```js
     * [
     *   {
     *     column: 1,
     *     operation: 'conjunction',
     *     conditions: [
     *       { name: 'gt', args: [95] },
     *     ]
     *   },
     *   {
     *     column: 7,
     *     operation: 'conjunction',
     *     conditions: [
     *       { name: 'contains', args: ['mike'] },
     *       { name: 'begins_with', args: ['m'] },
     *     ]
     *   },
     * ]
     * ```
     *
     * @returns {Array}
     */
    exportConditions(): ColumnConditions[];
    /**
     * Gets the filter conditions that a column offers, in the order the "Filter by condition" menu lists them.
     *
     * The list follows the column's data type (`text`, `numeric`, `date`, `intl-date`, `intl-time`, or
     * `intl-datetime`, where any other type and a column whose cells have different types use the `text` list)
     * and the [`availableConditions`](@/api/options.md#filters) setting that applies to the column. It is the
     * list the column's menu shows, without the separators and without the "None" entry, which clears a filter
     * rather than adding one. Like the menu, it reads the data type from the rows no filter trims, so in a column
     * whose cells have different types the answer can change when a filter hides rows. A column with
     * `filters: false` still gets its list, because that setting hides the menu but not the filter.
     *
     * Use it to build valid conditions for {@link Filters#addCondition}, for example in a custom filter form.
     * The entries that {@link Filters#importConditions} takes name physical columns, so convert the index
     * with {@link Core#toPhysicalColumn} there. The "Filter by value" condition (`by_value`) is not in the
     * list, because it is not a menu entry.
     *
     * @example
     * ```js
     * const filtersPlugin = hot.getPlugin('filters');
     *
     * filtersPlugin.getAvailableConditions(1);
     * // [
     * //   { name: 'empty', inputsCount: 0 },
     * //   { name: 'not_empty', inputsCount: 0 },
     * //   { name: 'eq', inputsCount: 1 },
     * //   ...
     * //   { name: 'between', inputsCount: 2 },
     * // ]
     * ```
     *
     * @since 19.0.0
     * @param {number} column Visual column index.
     * @returns {Array<{name: string, inputsCount: number}>} The conditions, each with its name and the number of arguments it takes.
     */
    getAvailableConditions(column: number): AvailableCondition[];
    /**
     * Filters data based on added filter conditions.
     *
     * @fires Hooks#beforeFilter
     * @fires Hooks#afterFilter
     */
    filter(): void;
    /**
     * Returns the conditions the grid is filtered by – the ones the last `filter()` call applied, not
     * the ones edited since. Undo and redo restore these, so undoing a filter also drops the conditions
     * that were added for it.
     *
     * @private
     * @param {*} previous The value the previous capture returned.
     * @returns {object}
     */
    captureState(previous: unknown): unknown;
    /**
     * Puts back the conditions a `captureState()` call recorded. The rows they trim are restored by
     * UndoRedo with the rest of the index maps, so the grid is not filtered again.
     *
     * @private
     * @param {*} state The recorded state.
     */
    restoreState(state: unknown): void;
    /**
     * Returns the physical columns whose applied conditions differ between two recorded states.
     *
     * @private
     * @param {*} state The state on one side of a step.
     * @param {*} other The state on the other side.
     * @returns {number[]|null}
     */
    getStateColumns(state: unknown, other: unknown): readonly number[] | null;
    /**
     * Gets the last selected column as an object with visual and physical indexes.
     *
     * @returns {{visualIndex: number, physicalIndex: number} | null} Returns `null` when a column is
     * not selected. Otherwise, returns an object with `visualIndex` and `physicalIndex` properties containing
     * column indexes.
     */
    getSelectedColumn(): {
        physicalIndex: number;
        visualIndex: number;
    } | null;
    /**
     * Returns the full dataset for a column with cell meta for each row. The dataset is independent of
     * any index mapper - no matter if the data is filtered, sorted, or otherwise transformed all rows
     * are included, unless `physicalRows` narrows the read to specific rows, or `filterFixedRows` is
     * `false`, which drops the rows pinned by `fixedRowsTop` and `fixedRowsBottom` from the full read.
     *
     * That single exclusion is what keeps pinned rows out of every consumer at once: `DataFilter`, the
     * `ConditionUpdateObserver` memo, and the has-conditions branch of `_getValueListDataAtColumn()`
     * all read the column through the same read as this method. A caller that passes `physicalRows`
     * has already chosen its rows and is left alone.
     *
     * @param {number} physicalColumn The physical column index.
     * @param {number[]} [physicalRows] When provided, only these physical rows are read (in the given
     * order) instead of every source row.
     * @returns {Array<{row: number, meta: CellProperties, value: *}>} Array of objects with `row` (the physical
     * row index), `meta`, and `value`, one per read row. Consumers correlate rows through the `row` property -
     * the coordinate stamps on `meta` are shared with other readers and may change after this method returns.
     */
    getDataMapAtColumn(physicalColumn: number, physicalRows?: number[]): Record<string, unknown>[];
    /**
     * Reads a column into the columnar form the filter scan runs on: the physical row indexes and the
     * cell values in two parallel arrays, with each entry's cell meta resolved on demand. Every rule
     * `getDataMapAtColumn()` documents applies here – it is the same read, and that method is this
     * one plus `toArray()`.
     *
     * The read resolves meta only for the rows that store their own and, in a column with a
     * `valueGetter`, for the rows whose value went through it. The filter scan resolves every other
     * row's meta inside its own loop and drops it with the row's entry after the row's condition
     * call, so a filter run never holds a whole column of those objects alive at once. Rows that
     * already store per-cell meta keep their own object, so per-cell overrides stay exact.
     *
     * @private
     * @param {number} physicalColumn The physical column index.
     * @param {number[]} [physicalRows] When provided, only these physical rows are read (in the given
     * order) instead of every source row.
     * @returns {ColumnDataMap} The column read.
     */
    _readColumn(physicalColumn: number, physicalRows?: number[]): ColumnDataMap;
    /**
     * Refreshes the "filter by value" list of a column whose data changed, leaving the user's
     * selection alone.
     *
     * A data change must never re-select values on the user's behalf. The list is rebuilt from the
     * rows surviving the *other* columns' conditions, so a value typed into a filtered column appears
     * in the list unchecked instead of being added to the condition (issue #6471).
     *
     * The columns filtered after this one are refreshed too, so their lists follow the new data. Their
     * selections survive that refresh, including the values their lists cannot show.
     *
     * @private
     * @param {number} columnIndex Physical column index of handled ValueComponent condition.
     */
    updateValueComponentCondition(columnIndex: number): void;
    /**
     * Restores components to its saved state.
     *
     * @private
     * @param {Array} components List of components.
     */
    restoreComponents(components: BaseComponent[]): void;
    /**
     * Get an operation, based on the number and types of arguments (where arguments are states of components).
     *
     * @param {string} suggestedOperation Operation which was chosen by user from UI.
     * @param {object} byConditionState1 State of first condition component.
     * @param {object} byConditionState2 State of second condition component.
     * @param {object} byValueState State of value component.
     * @private
     * @returns {string}
     */
    getOperationBasedOnArguments(suggestedOperation: string, byConditionState1: Record<string, unknown>, byConditionState2: Record<string, unknown>, byValueState: Record<string, unknown>): string;
    /**
     * Listen to the keyboard input on document body and forward events to instance of Handsontable
     * created by DropdownMenu plugin.
     *
     * @private
     */
    setListeningDropdownMenu(): void;
    /**
     * Updates visibility of some of the components, based on the state of the parent component.
     *
     * @private
     */
    updateDependentComponentsVisibility(): void;
    /**
     * Gets the `availableConditions` setting that applies to a column.
     *
     * A valid value in the column's own `filters` object wins, and replaces the grid-level one for
     * that column. Otherwise the grid-level value applies. An invalid column value is ignored here;
     * the warning comes from the column scan, not from this read.
     *
     * @private
     * @param {number} column Visual column index.
     * @returns {Array|object|undefined}
     */
    _getAvailableConditionsSetting(column: number): unknown;
    /**
     * Gets the data type of the column, read from the cell meta of every row that is not trimmed, so a row
     * a filter hides does not count (a hidden row and a row on another page do). A column whose cells have different types is `'mixed'`.
     *
     * @private
     * @param {number} column Visual column index.
     * @returns {string}
     */
    _getColumnDataType(column: number): string;
    /**
     * Gets the items of a column's "Filter by condition" list: copies of the condition descriptors, with the
     * separators, "None" first. The menu and {@link Filters#getAvailableConditions} both read this one list,
     * so they cannot disagree.
     *
     * @private
     * @param {number} column Visual column index.
     * @param {string} [dataType] The column's data type, when the caller has already read it.
     * @returns {object[]}
     */
    _getConditionOptions(column: number, dataType?: string): Record<string, unknown>[];
    /**
     * Gets the values the "filter by value" list of a column is built from.
     *
     * A column that carries conditions of its own reads the rows that survive the conditions of the
     * columns defined BEFORE it in the filter stack. Its own conditions are deliberately skipped - a
     * column's filter must not narrow down its own value list, or the values it filters out drop off
     * the list and become impossible to select again (issue #12226). A column with no conditions of
     * its own reads the rows the other columns' filters left, in visual order, including the rows a
     * trimming map flagged `keepsRowsInFilterScope` folds away (a collapsed nested parent's children),
     * because the filter still evaluates those.
     *
     * @private
     * @param {number} column Visual column index.
     * @returns {Array<{value: *, meta: CellProperties}>} Array of objects with `value` and `meta`, one per row.
     */
    _getValueListDataAtColumn(column: number): Record<string, unknown>[];
    /**
     * Creates DataFilter instance based on condition collection.
     *
     * @private
     * @param {ConditionCollection} conditionCollection Condition collection object.
     * @returns {DataFilter}
     */
    _createDataFilter(conditionCollection?: ConditionCollection | null): DataFilter;
    /**
     * Returns indexes of passed components inside list of `dropdownMenu` items.
     *
     * @private
     * @param {...BaseComponent} components List of components.
     * @returns {Array}
     */
    getIndexesOfComponents(...components: BaseComponent[]): number[];
    /**
     * Changes visibility of component.
     *
     * @private
     * @param {boolean} visible Determine if components should be visible.
     * @param {...BaseComponent} components List of components.
     */
    changeComponentsVisibility(visible?: boolean, ...components: BaseComponent[]): void;
    /**
     * Hides components of filters `dropdownMenu`.
     *
     * @private
     * @param {...BaseComponent} components List of components.
     */
    hideComponents(...components: BaseComponent[]): void;
    /**
     * Shows components of filters `dropdownMenu`.
     *
     * @private
     * @param {...BaseComponent} components List of components.
     */
    showComponents(...components: BaseComponent[]): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
