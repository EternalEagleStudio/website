"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get ManualRowResize () {
        return ManualRowResize;
    },
    get PLUGIN_KEY () {
        return PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return PLUGIN_PRIORITY;
    }
});
const _base = require("../base");
const _axis = require("../../utils/manualResize/axis");
const _resizeGesture = require("../../utils/manualResize/resizeGesture");
const _utils = require("../../utils/manualResize/utils");
const _featuregenerated = require("./feature.generated");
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
const PLUGIN_KEY = 'manualRowResize';
const PLUGIN_PRIORITY = 30;
var /**
   * The resize handle, the guide, and the drag and double-click state behind them. Shared with
   * `ManualColumnResize` - see `../../utils/manualResize/AGENTS.md`.
   */ _gesture = /*#__PURE__*/ new WeakMap(), /**
   * PhysicalIndexToValueMap to keep and track widths for physical row indexes.
   *
   * @type {PhysicalIndexToValueMap}
   */ _rowHeightsMap = /*#__PURE__*/ new WeakMap(), /**
   * Disposer function for the row heights map observer. Called on disable to clean up.
   *
   * @type {Function|null}
   */ _disposeMapObserver = /*#__PURE__*/ new WeakMap(), /**
   * Private pool to save configuration from updateSettings.
   *
   * @type {object}
   */ _config = /*#__PURE__*/ new WeakMap(), /**
   * The body of `setManualSize()`, run inside its operation. The map exists only while the plugin is
   * enabled, and an out-of-range visual index resolves to `null`, so both store nothing. The height is
   * clamped first, which converts a numeric string and `null` the way released versions did, and a
   * result that is not finite stores nothing.
   *
   * @param {number} row Visual row index.
   * @param {number} height Row height.
   * @returns {number} The clamped height: the height stored, or the height it would store.
   */ _setManualSize = /*#__PURE__*/ new WeakSet(), /**
   * Returns the height `setManualSize()` stores for the given height.
   *
   * @param {number} height Row height.
   * @returns {number}
   */ _clampSize = /*#__PURE__*/ new WeakSet(), /**
   * The body of `setManualSizes()`, run inside its operation.
   *
   * @param {Array<Array<number>>} sizes The `[physicalRow, height]` pairs to write.
   */ _setManualSizes = /*#__PURE__*/ new WeakSet(), /**
   * The body of `clearManualSize()`, run inside its operation.
   *
   * @param {number} row Visual row index.
   */ _clearManualSize = /*#__PURE__*/ new WeakSet(), /**
   * The body of `clearManualSizes()`, run inside its operation.
   */ _clearManualSizes = /*#__PURE__*/ new WeakSet(), /**
   * Cancels a resize drag held while the grid's data is replaced (`loadData()`, a sheet
   * switch), so the release does not resize the rows of the data that replaced it.
   */ _onBeforeDataReplace = /*#__PURE__*/ new WeakMap(), /**
   * Modifies the provided row height, based on the plugin settings.
   *
   * @param {number} height Row height.
   * @param {number} row Visual row index.
   * @returns {number}
   */ _onModifyRowHeight = /*#__PURE__*/ new WeakMap(), /**
   * Callback to call on map's `init` local hook.
   */ _onMapInit = /*#__PURE__*/ new WeakSet();
class ManualRowResize extends _base.BasePlugin {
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
        return _featuregenerated.LICENSE;
    }
    /**
   * Returns the setting keys that trigger a plugin update after an `updateSettings()` call. The
   * `rowHeights` option is listed alongside the plugin's own key, so that re-declaring the row
   * heights discards the heights kept from earlier manual resizing.
   *
   * @returns {string[]}
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY,
            ..._utils.ROW_SIZE_OPTIONS
        ];
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link ManualRowResize#enablePlugin} method is called.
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
        _class_private_field_set(this, _rowHeightsMap, this.hot.rowIndexMapper.createAndRegisterIndexMap(this.pluginName, 'physicalIndexToValue', null, {
            skipUnchangedWrites: true
        }));
        _class_private_field_get(this, _rowHeightsMap).addLocalHook('init', ()=>_class_private_method_get(this, _onMapInit, onMapInit).call(this));
        // `createAndRegisterIndexMap` initializes the map synchronously when the dataset is already
        // loaded (a plugin re-enable), before the hook above could attach - replay the init handler.
        if (this.hot.rowIndexMapper.getNumberOfIndexes() > 0) {
            _class_private_method_get(this, _onMapInit, onMapInit).call(this);
        }
        _class_private_field_set(this, _disposeMapObserver, this.hot.rowIndexMapper.observeMapChange(_class_private_field_get(this, _rowHeightsMap), ()=>{
            this.hot.view?.invalidateRowHeightCache();
        }));
        this.addHook('modifyRowHeight', _class_private_field_get(this, _onModifyRowHeight));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeDataReplace));
        _class_private_field_get(this, _gesture).bindEvents(this.eventManager);
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *  - [`manualRowResize`](@/api/options.md#manualrowresize)
   *  - [`rowHeights`](@/api/options.md#rowheights)
   *
   * Passing `rowHeights` re-declares the row heights, so the heights kept from earlier manual
   * resizing are discarded. A grid whose `manualRowResize` option is an array keeps that array
   * instead, whether the array arrives in this call or was set when the grid was built.
   *
   * @param {object} [newSettings] The config object passed to `updateSettings()`.
   */ updatePlugin(newSettings) {
        // Re-initialize only when the plugin's own option was declared. `#onMapInit` replays the
        // declared `manualRowResize` array, so re-initializing on a `rowHeights`-only update would
        // revert a row the user had since dragged to the array's height - neither the dragged height
        // nor the one being requested.
        if (newSettings === undefined || newSettings[PLUGIN_KEY] !== undefined) {
            this.disablePlugin();
            this.enablePlugin();
        }
        // Runs after the re-initialization, so that the heights replayed on the map's `init` hook are
        // discarded too.
        if ((0, _utils.redeclaresManualSizes)(newSettings, _utils.ROW_SIZE_OPTIONS, this.hot.getSettings()[PLUGIN_KEY])) {
            this.clearManualSizes();
        }
        super.updatePlugin(newSettings);
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        // Leaves a drag in flight alone on purpose - see `ResizeGesture#detach()`.
        _class_private_field_get(this, _gesture).detach();
        if (_class_private_field_get(this, _disposeMapObserver)) {
            _class_private_field_get(this, _disposeMapObserver).call(this);
            _class_private_field_set(this, _disposeMapObserver, null);
        }
        _class_private_field_set(this, _config, _class_private_field_get(this, _rowHeightsMap).getValues());
        this.hot.rowIndexMapper.unregisterMap(this.pluginName);
        super.disablePlugin();
    }
    /**
   * Sets the new height for the specified visual row index.
   *
   * This method updates the plugin's internal height map. Call `render()` after `setManualSize()` to repaint the grid.
   * Values lower than the theme's default row height are saved as the default row height.
   *
   * Nothing is stored while the plugin is disabled, for a row that does not exist, or for a height that
   * is not a finite number.
   *
   * @example
   * ```js
   * const resizePlugin = hot.getPlugin('manualRowResize');
   *
   * resizePlugin.setManualSize(0, 40);
   * hot.render();
   * ```
   *
   * @param {number} row Visual row index.
   * @param {number} height Row height (no less than the theme's default row height).
   * @returns {number} The height after the minimum is applied, also when nothing was stored.
   */ setManualSize(row, height) {
        return this.runOperation('resize_row', ()=>_class_private_method_get(this, _setManualSize, setManualSize).call(this, row, height));
    }
    /**
   * Returns the height set manually for the specified row, or `null` when the row was never
   * resized by hand and takes its height from elsewhere.
   *
   * @param {number} row Visual row index.
   * @returns {number|null}
   */ getManualSize(row) {
        // The map only exists while the plugin is enabled, and a disabled plugin stores no heights.
        if (!this.enabled) {
            return null;
        }
        const physicalRow = this.hot.toPhysicalRow(row);
        const value = physicalRow === null ? null : _class_private_field_get(this, _rowHeightsMap).getValueAtIndex(physicalRow);
        return typeof value === 'number' ? value : null;
    }
    /**
   * Returns every height set manually, as `[physicalRow, height]` pairs. Physical indexes,
   * because the map stores them that way: a manually resized row that trimming has taken out
   * of the visual space still carries its height here, while `getManualSize` cannot reach it.
   *
   * @returns {Array<Array<number>>} The stored `[physicalRow, height]` pairs.
   */ getManualSizes() {
        const sizes = [];
        if (!this.enabled) {
            return sizes;
        }
        _class_private_field_get(this, _rowHeightsMap).getValues().forEach((value, physicalRow)=>{
            if (typeof value === 'number') {
                sizes.push([
                    physicalRow,
                    value
                ]);
            }
        });
        return sizes;
    }
    /**
   * Writes a set of manual heights at once, addressed by physical row index — the counterpart
   * of {@link ManualRowResize#getManualSizes}, so a stored set round-trips onto the same
   * records regardless of trimming or row order. Values lower than the theme's default row
   * height are saved as that height. A pair whose index is not an integer within the current row
   * count, or whose height is not a finite number, is skipped. Unlike `setManualSize()`, a numeric
   * string or `null` height is skipped, not converted. Call `render()` afterwards to repaint the grid.
   *
   * @param {Array<Array<number>>} sizes The `[physicalRow, height]` pairs to write.
   */ setManualSizes(sizes) {
        this.runOperation('resize_row', ()=>_class_private_method_get(this, _setManualSizes, setManualSizes).call(this, sizes));
    }
    /**
   * Clears the height stored for the specified row, so the row falls back to the height coming from
   * the [`rowHeights`](@/api/options.md#rowheights) option or from the theme. Call `render()`
   * afterwards to repaint the grid.
   *
   * @example
   * ```js
   * const resizePlugin = hot.getPlugin('manualRowResize');
   *
   * resizePlugin.clearManualSize(0);
   * hot.render();
   * ```
   *
   * @param {number} row Visual row index.
   */ clearManualSize(row) {
        this.runOperation('resize_row', ()=>_class_private_method_get(this, _clearManualSize, clearManualSize).call(this, row));
    }
    /**
   * Clears the heights stored for every row, so the rows fall back to the heights coming from the
   * [`rowHeights`](@/api/options.md#rowheights) option or from the theme. Call `render()` afterwards
   * to repaint the grid.
   *
   * @example
   * ```js
   * const resizePlugin = hot.getPlugin('manualRowResize');
   *
   * resizePlugin.clearManualSizes();
   * hot.render();
   * ```
   */ clearManualSizes() {
        this.runOperation('resize_row', ()=>_class_private_method_get(this, _clearManualSizes, clearManualSizes).call(this));
    }
    /**
   * Returns the last desired row height set manually with the resize handle.
   *
   * @returns {number} The last desired row height.
   */ getLastDesiredRowHeight() {
        return _class_private_field_get(this, _gesture).getCurrentSize() ?? 0;
    }
    /**
   * Auto-size row after doubleclick - callback. Kept on the plugin for parity with
   * `ManualColumnResize#afterMouseDownTimeout()`, which a frozen spec calls directly.
   *
   * @private
   * @fires Hooks#beforeRowResize
   * @fires Hooks#afterRowResize
   */ afterMouseDownTimeout() {
        _class_private_field_get(this, _gesture).afterMouseDownTimeout();
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_get(this, _gesture).destroy();
        super.destroy();
    }
    /**
   * Initializes the plugin and creates the resize gesture.
   */ constructor(hotInstance){
        super(hotInstance), _class_private_method_init(this, _setManualSize), _class_private_method_init(this, _clampSize), _class_private_method_init(this, _setManualSizes), _class_private_method_init(this, _clearManualSize), _class_private_method_init(this, _clearManualSizes), _class_private_method_init(this, _onMapInit), _class_private_field_init(this, _gesture, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rowHeightsMap, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _disposeMapObserver, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _config, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeDataReplace, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyRowHeight, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _disposeMapObserver, null), _class_private_field_set(this, _onBeforeDataReplace, ()=>{
            _class_private_field_get(this, _gesture).abort();
        }), _class_private_field_set(this, _onModifyRowHeight, (height, row)=>{
            let newHeight = height;
            if (this.enabled) {
                const physicalRow = this.hot.toPhysicalRow(row);
                const rowHeight = _class_private_field_get(this, _rowHeightsMap).getValueAtIndex(physicalRow);
                if (this.hot.getSettings()[PLUGIN_KEY] && rowHeight) {
                    if (this.hot.getPlugin('autoRowSize')?.enabled) {
                        newHeight = Math.max(rowHeight, newHeight ?? 0);
                    } else {
                        newHeight = rowHeight;
                    }
                }
            }
            return newHeight;
        });
        _class_private_field_set(this, _gesture, new _resizeGesture.ResizeGesture(this.hot, _axis.ROW_RESIZE_AXIS, {
            isActive: ()=>this.enabled,
            clampSize: (height)=>_class_private_method_get(this, _clampSize, clampSize).call(this, height),
            setManualSize: (row, height)=>_class_private_method_get(this, _setManualSize, setManualSize).call(this, row, height)
        }));
    }
}
function setManualSize(row, height) {
    const physicalRow = this.hot.toPhysicalRow(row);
    const newHeight = _class_private_method_get(this, _clampSize, clampSize).call(this, height);
    if (this.enabled && physicalRow !== null && (0, _utils.isStorableSize)(newHeight)) {
        _class_private_field_get(this, _rowHeightsMap).setValueAtIndex(physicalRow, newHeight);
    }
    return newHeight;
}
function clampSize(height) {
    return Math.max(height, this.hot.stylesHandler.getDefaultRowHeight() ?? 0);
}
function setManualSizes(sizes) {
    if (!this.enabled) {
        return;
    }
    const storable = (0, _utils.pickStorableSizes)(sizes, this.hot.rowIndexMapper.getNumberOfIndexes());
    const minHeight = this.hot.stylesHandler.getDefaultRowHeight() || 0;
    this.hot.batchExecution(()=>{
        storable.forEach(([physicalRow, height])=>{
            _class_private_field_get(this, _rowHeightsMap).setValueAtIndex(physicalRow, Math.max(height, minHeight));
        });
    }, true);
}
function clearManualSize(row) {
    // The map only exists while the plugin is enabled, and a disabled plugin stores no heights.
    if (!this.enabled) {
        return;
    }
    const physicalRow = this.hot.toPhysicalRow(row);
    if (physicalRow !== null) {
        _class_private_field_get(this, _rowHeightsMap).setValueAtIndex(physicalRow, null);
    }
}
function clearManualSizes() {
    _class_private_field_set(this, _config, []);
    // The map only exists while the plugin is enabled, and a disabled plugin stores no heights.
    if (this.enabled) {
        _class_private_field_get(this, _rowHeightsMap).clear();
    }
}
function onMapInit() {
    const initialSetting = this.hot.getSettings()[PLUGIN_KEY];
    this.hot.batchExecution(()=>{
        if (Array.isArray(initialSetting)) {
            initialSetting.forEach((height, index)=>{
                _class_private_field_get(this, _rowHeightsMap).setValueAtIndex(index, height);
            });
            _class_private_field_set(this, _config, initialSetting);
        } else if (initialSetting === true && Array.isArray(_class_private_field_get(this, _config))) {
            _class_private_field_get(this, _config).forEach((height, index)=>{
                _class_private_field_get(this, _rowHeightsMap).setValueAtIndex(index, height);
            });
        }
    }, true);
}
