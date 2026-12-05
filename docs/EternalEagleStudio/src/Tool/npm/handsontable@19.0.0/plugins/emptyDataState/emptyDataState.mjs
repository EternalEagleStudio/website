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
import { EmptyDataStateUI } from './ui.mjs';
import { isObject } from '../../helpers/object.mjs';
import { isButtonType } from '../../helpers/uiButton.mjs';
import { isRootInstance } from '../../utils/rootInstance.mjs';
import { GRID_SCOPE } from '../../shortcuts/contexts/constants.mjs';
import { command as selectAllCellsCommand } from '../../shortcuts/contexts/commands/selectAllCells.mjs';
import { hasRenderedCells } from '../../shortcuts/guards.mjs';
import * as C from '../../i18n/constants.mjs';
import { LICENSE } from './feature.generated.mjs';
/**
 * Local type-guard narrowing `unknown` to `Record<string, unknown>`.
 * The public `isObject` is intentionally non-narrowing, so we wrap it here.
 *
 * @param {unknown} v The value to check.
 * @returns {boolean}
 */ function isPlainRecord(v) {
    return isObject(v);
}
export const PLUGIN_KEY = 'emptyDataState';
export const PLUGIN_PRIORITY = 370;
const SOURCE = Object.freeze({
    UNKNOWN: 'unknown',
    FILTERS: 'filters',
    LOADING: 'loading'
});
const SHORTCUTS_CONTEXT_NAME = `plugin:${PLUGIN_KEY}`;
const SHORTCUTS_GROUP = PLUGIN_KEY;
var /**
   * Flag indicating if emptyDataState is currently visible.
   *
   * @type {boolean}
   */ _isVisible = /*#__PURE__*/ new WeakMap(), /**
   * UI instance of the emptyDataState plugin.
   *
   * @type {EmptyDataStateUI}
   */ _ui = /*#__PURE__*/ new WeakMap(), /**
   * Flag indicating if there are filter conditions.
   *
   * @type {boolean}
   */ _hasFilterConditions = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the selection state that will be restored after the overlay is closed.
   *
   * @type {SelectionState | null}
   */ _selectionState = /*#__PURE__*/ new WeakMap(), /**
   * Whether a `loadData()` replaced the data the kept selection addressed. The next hide then leaves the
   * selection alone, as a view change does, instead of selecting the first cell.
   */ _isSelectionDataReplaced = /*#__PURE__*/ new WeakMap(), /**
   * How many view changes (`_runViewChange()`) are running. While one runs, the overlay hides without
   * touching the selection.
   *
   * @type {number}
   */ _viewChanges = /*#__PURE__*/ new WeakMap(), /**
   * Whether the DataProvider-driven loading branch of the overlay is active.
   *
   * @type {boolean}
   */ _loadingActive = /*#__PURE__*/ new WeakMap(), /**
   * `true` after an enable that ran without a view (the grid was still being built), so its own toggle did
   * nothing and the ready step owes it. An enable with a view toggles, or leaves it to `onDataReady()`.
   *
   * @type {boolean}
   */ _toggleOwed = /*#__PURE__*/ new WeakMap(), /**
   * Toggles the empty state after the row or column sequence changed, or leaves the toggle for
   * `onDataReady()` while core applies settings ahead of their data. The sequence changes several times
   * on the way (the settings pass, the load re-initializing the index maps), and a toggle on one of the
   * intermediate states showed the overlay, and took the keyboard, for a grid about to receive rows.
   * Without a view (the grid is still being built) the toggle does nothing, and the ready step shows or
   * hides the overlay.
   */ _onSequenceCacheUpdate = /*#__PURE__*/ new WeakMap(), /**
   * Registers the DOM listeners.
   */ _registerEvents = /*#__PURE__*/ new WeakSet(), /**
   * Sets the loading active flag and toggles the emptyDataState.
   */ _setLoadingActive = /*#__PURE__*/ new WeakSet(), /**
   * Clears the loading active flag and hides the emptyDataState.
   *
   * @param {boolean} [restoresSelection=true] Whether hiding restores the selection kept when the overlay appeared.
   */ _clearLoadingActive = /*#__PURE__*/ new WeakSet(), /**
   * Registers the focus scope for the emptyDataState plugin.
   */ _registerFocusScope = /*#__PURE__*/ new WeakSet(), /**
   * Registers the one shortcut the overlay answers differently from the grid.
   *
   * Everything else is inherited, through the scope's `fallbackShortcutsContextName`. Select all is
   * the exception: the grid's own entry is guarded on `isDefined(getSelected())`, and the overlay
   * starts with nothing selected, so the inherited one would be silently inert exactly when the user
   * needs it - with every column hidden, where selecting the data is the way back to a context menu.
   */ _registerShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Unregisters the plugin's shortcut group.
   */ _unregisterShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Unregisters the focus scope for the emptyDataState plugin.
   *
   * Nothing was registered on a non-root instance, where the plugin never enables and the
   * `FocusScopeManager` does not exist, so a direct `disablePlugin()` call there must not reach it.
   */ _unregisterFocusScope = /*#__PURE__*/ new WeakSet(), /**
   * Get the message by the source for the emptyDataState.
   *
   * @param {string} source - The source.
   * @returns {object} The message.
   */ _getMessage = /*#__PURE__*/ new WeakSet(), /**
   * Toggle visibility and content of the emptyDataState.
   *
   * Shows emptyDataState when table has no data or when all data is hidden by filters.
   * When DataProvider loading is active, the overlay can show over non-empty data.
   */ _toggleEmptyDataState = /*#__PURE__*/ new WeakSet(), /**
   * Shows the emptyDataState overlay.
   */ _show = /*#__PURE__*/ new WeakSet(), /**
   * Updates the content of the emptyDataState overlay.
   */ _update = /*#__PURE__*/ new WeakSet(), /**
   * Fits the visible overlay to the current grid layout.
   *
   * It runs after every render, and also when the overlay is shown between renders – a DataProvider
   * fetch starting, for example. Without that the overlay keeps the size it had the last time it was on
   * screen, and can spill over the pager or the sheets bar.
   */ _updateLayout = /*#__PURE__*/ new WeakSet(), /**
   * Hides the emptyDataState overlay.
   *
   * @param {boolean} [restoresSelection=true] Whether to restore the selection kept when the overlay appeared,
   * or select the first cell when none was kept. With `false`, the selection is left as it is, and so it is
   * after a `loadData()` replaced the data the kept selection addressed.
   */ _hide = /*#__PURE__*/ new WeakSet(), /**
   * Handles the mouse wheel event.
   *
   * @param {WheelEvent} event - The wheel event.
   */ _onMouseWheel = /*#__PURE__*/ new WeakSet(), /**
   * Called after the rendering of the table is completed.
   * It updates the height and class names of the emptyDataState element.
   */ _onAfterRender = /*#__PURE__*/ new WeakMap(), /**
   * Called before the filtering of the table is completed.
   * It updates the flag indicating if there are filter conditions.
   *
   * @param {Array} conditions - The filter conditions.
   */ _onBeforeFilter = /*#__PURE__*/ new WeakMap(), /**
   * Forgets the selection kept for the hide when `loadData()` replaces the data. The kept coordinates
   * address the replaced rows, so restoring them put a selection on unrelated cells of the new data. When a
   * selection was kept, the hide then leaves the selection alone, as a view change does: the user selected
   * cells of other data, so neither those cells nor the first cell is theirs. When none was kept, the hide
   * still selects the first cell. A grid with an external data source keeps the selection: its loads bring
   * another page or order of the same records, and restoring the selection is how the user keeps it across
   * them. `updateData()` keeps the dataset's state by design, so it keeps the selection too.
   */ _onBeforeLoadData = /*#__PURE__*/ new WeakMap(), _onAfterDataProviderFetch = /*#__PURE__*/ new WeakMap(), _onAfterDataProviderFetchError = /*#__PURE__*/ new WeakMap();
/**
 * @plugin EmptyDataState
 * @class EmptyDataState
 *
 * @description
 * The empty data state plugin provides an empty data state overlay system for Handsontable DataGrid.
 * It displays an empty data state overlay with customizable message.
 *
 * In order to enable the empty data state mechanism, {@link Options#emptyDataState} option must be set to `true`.
 *
 * When {@link Options#dataProvider} is enabled, the loading overlay is toggled from DataProvider fetch hooks
 * ({@link Hooks#beforeDataProviderFetch}, {@link Hooks#afterDataProviderFetch}, {@link Hooks#afterDataProviderFetchError}).
 *
 * The plugin provides several configuration options to customize the empty data state behavior and appearance:
 * - `message`: Message to display in the empty data state overlay.
 *   - `title`: Title to display in the empty data state overlay.
 *   - `description`: Description to display in the empty data state overlay.
 *   - `buttons`: Buttons to display in the empty data state overlay.
 *     - `text`: Text to display in the button.
 *     - `type`: Type of the button.
 *     - `callback`: Callback function to call when the button is clicked.
 *
 * @example
 * ::: only-for javascript
 * ```javascript
 * // Enable empty data state plugin with default messages
 * emptyDataState: true,
 *
 * // Enable empty data state plugin with custom message
 * emptyDataState: {
 *   message: 'No data available',
 * },
 *
 * // Enable empty data state plugin with custom message and buttons for any source
 * emptyDataState: {
 *   message: {
 *     title: 'No data available',
 *     description: 'There’s nothing to display yet.',
 *     buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *   },
 * },
 *
 * // Enable empty data state plugin with custom message and buttons for specific source
 * emptyDataState: {
 *   message: (source) => {
 *     switch (source) {
 *       case "filters":
 *         return {
 *           title: 'No data available',
 *           description: 'There’s nothing to display yet.',
 *           buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *         };
 *       case "loading":
 *         return {
 *           title: 'Loading data',
 *           description: 'Please wait.',
 *         };
 *       default:
 *         return {
 *           title: 'No data available',
 *           description: 'There’s nothing to display yet.',
 *         };
 *     }
 *   },
 * },
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * // Enable empty data state plugin with default messages
 * <HotTable emptyDataState={true} />;
 *
 * // Enable empty data state plugin with custom message
 * <HotTable emptyDataState={{ message: 'No data available' }} />;
 *
 * // Enable empty data state plugin with custom message and buttons for any source
 * <HotTable emptyDataState={{
 *   message: {
 *     title: 'No data available',
 *     description: 'There’s nothing to display yet.',
 *     buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *   }
 * }} />;
 *
 * // Enable empty data state plugin with custom message and buttons for specific source
 * <HotTable emptyDataState={{
 *   message: (source) => {
 *     switch (source) {
 *       case "filters":
 *         return {
 *           title: 'No data available',
 *           description: 'There’s nothing to display yet.',
 *           buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *         };
 *       case "loading":
 *         return {
 *           title: 'Loading data',
 *           description: 'Please wait.',
 *         };
 *       default:
 *         return {
 *           title: 'No data available',
 *           description: 'There’s nothing to display yet.',
 *         };
 *     }
 *   }
 * }} />;
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * // Enable empty data state plugin with default messages
 * hotSettings: Handsontable.GridSettings = {
 *   emptyDataState: true
 * }
 *
 * // Enable empty data state plugin with custom message
 * hotSettings: Handsontable.GridSettings = {
 *   emptyDataState: {
 *     message: 'No data available'
 *   }
 * }
 *
 * // Enable empty data state plugin with custom message and buttons for any source
 * hotSettings: Handsontable.GridSettings = {
 *   emptyDataState: {
 *     message: {
 *       title: 'No data available',
 *       description: 'There’s nothing to display yet.',
 *       buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *     },
 *   },
 * },
 *
 * // Enable empty data state plugin with custom message and buttons for specific source
 * hotSettings: Handsontable.GridSettings = {
 *   emptyDataState: {
 *     message: (source) => {
 *       switch (source) {
 *         case "filters":
 *           return {
 *             title: 'No data available for filters',
 *             description: 'There’s nothing to display yet.',
 *             buttons: [{ text: 'Reset filters', type: 'secondary', callback: () => {} }],
 *           };
 *         case "loading":
 *           return {
 *             title: 'Loading data',
 *             description: 'Please wait.',
 *           };
 *         default:
 *           return {
 *             title: 'No data available',
 *             description: 'There’s nothing to display yet.',
 *           };
 *       }
 *     }
 *   }
 * }
 * ```
 *
 * ```html
 * <hot-table [settings]="hotSettings"></hot-table>
 * ```
 * :::
 */ export class EmptyDataState extends BasePlugin {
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
            message: undefined
        };
    }
    /**
   * Returns validator functions for each plugin setting to verify their values are valid before applying them.
   */ static get SETTINGS_VALIDATORS() {
        return {
            message: (value)=>{
                if (typeof value === 'string' || typeof value === 'function' || value === undefined) {
                    return true;
                }
                if (!isPlainRecord(value)) {
                    return false;
                }
                return (typeof value.title === 'undefined' || typeof value.title === 'string') && (typeof value.description === 'undefined' || typeof value.description === 'string') && (typeof value.buttons === 'undefined' || Array.isArray(value.buttons) && value.buttons.every((item)=>typeof item === 'object' && typeof item.text === 'string' && isButtonType(item.type) && typeof item.callback === 'function'));
            }
        };
    }
    /**
   * Check if the plugin is enabled in the handsontable settings.
   *
   * The empty data state renders into the root grid element and registers a focus scope, and both
   * belong to the main Handsontable instance. In a nested grid (the one the `handsontable`,
   * `autocomplete`, and `dropdown` cell types create) neither exists, so the plugin stays disabled
   * there.
   *
   * @returns {boolean}
   */ isEnabled() {
        return isRootInstance(this.hot) && !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enable plugin for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        if (!_class_private_field_get(this, _ui)) {
            _class_private_field_set(this, _ui, new EmptyDataStateUI({
                gridContainer: this.hot.rootGridElement,
                rootDocument: this.hot.rootDocument
            }));
            _class_private_method_get(this, _registerFocusScope, registerFocusScope).call(this);
            _class_private_method_get(this, _registerShortcuts, registerShortcuts).call(this);
            _class_private_method_get(this, _registerEvents, registerEvents).call(this);
        }
        this.addHook('afterRender', _class_private_field_get(this, _onAfterRender));
        this.addHook('afterRowSequenceCacheUpdate', _class_private_field_get(this, _onSequenceCacheUpdate));
        this.addHook('afterColumnSequenceCacheUpdate', _class_private_field_get(this, _onSequenceCacheUpdate));
        this.addHook('beforeFilter', _class_private_field_get(this, _onBeforeFilter));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadData));
        this.addHook('beforeDataProviderFetch', (queryParameters)=>{
            if (!queryParameters.skipLoading) {
                _class_private_method_get(this, _setLoadingActive, setLoadingActive).call(this);
            }
        });
        this.addHook('afterDataProviderFetch', _class_private_field_get(this, _onAfterDataProviderFetch));
        this.addHook('afterDataProviderFetchError', _class_private_field_get(this, _onAfterDataProviderFetchError));
        super.enablePlugin();
        _class_private_field_get(this, _onSequenceCacheUpdate).call(this);
        _class_private_field_set(this, _toggleOwed, !this.hot.view);
    }
    /**
   * Shows or hides the empty state once the data the settings describe is loaded. Core's
   * `_applySettingsAndData()` applies settings ahead of their data, and an enable leaves the toggle for
   * this step then: run against the rows the grid still held (or none, before the first load), it
   * showed the overlay and took the keyboard for a grid about to receive rows.
   *
   * @private
   */ onDataReady() {
        if (this.takeDeferredDataWork()) {
            _class_private_method_get(this, _toggleEmptyDataState, toggleEmptyDataState).call(this);
        }
    }
    /**
   * Shows or hides the empty state when the enable could not: it ran before the view existed, so its own
   * toggle did nothing. Core runs it once after each enable or update, when the view exists, before the next
   * render. At init that is where the overlay first appears. An enable or update with a view toggles itself,
   * or leaves it to `onDataReady()`, so the step does nothing after it.
   *
   * @private
   */ onGridReady() {
        if (!_class_private_field_get(this, _toggleOwed)) {
            return;
        }
        _class_private_field_set(this, _toggleOwed, false);
        _class_private_method_get(this, _toggleEmptyDataState, toggleEmptyDataState).call(this);
    }
    /**
   * Update plugin state after Handsontable settings update.
   */ updatePlugin() {
        // `disablePlugin()` below unregisters the scope, which deactivates it and rolls the shortcuts
        // context back. Only re-activate it when it was the active scope to begin with: re-activating
        // unconditionally steals the keyboard from wherever the user actually is - an open modal dialog,
        // or an element outside the grid they tabbed to - and `activateScope()` would then deactivate that
        // scope on the way.
        const hadActiveScope = isRootInstance(this.hot) && this.hot.getFocusScopeManager().getActiveScopeId() === PLUGIN_KEY;
        const wasVisible = _class_private_field_get(this, _isVisible);
        const selectionState = _class_private_field_get(this, _selectionState);
        const isSelectionDataReplaced = _class_private_field_get(this, _isSelectionDataReplaced);
        const wasLoading = _class_private_field_get(this, _loadingActive);
        this.disablePlugin();
        _class_private_field_set(this, _isVisible, wasVisible);
        _class_private_field_set(this, _selectionState, selectionState);
        _class_private_field_set(this, _isSelectionDataReplaced, isSelectionDataReplaced);
        _class_private_field_set(this, _loadingActive, wasLoading);
        this.enablePlugin();
        _class_private_method_get(this, _update, update).call(this);
        if (this.isVisible()) {
            _class_private_field_get(this, _ui)?.show();
            if (hadActiveScope) {
                this.hot.getFocusScopeManager().activateScope(PLUGIN_KEY);
            }
        }
        super.updatePlugin();
    }
    /**
   * Disable plugin for this Handsontable instance. The overlay goes away with the plugin's UI, so the
   * plugin stops reporting it as visible and forgets the selection it kept for the hide. A later enable
   * then starts from a hidden overlay, and a grid with rows fires no `afterEmptyDataStateHide` and gets
   * no selection it did not ask for. `updatePlugin()` keeps that state across its own disable and enable,
   * the loading flag included, so an update of the options made while a fetch runs keeps the loading
   * overlay up.
   */ disablePlugin() {
        _class_private_field_set(this, _loadingActive, false);
        _class_private_field_set(this, _isVisible, false);
        _class_private_field_set(this, _selectionState, null);
        _class_private_field_set(this, _isSelectionDataReplaced, false);
        _class_private_method_get(this, _unregisterShortcuts, unregisterShortcuts).call(this);
        _class_private_method_get(this, _unregisterFocusScope, unregisterFocusScope).call(this);
        _class_private_field_get(this, _ui)?.destroy();
        _class_private_field_set(this, _ui, null);
        super.disablePlugin();
    }
    /**
   * Check if the plugin is currently visible.
   *
   * @returns {boolean}
   */ isVisible() {
        return _class_private_field_get(this, _isVisible);
    }
    /**
   * Shows or hides the loading overlay to match whether the DataProvider plugin is waiting for a `fetchRows`
   * response that shows loading. The DataProvider plugin calls it when the view the grid shows changes, because
   * no fetch hook fires then: a fetch left running for another view must not keep the overlay up, and a view
   * whose fetch is still running must show it again. After a view change, the selection the overlay restores when
   * it hides is the one the new view has, not the one the previous view had when the overlay appeared, and an
   * overlay hidden by the change restores no selection at all. Does nothing while this plugin is disabled.
   * Internal; not public API.
   *
   * @private
   * @param {boolean} isLoading Whether the grid waits for a fetch that shows loading.
   * @param {boolean} [isViewChange=false] Whether the view the grid shows has just changed.
   */ _syncDataProviderLoading(isLoading, isViewChange = false) {
        if (!this.enabled) {
            return;
        }
        if (isViewChange && _class_private_field_get(this, _isVisible)) {
            _class_private_field_set(this, _selectionState, this.hot.selection.exportSelection());
            _class_private_field_set(this, _isSelectionDataReplaced, false);
        }
        if (isLoading) {
            _class_private_method_get(this, _setLoadingActive, setLoadingActive).call(this);
        } else {
            _class_private_method_get(this, _clearLoadingActive, clearLoadingActive).call(this, !isViewChange);
        }
    }
    /**
   * Runs a change of the view the grid shows, made by a caller that switches the grid between data sets. The
   * overlay that hides during it leaves the selection to the view (`#hide(false)`), as a view change through
   * {@link EmptyDataState#_syncDataProviderLoading} does: the selection kept when it appeared belongs to the view
   * that was left, and with none kept the hide selected the first cell of a view the user had not visited. When the
   * change ends with the overlay shown, it keeps the arriving view's selection for its own hide. Runs `run` as it is
   * while this plugin is disabled. Internal; not public API.
   *
   * @private
   * @param {Function} run The view change.
   */ _runViewChange(run) {
        if (!this.enabled) {
            run();
            return;
        }
        _class_private_field_set(this, _viewChanges, _class_private_field_get(this, _viewChanges) + 1);
        try {
            run();
        } finally{
            _class_private_field_set(this, _viewChanges, _class_private_field_get(this, _viewChanges) - 1);
            if (_class_private_field_get(this, _viewChanges) === 0 && _class_private_field_get(this, _isVisible)) {
                _class_private_field_set(this, _selectionState, this.hot.selection.exportSelection());
                _class_private_field_set(this, _isSelectionDataReplaced, false);
            }
        }
    }
    /**
   * Destroy plugin instance.
   */ destroy() {
        _class_private_field_set(this, _loadingActive, false);
        _class_private_field_set(this, _isVisible, false);
        _class_private_field_get(this, _ui)?.destroy();
        _class_private_field_set(this, _ui, null);
        _class_private_field_set(this, _hasFilterConditions, false);
        _class_private_field_set(this, _selectionState, null);
        _class_private_field_set(this, _isSelectionDataReplaced, false);
        _class_private_field_set(this, _viewChanges, 0);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _registerEvents), _class_private_method_init(this, _setLoadingActive), _class_private_method_init(this, _clearLoadingActive), _class_private_method_init(this, _registerFocusScope), _class_private_method_init(this, _registerShortcuts), _class_private_method_init(this, _unregisterShortcuts), _class_private_method_init(this, _unregisterFocusScope), _class_private_method_init(this, _getMessage), _class_private_method_init(this, _toggleEmptyDataState), _class_private_method_init(this, _show), _class_private_method_init(this, _update), _class_private_method_init(this, _updateLayout), _class_private_method_init(this, _hide), _class_private_method_init(this, _onMouseWheel), _class_private_field_init(this, _isVisible, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _ui, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _hasFilterConditions, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _selectionState, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isSelectionDataReplaced, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _viewChanges, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _loadingActive, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _toggleOwed, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onSequenceCacheUpdate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeFilter, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeLoadData, {
            writable: true,
            value: void 0
        }), /**
   * Hides the loading overlay when the fetch it waits for loads. A replayed response (`isRestored`) is not the end
   * of a fetch: it brings back rows the grid already shows, and a fetch replayed over may still be running, so the
   * overlay stays as it is. When no fetch runs, the overlay is already hidden by then.
   *
   * @param {object} [result] The {@link Hooks#afterDataProviderFetch} payload.
   * @returns {void}
   */ _class_private_field_init(this, _onAfterDataProviderFetch, {
            writable: true,
            value: void 0
        }), /**
   * Hides the loading overlay when the fetch it waits for fails. A failed fetch made for a view the grid no longer
   * shows (`isVisible` is `false`) leaves the overlay alone: the overlay belongs to the view on screen, which may
   * still be waiting for its own fetch.
   *
   * @param {Error} error The thrown error.
   * @param {object} queryParameters The query parameters of the failed request.
   * @param {boolean} [isVisible] `false` when the request was made for a view the grid does not show.
   * @returns {void}
   */ _class_private_field_init(this, _onAfterDataProviderFetchError, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _isVisible, false), _class_private_field_set(this, _ui, null), _class_private_field_set(this, _hasFilterConditions, false), _class_private_field_set(this, _selectionState, null), _class_private_field_set(this, _isSelectionDataReplaced, false), _class_private_field_set(this, _viewChanges, 0), _class_private_field_set(this, _loadingActive, false), _class_private_field_set(this, _toggleOwed, false), _class_private_field_set(this, _onSequenceCacheUpdate, ()=>{
            if (this.isDataWorkDeferred() && this.hot.view) {
                this.deferDataWork();
            } else {
                _class_private_method_get(this, _toggleEmptyDataState, toggleEmptyDataState).call(this);
            }
        }), _class_private_field_set(this, _onAfterRender, ()=>{
            _class_private_method_get(this, _updateLayout, updateLayout).call(this);
        }), _class_private_field_set(this, _onBeforeFilter, (conditions)=>{
            _class_private_field_set(this, _hasFilterConditions, conditions?.length > 0);
            if (this.isVisible()) {
                _class_private_method_get(this, _update, update).call(this);
            }
        }), _class_private_field_set(this, _onBeforeLoadData, ()=>{
            if (this.hot.runHooks('hasExternalDataSource') === true) {
                return;
            }
            if (_class_private_field_get(this, _selectionState) && _class_private_field_get(this, _selectionState).ranges.length > 0) {
                _class_private_field_set(this, _isSelectionDataReplaced, true);
            }
            _class_private_field_set(this, _selectionState, null);
        }), _class_private_field_set(this, _onAfterDataProviderFetch, (result)=>{
            if (result?.isRestored !== true) {
                _class_private_method_get(this, _clearLoadingActive, clearLoadingActive).call(this);
            }
        }), _class_private_field_set(this, _onAfterDataProviderFetchError, (error, queryParameters, isVisible)=>{
            if (isVisible !== false) {
                _class_private_method_get(this, _clearLoadingActive, clearLoadingActive).call(this);
            }
        });
    }
}
function registerEvents() {
    this.eventManager.addEventListener(_class_private_field_get(this, _ui).getElement(), 'wheel', (event)=>{
        _class_private_method_get(this, _onMouseWheel, onMouseWheel).call(this, event);
    });
}
function setLoadingActive() {
    if (_class_private_field_get(this, _loadingActive)) {
        return;
    }
    _class_private_field_set(this, _loadingActive, true);
    _class_private_method_get(this, _toggleEmptyDataState, toggleEmptyDataState).call(this);
}
function clearLoadingActive(restoresSelection = true) {
    if (!_class_private_field_get(this, _loadingActive)) {
        return;
    }
    _class_private_field_set(this, _loadingActive, false);
    _class_private_method_get(this, _hide, hide).call(this, restoresSelection);
    _class_private_method_get(this, _toggleEmptyDataState, toggleEmptyDataState).call(this);
    this.hot.render();
}
function registerFocusScope() {
    this.hot.getFocusScopeManager().registerScope(PLUGIN_KEY, _class_private_field_get(this, _ui).getElement(), {
        shortcutsContextName: SHORTCUTS_CONTEXT_NAME,
        // The overlay covers the grid, it does not replace it, so everything the grid answers stays
        // answered - including shortcuts added to it after this line was written.
        fallbackShortcutsContextName: GRID_SCOPE,
        // The overlay is painted over the grid body, and during a DataProvider fetch it does that while
        // the cells underneath are still DRAWN. Without this a shortcut that writes cell content asked
        // only "are cells drawn", got `true`, and `Delete` wiped the data under the overlay.
        coversGridBody: true,
        runOnlyIf: ()=>this.isVisible(),
        onActivate: (focusSource)=>{
            const focusableElements = _class_private_field_get(this, _ui)?.getFocusableElements() ?? [];
            if (focusableElements.length > 0) {
                if (focusSource === 'tab_from_above') {
                    focusableElements[0]?.focus();
                } else if (focusSource === 'tab_from_below') {
                    focusableElements[focusableElements.length - 1]?.focus();
                }
            }
        }
    });
}
function registerShortcuts() {
    const manager = this.hot.getShortcutManager();
    const pluginContext = manager.getOrCreateContext(SHORTCUTS_CONTEXT_NAME);
    pluginContext.addShortcut({
        keys: [
            [
                'Control/Meta',
                'A'
            ]
        ],
        callback: ()=>selectAllCellsCommand.callback(this.hot),
        // The data is still there when only the columns are hidden, which is the case worth selecting.
        // With no rows or no columns at all there is nothing to select, so the chord stays unclaimed.
        //
        // `!hasRenderedCells()` keeps the override to the case it was written for. While a DataProvider
        // fetch covers a grid whose cells are still DRAWN, selecting them all would put the selection on
        // cells the user cannot see - the very move the grid's own guards refuse there.
        runOnlyIf: ()=>this.hot.countRows() > 0 && this.hot.countCols() > 0 && !hasRenderedCells(this.hot),
        group: SHORTCUTS_GROUP
    });
}
function unregisterShortcuts() {
    this.hot.getShortcutManager().getContext(SHORTCUTS_CONTEXT_NAME)?.removeShortcutsByGroup(SHORTCUTS_GROUP);
}
function unregisterFocusScope() {
    if (!isRootInstance(this.hot)) {
        return;
    }
    this.hot.getFocusScopeManager().unregisterScope(PLUGIN_KEY);
}
function getMessage(source) {
    const messageSetting = this.getSetting('message');
    let message;
    if (typeof messageSetting === 'function') {
        message = messageSetting(source);
    } else {
        message = messageSetting;
    }
    // If the message is a string, set the title
    if (typeof message === 'string') {
        message = {
            title: message
        };
    }
    // If the message is not set, set the default message object
    if (!message?.title && !message?.description && !message?.buttons) {
        const result = {};
        if (source === SOURCE.FILTERS) {
            result.title = this.hot.getTranslatedPhrase(C.EMPTY_DATA_STATE_TITLE_FILTERS);
            result.description = this.hot.getTranslatedPhrase(C.EMPTY_DATA_STATE_DESCRIPTION_FILTERS);
            result.buttons = [
                {
                    text: this.hot.getTranslatedPhrase(C.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET),
                    type: 'secondary',
                    callback: ()=>{
                        const filtersPlugin = this.hot.getPlugin('filters');
                        if (filtersPlugin) {
                            filtersPlugin.clearConditions();
                            filtersPlugin.filter();
                        }
                    }
                }
            ];
        } else if (source === SOURCE.LOADING) {
            result.title = this.hot.getTranslatedPhrase(C.EMPTY_DATA_STATE_TITLE_LOADING);
            result.description = this.hot.getTranslatedPhrase(C.EMPTY_DATA_STATE_DESCRIPTION_LOADING);
        } else {
            result.title = this.hot.getTranslatedPhrase(C.EMPTY_DATA_STATE_TITLE);
            result.description = this.hot.getTranslatedPhrase(C.EMPTY_DATA_STATE_DESCRIPTION);
        }
        return result;
    }
    // At this point message is a Record<string, unknown> (string was already converted above).
    // The union type is narrowed to Record<string, unknown> by the checks above.
    return message;
}
function toggleEmptyDataState() {
    if (!this.hot.view) {
        return;
    }
    if (_class_private_field_get(this, _loadingActive)) {
        if (_class_private_field_get(this, _isVisible)) {
            _class_private_method_get(this, _update, update).call(this);
        } else {
            _class_private_method_get(this, _show, show).call(this);
        }
        return;
    }
    if (this.hot.view.countRenderableColumns() === 0 || this.hot.view.countRenderableRows() === 0) {
        _class_private_method_get(this, _show, show).call(this);
    } else {
        _class_private_method_get(this, _hide, hide).call(this, _class_private_field_get(this, _viewChanges) === 0);
    }
}
function show() {
    if (_class_private_field_get(this, _isVisible)) {
        return;
    }
    this.hot.runHooks('beforeEmptyDataStateShow');
    _class_private_method_get(this, _update, update).call(this);
    _class_private_field_get(this, _ui)?.show();
    _class_private_field_set(this, _isVisible, true);
    _class_private_method_get(this, _updateLayout, updateLayout).call(this);
    _class_private_field_set(this, _selectionState, this.hot.selection.exportSelection());
    _class_private_field_set(this, _isSelectionDataReplaced, false);
    this.hot.getFocusScopeManager().activateScope(PLUGIN_KEY);
    this.hot.runHooks('afterEmptyDataStateShow');
}
function update() {
    if (_class_private_field_get(this, _loadingActive)) {
        _class_private_field_get(this, _ui)?.updateContent(_class_private_method_get(this, _getMessage, getMessage).call(this, SOURCE.LOADING), true);
    } else if (_class_private_field_get(this, _hasFilterConditions)) {
        _class_private_field_get(this, _ui)?.updateContent(_class_private_method_get(this, _getMessage, getMessage).call(this, SOURCE.FILTERS), false);
    } else {
        _class_private_field_get(this, _ui)?.updateContent(_class_private_method_get(this, _getMessage, getMessage).call(this, SOURCE.UNKNOWN), false);
    }
}
function updateLayout() {
    if (!_class_private_field_get(this, _ui)?.getElement() || !this.isVisible() || !this.hot.view?._wt) {
        return;
    }
    _class_private_field_get(this, _ui).updateSize(this.hot.view, _class_private_field_get(this, _loadingActive));
    _class_private_field_get(this, _ui).updateClassNames(this.hot.view);
}
function hide(restoresSelection = true) {
    if (!_class_private_field_get(this, _isVisible)) {
        return;
    }
    this.hot.runHooks('beforeEmptyDataStateHide');
    _class_private_field_get(this, _ui)?.hide();
    _class_private_field_set(this, _isVisible, false);
    // `deactivateScope()` restores the shortcuts context this scope displaced. Do not roll it back
    // here as well - two rollbacks eventually disagree, and this one cannot know what it displaced.
    this.hot.getFocusScopeManager().deactivateScope(PLUGIN_KEY);
    if (!restoresSelection || _class_private_field_get(this, _isSelectionDataReplaced)) {
        _class_private_field_set(this, _selectionState, null);
        _class_private_field_set(this, _isSelectionDataReplaced, false);
    } else if (_class_private_field_get(this, _selectionState) && _class_private_field_get(this, _selectionState).ranges.length > 0) {
        this.hot.selection.importSelection({
            ..._class_private_field_get(this, _selectionState),
            activeRange: _class_private_field_get(this, _selectionState).activeRange
        });
        this.hot.view.render();
        _class_private_field_set(this, _selectionState, null);
    } else {
        this.hot.selectCell(0, 0, undefined, undefined, false);
    }
    this.hot.runHooks('afterEmptyDataStateHide');
}
function onMouseWheel(event) {
    // wheelDeltaX is a non-standard property present in some browsers (e.g. Safari)
    const extendedEvent = event;
    const wheelDeltaX = extendedEvent.wheelDeltaX ?? 0;
    const deltaX = Number.isNaN(event.deltaX) ? -1 * wheelDeltaX : event.deltaX;
    if (deltaX !== 0 && this.hot.view.hasHorizontalScroll() && !this.hot.view.isHorizontallyScrollableByWindow()) {
        this.hot.view.setTableScrollPosition({
            left: this.hot.view.getTableScrollPosition().left + deltaX
        });
        event.preventDefault();
    }
}
