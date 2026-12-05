function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
import { BasePlugin } from '../base/index.mjs';
import { clamp } from '../../helpers/number.mjs';
import { getScrollbarWidth } from '../../helpers/dom/element.mjs';
import { PaginationUI } from './ui.mjs';
import { announce } from '../../utils/a11yAnnouncer.mjs';
import { syncIcon } from '../../themes/engine/icons.mjs';
import { createPaginatorStrategy } from './strategies/index.mjs';
import { isRootInstance } from '../../utils/rootInstance.mjs';
import { toSingleLine } from '../../helpers/templateLiteralTag.mjs';
import { warn } from '../../helpers/console.mjs';
import { isPlainObject } from '../../helpers/object.mjs';
import { registerConflict } from '../base/conflictRegistry.mjs';
import { LICENSE } from './feature.generated.mjs';
// Hard conflicts: Pagination stays off while any of these top-level settings is truthy.
registerConflict('pagination', [
    'nestedRows',
    'mergeCells',
    'fixedRowsTop',
    'fixedRowsBottom'
]);
export const PLUGIN_KEY = 'pagination';
export const PLUGIN_PRIORITY = 900;
const SHORTCUTS_CONTEXT_NAME = `plugin:${PLUGIN_KEY}`;
const LAYOUT_WEIGHT = 100;
const AUTO_PAGE_SIZE_WARNING = toSingleLine`The \`auto\` page size setting requires the \`autoRowSize\`\x20
  plugin to be enabled. Set the \`autoRowSize: true\` in the configuration to ensure correct behavior.`;
/**
 * Tells whether a value is a state `Pagination#captureState()` recorded.
 *
 * @param {*} value The value to test.
 * @returns {boolean}
 */ function isPageState(value) {
    return isPlainObject(value) && typeof value.currentPage === 'number' && (typeof value.pageSize === 'number' || value.pageSize === 'auto');
}
/**
 * Reads a declared `initialPage` from the raw `pagination` setting.
 *
 * `pagination: true`, objects that omit the key, and non-number values return
 * `undefined`.
 *
 * @param {*} settings The raw `pagination` setting (`true` or a settings object).
 * @returns {number|undefined} The declared `initialPage`, or `undefined` when the
 * key is absent or not a number.
 */ function readDeclaredInitialPage(settings) {
    if (!isPlainObject(settings) || !('initialPage' in settings)) {
        return undefined;
    }
    const value = settings.initialPage;
    return typeof value === 'number' ? value : undefined;
}
var /**
   * Map of hidden rows controlled by the pagination plugin.
   *
   * @type {HiddenMap | null}
   */ _pagedRowsMap = /*#__PURE__*/ new WeakMap(), /**
   * Current page number.
   *
   * @type {number}
   */ _currentPage = /*#__PURE__*/ new WeakMap(), /**
   * How many times a page was chosen (`setPage()`, `resetPage()`, an undo, a DataProvider fetch). The clamp in
   * `#computeAndApplyState()` does not count: a filter that leaves fewer pages is not a navigation.
   *
   * @type {number}
   */ _pageNavigations = /*#__PURE__*/ new WeakMap(), /**
   * The last `initialPage` value copied onto `#currentPage`.
   *
   * Re-enabling with the same declared value (the React wrapper re-sends the full
   * `pagination` object on every render) must not reset the page after the user
   * has navigated. Cleared on a real disable, and when an `updateSettings` payload
   * omits `initialPage` (or declares a non-number), so a later re-declaration of
   * the same number is applied again. Kept across `updatePlugin()` (DEV-1140).
   *
   * @type {number | undefined}
   */ _appliedInitialPage = /*#__PURE__*/ new WeakMap(), /**
   * True while `updatePlugin()` is running its disable/enable cycle. Lets
   * `disablePlugin()` keep `#appliedInitialPage` so a React re-render does not
   * look like a fresh enable.
   *
   * @type {boolean}
   */ _isUpdatingPlugin = /*#__PURE__*/ new WeakMap(), /**
   * `true` from an `enablePlugin()` until the page state is computed. `updatePlugin()` and `onDataReady()`
   * compute it themselves; otherwise the ready step does (at init, and after a direct `enablePlugin()` call).
   *
   * @type {boolean}
   */ _stateOwed = /*#__PURE__*/ new WeakMap(), /**
   * Page size setup by the user. It can be a number or 'auto' (in which case the plugin will
   * calculate the page size based on the viewport size and row heights).
   *
   * @type {number | 'auto'}
   */ _pageSize = /*#__PURE__*/ new WeakMap(), /**
   * UI instance of the pagination plugin.
   *
   * @type {PaginationUI}
   */ _ui = /*#__PURE__*/ new WeakMap(), /**
   * Pagination calculation strategy instance. It is used to calculate the pagination state
   * based on the user-defined settings. The result of the state is used to update the
   * pagination index mapper.
   *
   * @type {AutoPageSizeStrategy | FixedPageSizeStrategy | null}
   */ _calcStrategy = /*#__PURE__*/ new WeakMap(), /**
   * Flag indicating if the plugin is in the process of updating the index cache (execution operation).
   * Prevents circular calls when the index cache is updated.
   *
   * @type {boolean}
   */ _internalExecutionCall = /*#__PURE__*/ new WeakMap(), /**
   * Flag indicating if the plugin is in the process of updating the internal state (render operation).
   * Prevents circular calls when the render call is triggered by the pagination plugin itself.
   *
   * @type {boolean}
   */ _internalRenderCall = /*#__PURE__*/ new WeakMap(), /**
   * Total row count from the last successful `afterDataProviderFetch` when `#isDataProviderActive()` is true.
   * Dropped whenever the state is computed with no DataProvider backing the grid.
   *
   * @type {number|null}
   */ _serverSideTotalCount = /*#__PURE__*/ new WeakMap(), /**
   * @param {object} result {@link Hooks#afterDataProviderFetch} payload.
   * @param {{ page: number, pageSize: number, sort: *, filters: * }} result.queryParameters Query parameters for the completed fetch.
   * @param {number} result.totalRows Total row count from the provider response.
   * @returns {void}
   */ _onAfterDataProviderFetch = /*#__PURE__*/ new WeakMap(), /**
   * Sets the current page (internal state only). Use before #refreshUI when changing page.
   *
   * @param {number} page Page number (1-based).
   */ _setCurrentPage = /*#__PURE__*/ new WeakSet(), /**
   * Sets the page size and strategy (internal state only). Use before #refreshUI when changing page size.
   *
   * @param {number|'auto'} pageSize Page size or 'auto'.
   */ _setPageSizeValue = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a DataProvider currently backs the grid. Read on demand, because the answer
   * changes whenever `updateSettings()` adds or removes a `dataProvider`, and this plugin is not
   * updated then.
   *
   * @returns {boolean}
   */ _isDataProviderActive = /*#__PURE__*/ new WeakSet(), /**
   * Recomputes pagination state, adjusts viewport elements, and re-renders the table.
   * Use this single entry point for all UI refresh after changing currentPage or pageSize.
   *
   */ _refreshUI = /*#__PURE__*/ new WeakSet(), /**
   * The body of `setPage()`, run inside its operation.
   *
   * @param {number} pageNumber The page number to set.
   */ _setPage = /*#__PURE__*/ new WeakSet(), /**
   * The body of `setPageSize()`, run inside its operation.
   *
   * @param {number | 'auto'} pageSize The page size to set.
   */ _setPageSize = /*#__PURE__*/ new WeakSet(), /**
   * Updates the visibility state of the pagination sections based on the current settings.
   */ _updateSectionsVisibilityState = /*#__PURE__*/ new WeakSet(), /**
   * Applies the current pagination state to the internal index mapper and updates the UI.
   *
   * @param {boolean} [firesExecutionHooks=true] `false` for the recompute an `'auto'` page size does on each
   * render, which stores the paged rows with no execution hooks fired.
   */ _computeAndApplyState = /*#__PURE__*/ new WeakSet(), /**
   * Registers the focus scope for the pagination plugin.
   */ _registerFocusScope = /*#__PURE__*/ new WeakSet(), /**
   * Unregisters the focus scope for the pagination plugin.
   *
   * Nothing was registered on a non-root instance, where the plugin never enables and the
   * `FocusScopeManager` does not exist, so a direct `disablePlugin()` call there must not reach it.
   */ _unregisterFocusScope = /*#__PURE__*/ new WeakSet(), /**
   * Called before the selection of columns or all table is made. It modifies the selection rows range
   * to the range of the current page.
   *
   * @param {CellCoords} from Starting cell coordinates.
   * @param {CellCoords} to Ending cell coordinates.
   */ _onBeforeSelectAllRows = /*#__PURE__*/ new WeakMap(), /**
   * Called before the selection end is fired. It modifies the selection to the range of
   * the current page.
   *
   * @param {CellCoords} coords Ending cell coordinates.
   */ _onBeforeSetRangeEnd = /*#__PURE__*/ new WeakMap(), /**
   * Returns the page that shows a visual row, or `null` when no page does: the row is hidden by another feature
   * too, the rows come from a `dataProvider` (one page at a time), or no page state exists.
   *
   * @param {number} visualRow The visual row.
   * @returns {number|null}
   */ _getPageOfRow = /*#__PURE__*/ new WeakSet(), /**
   * Prepares a reveal of a row the plugin keeps on another page. Core calls it through `_prepareRowReveal()` when
   * an editor starts to wait for its validator, and the editor uses the returned function when a rejected value
   * reopens it on its record after a sort moved the record to another page. The returned function shows the
   * record's page only while no page was chosen since the wait started: a page the user moved to meanwhile is kept,
   * and the editor closes. A page the clamp changed (a filter left fewer pages) is not a choice, so the record's page
   * is still shown then. A plain selection of a row on another page does not ask, and keeps working as before.
   *
   * @returns {Function} Takes a visual row and returns whether the page changed.
   */ _prepareRowReveal = /*#__PURE__*/ new WeakMap(), /**
   * The hook corrects the focus position (before drawing it) after the selection was made
   * (the visual coordinates was collected).
   */ _onBeforeSelectionHighlightSet = /*#__PURE__*/ new WeakMap(), /**
   * Called before the paste operation is performed. It truncates the clipboard so the paste
   * cannot overflow past the last visible row of the current page. The leading rows of the
   * clipboard are kept; the overflow tail is dropped.
   *
   * The paste start row is the top row of the active selection, the same cell the CopyPaste plugin
   * writes at. The copy-source ranges (`copyableRanges`) are not used: with `fragmentSelection: true`
   * the plugin does not refresh them when the selection moves, so they can point at the copy source.
   *
   * @param {Array} pastedData The data that was pasted.
   * @returns {boolean} Returns `false` to prevent the paste operation.
   */ _onBeforePaste = /*#__PURE__*/ new WeakMap(), /**
   * Called after the view is rendered. It recalculates the pagination state only when
   * the `pageSize` is set to `'auto'`. In this case, the plugin will compute the
   * page size based on the viewport size and row heights for each render cycle to make sure
   * that each row resize, multiline cell value, or other factors that may affect the
   * rows height will be taken into account.
   */ _onAfterViewRender = /*#__PURE__*/ new WeakMap(), /**
   * Called after the grid is rendered. It holds the body of a grid with no rows open, so a root with a free
   * height does not collapse to its column headers and leave the pager touching them.
   */ _onAfterRender = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether the body should keep its own height now: nothing is drawn, the holder follows its content
   * (the engine gave it no pixel height, as it does for a free root height and not inside a sized scroll
   * parent), the pager sits under the grid, and `emptyDataState` is not already holding the same space open.
   *
   * @param {HTMLElement} holder The table holder.
   * @returns {boolean}
   */ _shouldReserveEmptyBody = /*#__PURE__*/ new WeakSet(), /**
   * Called after the language change. It recomputes the pagination state which updates the UI.
   */ _onAfterLanguageChange = /*#__PURE__*/ new WeakMap(), /**
   * Called after the theme is set. It updates the theme of the pagination container.
   *
   * @param {string | undefined} themeName The name of the theme to use.
   */ _onAfterSetTheme = /*#__PURE__*/ new WeakMap(), /**
   * IndexMapper cache update listener. Once the cache is updated, we need to recompute
   * the pagination state.
   *
   * The method uses arrow function to keep the reference to the class method. Necessary for
   * the `removeLocalHook` method of the row index mapper.
   */ _onIndexCacheUpdate = /*#__PURE__*/ new WeakMap();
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
 */ export class Pagination extends BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        return {
            pageSize: 10,
            pageSizeList: [
                'auto',
                5,
                10,
                20,
                50,
                100
            ],
            initialPage: 1,
            showPageSize: true,
            showCounter: true,
            showNavigation: true,
            uiContainer: null
        };
    }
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
   */ isEnabled() {
        return isRootInstance(this.hot) && !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        const settings = this.hot.getSettings()[PLUGIN_KEY];
        const declaredInitialPage = readDeclaredInitialPage(settings);
        // Use the raw grid value, which core has already merged when this runs. `getSetting()`
        // reads the plugin's own copy, which `onUpdateSettings` now refreshes before an enable too,
        // but the raw value does not depend on that order.
        if (typeof declaredInitialPage !== 'number') {
            _class_private_field_set(this, _appliedInitialPage, undefined);
        } else if (declaredInitialPage !== _class_private_field_get(this, _appliedInitialPage)) {
            _class_private_method_get(this, _setCurrentPage, setCurrentPage).call(this, declaredInitialPage);
            _class_private_field_set(this, _appliedInitialPage, declaredInitialPage);
        }
        if (settings?.pageSize !== undefined) {
            _class_private_field_set(this, _pageSize, this.getSetting('pageSize'));
        }
        _class_private_field_set(this, _serverSideTotalCount, null);
        _class_private_field_set(this, _pagedRowsMap, this.hot.rowIndexMapper.createAndRegisterIndexMap(this.pluginName, 'hiding', false));
        this.hot._addRowRevealer(_class_private_field_get(this, _prepareRowReveal));
        if (_class_private_field_get(this, _pageSize) === 'auto' && !this.hot.getPlugin('autoRowSize')?.enabled) {
            warn(AUTO_PAGE_SIZE_WARNING);
        }
        _class_private_field_set(this, _calcStrategy, createPaginatorStrategy(_class_private_field_get(this, _pageSize) === 'auto' ? 'auto' : 'fixed'));
        if (!_class_private_field_get(this, _ui)) {
            _class_private_field_set(this, _ui, new PaginationUI({
                rootElement: this.hot.rootGridElement,
                uiContainer: this.getSetting('uiContainer'),
                isRtl: this.hot.isRtl(),
                themeName: this.hot.getCurrentThemeName(),
                themeScopeClassName: this.hot.themeManager?.scopeClassName,
                phraseTranslator: (key, extraArguments)=>this.hot.getTranslatedPhrase(key, extraArguments),
                a11yAnnouncer: (message)=>announce(String(message ?? '')),
                syncIcon: (container, slotClass, name, options)=>syncIcon(this.hot, container, slotClass, name, options)
            }));
            _class_private_method_get(this, _updateSectionsVisibilityState, updateSectionsVisibilityState).call(this);
            _class_private_field_get(this, _ui).addLocalHook('firstPageClick', ()=>this.firstPage()).addLocalHook('prevPageClick', ()=>this.prevPage()).addLocalHook('nextPageClick', ()=>this.nextPage()).addLocalHook('lastPageClick', ()=>this.lastPage()).addLocalHook('pageSizeChange', (pageSize)=>this.setPageSize(pageSize));
        }
        // The layout manager owns the bottom-slot placement and ordering. With a custom `uiContainer`
        // the UI installs itself there instead, so the slot registration is skipped. The manager only
        // exists on the root instance. With `isEnabled()` gated on `isRootInstance` that half is always
        // false in practice, and it stays only as a statement of the requirement, not as support for a
        // nested grid: a direct `enablePlugin()` call on a non-root instance dies earlier, in the UI,
        // which reads `rootGridElement`.
        if (isRootInstance(this.hot) && !this.getSetting('uiContainer')) {
            this.hot.getLayoutManager().register(PLUGIN_KEY, _class_private_field_get(this, _ui).getContainer(), {
                side: 'bottom',
                weight: LAYOUT_WEIGHT
            });
        }
        this.addHook('beforeSelectAll', _class_private_field_get(this, _onBeforeSelectAllRows));
        this.addHook('beforeSelectColumns', _class_private_field_get(this, _onBeforeSelectAllRows));
        this.addHook('beforeSetRangeEnd', _class_private_field_get(this, _onBeforeSetRangeEnd));
        this.addHook('beforeSelectionHighlightSet', _class_private_field_get(this, _onBeforeSelectionHighlightSet));
        this.addHook('beforePaste', _class_private_field_get(this, _onBeforePaste));
        this.addHook('afterViewRender', _class_private_field_get(this, _onAfterViewRender));
        this.addHook('afterRender', _class_private_field_get(this, _onAfterRender));
        this.addHook('afterLanguageChange', _class_private_field_get(this, _onAfterLanguageChange));
        this.addHook('afterSetTheme', _class_private_field_get(this, _onAfterSetTheme));
        this.addHook('afterDataProviderFetch', _class_private_field_get(this, _onAfterDataProviderFetch), -1);
        this.hot.rowIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdate));
        _class_private_method_get(this, _registerFocusScope, registerFocusScope).call(this);
        _class_private_field_set(this, _stateOwed, true);
        super.enablePlugin();
    }
    /**
   * Forgets the row total the last DataProvider response reported. The DataProvider plugin calls it when the view
   * the grid shows is about to change, because that total described the view being left: a view that is shown
   * again brings its own total back through {@link Hooks#afterDataProviderFetch}, and one fetching for the first
   * time counts its own rows until its response lands. Does nothing while this plugin is disabled. Internal; not
   * public API.
   *
   * @private
   */ _resetDataProviderTotal() {
        if (!this.enabled) {
            return;
        }
        _class_private_field_set(this, _serverSideTotalCount, null);
    }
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
   */ _resetDataProviderPage() {
        if (!this.enabled) {
            return;
        }
        const initialPage = this.getSetting('initialPage');
        _class_private_method_get(this, _setCurrentPage, setCurrentPage).call(this, initialPage);
        _class_private_method_get(this, _setPageSizeValue, setPageSizeValue).call(this, this.getSetting('pageSize'));
        _class_private_method_get(this, _computeAndApplyState, computeAndApplyState).call(this);
        return initialPage;
    }
    /**
   * Restores the page after a failed external load.
   *
   * @param {number} previousPage Page to restore (1-based).
   * @category Pagination
   */ revertPageTo(previousPage) {
        const attemptedPage = _class_private_field_get(this, _currentPage);
        _class_private_method_get(this, _setCurrentPage, setCurrentPage).call(this, previousPage);
        this.hot.scrollViewportTo({
            row: 0
        });
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        this.hot.runHooks('afterPageChange', attemptedPage, previousPage);
    }
    /**
   * Restores the page size after a failed external load.
   *
   * @param {number | 'auto'} previousPageSize Previous page size.
   * @category Pagination
   */ revertPageSizeTo(previousPageSize) {
        const attemptedPageSize = _class_private_field_get(this, _pageSize);
        _class_private_method_get(this, _setPageSizeValue, setPageSizeValue).call(this, previousPageSize);
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        this.hot.runHooks('afterPageSizeChange', attemptedPageSize, previousPageSize);
    }
    /**
   * Computes the page state once the data the settings describe is loaded. Core's
   * `_applySettingsAndData()` applies settings ahead of their data, and `updatePlugin()` leaves the
   * computation for this step then: run against the rows the grid still held, it clamped the declared
   * `initialPage` to their page count and rendered them under the new configuration.
   *
   * @private
   */ onDataReady() {
        if (!this.takeDeferredDataWork()) {
            return;
        }
        _class_private_field_set(this, _stateOwed, false);
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
    }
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
   */ onGridReady() {
        if (!_class_private_field_get(this, _stateOwed)) {
            return;
        }
        _class_private_field_set(this, _stateOwed, false);
        // Whether the grid can measure, not whether this is the init pass: a grid that never drew (at init, or
        // built hidden) cannot size an `'auto'` page and shows nothing a render would change. Its first render
        // measures the `'auto'` page, as every render does.
        if (this.hot.view._wt.drawn) {
            _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        } else if (_class_private_field_get(this, _pageSize) !== 'auto') {
            _class_private_method_get(this, _computeAndApplyState, computeAndApplyState).call(this);
        }
    }
    /**
   * Updates the plugin state. This method is executed when {@link Core#updateSettings} is invoked.
   */ updatePlugin() {
        _class_private_field_set(this, _isUpdatingPlugin, true);
        try {
            this.disablePlugin();
            this.enablePlugin();
        } finally{
            _class_private_field_set(this, _isUpdatingPlugin, false);
        }
        if (this.isDataWorkDeferred()) {
            this.deferDataWork();
        } else {
            _class_private_field_set(this, _stateOwed, false);
            _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        }
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        this.hot._removeRowRevealer(_class_private_field_get(this, _prepareRowReveal));
        this.hot.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdate)).unregisterMap(this.pluginName);
        _class_private_method_get(this, _unregisterFocusScope, unregisterFocusScope).call(this);
        // Mirrors the guard in `enablePlugin()`: always false in practice, see the comment there.
        if (isRootInstance(this.hot)) {
            this.hot.getLayoutManager().unregister(PLUGIN_KEY, 'bottom');
        }
        _class_private_field_get(this, _ui)?.destroy();
        _class_private_field_set(this, _ui, null);
        if (!_class_private_field_get(this, _isUpdatingPlugin)) {
            _class_private_field_set(this, _appliedInitialPage, undefined);
        }
        super.disablePlugin();
    }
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
   */ getPaginationData() {
        const totalPages = _class_private_field_get(this, _calcStrategy)?.getTotalPages() ?? 0;
        let firstVisibleRowIndex = -1;
        let lastVisibleRowIndex = -1;
        if (_class_private_method_get(this, _isDataProviderActive, isDataProviderActive).call(this)) {
            const countRows = this.hot.countRows();
            if (countRows > 0) {
                firstVisibleRowIndex = 0;
                lastVisibleRowIndex = countRows - 1;
            }
        } else {
            const state = _class_private_field_get(this, _calcStrategy)?.getState(_class_private_field_get(this, _currentPage));
            if (!state) {
                return {
                    currentPage: _class_private_field_get(this, _currentPage),
                    totalPages: 0,
                    pageSize: 0,
                    pageSizeList: [],
                    autoPageSize: false,
                    numberOfRenderedRows: 0,
                    firstVisibleRowIndex,
                    lastVisibleRowIndex
                };
            }
            const { pageSize, startIndex } = state;
            const countRows = this.hot.countRows();
            let visibleCount = 0;
            let rowIndex = startIndex;
            while(visibleCount < pageSize){
                if (rowIndex >= countRows) {
                    break;
                }
                if (this.hot.rowIndexMapper.isHidden(this.hot.toPhysicalRow(rowIndex))) {
                    rowIndex += 1;
                    continue;
                }
                if (firstVisibleRowIndex === -1) {
                    firstVisibleRowIndex = rowIndex;
                }
                lastVisibleRowIndex = rowIndex;
                visibleCount += 1;
                rowIndex += 1;
            }
        }
        const stateForReturn = _class_private_field_get(this, _calcStrategy)?.getState(_class_private_field_get(this, _currentPage));
        return {
            currentPage: _class_private_field_get(this, _currentPage),
            totalPages,
            pageSize: stateForReturn?.pageSize ?? _class_private_field_get(this, _pageSize),
            pageSizeList: [
                ...this.getSetting('pageSizeList') ?? []
            ],
            autoPageSize: _class_private_field_get(this, _pageSize) === 'auto',
            numberOfRenderedRows: this.hot.rowIndexMapper.getRenderableIndexesLength(),
            firstVisibleRowIndex,
            lastVisibleRowIndex
        };
    }
    /**
   * Returns the current 1-based page index from internal pagination state.
   *
   * @returns {number} Current page (at least 1).
   */ getCurrentPage() {
        return _class_private_field_get(this, _currentPage);
    }
    /**
   * Returns the current page size from internal pagination state. May be `'auto'`.
   *
   * @returns {number | 'auto'} Current page size or `'auto'`.
   */ getCurrentPageSize() {
        return _class_private_field_get(this, _pageSize);
    }
    /**
   * Allows changing the page for specified page number.
   *
   * @param {number} pageNumber The page number to set (from 1 to N). If `0` is passed, it
   * will be transformed to `1`.
   * @fires Hooks#beforePageChange
   * @fires Hooks#afterPageChange
   */ setPage(pageNumber) {
        if (!this.enabled) {
            return;
        }
        this.runOperation('set_page', ()=>_class_private_method_get(this, _setPage, setPage).call(this, pageNumber));
    }
    /**
   * Resets the current page to the initial page (`initialValue`) defined in the settings.
   */ resetPage() {
        this.setPage(this.getSetting('initialPage'));
    }
    /**
   * Changes the page size for the pagination. The method recalculates the state based
   * on the new page size and re-renders the table. If `'auto'` is passed, the plugin will
   * calculate the page size based on the viewport size and row heights to make sure
   * that there will be no vertical scrollbar in the table.
   *
   * @param {number | 'auto'} pageSize The page size to set.
   * @fires Hooks#beforePageSizeChange
   * @fires Hooks#afterPageSizeChange
   */ setPageSize(pageSize) {
        if (!this.enabled) {
            return;
        }
        this.runOperation('set_page_size', ()=>_class_private_method_get(this, _setPageSize, setPageSize).call(this, pageSize));
    }
    /**
   * Resets the page size to the initial value (`pageSize`) defined in the settings.
   */ resetPageSize() {
        this.setPageSize(this.getSetting('pageSize'));
    }
    /**
   * Resets the pagination state to the initial values defined in the settings.
   */ resetPagination() {
        this.runOperation('reset_pagination', ()=>{
            this.resetPage();
            this.resetPageSize();
        });
        _class_private_method_get(this, _updateSectionsVisibilityState, updateSectionsVisibilityState).call(this);
    }
    /**
   * Returns the current page and page size, for UndoRedo. The rows a page hides are not recorded:
   * the plugin rebuilds them from the restored page. A grid paged by a data provider records
   * nothing – its pages come from the server.
   *
   * @private
   * @param {*} previous The value the previous capture returned.
   * @returns {object|undefined}
   */ captureState(previous) {
        if (_class_private_method_get(this, _isDataProviderActive, isDataProviderActive).call(this)) {
            return undefined;
        }
        if (isPageState(previous) && previous.currentPage === _class_private_field_get(this, _currentPage) && previous.pageSize === _class_private_field_get(this, _pageSize)) {
            return previous;
        }
        return {
            currentPage: _class_private_field_get(this, _currentPage),
            pageSize: _class_private_field_get(this, _pageSize)
        };
    }
    /**
   * Puts back the page and the page size a `captureState()` call recorded, and rebuilds the rows
   * the page hides. Hook-silent: the page hooks fired when the user acted.
   *
   * @private
   * @param {*} state The recorded state.
   */ restoreState(state) {
        if (_class_private_method_get(this, _isDataProviderActive, isDataProviderActive).call(this) || !isPageState(state)) {
            return;
        }
        if (state.pageSize !== _class_private_field_get(this, _pageSize)) {
            _class_private_method_get(this, _setPageSizeValue, setPageSizeValue).call(this, state.pageSize);
        }
        _class_private_method_get(this, _setCurrentPage, setCurrentPage).call(this, state.currentPage);
        _class_private_method_get(this, _computeAndApplyState, computeAndApplyState).call(this);
    }
    /**
   * The page and the page size name no column, so a `columns` settings update never makes a page
   * change unsafe to undo.
   *
   * @private
   * @returns {number[]}
   */ getStateColumns() {
        return [];
    }
    /**
   * Switches the page to the next one.
   */ nextPage() {
        this.setPage(_class_private_field_get(this, _currentPage) + 1);
    }
    /**
   * Switches the page to the previous one.
   */ prevPage() {
        this.setPage(_class_private_field_get(this, _currentPage) - 1);
    }
    /**
   * Switches the page to the first one.
   */ firstPage() {
        this.setPage(1);
    }
    /**
   * Switches the page to the last one.
   */ lastPage() {
        this.setPage(_class_private_field_get(this, _calcStrategy)?.getTotalPages() ?? 1);
    }
    /**
   * Checks, based on the current internal state, if there is a previous page.
   *
   * @returns {boolean}
   */ hasPreviousPage() {
        return _class_private_field_get(this, _currentPage) > 1;
    }
    /**
   * Checks, based on the current internal state, if there is a next page.
   *
   * @returns {boolean}
   */ hasNextPage() {
        return _class_private_field_get(this, _currentPage) < (_class_private_field_get(this, _calcStrategy)?.getTotalPages() ?? 0);
    }
    /**
   * Gets the visual data for the current page. The returned data may be longer than the defined
   * page size as the data may contain hidden rows (rows that are not rendered in the table).
   *
   * @returns {Array<Array>} Returns the data for the current page.
   */ getCurrentPageData() {
        const { firstVisibleRowIndex, lastVisibleRowIndex } = this.getPaginationData();
        if (firstVisibleRowIndex === -1 || lastVisibleRowIndex === -1) {
            return [];
        }
        return this.hot.getData(firstVisibleRowIndex, 0, lastVisibleRowIndex, this.hot.countCols() - 1);
    }
    /**
   * Shows the page size section in the pagination UI.
   *
   * @fires Hooks#afterPageSizeVisibilityChange
   */ showPageSizeSection() {
        _class_private_field_get(this, _ui)?.setPageSizeSectionVisibility(true);
        this.hot.runHooks('afterPageSizeVisibilityChange', true);
    }
    /**
   * Hides the page size section in the pagination UI.
   *
   * @fires Hooks#afterPageSizeVisibilityChange
   */ hidePageSizeSection() {
        _class_private_field_get(this, _ui)?.setPageSizeSectionVisibility(false);
        this.hot.runHooks('afterPageSizeVisibilityChange', false);
    }
    /**
   * Shows the page counter section in the pagination UI.
   *
   * @fires Hooks#afterPageCounterVisibilityChange
   */ showPageCounterSection() {
        _class_private_field_get(this, _ui)?.setCounterSectionVisibility(true);
        this.hot.runHooks('afterPageCounterVisibilityChange', true);
    }
    /**
   * Hides the page counter section in the pagination UI.
   *
   * @fires Hooks#afterPageCounterVisibilityChange
   */ hidePageCounterSection() {
        _class_private_field_get(this, _ui)?.setCounterSectionVisibility(false);
        this.hot.runHooks('afterPageCounterVisibilityChange', false);
    }
    /**
   * Shows the page navigation section in the pagination UI.
   *
   * @fires Hooks#afterPageNavigationVisibilityChange
   */ showPageNavigationSection() {
        _class_private_field_get(this, _ui)?.setNavigationSectionVisibility(true);
        this.hot.runHooks('afterPageNavigationVisibilityChange', true);
    }
    /**
   * Hides the page navigation section in the pagination UI.
   *
   * @fires Hooks#afterPageNavigationVisibilityChange
   */ hidePageNavigationSection() {
        _class_private_field_get(this, _ui)?.setNavigationSectionVisibility(false);
        this.hot.runHooks('afterPageNavigationVisibilityChange', false);
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_set(this, _pagedRowsMap, null);
        _class_private_field_set(this, _calcStrategy, null);
        _class_private_field_get(this, _ui)?.destroy();
        _class_private_field_set(this, _ui, null);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _setCurrentPage), _class_private_method_init(this, _setPageSizeValue), _class_private_method_init(this, _isDataProviderActive), _class_private_method_init(this, _refreshUI), _class_private_method_init(this, _setPage), _class_private_method_init(this, _setPageSize), _class_private_method_init(this, _updateSectionsVisibilityState), _class_private_method_init(this, _computeAndApplyState), _class_private_method_init(this, _registerFocusScope), _class_private_method_init(this, _unregisterFocusScope), _class_private_method_init(this, _getPageOfRow), _class_private_method_init(this, _shouldReserveEmptyBody), _class_private_field_init(this, _pagedRowsMap, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _currentPage, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pageNavigations, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _appliedInitialPage, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isUpdatingPlugin, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _stateOwed, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pageSize, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _ui, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _calcStrategy, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _internalExecutionCall, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _internalRenderCall, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _serverSideTotalCount, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDataProviderFetch, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeSelectAllRows, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeSetRangeEnd, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _prepareRowReveal, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeSelectionHighlightSet, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforePaste, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterViewRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLanguageChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSetTheme, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onIndexCacheUpdate, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _pagedRowsMap, null), _class_private_field_set(this, _currentPage, 1), _class_private_field_set(this, _pageNavigations, 0), _class_private_field_set(this, _isUpdatingPlugin, false), _class_private_field_set(this, _stateOwed, false), _class_private_field_set(this, _pageSize, 10), _class_private_field_set(this, _ui, null), _class_private_field_set(this, _calcStrategy, null), _class_private_field_set(this, _internalExecutionCall, false), _class_private_field_set(this, _internalRenderCall, false), _class_private_field_set(this, _serverSideTotalCount, null), _class_private_field_set(this, _onAfterDataProviderFetch, ({ queryParameters, totalRows })=>{
            if (!_class_private_method_get(this, _isDataProviderActive, isDataProviderActive).call(this)) {
                return;
            }
            const oldPage = _class_private_field_get(this, _currentPage);
            const oldPageSize = _class_private_field_get(this, _pageSize);
            const { page, pageSize } = queryParameters;
            if (typeof page === 'number' && page >= 1) {
                _class_private_method_get(this, _setCurrentPage, setCurrentPage).call(this, page);
            }
            if (pageSize === 'auto') {
                _class_private_method_get(this, _setPageSizeValue, setPageSizeValue).call(this, 'auto');
            } else if (typeof pageSize === 'number' && pageSize >= 1) {
                _class_private_method_get(this, _setPageSizeValue, setPageSizeValue).call(this, pageSize);
            }
            if (_class_private_method_get(this, _isDataProviderActive, isDataProviderActive).call(this) && typeof totalRows === 'number' && totalRows >= 0) {
                _class_private_field_set(this, _serverSideTotalCount, totalRows);
            }
            _class_private_method_get(this, _refreshUI, refreshUI).call(this);
            if (oldPage !== _class_private_field_get(this, _currentPage)) {
                this.hot.runHooks('afterPageChange', oldPage, _class_private_field_get(this, _currentPage));
            }
            if (oldPageSize !== _class_private_field_get(this, _pageSize)) {
                this.hot.runHooks('afterPageSizeChange', oldPageSize, _class_private_field_get(this, _pageSize));
            }
        }), _class_private_field_set(this, _onBeforeSelectAllRows, (from, to)=>{
            const { firstVisibleRowIndex, lastVisibleRowIndex } = this.getPaginationData();
            if (_class_private_field_get(this, _currentPage) > 1 || from.row >= 0) {
                from.row = firstVisibleRowIndex;
            }
            to.row = lastVisibleRowIndex;
        }), _class_private_field_set(this, _onBeforeSetRangeEnd, (coords)=>{
            if (this.hot.selection.isSelectedByColumnHeader()) {
                const { lastVisibleRowIndex } = this.getPaginationData();
                coords.row = lastVisibleRowIndex;
            }
        }), _class_private_field_set(this, _prepareRowReveal, ()=>{
            const navigationsAtStart = _class_private_field_get(this, _pageNavigations);
            return (visualRow)=>{
                if (!this.enabled || _class_private_field_get(this, _pageNavigations) !== navigationsAtStart) {
                    return false;
                }
                const page = _class_private_method_get(this, _getPageOfRow, getPageOfRow).call(this, visualRow);
                if (page === null || page === _class_private_field_get(this, _currentPage)) {
                    return false;
                }
                this.setPage(page);
                return _class_private_field_get(this, _currentPage) === page;
            };
        }), _class_private_field_set(this, _onBeforeSelectionHighlightSet, ()=>{
            if (!this.hot.getSettings().navigableHeaders) {
                return;
            }
            const selectedRange = this.hot.getSelectedRangeLast();
            if (!selectedRange) {
                return;
            }
            if (!selectedRange.isSingle()) {
                const { highlight } = selectedRange;
                const topRow = selectedRange.getTopStartCorner().row;
                const bottomRow = selectedRange.getBottomEndCorner().row;
                if (highlight.row !== null && topRow !== null && bottomRow !== null) {
                    highlight.row = clamp(highlight.row, topRow, bottomRow);
                }
            }
        }), _class_private_field_set(this, _onBeforePaste, (pastedData)=>{
            const { firstVisibleRowIndex, lastVisibleRowIndex } = this.getPaginationData();
            if (firstVisibleRowIndex === -1 || lastVisibleRowIndex === -1) {
                return false;
            }
            const startRow = this.hot.getSelectedRangeActive()?.getTopStartCorner().row;
            if (pastedData.length === 0 || startRow === null || startRow === undefined) {
                return;
            }
            const remainingRowCount = Math.max(0, lastVisibleRowIndex - startRow + 1);
            if (pastedData.length > remainingRowCount) {
                pastedData.length = remainingRowCount;
            }
        }), _class_private_field_set(this, _onAfterViewRender, ()=>{
            if (_class_private_field_get(this, _pageSize) !== 'auto' || _class_private_field_get(this, _internalRenderCall)) {
                _class_private_field_set(this, _internalRenderCall, false);
                return;
            }
            _class_private_field_set(this, _internalRenderCall, true);
            // Only the recompute is silent. The render that follows runs listeners, and a page change one of them
            // asks for fires the execution hooks.
            _class_private_method_get(this, _computeAndApplyState, computeAndApplyState).call(this, false);
            this.hot.render();
        }), _class_private_field_set(this, _onAfterRender, ()=>{
            const holder = this.hot.view._wt.wtTable.holder;
            _class_private_field_get(this, _ui)?.syncEmptyBodyReserve(holder, _class_private_method_get(this, _shouldReserveEmptyBody, shouldReserveEmptyBody).call(this, holder));
        }), _class_private_field_set(this, _onAfterLanguageChange, ()=>{
            _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        }), _class_private_field_set(this, _onAfterSetTheme, (themeName)=>{
            _class_private_field_get(this, _ui)?.updateTheme(themeName, this.hot.themeManager?.scopeClassName);
            _class_private_field_get(this, _ui)?.refreshIcons();
        }), _class_private_field_set(this, _onIndexCacheUpdate, ()=>{
            if (!_class_private_field_get(this, _internalExecutionCall) && this.hot?.view) {
                _class_private_method_get(this, _computeAndApplyState, computeAndApplyState).call(this);
            }
        });
    }
}
function setCurrentPage(page) {
    if (page !== _class_private_field_get(this, _currentPage)) {
        _class_private_field_set(this, _pageNavigations, _class_private_field_get(this, _pageNavigations) + 1);
    }
    _class_private_field_set(this, _currentPage, page);
}
function setPageSizeValue(pageSize) {
    _class_private_field_set(this, _calcStrategy, createPaginatorStrategy(pageSize === 'auto' ? 'auto' : 'fixed'));
    _class_private_field_set(this, _pageSize, pageSize);
}
function isDataProviderActive() {
    return this.hot.runHooks('hasExternalDataSource') === true;
}
function refreshUI() {
    _class_private_method_get(this, _computeAndApplyState, computeAndApplyState).call(this);
    this.hot.render();
}
function setPage(pageNumber) {
    const oldPage = _class_private_field_get(this, _currentPage);
    const shouldProceed = this.hot.runHooks('beforePageChange', oldPage, pageNumber);
    if (shouldProceed === false) {
        return;
    }
    _class_private_method_get(this, _setCurrentPage, setCurrentPage).call(this, pageNumber);
    _class_private_method_get(this, _refreshUI, refreshUI).call(this);
    this.hot.scrollViewportTo({
        row: 0
    });
    this.hot.runHooks('afterPageChange', oldPage, _class_private_field_get(this, _currentPage));
}
function setPageSize(pageSize) {
    const oldPageSize = _class_private_field_get(this, _pageSize);
    const shouldProceed = this.hot.runHooks('beforePageSizeChange', oldPageSize, pageSize);
    if (shouldProceed === false) {
        return;
    }
    if (pageSize === 'auto' && !this.hot.getPlugin('autoRowSize')?.enabled) {
        warn(AUTO_PAGE_SIZE_WARNING);
    }
    _class_private_method_get(this, _setPageSizeValue, setPageSizeValue).call(this, pageSize);
    _class_private_method_get(this, _refreshUI, refreshUI).call(this);
    this.hot.runHooks('afterPageSizeChange', oldPageSize, _class_private_field_get(this, _pageSize));
}
function updateSectionsVisibilityState() {
    if (this.getSetting('showPageSize')) {
        this.showPageSizeSection();
    } else {
        this.hidePageSizeSection();
    }
    if (this.getSetting('showCounter')) {
        this.showPageCounterSection();
    } else {
        this.hidePageCounterSection();
    }
    if (this.getSetting('showNavigation')) {
        this.showPageNavigationSection();
    } else {
        this.hidePageNavigationSection();
    }
}
function computeAndApplyState(firesExecutionHooks = true) {
    _class_private_field_set(this, _internalExecutionCall, true);
    _class_private_field_get(this, _pagedRowsMap)?.clear();
    const renderableIndexes = this.hot.rowIndexMapper.getRenderableIndexes();
    const renderableRowsLength = renderableIndexes.length;
    const { stylesHandler } = this.hot;
    const externalPagedMode = _class_private_method_get(this, _isDataProviderActive, isDataProviderActive).call(this);
    if (!externalPagedMode) {
        _class_private_field_set(this, _serverSideTotalCount, null);
    }
    const totalItems = externalPagedMode ? _class_private_field_get(this, _serverSideTotalCount) ?? renderableRowsLength : renderableRowsLength;
    _class_private_field_get(this, _calcStrategy)?.calculate({
        pageSize: _class_private_field_get(this, _pageSize),
        totalItems,
        viewportSizeProvider: ()=>{
            const view = this.hot.view;
            if (view.isVerticallyScrollableByWindow()) {
                const bodyStyle = getComputedStyle(this.hot.rootDocument.body);
                const margin = Number.parseInt(bodyStyle.marginTop, 10) + Number.parseInt(bodyStyle.marginBottom, 10);
                const columnHeaderHeight = this.hot.hasColHeaders() ? view._wt.wtViewport.getColumnHeaderHeight() : 0;
                const paginationContainerHeight = _class_private_field_get(this, _ui)?.getHeight();
                const workspaceHeight = view.getWorkspaceHeight();
                return workspaceHeight - (paginationContainerHeight ?? 0) - columnHeaderHeight - margin;
            }
            const scrollbarWidth = view.hasHorizontalScroll() ? getScrollbarWidth() : 0;
            return view.getViewportHeight() - scrollbarWidth;
        },
        itemsSizeProvider: ()=>{
            const rowHeights = this.hot.rowIndexMapper.getRenderableIndexes().map((physicalIndex)=>{
                const visualRowIndex = this.hot.toVisualRow(physicalIndex);
                return this.hot.getRowHeight(visualRowIndex) ?? stylesHandler.getDefaultRowHeight(visualRowIndex);
            });
            return rowHeights;
        }
    });
    const totalPages = _class_private_field_get(this, _calcStrategy)?.getTotalPages();
    _class_private_field_set(this, _currentPage, clamp(_class_private_field_get(this, _currentPage), 1, totalPages ?? 1));
    if (!externalPagedMode && renderableIndexes.length > 0) {
        const pageState = _class_private_field_get(this, _calcStrategy)?.getState(_class_private_field_get(this, _currentPage));
        if (pageState) {
            const { startIndex, pageSize } = pageState;
            renderableIndexes.splice(startIndex, pageSize);
        }
    }
    if (!externalPagedMode && renderableIndexes.length > 0) {
        const storePagedRows = ()=>{
            renderableIndexes.forEach((index)=>_class_private_field_get(this, _pagedRowsMap)?.setValueAtIndex(index, true));
        };
        // The recompute an `'auto'` page size does on each render is bookkeeping, like the sizes the auto-size
        // plugins store there, so it fires no execution hooks. A page change a caller asks for still does.
        if (firesExecutionHooks) {
            this.hot.batchExecution(storePagedRows, true);
        } else {
            this.hot._batchExecutionWithoutHooks(storePagedRows, true);
        }
    } else if (!externalPagedMode) {
        this.hot.rowIndexMapper.updateCache(true);
    }
    _class_private_field_set(this, _internalExecutionCall, false);
    const paginationData = this.getPaginationData();
    const uiState = {
        ...paginationData,
        totalRenderedRows: externalPagedMode ? totalItems : renderableRowsLength
    };
    if (externalPagedMode) {
        const totalRows = totalItems;
        const pageSize = _class_private_field_get(this, _calcStrategy)?.getState(_class_private_field_get(this, _currentPage))?.pageSize ?? _class_private_field_get(this, _pageSize);
        uiState.counterStartRow = (_class_private_field_get(this, _currentPage) - 1) * pageSize + 1;
        uiState.counterEndRow = Math.min(_class_private_field_get(this, _currentPage) * pageSize, totalRows);
    }
    _class_private_field_get(this, _ui)?.updateState(uiState);
}
function registerFocusScope() {
    const container = _class_private_field_get(this, _ui)?.getContainer();
    if (!container) {
        return;
    }
    this.hot.getFocusScopeManager().registerScope(PLUGIN_KEY, container, {
        shortcutsContextName: SHORTCUTS_CONTEXT_NAME,
        runOnlyIf: ()=>Boolean(this.getSetting('showPageSize')) || Boolean(this.getSetting('showNavigation')),
        onActivate: (focusSource)=>{
            const focusableElements = _class_private_field_get(this, _ui)?.getFocusableElements();
            if (focusableElements && focusableElements.length > 0) {
                if (focusSource === 'tab_from_above') {
                    focusableElements[0]?.focus();
                } else if (focusSource === 'tab_from_below') {
                    focusableElements[focusableElements.length - 1]?.focus();
                }
            }
        }
    });
}
function unregisterFocusScope() {
    if (!isRootInstance(this.hot)) {
        return;
    }
    this.hot.getFocusScopeManager().unregisterScope(PLUGIN_KEY);
}
function getPageOfRow(visualRow) {
    if (_class_private_method_get(this, _isDataProviderActive, isDataProviderActive).call(this) || !_class_private_field_get(this, _calcStrategy) || !_class_private_field_get(this, _pagedRowsMap)) {
        return null;
    }
    const { rowIndexMapper } = this.hot;
    const isHiddenElsewhere = (physicalRow)=>rowIndexMapper.isHidden(physicalRow) && _class_private_field_get(this, _pagedRowsMap).getValueAtIndex(physicalRow) !== true;
    const targetPhysicalRow = this.hot.toPhysicalRow(visualRow);
    if (targetPhysicalRow === null || isHiddenElsewhere(targetPhysicalRow)) {
        return null;
    }
    let position = 0;
    for(let row = 0; row < visualRow; row++){
        const physicalRow = this.hot.toPhysicalRow(row);
        if (physicalRow !== null && !isHiddenElsewhere(physicalRow)) {
            position += 1;
        }
    }
    const totalPages = _class_private_field_get(this, _calcStrategy).getTotalPages();
    for(let page = 1; page <= totalPages; page++){
        const state = _class_private_field_get(this, _calcStrategy).getState(page);
        if (state && position >= state.startIndex && position < state.startIndex + state.pageSize) {
            return page;
        }
    }
    return null;
}
function shouldReserveEmptyBody(holder) {
    const holderHeight = holder.style.height;
    return this.hot.view.countRenderableRows() === 0 && (holderHeight === '' || holderHeight === 'auto') && !this.getSetting('uiContainer') && !this.hot.getPlugin('emptyDataState')?.enabled;
}
