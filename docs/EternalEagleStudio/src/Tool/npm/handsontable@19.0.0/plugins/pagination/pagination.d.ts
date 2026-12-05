import { BasePlugin } from '../base';
export declare const PLUGIN_KEY = "pagination";
export declare const PLUGIN_PRIORITY = 900;
/**
 * The keys the plugin reads from the `pagination` object. `settingsSchema` lists them as the only keys
 * `validateSettings()` accepts there, so a key the plugin starts to read belongs here and in
 * `DEFAULT_SETTINGS`.
 */
export interface PaginationSettings {
    pageSize?: number | 'auto';
    pageSizeList?: Array<number | 'auto'>;
    initialPage?: number;
    showPageSize?: boolean;
    showCounter?: boolean;
    showNavigation?: boolean;
    uiContainer?: HTMLElement | null;
}
/**
 * @plugin Pagination
 * @class Pagination
 *
 * @description
 * The plugin adds full-featured pagination capabilities to a table component.
 * It manages splitting rows into pages, rendering navigation controls, and exposing
 * methods and configuration for initializing and updating pagination state.
 *
 * Core responsibilities:
 *  - Calculate which rows should be visible based on current `page` and `pageSize`.
 *  - Render a toolbar area containing:
 *    - a page size dropdown section (if `showPageSize` = `true`)
 *    - a row counter section ("1 - 10 of 50", if `showCounter` = `true`)
 *    - page navigation section (if `showNavigation` = `true`)
 *  - Emit hooks when:
 *    - the user navigates to a different page
 *    - the user changes the number of rows per page
 *    - the user changes the visibility of any sections
 *  - Allow external code to programmatically:
 *    - jump to a specific page
 *    - change the page size
 *    - change the visibility of UI sections
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(document.getElementById('example'), {
 *   data: getData(),
 *   pagination: {
 *     pageSize: 10,
 *     pageSizeList: ['auto', 5, 10, 20, 50, 100],
 *     initialPage: 1,
 *     showPageSize: true,
 *     showCounter: true,
 *     showNavigation: true,
 *  },
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={getData()}
 *   pagination={{
 *     pageSize: 10,
 *     pageSizeList: ['auto', 5, 10, 20, 50, 100],
 *     initialPage: 1,
 *     showPageSize: true,
 *     showCounter: true,
 *     showNavigation: true,
 *   }}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * settings = {
 *   pagination: {
 *     pageSize: 10,
 *     pageSizeList: ['auto', 5, 10, 20, 50, 100],
 *     initialPage: 1,
 *     showPageSize: true,
 *     showCounter: true,
 *     showNavigation: true,
 *   },
 * };
 * ```
 * :::
 */
export declare class Pagination extends BasePlugin {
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
        pageSize: number;
        pageSizeList: (string | number)[];
        initialPage: number;
        showPageSize: boolean;
        showCounter: boolean;
        showNavigation: boolean;
        uiContainer: unknown;
    };
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` than the {@link Pagination#enablePlugin} method is called.
     *
     * The pagination bar renders into the bottom slot and registers a focus scope, and the
     * `LayoutManager`, the `FocusScopeManager` and the root grid element all belong to the main
     * Handsontable instance. In a nested grid (the one the `handsontable`, `autocomplete`, and
     * `dropdown` cell types create) none of them exists, so the plugin stays disabled there. A custom
     * `uiContainer` does not change that:
     * it replaces the bottom-slot placement only, while the focus scope and the root grid element are
     * still required.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Forgets the row total the last DataProvider response reported. The DataProvider plugin calls it when the view
     * the grid shows is about to change, because that total described the view being left: a view that is shown
     * again brings its own total back through {@link Hooks#afterDataProviderFetch}, and one fetching for the first
     * time counts its own rows until its response lands. Does nothing while this plugin is disabled. Internal; not
     * public API.
     *
     * @private
     */
    _resetDataProviderTotal(): void;
    /**
     * Puts the page and page size back to the configured `initialPage` and `pageSize` without firing the page hooks,
     * and returns the configured `initialPage`. The DataProvider plugin calls it when the grid has just changed to a
     * view that has no response yet: the page and page size the previous view left describe that view, and the new
     * view's first fetch asks for the configured ones, as the grid's own first fetch does. Until that response gives a
     * row total, the pages are counted from the rows the grid holds, so the page shown may be clamped below the one
     * returned; the response brings the page, page size, and total in through {@link Hooks#afterDataProviderFetch}.
     * Does nothing and returns `undefined` while this plugin is disabled. Internal; not public API.
     *
     * @private
     * @returns {number|undefined} The configured initial page.
     */
    _resetDataProviderPage(): number | undefined;
    /**
     * Restores the page after a failed external load.
     *
     * @param {number} previousPage Page to restore (1-based).
     * @category Pagination
     */
    revertPageTo(previousPage: number): void;
    /**
     * Restores the page size after a failed external load.
     *
     * @param {number | 'auto'} previousPageSize Previous page size.
     * @category Pagination
     */
    revertPageSizeTo(previousPageSize: number | 'auto'): void;
    /**
     * Computes the page state once the data the settings describe is loaded. Core's
     * `_applySettingsAndData()` applies settings ahead of their data, and `updatePlugin()` leaves the
     * computation for this step then: run against the rows the grid still held, it clamped the declared
     * `initialPage` to their page count and rendered them under the new configuration.
     *
     * @private
     */
    onDataReady(): void;
    /**
     * Computes the page state when no `updatePlugin()` or `onDataReady()` computed it: at init, and after a
     * direct `enablePlugin()` call. Core runs it once after each enable or update, when the data is loaded and
     * the view exists.
     *
     * At init it runs before the `init` hook and the first render, so the page is applied to the index mapper
     * before AutoColumnSize and AutoRowSize measure from their `init` listeners. It does not render then, and
     * leaves an `'auto'` page size to the render, which measures the rows it needs. On a grid already drawn it
     * computes and renders.
     *
     * @private
     */
    onGridReady(): void;
    /**
     * Updates the plugin state. This method is executed when {@link Core#updateSettings} is invoked.
     */
    updatePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Gets the pagination current state. Returns an object with the following properties:
     *  - `currentPage`: The current page number.
     *  - `totalPages`: The total number of pages.
     *  - `pageSize`: The page size.
     *  - `pageSizeList`: The list of page sizes.
     *  - `autoPageSize`: Whether the page size is calculated automatically.
     *  - `numberOfRenderedRows`: The number of rendered rows.
     *  - `firstVisibleRowIndex`: The index of the first visible row.
     *  - `lastVisibleRowIndex`: The index of the last visible row.
     *
     * @returns {{
     *   currentPage: number,
     *   totalPages: number,
     *   pageSize: number,
     *   pageSizeList: Array<number | 'auto'>,
     *   autoPageSize: boolean,
     *   numberOfRenderedRows: number,
     *   firstVisibleRowIndex: number,
     *   lastVisibleRowIndex: number
     * }}
     */
    getPaginationData(): {
        currentPage: number;
        totalPages: number;
        pageSize: number | "auto";
        pageSizeList: unknown[];
        autoPageSize: boolean;
        numberOfRenderedRows: number;
        firstVisibleRowIndex: number;
        lastVisibleRowIndex: number;
    };
    /**
     * Returns the current 1-based page index from internal pagination state.
     *
     * @returns {number} Current page (at least 1).
     */
    getCurrentPage(): number;
    /**
     * Returns the current page size from internal pagination state. May be `'auto'`.
     *
     * @returns {number | 'auto'} Current page size or `'auto'`.
     */
    getCurrentPageSize(): number | "auto";
    /**
     * Allows changing the page for specified page number.
     *
     * @param {number} pageNumber The page number to set (from 1 to N). If `0` is passed, it
     * will be transformed to `1`.
     * @fires Hooks#beforePageChange
     * @fires Hooks#afterPageChange
     */
    setPage(pageNumber: number): void;
    /**
     * Resets the current page to the initial page (`initialValue`) defined in the settings.
     */
    resetPage(): void;
    /**
     * Changes the page size for the pagination. The method recalculates the state based
     * on the new page size and re-renders the table. If `'auto'` is passed, the plugin will
     * calculate the page size based on the viewport size and row heights to make sure
     * that there will be no vertical scrollbar in the table.
     *
     * @param {number | 'auto'} pageSize The page size to set.
     * @fires Hooks#beforePageSizeChange
     * @fires Hooks#afterPageSizeChange
     */
    setPageSize(pageSize: number | 'auto'): void;
    /**
     * Resets the page size to the initial value (`pageSize`) defined in the settings.
     */
    resetPageSize(): void;
    /**
     * Resets the pagination state to the initial values defined in the settings.
     */
    resetPagination(): void;
    /**
     * Returns the current page and page size, for UndoRedo. The rows a page hides are not recorded:
     * the plugin rebuilds them from the restored page. A grid paged by a data provider records
     * nothing – its pages come from the server.
     *
     * @private
     * @param {*} previous The value the previous capture returned.
     * @returns {object|undefined}
     */
    captureState(previous: unknown): unknown;
    /**
     * Puts back the page and the page size a `captureState()` call recorded, and rebuilds the rows
     * the page hides. Hook-silent: the page hooks fired when the user acted.
     *
     * @private
     * @param {*} state The recorded state.
     */
    restoreState(state: unknown): void;
    /**
     * The page and the page size name no column, so a `columns` settings update never makes a page
     * change unsafe to undo.
     *
     * @private
     * @returns {number[]}
     */
    getStateColumns(): readonly number[];
    /**
     * Switches the page to the next one.
     */
    nextPage(): void;
    /**
     * Switches the page to the previous one.
     */
    prevPage(): void;
    /**
     * Switches the page to the first one.
     */
    firstPage(): void;
    /**
     * Switches the page to the last one.
     */
    lastPage(): void;
    /**
     * Checks, based on the current internal state, if there is a previous page.
     *
     * @returns {boolean}
     */
    hasPreviousPage(): boolean;
    /**
     * Checks, based on the current internal state, if there is a next page.
     *
     * @returns {boolean}
     */
    hasNextPage(): boolean;
    /**
     * Gets the visual data for the current page. The returned data may be longer than the defined
     * page size as the data may contain hidden rows (rows that are not rendered in the table).
     *
     * @returns {Array<Array>} Returns the data for the current page.
     */
    getCurrentPageData(): unknown[];
    /**
     * Shows the page size section in the pagination UI.
     *
     * @fires Hooks#afterPageSizeVisibilityChange
     */
    showPageSizeSection(): void;
    /**
     * Hides the page size section in the pagination UI.
     *
     * @fires Hooks#afterPageSizeVisibilityChange
     */
    hidePageSizeSection(): void;
    /**
     * Shows the page counter section in the pagination UI.
     *
     * @fires Hooks#afterPageCounterVisibilityChange
     */
    showPageCounterSection(): void;
    /**
     * Hides the page counter section in the pagination UI.
     *
     * @fires Hooks#afterPageCounterVisibilityChange
     */
    hidePageCounterSection(): void;
    /**
     * Shows the page navigation section in the pagination UI.
     *
     * @fires Hooks#afterPageNavigationVisibilityChange
     */
    showPageNavigationSection(): void;
    /**
     * Hides the page navigation section in the pagination UI.
     *
     * @fires Hooks#afterPageNavigationVisibilityChange
     */
    hidePageNavigationSection(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
}
