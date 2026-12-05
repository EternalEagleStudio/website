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
    get ManualColumnResize () {
        return ManualColumnResize;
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
const PLUGIN_KEY = 'manualColumnResize';
const PLUGIN_PRIORITY = 130;
/**
 * The narrowest width a column can have when its header renders no menu button, or when the theme tokens
 * the floor is derived from can't be measured (no theme, or a grid that is not rendered yet). It is also
 * the lowest the floor can ever be.
 */ const FALLBACK_MIN_WIDTH = 20;
/**
 * The room the header's menu button needs, as a CSS expression the browser resolves: the icon size plus
 * the horizontal cell padding on both sides.
 */ const MIN_WIDTH_EXPRESSION = 'calc(var(--ht-icon-size) + 2 * var(--ht-cell-horizontal-padding))';
var /**
   * The resize handle, the guide, and the drag and double-click state behind them. Shared with
   * `ManualRowResize` - see `../../utils/manualResize/AGENTS.md`.
   */ _gesture = /*#__PURE__*/ new WeakMap(), /**
   * PhysicalIndexToValueMap to keep and track widths for physical column indexes.
   *
   * @type {PhysicalIndexToValueMap}
   */ _columnWidthsMap = /*#__PURE__*/ new WeakMap(), /**
   * Disposer function for the column widths map observer. Called on disable to clean up.
   *
   * @type {Function|null}
   */ _disposeMapObserver = /*#__PURE__*/ new WeakMap(), /**
   * Private pool to save configuration from updateSettings.
   *
   * @type {object}
   */ _config = /*#__PURE__*/ new WeakMap(), /**
   * The body of `setManualSize()`, run inside its operation. The map exists only while the plugin is
   * enabled, and an out-of-range visual index resolves to `null`, which would write an entry under the
   * string "null", so both store nothing. The width is clamped first, which converts a numeric string
   * and `null` the way released versions did, and a result that is not finite stores nothing.
   *
   * @param {number} column Visual column index.
   * @param {number} width Column width (no less than the minimum column width).
   * @returns {number} The clamped width: the width stored, or the width it would store.
   */ _setManualSize = /*#__PURE__*/ new WeakSet(), /**
   * Returns the width `setManualSize()` stores for the given width.
   *
   * @param {number} width Column width.
   * @returns {number}
   */ _clampSize = /*#__PURE__*/ new WeakSet(), /**
   * Returns the narrowest width a column can have. A grid whose headers render the menu button gets the
   * room that button needs: the icon size plus the horizontal cell padding on both sides. Any other grid
   * keeps the old floor, because there is no button to protect.
   *
   * The theme tokens are resolved in the browser (`StylesHandler#getResolvedLength()`), so a custom theme
   * can declare them in `rem`, `em` or `calc()`, and the answer is cached until the theme changes. It falls
   * back to 20px when the tokens can't be measured (no theme, or a grid that is not rendered yet), and is
   * never less than that.
   *
   * @returns {number}
   */ _getMinWidth = /*#__PURE__*/ new WeakSet(), /**
   * Returns how much wider a column renders than the width stored for it: the room `HiddenColumns` adds
   * for the indicator of a hidden neighbor. A column the stretching resizes renders the stretched width,
   * which replaces that room (`StretchColumns` runs after `HiddenColumns` in `modifyColWidth`), so it has none.
   *
   * @param {number} column Visual column index.
   * @returns {number}
   */ _getRenderedOverhead = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the column headers render the dropdown menu button, which is what the minimum width
   * is derived from. Read when a width is written, so enabling the menu later applies from then on.
   *
   * The rendered header count, not the `colHeaders` option: `nestedHeaders` draws header rows with
   * `colHeaders` off, and the menu puts its button on the bottom one.
   *
   * @returns {boolean}
   */ _rendersMenuButton = /*#__PURE__*/ new WeakSet(), /**
   * The body of `setManualSizes()`, run inside its operation.
   *
   * @param {Array<Array<number>>} sizes The `[physicalColumn, width]` pairs to write.
   */ _setManualSizes = /*#__PURE__*/ new WeakSet(), /**
   * The body of `clearManualSize()`, run inside its operation.
   *
   * @param {number} column Visual column index.
   */ _clearManualSize = /*#__PURE__*/ new WeakSet(), /**
   * The body of `clearManualSizes()`, run inside its operation.
   */ _clearManualSizes = /*#__PURE__*/ new WeakSet(), /**
   * Callback to call on map's `init` local hook.
   *
   * @private
   */ _onMapInit = /*#__PURE__*/ new WeakSet(), /**
   * Modifies the provided column width, based on the plugin settings.
   *
   * @param {number} width Column width.
   * @param {number} column Visual column index.
   * @returns {number}
   */ _onModifyColWidth = /*#__PURE__*/ new WeakMap(), /**
   * Modifies the provided column stretched width. This hook decides if specified column should be stretched or not.
   *
   * @param {number} stretchedWidth Stretched width.
   * @param {number} column Visual column index.
   * @returns {number}
   */ _onBeforeStretchingColumnWidth = /*#__PURE__*/ new WeakMap(), /**
   * Cancels a resize drag held while the grid's data is replaced (`loadData()`, a sheet
   * switch), so the release does not resize the columns of the data that replaced it.
   */ _onBeforeDataReplace = /*#__PURE__*/ new WeakMap(), /**
   * `beforeColumnResize` hook callback.
   */ _onBeforeColumnResize = /*#__PURE__*/ new WeakMap();
class ManualColumnResize extends _base.BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the setting keys that trigger a plugin update after an `updateSettings()` call. The
   * `colWidths` option is listed alongside the plugin's own key, so that re-declaring the column
   * widths discards the widths kept from earlier manual resizing.
   *
   * @returns {string[]}
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY,
            ..._utils.COLUMN_SIZE_OPTIONS
        ];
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
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link ManualColumnResize#enablePlugin} method is called.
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
        _class_private_field_set(this, _columnWidthsMap, this.hot.columnIndexMapper.createAndRegisterIndexMap(this.pluginName, 'physicalIndexToValue', null, {
            skipUnchangedWrites: true
        }));
        _class_private_field_get(this, _columnWidthsMap).addLocalHook('init', ()=>_class_private_method_get(this, _onMapInit, onMapInit).call(this));
        // `createAndRegisterIndexMap` initializes the map synchronously when the dataset is already
        // loaded (a plugin re-enable), before the hook above could attach - replay the init handler.
        if (this.hot.columnIndexMapper.getNumberOfIndexes() > 0) {
            _class_private_method_get(this, _onMapInit, onMapInit).call(this);
        }
        _class_private_field_set(this, _disposeMapObserver, this.hot.columnIndexMapper.observeMapChange(_class_private_field_get(this, _columnWidthsMap), ()=>{
            this.hot.view?.invalidateColumnWidthCache();
        }));
        this.addHook('modifyColWidth', _class_private_field_get(this, _onModifyColWidth), 1);
        this.addHook('beforeStretchingColumnWidth', _class_private_field_get(this, _onBeforeStretchingColumnWidth), 1);
        this.addHook('beforeColumnResize', _class_private_field_get(this, _onBeforeColumnResize));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeDataReplace));
        _class_private_field_get(this, _gesture).bindEvents(this.eventManager);
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *  - [`manualColumnResize`](@/api/options.md#manualcolumnresize)
   *  - [`colWidths`](@/api/options.md#colwidths)
   *
   * Passing `colWidths` re-declares the column widths, so the widths kept from earlier manual
   * resizing are discarded. A grid whose `manualColumnResize` option is an array keeps that array
   * instead, whether the array arrives in this call or was set when the grid was built.
   *
   * @param {object} [newSettings] The config object passed to `updateSettings()`.
   */ updatePlugin(newSettings) {
        // Re-initialize only when the plugin's own option was declared. `#onMapInit` replays the
        // declared `manualColumnResize` array, so re-initializing on a `colWidths`-only update would
        // revert a column the user had since dragged to the array's width - neither the dragged width
        // nor the one being requested.
        if (newSettings === undefined || newSettings[PLUGIN_KEY] !== undefined) {
            this.disablePlugin();
            this.enablePlugin();
        }
        // Runs after the re-initialization, so that the widths replayed on the map's `init` hook are
        // discarded too.
        if ((0, _utils.redeclaresManualSizes)(newSettings, _utils.COLUMN_SIZE_OPTIONS, this.hot.getSettings()[PLUGIN_KEY])) {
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
        _class_private_field_set(this, _config, _class_private_field_get(this, _columnWidthsMap).getValues());
        this.hot.columnIndexMapper.unregisterMap(this.pluginName);
        super.disablePlugin();
    }
    /**
   * Sets the new width for the specified visual column index.
   *
   * This method updates the plugin's internal width map. Call `render()` after `setManualSize()` to repaint the grid.
   * Values lower than the minimum column width are saved as that minimum. When the column headers render the
   * menu button ([`dropdownMenu`](@/api/options.md#dropdownmenu) is enabled), the minimum is the icon size plus
   * the cell's horizontal padding on both sides (`--ht-icon-size + 2 * --ht-cell-horizontal-padding`), so the
   * button always fits: `32px` in the Main theme, `40px` in Horizon, and `24px` in Classic. In any other grid, and
   * when the theme doesn't declare those tokens, the minimum is `20px`, which is also the lowest it can be.
   *
   * Nothing is stored while the plugin is disabled, for a column that does not exist, or for a width
   * that is not a finite number.
   *
   * @example
   * ```js
   * const resizePlugin = hot.getPlugin('manualColumnResize');
   *
   * resizePlugin.setManualSize(0, 120);
   * hot.render();
   * ```
   *
   * @param {number} column Visual column index.
   * @param {number} width Column width (no less than the minimum column width).
   * @returns {number} The width after the minimum is applied, also when nothing was stored.
   */ setManualSize(column, width) {
        return this.runOperation('resize_column', ()=>_class_private_method_get(this, _setManualSize, setManualSize).call(this, column, width));
    }
    /**
   * Returns the width set manually for the specified column, or `null` when the column was never
   * resized by hand and takes its width from elsewhere.
   *
   * @param {number} column Visual column index.
   * @returns {number|null}
   */ getManualSize(column) {
        // The map only exists while the plugin is enabled, and a disabled plugin stores no widths.
        if (!this.enabled) {
            return null;
        }
        const physicalColumn = this.hot.toPhysicalColumn(column);
        const value = physicalColumn === null ? null : _class_private_field_get(this, _columnWidthsMap).getValueAtIndex(physicalColumn);
        return typeof value === 'number' ? value : null;
    }
    /**
   * Returns every width set manually, as `[physicalColumn, width]` pairs. Physical indexes,
   * because the map stores them that way: a manually resized column that trimming has taken out
   * of the visual space still carries its width here, while `getManualSize` cannot reach it.
   *
   * @returns {Array<Array<number>>} The stored `[physicalColumn, width]` pairs.
   */ getManualSizes() {
        const sizes = [];
        if (!this.enabled) {
            return sizes;
        }
        _class_private_field_get(this, _columnWidthsMap).getValues().forEach((value, physicalColumn)=>{
            if (typeof value === 'number') {
                sizes.push([
                    physicalColumn,
                    value
                ]);
            }
        });
        return sizes;
    }
    /**
   * Writes a set of manual widths at once, addressed by physical column index — the
   * counterpart of {@link ManualColumnResize#getManualSizes}, so a stored set round-trips onto
   * the same records regardless of trimming or column order. Values lower than the minimum
   * column width (see {@link ManualColumnResize#setManualSize}) are saved as that minimum. A pair whose index
   * is not an integer within the current column count, or whose width is not a finite number, is skipped.
   * Unlike `setManualSize()`, a numeric string or `null` width is skipped, not converted.
   * Call `render()` afterwards to repaint the grid.
   *
   * @param {Array<Array<number>>} sizes The `[physicalColumn, width]` pairs to write.
   */ setManualSizes(sizes) {
        this.runOperation('resize_column', ()=>_class_private_method_get(this, _setManualSizes, setManualSizes).call(this, sizes));
    }
    /**
   * Clears the width stored for the specified column, so the column falls back to the width coming
   * from the [`colWidths`](@/api/options.md#colwidths) option, or to the built-in default width.
   * Call `render()` afterwards to repaint the grid.
   *
   * @example
   * ```js
   * const resizePlugin = hot.getPlugin('manualColumnResize');
   *
   * resizePlugin.clearManualSize(0);
   * hot.render();
   * ```
   *
   * @param {number} column Visual column index.
   */ clearManualSize(column) {
        this.runOperation('resize_column', ()=>_class_private_method_get(this, _clearManualSize, clearManualSize).call(this, column));
    }
    /**
   * Clears the widths stored for every column, so the columns fall back to the widths coming from
   * the [`colWidths`](@/api/options.md#colwidths) option, or to the built-in default width. Call
   * `render()` afterwards to repaint the grid.
   *
   * @example
   * ```js
   * const resizePlugin = hot.getPlugin('manualColumnResize');
   *
   * resizePlugin.clearManualSizes();
   * hot.render();
   * ```
   */ clearManualSizes() {
        this.runOperation('resize_column', ()=>_class_private_method_get(this, _clearManualSizes, clearManualSizes).call(this));
    }
    /**
   * Auto-size column after doubleclick - callback. Kept on the plugin because the frozen
   * `autoRowSize.spec.js` calls it directly to close a double-click window between simulated clicks.
   *
   * @private
   * @fires Hooks#beforeColumnResize
   * @fires Hooks#afterColumnResize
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
        super(hotInstance), _class_private_method_init(this, _setManualSize), _class_private_method_init(this, _clampSize), _class_private_method_init(this, _getMinWidth), _class_private_method_init(this, _getRenderedOverhead), _class_private_method_init(this, _rendersMenuButton), _class_private_method_init(this, _setManualSizes), _class_private_method_init(this, _clearManualSize), _class_private_method_init(this, _clearManualSizes), _class_private_method_init(this, _onMapInit), _class_private_field_init(this, _gesture, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _columnWidthsMap, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _disposeMapObserver, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _config, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyColWidth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeStretchingColumnWidth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeDataReplace, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeColumnResize, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _disposeMapObserver, null), _class_private_field_set(this, _onModifyColWidth, (width, column)=>{
            let newWidth = width;
            if (this.enabled) {
                const physicalColumn = this.hot.toPhysicalColumn(column);
                const columnWidth = _class_private_field_get(this, _columnWidthsMap).getValueAtIndex(physicalColumn);
                if (this.hot.getSettings()[PLUGIN_KEY] && columnWidth) {
                    newWidth = columnWidth;
                }
            }
            return newWidth;
        }), _class_private_field_set(this, _onBeforeStretchingColumnWidth, (stretchedWidth, column)=>{
            const width = _class_private_field_get(this, _columnWidthsMap).getValueAtIndex(this.hot.toPhysicalColumn(column));
            if (typeof width === 'number') {
                return width;
            }
            return stretchedWidth;
        }), _class_private_field_set(this, _onBeforeDataReplace, ()=>{
            _class_private_field_get(this, _gesture).abort();
        }), _class_private_field_set(this, _onBeforeColumnResize, ()=>{
            // clear the header height cache information
            this.hot.view._wt.wtViewport.resetHasOversizedColumnHeadersMarked();
        });
        _class_private_field_set(this, _gesture, new _resizeGesture.ResizeGesture(this.hot, _axis.COLUMN_RESIZE_AXIS, {
            isActive: ()=>this.enabled,
            clampSize: (width)=>_class_private_method_get(this, _clampSize, clampSize).call(this, width),
            setManualSize: (column, width)=>_class_private_method_get(this, _setManualSize, setManualSize).call(this, column, width),
            getRenderedOverhead: (column)=>_class_private_method_get(this, _getRenderedOverhead, getRenderedOverhead).call(this, column)
        }));
    }
}
function setManualSize(column, width) {
    const newWidth = _class_private_method_get(this, _clampSize, clampSize).call(this, width);
    const physicalColumn = this.hot.toPhysicalColumn(column);
    if (this.enabled && physicalColumn !== null && (0, _utils.isStorableSize)(newWidth)) {
        _class_private_field_get(this, _columnWidthsMap).setValueAtIndex(physicalColumn, newWidth);
    }
    return newWidth;
}
function clampSize(width) {
    return Math.max(width, _class_private_method_get(this, _getMinWidth, getMinWidth).call(this));
}
function getMinWidth() {
    if (!_class_private_method_get(this, _rendersMenuButton, rendersMenuButton).call(this)) {
        return FALLBACK_MIN_WIDTH;
    }
    const width = this.hot.stylesHandler?.getResolvedLength(MIN_WIDTH_EXPRESSION);
    return typeof width === 'number' ? Math.max(FALLBACK_MIN_WIDTH, width) : FALLBACK_MIN_WIDTH;
}
function getRenderedOverhead(column) {
    const stretchColumns = this.hot.getPlugin('stretchColumns');
    if (stretchColumns?.enabled && typeof stretchColumns.getColumnWidth(column) === 'number') {
        return 0;
    }
    return this.hot.getPlugin('hiddenColumns')?.getIndicatorExtraWidth(column) ?? 0;
}
function rendersMenuButton() {
    return this.hot.countColHeaders() > 0 && !!this.hot.getPlugin('dropdownMenu')?.enabled;
}
function setManualSizes(sizes) {
    if (!this.enabled) {
        return;
    }
    const storable = (0, _utils.pickStorableSizes)(sizes, this.hot.columnIndexMapper.getNumberOfIndexes());
    // Read once: the floor cannot change inside the loop, and a restore can carry thousands of widths.
    const minWidth = _class_private_method_get(this, _getMinWidth, getMinWidth).call(this);
    this.hot.batchExecution(()=>{
        storable.forEach(([physicalColumn, width])=>{
            _class_private_field_get(this, _columnWidthsMap).setValueAtIndex(physicalColumn, Math.max(width, minWidth));
        });
    }, true);
}
function clearManualSize(column) {
    // The map only exists while the plugin is enabled, and a disabled plugin stores no widths.
    if (!this.enabled) {
        return;
    }
    const physicalColumn = this.hot.toPhysicalColumn(column);
    // An out-of-range visual index resolves to `null`, which would write an entry under the string
    // "null" and invalidate the width cache for nothing.
    if (physicalColumn !== null) {
        _class_private_field_get(this, _columnWidthsMap).setValueAtIndex(physicalColumn, null);
    }
}
function clearManualSizes() {
    _class_private_field_set(this, _config, []);
    // The map only exists while the plugin is enabled, and a disabled plugin stores no widths.
    if (this.enabled) {
        _class_private_field_get(this, _columnWidthsMap).clear();
    }
}
function onMapInit() {
    const initialSetting = this.hot.getSettings()[PLUGIN_KEY];
    if (Array.isArray(initialSetting)) {
        this.hot.batchExecution(()=>{
            initialSetting.forEach((width, physicalIndex)=>{
                _class_private_field_get(this, _columnWidthsMap).setValueAtIndex(physicalIndex, width);
            });
        }, true);
        _class_private_field_set(this, _config, initialSetting);
    } else if (initialSetting === true && Array.isArray(_class_private_field_get(this, _config))) {
        this.hot.batchExecution(()=>{
            _class_private_field_get(this, _config).forEach((width, physicalIndex)=>{
                _class_private_field_get(this, _columnWidthsMap).setValueAtIndex(physicalIndex, width);
            });
        }, true);
    }
}
