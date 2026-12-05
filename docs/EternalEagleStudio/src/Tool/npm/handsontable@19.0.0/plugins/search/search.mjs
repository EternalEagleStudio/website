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
import { normalizeClassNames } from '../../helpers/dom/element.mjs';
import { isObject } from '../../helpers/object.mjs';
import { rangeEach } from '../../helpers/number.mjs';
import { isUndefined } from '../../helpers/mixed.mjs';
import { localeLowerCase } from '../../helpers/string.mjs';
import { LICENSE } from './feature.generated.mjs';
/**
 * Local type-guard narrowing `unknown` to `Record<string, unknown>`.
 * `isObject` is intentionally non-narrowing in the public API.
 *
 * @param {unknown} v The value to check.
 * @returns {boolean}
 */ function isPlainRecord(v) {
    return isObject(v);
}
export const PLUGIN_KEY = 'search';
export const PLUGIN_PRIORITY = 190;
const DEFAULT_SEARCH_RESULT_CLASS = 'htSearchResult';
const DEFAULT_CALLBACK = function(instance, row, col, data, testResult) {
    const cellMeta = instance.getCellMeta(row, col);
    cellMeta.isSearchResult = testResult;
    // `isSearchResult` is written directly here, not through `setMeta`, so on its own it would be dropped
    // when the cell is evicted from the viewport (and the highlight lost after scrolling away and back).
    // Record it in `_persistedMetaProps` for matches so the viewport meta eviction keeps the cell; it
    // then also shifts with the data on row/column insert/remove, exactly like the meta object itself.
    // Non-matches are removed from the set so they stay evictable. It is intentionally NOT recorded as
    // user-defined, so an `updateSettings` cache reset clears it - the next `query()` re-applies it.
    let persistedMetaProps = cellMeta._persistedMetaProps;
    if (testResult) {
        if (persistedMetaProps === undefined) {
            persistedMetaProps = new Set();
            cellMeta._persistedMetaProps = persistedMetaProps;
        }
        persistedMetaProps.add('isSearchResult');
    } else {
        persistedMetaProps?.delete('isSearchResult');
    }
};
const DEFAULT_QUERY_METHOD = function(query, value, cellProperties) {
    if (isUndefined(query) || query === null || !query.toLocaleLowerCase || query.length === 0) {
        return false;
    }
    if (isUndefined(value) || value === null) {
        return false;
    }
    const locale = cellProperties.locale;
    return localeLowerCase(String(value), locale).indexOf(localeLowerCase(query, locale)) !== -1;
};
var /**
   * The last enabling value applied from the `search` setting, so that `true` replacing an object can
   * be told apart from `true` sent again. Cleared when the `search` setting turns the plugin off.
   */ _appliedSettings = /*#__PURE__*/ new WeakMap(), /**
   * The `beforeRenderer` hook callback.
   *
   * @param {HTMLTableCellElement} TD The rendered `TD` element.
   * @param {number} row Visual row index.
   * @param {number} col Visual column index.
   * @param {string|number} prop Column property name or a column index, if datasource is an array of arrays.
   * @param {string} value Value of the rendered cell.
   * @param {object} cellProperties Object containing the cell's properties.
   */ _onBeforeRenderer = /*#__PURE__*/ new WeakMap(), /**
   * Removes the result class from the `className` of every stored cell meta that carries it.
   */ _removeResultClassFromStoredMeta = /*#__PURE__*/ new WeakSet();
/**
 * @plugin Search
 * @class Search
 *
 * @description
 * The search plugin provides an interface to search data across the grid.
 *
 * In order to enable search mechanism, {@link Options#search} option must be set to `true`.
 *
 * @example
 * ```js
 * // as boolean
 * search: true
 * // as a object with one or more options
 * search: {
 *   callback: myNewCallbackFunction,
 *   queryMethod: myNewQueryMethod,
 *   searchResultClass: 'customClass'
 * }
 *
 * // Access to search plugin instance:
 * const searchPlugin = hot.getPlugin('search');
 *
 * // Set callback programmatically:
 * searchPlugin.setCallback(myNewCallbackFunction);
 * // Set query method programmatically:
 * searchPlugin.setQueryMethod(myNewQueryMethod);
 * // Set search result cells class programmatically:
 * searchPlugin.setSearchResultClass(customClass);
 * ```
 */ export class Search extends BasePlugin {
    /**
   * Returns the plugin key used to identify and access this plugin within Handsontable.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority value that determines the plugin's initialization order relative to other plugins.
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
   * Returns the value each option an object setting sets takes when the object leaves it out: an object
   * sets the options it names and keeps the others (see `BasePlugin`). Internal; not public API.
   *
   * @private
   * @returns {object}
   */ _getObjectSettingDefaults() {
        return {
            searchResultClass: DEFAULT_SEARCH_RESULT_CLASS,
            queryMethod: DEFAULT_QUERY_METHOD,
            callback: DEFAULT_CALLBACK
        };
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link AutoRowSize#enablePlugin} method is called.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        const searchSettings = this.hot.getSettings()[PLUGIN_KEY];
        this.updatePluginSettings(searchSettings);
        this.addHook('beforeRenderer', _class_private_field_get(this, _onBeforeRenderer));
        super.enablePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        // The class lives in the stored meta of every cell that was painted while it matched, on screen
        // or scrolled away since. Strip it there, not through a render: a render reaches only the
        // rendered band, and a match scrolled back into view later would still carry the class. The
        // `isSearchResult` flag stays, so `updatePlugin()` (disable + enable) keeps the results, as it
        // always did. Every cell then repaints from the stripped meta, under any `renderMode`.
        _class_private_method_get(this, _removeResultClassFromStoredMeta, removeResultClassFromStoredMeta).call(this);
        this.hot.markAllCellsChanged();
        if (!this.isEnabled()) {
            _class_private_field_set(this, _appliedSettings, null);
        }
        super.disablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *  - [`search`](@/api/options.md#search)
   */ updatePlugin() {
        this.disablePlugin();
        this.enablePlugin();
        super.updatePlugin();
    }
    /**
   * Makes the query.
   *
   * @param {string} queryStr Value to be search.
   * @param {Function} [callback] Callback function performed on cells with values which matches to the searched query.
   * @param {Function} [queryMethod] Query function responsible for determining whether a query matches the value stored in a cell.
   * @returns {object[]} Return an array of objects with `row`, `col`, `data` properties or empty array.
   */ query(queryStr, callback = this.getCallback(), queryMethod = this.getQueryMethod()) {
        const rowCount = this.hot.countRows();
        const colCount = this.hot.countCols();
        const queryResult = [];
        const instance = this.hot;
        rangeEach(0, rowCount - 1, (rowIndex)=>{
            rangeEach(0, colCount - 1, (colIndex)=>{
                const cellData = this.hot.getDataAtCell(rowIndex, colIndex);
                const cellProperties = this.hot.getCellMeta(rowIndex, colIndex);
                // cellProperties.search is unknown in CellMeta; assert once to the known shape
                const cellSearch = cellProperties.search;
                const cellCallback = cellSearch?.callback ?? callback;
                const cellQueryMethod = cellSearch?.queryMethod ?? queryMethod;
                const testResult = cellQueryMethod(queryStr, cellData, cellProperties);
                if (testResult) {
                    const singleResult = {
                        row: rowIndex,
                        col: colIndex,
                        data: cellData
                    };
                    queryResult.push(singleResult);
                }
                if (cellCallback) {
                    cellCallback(instance, rowIndex, colIndex, cellData, testResult);
                }
            });
        });
        // The result class is applied inside `beforeRenderer`, from state only this plugin holds, so a
        // `renderMode: 'onChange'` cell would keep the previous query's class. Every cell has to paint.
        this.hot.markAllCellsChanged();
        return queryResult;
    }
    /**
   * Gets the callback function.
   *
   * @returns {Function} Return the callback function.
   */ getCallback() {
        return this.callback;
    }
    /**
   * Sets the callback function. This function will be called during querying for each cell.
   *
   * @param {Function} newCallback A callback function.
   */ setCallback(newCallback) {
        this.callback = newCallback;
    }
    /**
   * Gets the query method function.
   *
   * @returns {Function} Return the query method.
   */ getQueryMethod() {
        return this.queryMethod;
    }
    /**
   * Sets the query method function. The function is responsible for determining whether a query matches the value stored in a cell.
   *
   * @param {Function} newQueryMethod A function with specific match logic.
   */ setQueryMethod(newQueryMethod) {
        this.queryMethod = newQueryMethod;
    }
    /**
   * Gets search result cells class name.
   *
   * @returns {string} Return the cell class name.
   */ getSearchResultClass() {
        return this.searchResultClass;
    }
    /**
   * Sets search result cells class name. This class name will be added to each cell that belongs to the searched query.
   *
   * @param {string} newElementClass CSS class name.
   */ setSearchResultClass(newElementClass) {
        this.searchResultClass = newElementClass;
    }
    /**
   * Updates the settings of the plugin.
   *
   * An object sets the options it names and keeps the others. A value that is not an object (`true`)
   * replacing an object puts the three options back to their defaults, the way a grid built with that
   * value starts, including the values set at runtime through `setQueryMethod()`, `setCallback()` and
   * `setSearchResultClass()`. The same value sent again changes nothing, so the values set through those
   * setters survive it. A `search: false` forgets the object, so the `true` that turns the plugin back on
   * keeps the options as they were.
   *
   * @param {object} searchSettings The plugin settings, taken from Handsontable configuration.
   * @private
   */ updatePluginSettings(searchSettings) {
        if (!searchSettings) {
            return;
        }
        const previousSettings = _class_private_field_get(this, _appliedSettings);
        _class_private_field_set(this, _appliedSettings, searchSettings);
        if (!isObject(searchSettings)) {
            if (isObject(previousSettings)) {
                this.setSearchResultClass(DEFAULT_SEARCH_RESULT_CLASS);
                this.setQueryMethod(DEFAULT_QUERY_METHOD);
                this.setCallback(DEFAULT_CALLBACK);
            }
            return;
        }
        if (searchSettings.searchResultClass) {
            this.setSearchResultClass(String(searchSettings.searchResultClass));
        }
        if (searchSettings.queryMethod) {
            this.setQueryMethod(searchSettings.queryMethod);
        }
        if (searchSettings.callback) {
            this.setCallback(searchSettings.callback);
        }
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _removeResultClassFromStoredMeta), _class_private_field_init(this, _appliedSettings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeRenderer, {
            writable: true,
            value: void 0
        }), /**
   * Function called during querying for each cell from the {@link DataMap}.
   *
   * @private
   * @type {Function}
   */ this.callback = DEFAULT_CALLBACK, /**
   * Query function is responsible for determining whether a query matches the value stored in a cell.
   *
   * @private
   * @type {Function}
   */ this.queryMethod = DEFAULT_QUERY_METHOD, /**
   * Class name added to each cell that belongs to the searched query.
   *
   * @private
   * @type {string}
   */ this.searchResultClass = DEFAULT_SEARCH_RESULT_CLASS, _class_private_field_set(this, _appliedSettings, null), _class_private_field_set(this, _onBeforeRenderer, (TD, row, col, prop, value, cellProperties)=>{
            // TODO: #4972
            // `className` is publicly typed `string | string[]`. `normalizeClassNames()` returns a fresh
            // array, so the push and splice below never reach a grid-level or column-level array - that is
            // one instance shared by every cell through the cell meta prototype chain.
            const classArray = normalizeClassNames(cellProperties.className);
            // `isSearchResult` is recorded in `_persistedMetaProps` for matches (see the default callback), so
            // it survives viewport meta eviction and shifts with the cell on row/column changes - reading it
            // here is enough; no separate match-coordinate set is needed.
            const isSearchResult = cellProperties.isSearchResult;
            // The plugin's runtime state, not the `search` setting: a direct `disablePlugin()` leaves the
            // setting as it was, and its one-shot pass through this hook exists to strip the class.
            if (this.enabled && isSearchResult) {
                if (!classArray.includes(this.searchResultClass)) {
                    classArray.push(`${this.searchResultClass}`);
                }
            } else if (classArray.includes(this.searchResultClass)) {
                classArray.splice(classArray.indexOf(this.searchResultClass), 1);
            }
            cellProperties.className = classArray.join(' ');
        });
    }
}
function removeResultClassFromStoredMeta() {
    this.hot.getCellsMeta().forEach((cellMeta)=>{
        const classNames = normalizeClassNames(cellMeta.className);
        if (classNames.includes(this.searchResultClass)) {
            cellMeta.className = classNames.filter((className)=>className !== this.searchResultClass).join(' ');
        }
    });
}
