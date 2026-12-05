"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "StretchCalculator", {
    enumerable: true,
    get: function() {
        return StretchCalculator;
    }
});
const _src = require("../../3rdparty/walkontable/src");
const _element = require("../../helpers/dom/element");
const _all = require("./strategies/all");
const _last = require("./strategies/last");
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
const STRETCH_WIDTH_MAP_NAME = 'stretchColumns';
var _hot = /*#__PURE__*/ new WeakMap(), _widthsMap = /*#__PURE__*/ new WeakMap(), _stretchStrategies = /*#__PURE__*/ new WeakMap(), /**
   * The active stretch mode.
   *
   * @type {'all' | 'last' | 'none'}
   */ _activeStrategy = /*#__PURE__*/ new WeakMap(), /**
   * Whether the viewport is being measured for the next calculation. While set, the plugin hides its
   * own stretched widths from `modifyColWidth`, so the measurement sums the base widths — exactly what
   * clearing the map before the measurement used to give it.
   *
   * @type {boolean}
   */ _isMeasuringViewport = /*#__PURE__*/ new WeakMap(), /**
   * Writes the calculated widths to the map when they differ from the stored ones, and drops the
   * engine's column-width cache in the same step so the draw that follows sums the new widths.
   * The invalidation is bound to this single write path rather than to the map itself (the way
   * ManualColumnResize and AutoColumnSize bind theirs through observeMapChange), so any future
   * second writer of the map must call it too.
   *
   * @param {Array<number | null>} nextValues The stretched width per physical column, `null` where
   *                                          the column is not stretched.
   */ _applyWidths = /*#__PURE__*/ new WeakSet(), /**
   * Measures the width the strategy stretches into, with the plugin's own stretched widths hidden.
   *
   * When the window owns the horizontal axis, `Viewport#measureWorkspaceWidth` sums the columns live
   * through `modifyColWidth` to decide between the holder's width and the document's client width.
   * With the previous stretched widths still answering that hook, a shrink sums to the OLD viewport,
   * which is wider than the new holder, so the measurement falls through to the document width and
   * the columns overshoot the root by the page's margins — and stay there, because the next refresh
   * reads the same overshoot back. Clearing the map before measuring used to prevent that as a side
   * effect; hiding the widths for the duration of the measurement keeps the behavior without a map
   * write. The engine cannot build its column-width cache in between: with this plugin's hook
   * registered the column widths are not uniform, so `getViewportWidth()` measures the DOM directly
   * instead of resolving the layout snapshot.
   *
   * @returns {number} The viewport width in pixels, less the vertical scrollbar about to appear.
   */ _measureViewportWidth = /*#__PURE__*/ new WeakSet(), /**
   * Checks if the vertical scrollbar will appear. Based on the current data and viewport size
   * the method calculates if the vertical scrollbar will appear after the table is rendered.
   * The method is a workaround for the issue in the Walkontable that returns unstable viewport
   * size.
   *
   * @returns {boolean}
   */ _willVerticalScrollAppear = /*#__PURE__*/ new WeakSet(), /**
   * Gets the column width from the Handsontable API without logic related to stretching.
   *
   * @param {number} columnVisualIndex Column visual index.
   * @returns {number}
   */ _getWidthWithoutStretching = /*#__PURE__*/ new WeakSet(), /**
   * Executes the hook that allows to overwrite the column width.
   *
   * @param {number} columnWidth The column width.
   * @param {number} columnVisualIndex Column visual index.
   * @returns {number}
   */ _overwriteColumnWidthFn = /*#__PURE__*/ new WeakSet();
class StretchCalculator {
    /**
   * Sets the active stretch strategy.
   *
   * @param {'all' | 'last' | 'none'} strategyName The stretch strategy to use.
   */ useStrategy(strategyName) {
        _class_private_field_set(this, _activeStrategy, typeof strategyName === 'string' && _class_private_field_get(this, _stretchStrategies).has(strategyName) ? strategyName : 'none');
    }
    /**
   * Recalculates the column widths.
   *
   * The result is written to the widths map with a single `setValues()` call, and only when it
   * differs from what the map already holds. Two consumers depend on that shape. The `change`
   * hook of the map is what a caller of `observeMapChange` sees, so one write means one
   * notification per real change and none in steady state. And the engine's column-width
   * prefix-sum cache (`Viewport#columnWidthCache`) is keyed on the item COUNT only — a stretched
   * width that moves keeps the count, so the cache has to be dropped explicitly, the way
   * `ManualColumnResize` and `AutoColumnSize` drop it when their maps change. Left in place, the
   * cache fed the layout snapshot the PREVIOUS total, the solver predicted scrollbars for a grid
   * that had none, and the top overlay clipped the last header by the scrollbar width (DEV-2902).
   */ refreshStretching() {
        const nextValues = new Array(_class_private_field_get(this, _widthsMap).getLength()).fill(null);
        const stretchStrategy = _class_private_field_get(this, _activeStrategy) === 'none' ? undefined : _class_private_field_get(this, _stretchStrategies).get(_class_private_field_get(this, _activeStrategy));
        if (stretchStrategy) {
            stretchStrategy.prepare({
                viewportWidth: _class_private_method_get(this, _measureViewportWidth, measureViewportWidth).call(this)
            });
            for(let columnIndex = 0; columnIndex < _class_private_field_get(this, _hot).countCols(); columnIndex++){
                if (!_class_private_field_get(this, _hot).columnIndexMapper.isHidden(_class_private_field_get(this, _hot).toPhysicalColumn(columnIndex))) {
                    stretchStrategy.setColumnBaseWidth(columnIndex, _class_private_method_get(this, _getWidthWithoutStretching, getWidthWithoutStretching).call(this, columnIndex));
                }
            }
            stretchStrategy.calculate();
            stretchStrategy.getWidths().forEach(([columnIndex, width])=>{
                nextValues[_class_private_field_get(this, _hot).toPhysicalColumn(columnIndex)] = width;
            });
        }
        _class_private_method_get(this, _applyWidths, applyWidths).call(this, nextValues);
    }
    /**
   * Gets the calculated column width.
   *
   * @param {number} columnVisualIndex Column visual index.
   * @returns {number | null}
   */ getStretchedWidth(columnVisualIndex) {
        if (_class_private_field_get(this, _isMeasuringViewport)) {
            return null;
        }
        return _class_private_field_get(this, _widthsMap).getValueAtIndex(_class_private_field_get(this, _hot).toPhysicalColumn(columnVisualIndex));
    }
    /**
   * Initializes the stretch columns calculator with the Handsontable instance and registers the stretch widths index map.
   */ constructor(hotInstance){
        _class_private_method_init(this, _applyWidths);
        _class_private_method_init(this, _measureViewportWidth);
        _class_private_method_init(this, _willVerticalScrollAppear);
        _class_private_method_init(this, _getWidthWithoutStretching);
        _class_private_method_init(this, _overwriteColumnWidthFn);
        /**
   * The Handsontable instance.
   *
   * @type {Core}
   */ _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        /**
   * The map that stores the calculated column widths.
   *
   * @type {IndexToValueMap}
   */ _class_private_field_init(this, _widthsMap, {
            writable: true,
            value: void 0
        });
        /**
   * The map that stores the available stretch strategies.
   *
   * @type {Map<string, StretchAllStrategy | StretchLastStrategy>}
   */ _class_private_field_init(this, _stretchStrategies, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _activeStrategy, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isMeasuringViewport, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _stretchStrategies, new Map([
            [
                'all',
                new _all.StretchAllStrategy(_class_private_method_get(this, _overwriteColumnWidthFn, overwriteColumnWidthFn).bind(this))
            ],
            [
                'last',
                new _last.StretchLastStrategy(_class_private_method_get(this, _overwriteColumnWidthFn, overwriteColumnWidthFn).bind(this))
            ]
        ]));
        _class_private_field_set(this, _activeStrategy, 'none');
        _class_private_field_set(this, _isMeasuringViewport, false);
        _class_private_field_set(this, _hot, hotInstance);
        _class_private_field_set(this, _widthsMap, _class_private_field_get(this, _hot).columnIndexMapper.createAndRegisterIndexMap(STRETCH_WIDTH_MAP_NAME, 'physicalIndexToValue'));
    }
}
function applyWidths(nextValues) {
    const currentValues = _class_private_field_get(this, _widthsMap).getValues();
    const changed = currentValues.length !== nextValues.length || nextValues.some((value, index)=>!Object.is(currentValues[index], value));
    if (!changed) {
        return;
    }
    _class_private_field_get(this, _widthsMap).setValues(nextValues);
    _class_private_field_get(this, _hot).view.invalidateColumnWidthCache();
}
function measureViewportWidth() {
    _class_private_field_set(this, _isMeasuringViewport, true);
    try {
        let viewportWidth = _class_private_field_get(this, _hot).view.getViewportWidth();
        if (_class_private_method_get(this, _willVerticalScrollAppear, willVerticalScrollAppear).call(this)) {
            viewportWidth -= (0, _element.getScrollbarWidth)(_class_private_field_get(this, _hot).rootDocument);
        }
        return viewportWidth;
    } finally{
        _class_private_field_set(this, _isMeasuringViewport, false);
    }
}
function willVerticalScrollAppear() {
    const { view, stylesHandler } = _class_private_field_get(this, _hot);
    if (view.isVerticallyScrollableByWindow()) {
        return false;
    }
    const viewportHeight = view.getViewportHeight();
    const totalRows = _class_private_field_get(this, _hot).countRows();
    const defaultRowHeight = stylesHandler.getDefaultRowHeight();
    let totalHeight = 0;
    let hasVerticalScroll = false;
    for(let row = 0; row < totalRows; row++){
        if (_class_private_field_get(this, _hot).rowIndexMapper.isHidden(_class_private_field_get(this, _hot).toPhysicalRow(row))) {
            continue;
        }
        totalHeight += _class_private_field_get(this, _hot).getRowHeight(row) ?? defaultRowHeight;
        if (totalHeight > viewportHeight) {
            hasVerticalScroll = true;
            break;
        }
    }
    return hasVerticalScroll;
}
function getWidthWithoutStretching(columnVisualIndex) {
    return _class_private_field_get(this, _hot).getColWidth(columnVisualIndex, 'StretchColumns') ?? _src.DEFAULT_COLUMN_WIDTH;
}
function overwriteColumnWidthFn(columnWidth, columnVisualIndex) {
    return _class_private_field_get(this, _hot).runHooks('beforeStretchingColumnWidth', columnWidth, columnVisualIndex);
}
