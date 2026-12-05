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
    get FreezeBar () {
        return FreezeBar;
    },
    get PLUGIN_KEY () {
        return PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return PLUGIN_PRIORITY;
    }
});
const _base = require("../base");
const _a11y = require("../../helpers/a11y");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../i18n/constants"));
const _element = require("../../helpers/dom/element");
const _fixedColumnsEnd = require("../../3rdparty/walkontable/src/settings/fixedColumnsEnd");
const _frozenAreaFit = require("../../utils/frozenAreaFit");
const _utils = require("../../utils/manualResize/utils");
const _snapResolver = require("./snapResolver");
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
function _getRequireWildcardCache(nodeInterop) {
    if (typeof WeakMap !== "function") return null;
    var cacheBabelInterop = new WeakMap();
    var cacheNodeInterop = new WeakMap();
    return (_getRequireWildcardCache = function(nodeInterop) {
        return nodeInterop ? cacheNodeInterop : cacheBabelInterop;
    })(nodeInterop);
}
function _interop_require_wildcard(obj, nodeInterop) {
    if (!nodeInterop && obj && obj.__esModule) {
        return obj;
    }
    if (obj === null || typeof obj !== "object" && typeof obj !== "function") {
        return {
            default: obj
        };
    }
    var cache = _getRequireWildcardCache(nodeInterop);
    if (cache && cache.has(obj)) {
        return cache.get(obj);
    }
    var newObj = {
        __proto__: null
    };
    var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor;
    for(var key in obj){
        if (key !== "default" && Object.prototype.hasOwnProperty.call(obj, key)) {
            var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null;
            if (desc && (desc.get || desc.set)) {
                Object.defineProperty(newObj, key, desc);
            } else {
                newObj[key] = obj[key];
            }
        }
    }
    newObj.default = obj;
    if (cache) {
        cache.set(obj, newObj);
    }
    return newObj;
}
const PLUGIN_KEY = 'freezeBar';
const PLUGIN_PRIORITY = 380;
const SHORTCUTS_GROUP = PLUGIN_KEY;
/**
 * The shortest handle on a header corner, in pixels. A grid without headers has no corner to size it by.
 */ const MIN_HANDLE_LENGTH = 24;
/**
 * How far the pointer must move before a press becomes a drag, in pixels. A press that does not move is a click
 * that focuses the bar, and a wobble of a finger must not scroll the grid or change the count.
 */ const DRAG_THRESHOLD = 3;
/**
 * The distance a handle on the end or the bottom edge keeps from the edge of the last column or row when the grid
 * has the column or row resizer there, in pixels. The resizer is as wide as that.
 */ const RESIZER_CLEARANCE = 12;
/**
 * The corner overlays a freeze line crosses. The bar of an edge also runs through them, so it is as long as the
 * viewport and does not stop at the other frozen rows and columns.
 */ const CORNER_OVERLAYS = {
    top: [
        'topInlineStartCornerOverlay',
        'topInlineEndCornerOverlay'
    ],
    bottom: [
        'bottomInlineStartCornerOverlay',
        'bottomInlineEndCornerOverlay'
    ],
    start: [
        'topInlineStartCornerOverlay',
        'bottomInlineStartCornerOverlay'
    ],
    end: [
        'topInlineEndCornerOverlay',
        'bottomInlineEndCornerOverlay'
    ]
};
const EDGES = [
    'start',
    'top',
    'end',
    'bottom'
];
const isEdge = (edge)=>EDGES.includes(edge);
const isColumnEdge = (edge)=>edge === 'start' || edge === 'end';
const growsFromStart = (edge)=>edge === 'start' || edge === 'top';
var /**
   * The bar elements. A bar for an edge with frozen tracks lives in the overlay of that edge, so it stays on the
   * freeze line while the grid scrolls. An empty edge has no overlay to hold a bar, so its handle lives in the
   * root element.
   */ _bars = /*#__PURE__*/ new WeakMap(), /**
   * The pieces of a bar that lie in the corner overlays. They only draw and start a drag.
   */ _segments = /*#__PURE__*/ new WeakMap(), /**
   * The focusable separators, one per edge. They carry the role, the value and the keyboard, and sit next to the
   * grid and not in it: the grid is a `treegrid`, which may own only rows, so a separator inside it is an
   * accessibility error. The bars in the overlays only draw and take the pointer.
   */ _separators = /*#__PURE__*/ new WeakMap(), /**
   * The guide that shows, while a bar is dragged, where it lands: a shadow of the bar at the snapped position.
   */ _guide = /*#__PURE__*/ new WeakMap(), /**
   * The shadow of the bar that follows the pointer while a bar is dragged.
   */ _ghost = /*#__PURE__*/ new WeakMap(), /**
   * The edge whose bar the pointer is over, so a render can place the hovered part over the headers again.
   */ _hoveredEdge = /*#__PURE__*/ new WeakMap(), /**
   * The state of the drag in progress. `started` turns `true` once the pointer has moved past the threshold and the
   * grid has been scrolled to the edge of the axis.
   */ _drag = /*#__PURE__*/ new WeakMap(), /**
   * Ends the drag in progress without storing anything.
   */ _abortDrag = /*#__PURE__*/ new WeakMap(), /**
   * The measurements of the render being synchronized.
   */ _frame = /*#__PURE__*/ new WeakMap(), /**
   * The scrolling ancestors whose scroll the plugin listens to.
   */ _scrollAncestors = /*#__PURE__*/ new WeakMap(), /**
   * The styles last written to each bar, so a style is written only when its value changed.
   */ _appliedStyles = /*#__PURE__*/ new WeakMap(), /**
   * Gets the number of frozen rows or columns the grid draws on the given edge. It equals the configured count
   * unless `limitFixedToViewport` cut the band down to what fits.
   *
   * @param {string} edge The edge.
   * @returns {number}
   */ _getDrawnCount = /*#__PURE__*/ new WeakSet(), /**
   * Writes the count and runs the hooks. The count is written on the table meta, not through `updateSettings()`:
   * a wrapper that re-sends its props would revert a count written to the global settings, and `fixedRowsTop`
   * would silently disable Pagination.
   *
   * @param {string} edge The edge.
   * @param {number} requested The requested count.
   * @param {string} source What requested the change.
   * @returns {boolean} `true` when the count changed.
   */ _applyCount = /*#__PURE__*/ new WeakSet(), /**
   * Checks if the bar of the edge is available: the axis is enabled, and the rows are not paginated.
   *
   * @param {string} edge The edge.
   * @returns {boolean}
   */ _isEdgeAvailable = /*#__PURE__*/ new WeakSet(), /**
   * Gets the sizes of the tracks of an axis, in the visual order from the given edge. A hidden track has size 0.
   *
   * @param {string} edge The edge the tracks are counted from.
   * @returns {number[]}
   */ _getTrackSizes = /*#__PURE__*/ new WeakSet(), /**
   * Gets the size of one track, counted from the edge the band grows from.
   *
   * @param {string} edge The edge.
   * @param {number} indexFromEdge The position of the track, 0 for the one next to the edge.
   * @returns {number}
   */ _getEdgeTrackSize = /*#__PURE__*/ new WeakSet(), /**
   * Gets the largest count the edge may take: what fits the viewport, and no more than the tracks that remain
   * after the opposite band. The start band has priority over the end band, and the top band over the bottom one.
   *
   * @param {string} edge The edge.
   * @returns {number}
   */ _getMaxCount = /*#__PURE__*/ new WeakSet(), /**
   * Brings the bars in line with the current frozen counts.
   */ _onAfterRender = /*#__PURE__*/ new WeakMap(), /**
   * Cancels a drag held while the grid's data is replaced (`loadData()`, a sheet switch). The drag
   * measured the tracks of the data it started on, and with the sheets bar the count it would write belongs to the
   * sheet that was left.
   */ _onBeforeDataReplace = /*#__PURE__*/ new WeakMap(), /**
   * Translates the accessible names of the bars again, because the language changed after they were built.
   */ _onAfterLanguageChange = /*#__PURE__*/ new WeakMap(), /**
   * Gets the translation key of the accessible name of a bar.
   *
   * @param {string} edge The edge.
   * @returns {string}
   */ _getLabelKey = /*#__PURE__*/ new WeakSet(), /**
   * Forwards a wheel over a bar to the grid. The grid listens for the wheel on its holders only, so a wheel over a bar
   * would scroll the page instead, and the grid would stay where it is. An axis the root element does not clip is
   * scrolled by the page or an ancestor, which gets the wheel as it is.
   *
   * @param {WheelEvent} event The event.
   */ _onWheel = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the handles of the empty edges on the header corners as the page scrolls. A bar inside an overlay needs
   * nothing: the overlay keeps it on the freeze line.
   */ _onScroll = /*#__PURE__*/ new WeakMap(), /**
   * Scrolls the grid back to the edge of the axis when it moves while a bar is held. The guide is placed from the
   * sizes of the first (or last) tracks, so it names the right boundary only while those tracks are the ones in view.
   * Only an axis the grid's own holder scrolls is pinned: a page or an ancestor that owns the axis keeps its scroll.
   * The holder, not the root element, is the test, because a grid of an automatic height in a scrolling `div` has an
   * unclipped root and still scrolls inside its holder.
   */ _pinDragToEdge = /*#__PURE__*/ new WeakSet(), /**
   * Creates the bar of an edge, or removes it when the edge is not available.
   *
   * @param {string} edge The edge.
   */ _syncBar = /*#__PURE__*/ new WeakSet(), /**
   * Removes the separator of an edge. A separator that holds the focus hands it back to the grid first, because the
   * focus would drop to the page otherwise.
   *
   * @param {string} edge The edge.
   */ _removeSeparator = /*#__PURE__*/ new WeakSet(), /**
   * Gets the scale a CSS transform puts on the root element, per axis. The distances measured with
   * `getBoundingClientRect()` are scaled, and the inline styles written inside the root element are not.
   *
   * @returns {{x: number, y: number}}
   */ _getScale = /*#__PURE__*/ new WeakSet(), /**
   * Clears the hover of an edge when its bar moves or goes away, because no `pointerleave` follows then.
   *
   * @param {string} edge The edge.
   */ _clearHover = /*#__PURE__*/ new WeakSet(), /**
   * Creates the separator of an edge next to the grid when it is missing, and brings its value up to date.
   *
   * @param {string} edge The edge.
   * @param {number} count The number of frozen rows or columns on the edge.
   */ _syncSeparator = /*#__PURE__*/ new WeakSet(), /**
   * Sets the largest value on the bar. The maximum walks the sizes of every track on the axis, so it is
   * resolved when the bar gets the focus or a drag starts, not on every render.
   *
   * @param {HTMLElement} bar The bar element.
   * @param {string} edge The edge.
   */ _updateValueMax = /*#__PURE__*/ new WeakSet(), /**
   * Adds the pieces of a bar that lie in the corner overlays, or removes them. A freeze line crosses the overlays of
   * the other frozen rows and columns, and the bar is as long as the viewport.
   *
   * @param {string} edge The edge.
   * @param {boolean} show `true` to have the pieces, `false` to remove them.
   */ _syncSegments = /*#__PURE__*/ new WeakSet(), /**
   * Gets the element that holds the bar of an edge.
   *
   * @param {string} edge The edge.
   * @param {number} count The number of frozen tracks on the edge.
   * @returns {HTMLElement|null}
   */ _getHost = /*#__PURE__*/ new WeakSet(), /**
   * Places the handle of an empty edge on the edge of the data area, or clears the placement of a bar.
   *
   * @param {HTMLElement} bar The bar element.
   * @param {string} edge The edge.
   * @param {boolean} empty `true` when the edge has no frozen tracks.
   * @param {object} frame The measurements of the render.
   */ _positionEmptyHandle = /*#__PURE__*/ new WeakSet(), /**
   * Computes where the handle of an empty edge sits in the root element. The start and top handles take the whole
   * width or height of the grid to be grabbed on, but draw only a short piece on the header
   * corner (the corner stays in view while the grid scrolls). The end and bottom handles have no such edge to start
   * from, so they are the short piece. A grid without headers gets a piece of a fixed length.
   *
   * @param {HTMLElement} bar The handle.
   * @param {string} edge The edge.
   * @param {object} frame The measurements of the render.
   * @param {object} styles The styles to apply, filled in here.
   */ _placeEmptyHandle = /*#__PURE__*/ new WeakSet(), /**
   * Writes the styles of a bar, only the ones whose value changed since the last write. The placement runs on every
   * render, and a scroll renders on every frame.
   *
   * @param {HTMLElement} bar The bar.
   * @param {object} styles The styles it should have. A style that is missing is cleared.
   */ _applyStyles = /*#__PURE__*/ new WeakSet(), /**
   * Gets the thickness of the scrollbar of the grid on an axis. The bands of the end edges sit before it.
   *
   * @param {boolean} vertical `true` for the vertical scrollbar, which takes width.
   * @returns {number}
   */ _getScrollbarSize = /*#__PURE__*/ new WeakSet(), /**
   * Gets the root element of the overlay that holds the frozen tracks of an edge.
   *
   * @param {string} edge The edge.
   * @returns {HTMLElement|null}
   */ _getOverlayRoot = /*#__PURE__*/ new WeakSet(), /**
   * Builds the bar element of an edge.
   *
   * @param {string} edge The edge.
   * @returns {HTMLElement}
   */ _createBar = /*#__PURE__*/ new WeakSet(), /**
   * Builds the focusable separator of an edge. It is visually hidden: the focus is shown on the bar.
   *
   * @param {string} edge The edge.
   * @returns {HTMLElement}
   */ _createSeparator = /*#__PURE__*/ new WeakSet(), /**
   * Starts a drag.
   *
   * @param {string} edge The edge.
   * @param {PointerEvent} event The event.
   */ _onPointerDown = /*#__PURE__*/ new WeakSet(), /**
   * Scrolls the grid along the axis of the edge, so the first or last tracks that a drag can freeze are in view.
   * The first or last scrollable track is the target, because the scroll never goes to a frozen one.
   *
   * @param {string} edge The edge.
   */ _scrollToEdge = /*#__PURE__*/ new WeakSet(), /**
   * Gets the distance of the pointer from the edge of the root element that the band grows from.
   *
   * @param {MouseEvent} event The event.
   * @param {object} visible The part of the root element the bands are pinned to.
   * @param {string} edge The edge.
   * @param {boolean} fromLeft `true` when the columns grow from the left edge.
   * @returns {number}
   */ _getPointerOffset = /*#__PURE__*/ new WeakSet(), /**
   * Measures the root element, the part of it in view, the content and the area the frozen bands are pinned to.
   * When the page scrolls an axis, the overlays stick to the viewport, so the root element's own edge may be
   * scrolled out of view. A grid whose content is narrower or shorter than its container ends before the container
   * does, and the end and bottom bands sit at the edge of the content.
   *
   * @param {DOMRect} [rootRect] The bounding rectangle of the root element, when it was just measured.
   * @returns {object}
   */ _measureFrame = /*#__PURE__*/ new WeakSet(), /**
   * Gets the band of the page, in client coordinates, that the scroller of an axis shows. It is `null` when the root
   * element clips that axis itself, because the grid then scrolls inside it and nothing outside matters.
   *
   * @param {string} axis `x` or `y`.
   * @returns {number[]|null}
   */ _getClipRange = /*#__PURE__*/ new WeakSet(), /**
   * Listens to the scroll of the ancestors that scroll the grid, because a scrolling `div` around a grid of an
   * automatic height does not run the grid's own scroll hooks. A scrolling page is covered by those hooks.
   */ _syncScrollAncestors = /*#__PURE__*/ new WeakSet(), /**
   * Gets the rectangle the whole grid content takes, headers included, as if nothing were clipped. Its far edges are
   * where the last column and the last row end.
   *
   * @param {DOMRect} rootRect The bounding rectangle of the root element.
   * @returns {object}
   */ _getContentRect = /*#__PURE__*/ new WeakSet(), /**
   * Gets the distance between the edge of the rendered area and the first track of the band: the headers for the
   * start and top bands, nothing for the end and bottom bands.
   *
   * @param {string} edge The edge.
   * @returns {number}
   */ _getBandOrigin = /*#__PURE__*/ new WeakSet(), /**
   * Shows where a dragged bar lands, the way a spreadsheet does: a shadow of the bar at the snapped position (the
   * guide) and a shadow that follows the pointer (the ghost). Both are drawn in the accent color over the headers.
   *
   * @param {string} edge The edge.
   * @param {object} drag The state of the drag.
   * @param {number[]} drag.trackSizes The track sizes.
   * @param {number} drag.count The snapped count.
   * @param {number} drag.pointer The distance of the pointer from the visible edge, headers included.
   * @param {number} drag.headerSize The size of the headers before the first track.
   * @param {DOMRect} drag.rootRect The bounding rectangle of the root element.
   * @param {object} drag.visibleRect The part of the root element the bands are pinned to.
   */ _showGuide = /*#__PURE__*/ new WeakSet(), /**
   * Creates an indicator of a drag, or reuses it, and places it along the axis of the edge: a line as thick as the
   * bar, centered on the position. The size of the header strip it crosses (the column headers for the column edges,
   * the row headers for the row edges) is passed to the stylesheet, which draws that part in the accent color.
   *
   * @param {HTMLElement | null} element The indicator, or `null` to create it.
   * @param {string} className The class of the indicator.
   * @param {string} edge The edge.
   * @param {DOMRect} rootRect The bounding rectangle of the root element.
   * @param {object} visibleRect The part of the root element the bands are pinned to.
   * @param {number} position The position along the axis, measured from the visible edge the band grows from.
   * @returns {HTMLElement}
   */ _placeIndicator = /*#__PURE__*/ new WeakSet(), /**
   * Marks the bar of an edge as hovered, which draws the part of the bar and its pieces that lies over the headers
   * in the hover color (in the highlight color while the bar is pressed, `ht-freeze-bar--active`), or clears the
   * mark. The part is given to each piece in its own coordinates (`--ht-freeze-bar-header-from` and
   * `--ht-freeze-bar-header-to`), because the pieces start in different overlays. A drag clears the mark once the
   * pointer moves, and its indicators take over, so a hover that starts during one is ignored.
   *
   * @param {string} edge The edge.
   * @param {boolean} hovered `true` while the pointer is over the bar.
   */ _setHover = /*#__PURE__*/ new WeakSet(), /**
   * Marks the bar of an edge as held, which closes the hand of the cursor, or clears the mark. The root element is
   * marked too, so the closed hand stays over the cells: the pointer capture is not guaranteed to hold for the
   * whole drag, and without it the cursor is the one of the element under the pointer.
   *
   * @param {string} edge The edge.
   * @param {boolean} active `true` while the bar is held.
   */ _setActive = /*#__PURE__*/ new WeakSet(), /**
   * Removes the guide and the ghost of a drag.
   */ _hideGuide = /*#__PURE__*/ new WeakSet(), /**
   * Changes the count with the keyboard.
   *
   * @param {string} edge The edge.
   * @param {KeyboardEvent} event The event.
   */ _onKeyDown = /*#__PURE__*/ new WeakSet(), /**
   * Moves a keyboard step past the hidden tracks next to the line.
   *
   * @param {string} edge The edge.
   * @param {number} current The current count.
   * @param {number} target The requested count.
   * @returns {number}
   */ _stepOverHidden = /*#__PURE__*/ new WeakSet(), /**
   * Registers the shortcut that moves the focus to the first bar. While the grid listens, Tab moves the cell
   * selection, so without it the bars could not be reached with the keyboard. F6 is the usual key for moving
   * between the panes of a page.
   */ _registerShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Gets the separators the keyboard can reach: the ones that are in the document.
   *
   * @returns {HTMLElement[]}
   */ _getFocusableBars = /*#__PURE__*/ new WeakSet(), /**
   * Moves the focus to the next or the previous bar, or to the first or the last one when no bar has it.
   *
   * @param {number} direction `1` for the next bar, `-1` for the previous one.
   * @returns {boolean} `true` when a bar got the focus.
   */ _focusBar = /*#__PURE__*/ new WeakSet(), /**
   * Unregisters the plugin's shortcut group.
   */ _unregisterShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Removes everything the plugin added to the DOM.
   */ _teardown = /*#__PURE__*/ new WeakSet();
class FreezeBar extends _base.BasePlugin {
    /**
   * The key of the plugin, which is also the name of its option.
   *
   * @returns {string}
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * The enable order of the plugin. It enables after the plugins that hide or trim the tracks it measures.
   *
   * @returns {number}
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
   * Checks if the plugin is enabled in the settings.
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
        this.addHook('afterRender', _class_private_field_get(this, _onAfterRender));
        this.addHook('afterScrollVertically', _class_private_field_get(this, _onScroll));
        this.addHook('afterLanguageChange', _class_private_field_get(this, _onAfterLanguageChange));
        this.addHook('afterScrollHorizontally', _class_private_field_get(this, _onScroll));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeDataReplace));
        _class_private_method_get(this, _registerShortcuts, registerShortcuts).call(this);
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state. This method is executed when {@link Core#updateSettings} is invoked.
   */ updatePlugin() {
        // The bars stay, so a wrapper that re-sends its props on every commit neither drops the focus from a bar
        // nor cancels a drag. A bar of an axis that was switched off is removed by the sync.
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        super.disablePlugin();
        _class_private_method_get(this, _unregisterShortcuts, unregisterShortcuts).call(this);
        _class_private_method_get(this, _teardown, teardown).call(this);
    }
    /**
   * Gets the number of frozen rows or columns on the given edge, as configured. It is the count an app saves and the
   * count the hooks report. The start band has priority over the end band, so the end band is the part of it that
   * remains. With `limitFixedToViewport` the grid may draw fewer tracks than this: the bar and its ARIA value follow
   * the drawn count, and there is no public method that returns it.
   *
   * @param {string} edge The edge: `top`, `bottom`, `start` or `end`.
   * @returns {number}
   */ getFreezeCount(edge) {
        if (!isEdge(edge)) {
            return 0;
        }
        const settings = this.hot.getSettings();
        if (edge === 'end') {
            return (0, _fixedColumnsEnd.clampFixedColumnsEnd)(settings.fixedColumnsEnd, settings.fixedColumnsStart, this.hot.countCols());
        }
        const count = {
            top: settings.fixedRowsTop,
            bottom: settings.fixedRowsBottom,
            start: settings.fixedColumnsStart
        }[edge];
        return Math.max(0, Math.floor(Number(count) || 0));
    }
    /**
   * Sets the number of frozen rows or columns on the given edge. A count that grows is cut down to what fits the
   * viewport; a count that stays or shrinks is taken as it is, even when more than that no longer fits.
   * The change can be canceled in the {@link Hooks#beforeFreezeChange} hook.
   *
   * @param {string} edge The edge: `top`, `bottom`, `start` or `end`.
   * @param {number} count The new count.
   * @returns {boolean} `true` when the count changed.
   */ setFreezeCount(edge, count) {
        return _class_private_method_get(this, _applyCount, applyCount).call(this, edge, count, 'api');
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_method_get(this, _teardown, teardown).call(this);
        super.destroy();
    }
    constructor(...args){
        var _this, _this1, _ref;
        super(...args), _class_private_method_init(this, _getDrawnCount), _class_private_method_init(this, _applyCount), _class_private_method_init(this, _isEdgeAvailable), _class_private_method_init(this, _getTrackSizes), _class_private_method_init(this, _getEdgeTrackSize), _class_private_method_init(this, _getMaxCount), _class_private_method_init(this, _getLabelKey), _class_private_method_init(this, _pinDragToEdge), _class_private_method_init(this, _syncBar), _class_private_method_init(this, _removeSeparator), _class_private_method_init(this, _getScale), _class_private_method_init(this, _clearHover), _class_private_method_init(this, _syncSeparator), _class_private_method_init(this, _updateValueMax), _class_private_method_init(this, _syncSegments), _class_private_method_init(this, _getHost), _class_private_method_init(this, _positionEmptyHandle), _class_private_method_init(this, _placeEmptyHandle), _class_private_method_init(this, _applyStyles), _class_private_method_init(this, _getScrollbarSize), _class_private_method_init(this, _getOverlayRoot), _class_private_method_init(this, _createBar), _class_private_method_init(this, _createSeparator), _class_private_method_init(this, _onPointerDown), _class_private_method_init(this, _scrollToEdge), _class_private_method_init(this, _getPointerOffset), _class_private_method_init(this, _measureFrame), _class_private_method_init(this, _getClipRange), _class_private_method_init(this, _syncScrollAncestors), _class_private_method_init(this, _getContentRect), _class_private_method_init(this, _getBandOrigin), _class_private_method_init(this, _showGuide), _class_private_method_init(this, _placeIndicator), _class_private_method_init(this, _setHover), _class_private_method_init(this, _setActive), _class_private_method_init(this, _hideGuide), _class_private_method_init(this, _onKeyDown), _class_private_method_init(this, _stepOverHidden), _class_private_method_init(this, _registerShortcuts), _class_private_method_init(this, _getFocusableBars), _class_private_method_init(this, _focusBar), _class_private_method_init(this, _unregisterShortcuts), _class_private_method_init(this, _teardown), _class_private_field_init(this, _bars, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _segments, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _separators, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _guide, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _ghost, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _hoveredEdge, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _drag, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _abortDrag, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _frame, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _scrollAncestors, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _appliedStyles, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeDataReplace, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLanguageChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onWheel, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onScroll, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _bars, {}), _class_private_field_set(this, _segments, {}), _class_private_field_set(this, _separators, {}), _class_private_field_set(this, _guide, null), _class_private_field_set(this, _ghost, null), _class_private_field_set(this, _hoveredEdge, null), _class_private_field_set(this, _drag, null), _class_private_field_set(this, _abortDrag, null), _class_private_field_set(this, _frame, null), _class_private_field_set(this, _scrollAncestors, new Set()), _class_private_field_set(this, _appliedStyles, new WeakMap()), _class_private_field_set(this, _onAfterRender, ()=>{
            if (!this.hot.view?._wt) {
                return;
            }
            _class_private_method_get(this, _syncScrollAncestors, syncScrollAncestors).call(this);
            // one measurement per render: a read after a write would force a layout for every bar
            _class_private_field_set(this, _frame, EDGES.some((edge)=>_class_private_method_get(this, _isEdgeAvailable, isEdgeAvailable).call(this, edge)) ? _class_private_method_get(this, _measureFrame, measureFrame).call(this) : null);
            EDGES.forEach((edge)=>_class_private_method_get(this, _syncBar, syncBar).call(this, edge));
            _class_private_field_set(this, _frame, null);
            // one Tab stop for the four bars: F6 is the way to move between them
            EDGES.filter((edge)=>_class_private_field_get(this, _separators)[edge]).forEach((edge, index)=>{
                _class_private_field_get(this, _separators)[edge].tabIndex = index === 0 ? 0 : -1;
            });
            // the stylesheet keeps the resize handles clear of the bars on the axes that have them
            this.hot.rootElement.classList.toggle('ht-freeze-bar-columns', _class_private_method_get(this, _isEdgeAvailable, isEdgeAvailable).call(this, 'start'));
            this.hot.rootElement.classList.toggle('ht-freeze-bar-rows', _class_private_method_get(this, _isEdgeAvailable, isEdgeAvailable).call(this, 'top'));
            // the headers may have changed size under a pointer that did not move, and the pointer events do not fire again
            if (_class_private_field_get(this, _hoveredEdge)) {
                _class_private_method_get(this, _setHover, setHover).call(this, _class_private_field_get(this, _hoveredEdge), true);
            }
        }), _class_private_field_set(this, _onBeforeDataReplace, ()=>{
            (_this = _class_private_field_get(_ref = _this1 = this, _abortDrag)) === null || _this === void 0 ? void 0 : _this.call(_this1);
        }), _class_private_field_set(this, _onAfterLanguageChange, ()=>{
            EDGES.forEach((edge)=>{
                const separator = _class_private_field_get(this, _separators)[edge];
                if (separator && this.hot.getSettings().ariaTags) {
                    separator.setAttribute('aria-label', this.hot.getTranslatedPhrase(_class_private_method_get(this, _getLabelKey, getLabelKey).call(this, edge)));
                }
            });
        }), _class_private_field_set(this, _onWheel, (event)=>{
            const holder = this.hot.view?._wt?.wtTable?.holder;
            if (!holder) {
                return;
            }
            const unit = event.deltaMode === 1 ? 16 : 1;
            // the root clips the axis, so the grid scrolls inside it
            const scrollsY = _class_private_method_get(this, _getClipRange, getClipRange).call(this, 'y') === null && event.deltaY !== 0;
            const scrollsX = _class_private_method_get(this, _getClipRange, getClipRange).call(this, 'x') === null && event.deltaX !== 0;
            if (!scrollsY && !scrollsX) {
                return;
            }
            event.preventDefault();
            if (scrollsY) {
                holder.scrollTop += event.deltaY * unit;
            }
            if (scrollsX) {
                holder.scrollLeft += event.deltaX * unit;
            }
        }), _class_private_field_set(this, _onScroll, ()=>{
            _class_private_method_get(this, _pinDragToEdge, pinDragToEdge).call(this);
            const empty = EDGES.filter((edge)=>_class_private_field_get(this, _bars)[edge]?.classList.contains('ht-freeze-bar--empty'));
            if (empty.length === 0 || !this.hot.view?._wt) {
                return;
            }
            // The handles sit in the root element. When the root clips both axes the grid scrolls inside it, the handles do
            // not move, and `afterRender` has just placed them. Otherwise the page or an ancestor scrolls, and the header
            // corner they belong to moves with it.
            if (!_class_private_method_get(this, _getClipRange, getClipRange).call(this, 'x') && !_class_private_method_get(this, _getClipRange, getClipRange).call(this, 'y')) {
                return;
            }
            const frame = _class_private_method_get(this, _measureFrame, measureFrame).call(this);
            // in window scroll mode the header corner is pinned to the viewport while the root element scrolls away
            empty.forEach((edge)=>_class_private_method_get(this, _positionEmptyHandle, positionEmptyHandle).call(this, _class_private_field_get(this, _bars)[edge], edge, true, frame));
        });
    }
}
function getDrawnCount(edge) {
    const view = this.hot.view;
    const count = {
        top: view.countFixedRowsTop(),
        bottom: view.countFixedRowsBottom(),
        start: view.countFixedColumnsStart(),
        end: view.countFixedColumnsEnd()
    }[edge];
    return Math.max(0, Math.floor(count));
}
function applyCount(edge, requested, source) {
    if (!isEdge(edge) || !_class_private_method_get(this, _isEdgeAvailable, isEdgeAvailable).call(this, edge)) {
        return false;
    }
    const oldCount = this.getFreezeCount(edge);
    const target = Math.floor(requested);
    // Only a count that grows is cut down to what fits. A count the user did not touch stays, even when the grid
    // got smaller since, so a click on a bar or a step down never changes more than it was asked to.
    const grown = Math.max(oldCount, Math.min(target, _class_private_method_get(this, _getMaxCount, getMaxCount).call(this, edge)));
    const newCount = Math.max(0, target > oldCount ? grown : target);
    if (!Number.isFinite(newCount) || newCount === oldCount) {
        return false;
    }
    if (this.hot.runHooks('beforeFreezeChange', edge, newCount, oldCount, source) === false) {
        return false;
    }
    this.runOperation('freeze_change', ()=>{
        const settings = this.hot.getSettings();
        if (edge === 'start') {
            // the shared backing field of `fixedColumnsStart` and the legacy `fixedColumnsLeft`
            settings._fixedColumnsStart = newCount;
        } else {
            settings[({
                top: 'fixedRowsTop',
                bottom: 'fixedRowsBottom',
                end: 'fixedColumnsEnd'
            })[edge]] = newCount;
        }
        // Filters decides which rows `filterFixedRows: false` exempts. A write on the table meta is not an update, so the
        // plugin is told directly instead of through `afterUpdateSettings`.
        if (edge === 'top' || edge === 'bottom') {
            this.hot.getPlugin('filters')?._markPinnedRowsStale();
        }
        // The render runs inside the operation: Filters re-applies the exemption in it, and a change of its trimming map
        // outside the operation would be an undo step of its own.
        this.hot.render();
    });
    this.hot.runHooks('afterFreezeChange', edge, newCount, oldCount, source);
    return true;
}
function isEdgeAvailable(edge) {
    const settings = this.hot.getSettings()[PLUGIN_KEY];
    if (!settings) {
        return false;
    }
    const axisSetting = typeof settings === 'object' ? settings[isColumnEdge(edge) ? 'columns' : 'rows'] : true;
    if (axisSetting === false) {
        return false;
    }
    // A change on the table meta never reaches the conflict registry, so Pagination would stay enabled
    // next to fixed rows, a combination it does not support.
    return isColumnEdge(edge) || !this.hot.getPlugin('pagination')?.enabled;
}
function getTrackSizes(edge, limits = {}) {
    const columns = isColumnEdge(edge);
    const total = columns ? this.hot.countCols() : this.hot.countRows();
    const { maxTracks = total, sizeBudget = Infinity } = limits;
    const sizes = [];
    let used = 0;
    // The walk stops when the tracks are used up or fill the budget: on a grid of a million rows, only the few
    // that can fit in the viewport matter.
    for(let index = 0; index < Math.min(total, maxTracks) && used < sizeBudget; index++){
        const size = _class_private_method_get(this, _getEdgeTrackSize, getEdgeTrackSize).call(this, edge, index);
        sizes.push(size);
        used += size;
    }
    return sizes;
}
function getEdgeTrackSize(edge, indexFromEdge) {
    const columns = isColumnEdge(edge);
    const total = columns ? this.hot.countCols() : this.hot.countRows();
    const visual = growsFromStart(edge) ? indexFromEdge : total - 1 - indexFromEdge;
    return this.hot.view.getFrozenTrackSize(columns, visual, true);
}
function getMaxCount(edge) {
    const columns = isColumnEdge(edge);
    const opposite = {
        start: 'end',
        end: 'start',
        top: 'bottom',
        bottom: 'top'
    }[edge];
    const view = this.hot.view;
    const total = columns ? this.hot.countCols() : this.hot.countRows();
    const viewportSize = view.getFrozenViewportSize(columns);
    const oppositeDrawn = Math.min(_class_private_method_get(this, _getDrawnCount, getDrawnCount).call(this, opposite), total);
    // The band on the other edge takes its room first, so the two bands together never fill the viewport.
    const oppositeBandSize = _class_private_method_get(this, _getTrackSizes, getTrackSizes).call(this, opposite, {
        maxTracks: oppositeDrawn
    }).reduce((sum, size)=>sum + size, 0);
    // The tracks that remain are counted after the CONFIGURED opposite band, as `resolveFittingFrozenCounts` does:
    // a count the bar commits above that is cut by the grid, and the hook would report more than is drawn.
    const oppositeConfigured = Math.min(this.getFreezeCount(opposite), total);
    // tracks past the viewport can not fit, so the walk stops there
    const trackSizes = _class_private_method_get(this, _getTrackSizes, getTrackSizes).call(this, edge, {
        sizeBudget: viewportSize
    });
    const fit = (0, _frozenAreaFit.getMaxFittingFrozenCount)({
        viewportSize,
        trackSizes,
        oppositeBandSize,
        minScrollableSize: _frozenAreaFit.MIN_SCROLLABLE_SIZE
    });
    let max = Math.min(fit, total - oppositeConfigured);
    // the cap can end on a hidden track just before the opposite band, which would freeze nothing more on screen
    while(max > 0 && trackSizes[max - 1] === 0){
        max -= 1;
    }
    return max;
}
function getLabelKey(edge) {
    return ({
        top: _constants.FREEZE_BAR_ROWS_TOP,
        bottom: _constants.FREEZE_BAR_ROWS_BOTTOM,
        start: _constants.FREEZE_BAR_COLUMNS_START,
        end: _constants.FREEZE_BAR_COLUMNS_END
    })[edge];
}
function pinDragToEdge() {
    const drag = _class_private_field_get(this, _drag);
    if (!drag?.started) {
        return;
    }
    const wt = this.hot.view._wt;
    const overlay = isColumnEdge(drag.edge) ? wt.wtOverlays.inlineStartOverlay : wt.wtOverlays.topOverlay;
    if (overlay.mainTableScrollableElement === wt.wtTable.holder) {
        _class_private_method_get(this, _scrollToEdge, scrollToEdge).call(this, drag.edge);
    }
}
function syncBar(edge) {
    const available = _class_private_method_get(this, _isEdgeAvailable, isEdgeAvailable).call(this, edge);
    const count = available ? _class_private_method_get(this, _getDrawnCount, getDrawnCount).call(this, edge) : 0;
    // A bar sits in the overlay that holds the frozen tracks. With nothing frozen there is no overlay to
    // hold it, so the handle of an empty edge sits in the root element, on a header corner.
    const host = available ? _class_private_method_get(this, _getHost, getHost).call(this, edge, count) : null;
    let bar = _class_private_field_get(this, _bars)[edge];
    if (!host) {
        _class_private_method_get(this, _clearHover, clearHover).call(this, edge);
        bar?.remove();
        delete _class_private_field_get(this, _bars)[edge];
        _class_private_method_get(this, _removeSeparator, removeSeparator).call(this, edge);
        _class_private_method_get(this, _syncSegments, syncSegments).call(this, edge, false);
        return;
    }
    if (!bar) {
        bar = _class_private_method_get(this, _createBar, createBar).call(this, edge);
        _class_private_field_get(this, _bars)[edge] = bar;
    }
    if (bar.parentNode !== host) {
        // moving the bar between the overlay and the root element fires no `pointerleave`
        _class_private_method_get(this, _clearHover, clearHover).call(this, edge);
        host.appendChild(bar);
    }
    const empty = count === 0;
    const frame = _class_private_field_get(this, _frame) ?? _class_private_method_get(this, _measureFrame, measureFrame).call(this);
    bar.classList.toggle('ht-freeze-bar--empty', empty);
    _class_private_method_get(this, _positionEmptyHandle, positionEmptyHandle).call(this, bar, edge, empty, frame);
    _class_private_method_get(this, _syncSegments, syncSegments).call(this, edge, !empty);
    _class_private_method_get(this, _syncSeparator, syncSeparator).call(this, edge, count);
}
function removeSeparator(edge) {
    const separator = _class_private_field_get(this, _separators)[edge];
    if (!separator) {
        return;
    }
    if (!this.hot.isDestroyed && (0, _element.getDeepActiveElement)(this.hot.rootDocument) === separator) {
        this.hot.getFocusManager().focusOnHighlightedCell();
    }
    separator.remove();
    delete _class_private_field_get(this, _separators)[edge];
}
function getScale() {
    return {
        x: (0, _utils.getElementScaleFactor)(this.hot.rootElement, 'horizontal'),
        y: (0, _utils.getElementScaleFactor)(this.hot.rootElement, 'vertical')
    };
}
function clearHover(edge) {
    if (_class_private_field_get(this, _hoveredEdge) === edge) {
        _class_private_method_get(this, _setHover, setHover).call(this, edge, false);
    }
}
function syncSeparator(edge, count) {
    let separator = _class_private_field_get(this, _separators)[edge];
    if (!separator) {
        separator = _class_private_method_get(this, _createSeparator, createSeparator).call(this, edge);
        _class_private_field_get(this, _separators)[edge] = separator;
    }
    const parent = this.hot.rootElement.parentNode;
    if (parent && separator.parentNode !== parent) {
        parent.appendChild(separator);
    }
    if (this.hot.getSettings().ariaTags) {
        separator.setAttribute('aria-valuenow', String(count));
    }
}
function updateValueMax(bar, edge) {
    if (this.hot.getSettings().ariaTags) {
        // a count above what fits stays as it is, so the range must include it
        bar.setAttribute('aria-valuemax', String(Math.max(this.getFreezeCount(edge), _class_private_method_get(this, _getMaxCount, getMaxCount).call(this, edge))));
    }
}
function syncSegments(edge, show) {
    const overlays = this.hot.view?._wt?.wtOverlays;
    // keyed by the overlay, so a corner overlay that has no clone does not shift the pieces of the others
    const pieces = _class_private_field_get(this, _segments)[edge] ?? new Map();
    _class_private_field_get(this, _segments)[edge] = pieces;
    if (!show || !overlays) {
        pieces.forEach((piece)=>piece.remove());
        pieces.clear();
        return;
    }
    CORNER_OVERLAYS[edge].forEach((name)=>{
        const root = overlays[name]?.clone?.wtTable?.holder?.parentNode;
        let segment = pieces.get(name);
        if (!root) {
            segment?.remove();
            pieces.delete(name);
            return;
        }
        if (!segment) {
            segment = this.hot.rootDocument.createElement('div');
            segment.className = `ht-freeze-bar ht-freeze-bar--${edge} ht-freeze-bar--segment`;
            segment.setAttribute('aria-hidden', 'true');
            segment.addEventListener('wheel', _class_private_field_get(this, _onWheel), {
                passive: false
            });
            segment.addEventListener('pointerdown', (event)=>_class_private_method_get(this, _onPointerDown, onPointerDown).call(this, edge, event));
            segment.addEventListener('pointerenter', ()=>_class_private_method_get(this, _setHover, setHover).call(this, edge, true));
            segment.addEventListener('pointerleave', ()=>_class_private_method_get(this, _setHover, setHover).call(this, edge, false));
            pieces.set(name, segment);
        }
        if (segment.parentNode !== root) {
            root.appendChild(segment);
        }
    });
}
function getHost(edge, count) {
    return count > 0 ? _class_private_method_get(this, _getOverlayRoot, getOverlayRoot).call(this, edge) : this.hot.rootElement;
}
function positionEmptyHandle(bar, edge, empty, frame) {
    const { rootRect, content } = frame;
    const columns = isColumnEdge(edge);
    const styles = {};
    // A bar is as long as the rendered table, not as the container: a grid whose content is narrower or shorter
    // than its container would otherwise show a bar that reaches past the last column or row. The overlay that holds
    // a bar is as large as the container, so it only needs a limit when the table is smaller.
    if (columns && content.bottom - content.top < rootRect.height) {
        styles.height = `${content.bottom - content.top}px`;
    } else if (!columns && content.right - content.left < rootRect.width) {
        styles.width = `${content.right - content.left}px`;
    }
    bar.classList.remove('ht-freeze-bar--wide');
    if (empty) {
        _class_private_method_get(this, _placeEmptyHandle, placeEmptyHandle).call(this, bar, edge, frame, styles);
    }
    _class_private_method_get(this, _applyStyles, applyStyles).call(this, bar, styles);
}
function placeEmptyHandle(bar, edge, frame, styles) {
    const view = this.hot.view;
    const rtl = this.hot.isRtl();
    const { rootRect, rendered } = frame;
    const columns = isColumnEdge(edge);
    const rowHeaderWidth = Math.max(view.getRowHeaderWidth(), MIN_HANDLE_LENGTH);
    const columnHeaderHeight = Math.max(view.getColumnHeaderHeight(), MIN_HANDLE_LENGTH);
    const wide = edge === 'start' || edge === 'top';
    const scale = _class_private_method_get(this, _getScale, getScale).call(this);
    const fromLeft = (rendered.left - rootRect.left) / scale.x;
    const fromRight = (rootRect.right - rendered.right) / scale.x;
    const fromTop = (rendered.top - rootRect.top) / scale.y;
    const fromBottom = (rootRect.bottom - rendered.bottom) / scale.y;
    // The column and row resizers sit on the last column and row of the headers. A handle on the end or bottom edge
    // would lie on top of them and take the grab, so it keeps its distance from the edge when they are there.
    const clearance = (columns ? this.hot.getPlugin('manualColumnResize') : this.hot.getPlugin('manualRowResize'))?.enabled ? RESIZER_CLEARANCE : 0;
    bar.classList.toggle('ht-freeze-bar--wide', wide);
    styles['--ht-freeze-bar-corner'] = `${columns ? columnHeaderHeight : rowHeaderWidth}px`;
    styles.left = 'auto';
    styles.right = 'auto';
    styles.top = 'auto';
    styles.bottom = 'auto';
    if (columns) {
        styles.top = `${fromTop}px`;
        styles.height = `${wide ? (rendered.bottom - rendered.top) / scale.y : columnHeaderHeight}px`;
    } else {
        styles.width = `${wide ? (rendered.right - rendered.left) / scale.x : rowHeaderWidth}px`;
    }
    if (edge === 'start') {
        // on the line between the row headers and the first column, inside the corner;
        // `max()` keeps the handle inside the root element when there are no row headers
        styles[rtl ? 'right' : 'left'] = `max(0px, calc(${(rtl ? fromRight : fromLeft) + view.getRowHeaderWidth()}px - var(--ht-sizing-size-1)))`;
    } else if (edge === 'end') {
        // inside the end edge of the rendered area, not past it
        styles.left = rtl ? `${fromLeft + clearance}px` : `calc(${(rendered.right - rootRect.left) / scale.x - clearance}px - var(--ht-sizing-size-1))`;
    } else if (edge === 'top') {
        // on the line between the column headers and the first row, inside the corner
        styles.top = `max(0px, calc(${fromTop + view.getColumnHeaderHeight()}px - var(--ht-sizing-size-1)))`;
        styles[rtl ? 'right' : 'left'] = `${rtl ? fromRight : fromLeft}px`;
    } else {
        // on the bottom edge of the rendered area, over the row headers
        styles.bottom = `${fromBottom + clearance}px`;
        styles[rtl ? 'right' : 'left'] = `${rtl ? fromRight : fromLeft}px`;
    }
}
function applyStyles(bar, styles) {
    const applied = _class_private_field_get(this, _appliedStyles).get(bar) ?? {};
    Object.keys({
        ...applied,
        ...styles
    }).forEach((name)=>{
        const next = styles[name] ?? '';
        if ((applied[name] ?? '') !== next) {
            bar.style.setProperty(name.startsWith('--') ? name : name.replace(/[A-Z]/g, (c)=>`-${c.toLowerCase()}`), next);
        }
    });
    _class_private_field_get(this, _appliedStyles).set(bar, styles);
}
function getScrollbarSize(vertical) {
    const holder = this.hot.view._wt.wtTable.holder;
    return vertical ? holder.offsetWidth - holder.clientWidth : holder.offsetHeight - holder.clientHeight;
}
function getOverlayRoot(edge) {
    const overlays = this.hot.view._wt.wtOverlays;
    const overlay = {
        start: overlays.inlineStartOverlay,
        top: overlays.topOverlay,
        end: overlays.inlineEndOverlay,
        bottom: overlays.bottomOverlay
    }[edge];
    return overlay?.clone?.wtTable?.holder?.parentNode ?? null;
}
function createBar(edge) {
    const bar = this.hot.rootDocument.createElement('div');
    bar.className = `ht-freeze-bar ht-freeze-bar--${edge}`;
    // the bar only draws and takes the pointer, the separator next to the grid is what assistive technology meets
    bar.setAttribute('aria-hidden', 'true');
    bar.addEventListener('pointerdown', (event)=>_class_private_method_get(this, _onPointerDown, onPointerDown).call(this, edge, event));
    bar.addEventListener('wheel', _class_private_field_get(this, _onWheel), {
        passive: false
    });
    bar.addEventListener('pointerenter', ()=>_class_private_method_get(this, _setHover, setHover).call(this, edge, true));
    bar.addEventListener('pointerleave', ()=>_class_private_method_get(this, _setHover, setHover).call(this, edge, false));
    return bar;
}
function createSeparator(edge) {
    const separator = this.hot.rootDocument.createElement('div');
    const columns = isColumnEdge(edge);
    separator.className = 'ht-freeze-bar-separator';
    separator.setAttribute('data-ht-freeze-separator', edge);
    separator.tabIndex = 0;
    separator.style.cssText = 'position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; ' + 'overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;';
    if (this.hot.getSettings().ariaTags) {
        (0, _element.setAttribute)(separator, [
            [
                'role',
                'separator'
            ],
            [
                'aria-orientation',
                columns ? 'vertical' : 'horizontal'
            ],
            [
                'aria-valuemin',
                0
            ],
            (0, _a11y.A11Y_LABEL)(this.hot.getTranslatedPhrase(_class_private_method_get(this, _getLabelKey, getLabelKey).call(this, edge)))
        ]);
    }
    separator.addEventListener('focus', ()=>{
        _class_private_method_get(this, _updateValueMax, updateValueMax).call(this, separator, edge);
        // the ring is shown for the keyboard only, as `:focus-visible` is
        _class_private_field_get(this, _bars)[edge]?.classList.toggle('ht-freeze-bar--focused', separator.matches(':focus-visible'));
    });
    separator.addEventListener('blur', ()=>_class_private_field_get(this, _bars)[edge]?.classList.remove('ht-freeze-bar--focused'));
    separator.addEventListener('keydown', (event)=>_class_private_method_get(this, _onKeyDown, onKeyDown).call(this, edge, event));
    // the keys are stopped, and so are the clipboard events they start: a cut or a paste must not reach the grid
    separator.addEventListener('cut', (event)=>event.stopPropagation());
    separator.addEventListener('paste', (event)=>event.stopPropagation());
    return separator;
}
function onPointerDown(edge, event) {
    if (event.button !== 0 || !event.isPrimary || _class_private_field_get(this, _drag)) {
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    // The press does not reach the grid (`preventDefault()` also drops the compatibility `mousedown`), so an open
    // editor is saved here, the way a press outside the grid saves it. Otherwise the focus would move to the bar and
    // `Escape` would cancel what was typed.
    this.hot.getActiveEditor()?.finishEditing(false);
    const doc = this.hot.rootDocument;
    const columns = isColumnEdge(edge);
    const { pointerId, clientX: startX, clientY: startY } = event;
    // what the drag works from, measured when the pointer first moves (see `begin`)
    let session = null;
    const startCount = _class_private_method_get(this, _getDrawnCount, getDrawnCount).call(this, edge);
    _class_private_field_set(this, _drag, {
        edge,
        count: startCount,
        startCount,
        started: false
    });
    _class_private_method_get(this, _setActive, setActive).call(this, edge, true);
    const separator = _class_private_field_get(this, _separators)[edge];
    if (separator) {
        _class_private_method_get(this, _updateValueMax, updateValueMax).call(this, separator, edge);
        // the keyboard goes on from the bar that was pressed; the page is not scrolled to bring the separator into view
        separator.focus({
            preventScroll: true
        });
        // a press is not the keyboard, so no ring, whatever the last key was
        _class_private_field_get(this, _bars)[edge]?.classList.remove('ht-freeze-bar--focused');
    }
    try {
        // keeps the touch and pen stream on the bar when the finger leaves it; it throws for a pointer that is not
        // active, such as the synthetic one of a test tool, and the drag then goes on without it
        event.currentTarget?.setPointerCapture?.(pointerId);
    } catch  {
    // no capture, the document listeners below still receive the pointer
    }
    // The rows or columns that get frozen are the first (or last) ones, so they must be in view for the guide to
    // show what the drag will freeze. The grid scrolls to that edge when the pointer starts to move, not when it
    // is pressed: a click that only focuses the bar, or a drag cancelled at once, leaves the grid where it was.
    const begin = ()=>{
        // the drag shows its own indicators, and the bar goes back to its plain color until it is released
        _class_private_method_get(this, _setHover, setHover).call(this, edge, false);
        _class_private_method_get(this, _scrollToEdge, scrollToEdge).call(this, edge);
        _class_private_field_get(this, _drag).started = true;
        const rootRect = this.hot.rootElement.getBoundingClientRect();
        // A count above what fits keeps its room, so a wobble of the pointer cannot lower a count the user did not touch.
        const maxCount = Math.max(_class_private_method_get(this, _getMaxCount, getMaxCount).call(this, edge), _class_private_method_get(this, _getDrawnCount, getDrawnCount).call(this, edge));
        session = {
            scale: (0, _utils.getElementScaleFactor)(this.hot.rootElement, columns ? 'horizontal' : 'vertical'),
            rootRect,
            visibleRect: _class_private_method_get(this, _measureFrame, measureFrame).call(this, rootRect).rendered,
            maxCount,
            trackSizes: _class_private_method_get(this, _getTrackSizes, getTrackSizes).call(this, edge, {
                maxTracks: maxCount
            }),
            // the pointer distance is measured from the edge of the data area, past the headers
            headerSize: _class_private_method_get(this, _getBandOrigin, getBandOrigin).call(this, edge),
            fromLeft: columns && growsFromStart(edge) !== this.hot.isRtl()
        };
    };
    const onMove = (moveEvent)=>{
        if (moveEvent.pointerId !== pointerId) {
            return;
        }
        if (!session) {
            if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) < DRAG_THRESHOLD) {
                return;
            }
            begin();
        }
        const { scale, rootRect, visibleRect, maxCount, trackSizes, headerSize, fromLeft } = session;
        const pointer = _class_private_method_get(this, _getPointerOffset, getPointerOffset).call(this, moveEvent, visibleRect, edge, fromLeft);
        const distance = (0, _utils.normalizeVisualDelta)(pointer, scale) - headerSize;
        _class_private_field_get(this, _drag).count = (0, _snapResolver.resolveFreezeCount)({
            distance,
            trackSizes,
            maxCount
        });
        _class_private_method_get(this, _showGuide, showGuide).call(this, edge, {
            trackSizes,
            count: _class_private_field_get(this, _drag).count,
            pointer: (0, _utils.normalizeVisualDelta)(pointer, scale),
            headerSize,
            rootRect,
            visibleRect
        });
    };
    const finish = (commit)=>{
        const drag = _class_private_field_get(this, _drag);
        doc.removeEventListener('pointermove', onMove);
        doc.removeEventListener('pointerup', onUp);
        doc.removeEventListener('pointercancel', onCancel);
        doc.removeEventListener('keydown', onKey, true);
        _class_private_method_get(this, _hideGuide, hideGuide).call(this);
        _class_private_method_get(this, _setActive, setActive).call(this, edge, false);
        _class_private_field_set(this, _drag, null);
        _class_private_field_set(this, _abortDrag, null);
        // a release that never passed the threshold is a click, and writes nothing (the count may have changed since
        // the press, by an undo for example). A gesture that ends where it began changes nothing either, so it must not
        // replace a configured count the grid draws fewer tracks of.
        if (commit && drag && session && drag.count !== drag.startCount) {
            _class_private_method_get(this, _applyCount, applyCount).call(this, edge, drag.count, 'drag');
        }
    };
    const onUp = (upEvent)=>{
        if (upEvent.pointerId === pointerId) {
            finish(true);
        }
    };
    const onCancel = (cancelEvent)=>{
        // the browser took the gesture over, so nothing is stored
        if (cancelEvent.pointerId === pointerId) {
            finish(false);
        }
    };
    const onKey = (keyEvent)=>{
        if (keyEvent.key === 'Escape') {
            keyEvent.stopPropagation();
            finish(false);
        }
    };
    doc.addEventListener('pointermove', onMove);
    doc.addEventListener('pointerup', onUp);
    doc.addEventListener('pointercancel', onCancel);
    doc.addEventListener('keydown', onKey, true);
    _class_private_field_set(this, _abortDrag, ()=>finish(false));
}
function scrollToEdge(edge) {
    const columns = isColumnEdge(edge);
    const total = columns ? this.hot.countCols() : this.hot.countRows();
    const opposite = {
        start: 'end',
        end: 'start',
        top: 'bottom',
        bottom: 'top'
    }[edge];
    const frozenHere = _class_private_method_get(this, _getDrawnCount, getDrawnCount).call(this, edge);
    // every track is frozen, so nothing scrolls
    if (total <= frozenHere + _class_private_method_get(this, _getDrawnCount, getDrawnCount).call(this, opposite)) {
        return;
    }
    const toStart = growsFromStart(edge);
    const index = toStart ? frozenHere : total - 1 - frozenHere;
    if (columns) {
        this.hot.scrollViewportTo({
            col: index,
            horizontalSnap: toStart ? 'start' : 'end'
        });
    } else {
        this.hot.scrollViewportTo({
            row: index,
            verticalSnap: toStart ? 'top' : 'bottom'
        });
    }
}
function getPointerOffset(event, visible, edge, fromLeft) {
    if (!isColumnEdge(edge)) {
        return growsFromStart(edge) ? event.clientY - visible.top : visible.bottom - event.clientY;
    }
    return fromLeft ? event.clientX - visible.left : visible.right - event.clientX;
}
function measureFrame(rootRect = this.hot.rootElement.getBoundingClientRect()) {
    const content = _class_private_method_get(this, _getContentRect, getContentRect).call(this, rootRect);
    const rtl = this.hot.isRtl();
    const scrollbarX = _class_private_method_get(this, _getScrollbarSize, getScrollbarSize).call(this, true);
    const scrollbarY = _class_private_method_get(this, _getScrollbarSize, getScrollbarSize).call(this, false);
    // An axis the root element does not clip is scrolled by the page or by an ancestor, and the overlays stick to
    // that scroller, so the part of the root in view is cut down to it.
    const clipX = _class_private_method_get(this, _getClipRange, getClipRange).call(this, 'x');
    const clipY = _class_private_method_get(this, _getClipRange, getClipRange).call(this, 'y');
    const viewport = {
        left: (clipX ? Math.max(rootRect.left, clipX[0]) : rootRect.left) + (rtl ? scrollbarX : 0),
        right: (clipX ? Math.min(rootRect.right, clipX[1]) : rootRect.right) - (rtl ? 0 : scrollbarX),
        top: clipY ? Math.max(rootRect.top, clipY[0]) : rootRect.top,
        bottom: (clipY ? Math.min(rootRect.bottom, clipY[1]) : rootRect.bottom) - scrollbarY
    };
    return {
        rootRect,
        viewport,
        content,
        rendered: {
            left: Math.max(viewport.left, content.left),
            right: Math.min(viewport.right, content.right),
            top: Math.max(viewport.top, content.top),
            bottom: Math.min(viewport.bottom, content.bottom)
        }
    };
}
function getClipRange(axis) {
    const { rootElement, rootWindow } = this.hot;
    const overflow = rootWindow.getComputedStyle(rootElement)[axis === 'x' ? 'overflowX' : 'overflowY'];
    if (overflow !== 'visible') {
        return null;
    }
    const container = (0, _element.getTrimmingContainer)(rootElement, axis);
    if (container === rootWindow) {
        const viewportElement = rootWindow.document.documentElement;
        return axis === 'x' ? [
            0,
            viewportElement.clientWidth
        ] : [
            0,
            viewportElement.clientHeight
        ];
    }
    const rect = container.getBoundingClientRect();
    const element = container;
    return axis === 'x' ? [
        rect.left + element.clientLeft,
        rect.left + element.clientLeft + element.clientWidth
    ] : [
        rect.top + element.clientTop,
        rect.top + element.clientTop + element.clientHeight
    ];
}
function syncScrollAncestors() {
    const { rootElement, rootWindow } = this.hot;
    const found = new Set();
    [
        'x',
        'y'
    ].forEach((axis)=>{
        const container = _class_private_method_get(this, _getClipRange, getClipRange).call(this, axis) ? (0, _element.getTrimmingContainer)(rootElement, axis) : null;
        if (container && container !== rootWindow) {
            found.add(container);
        }
    });
    _class_private_field_get(this, _scrollAncestors).forEach((element)=>{
        if (!found.has(element)) {
            element.removeEventListener('scroll', _class_private_field_get(this, _onScroll));
            _class_private_field_get(this, _scrollAncestors).delete(element);
        }
    });
    found.forEach((element)=>{
        if (!_class_private_field_get(this, _scrollAncestors).has(element)) {
            element.addEventListener('scroll', _class_private_field_get(this, _onScroll), {
                passive: true
            });
            _class_private_field_get(this, _scrollAncestors).add(element);
        }
    });
}
function getContentRect(rootRect) {
    const { view } = this.hot;
    const holder = view._wt.wtTable.holder;
    const width = view.getTotalTableWidth();
    const top = rootRect.top - holder.scrollTop;
    // in RTL the content starts at the right edge and a scrolled holder has a negative `scrollLeft`
    if (this.hot.isRtl()) {
        const right = rootRect.right - holder.scrollLeft;
        return {
            left: right - width,
            right,
            top,
            bottom: top + view.getTotalTableHeight()
        };
    }
    const left = rootRect.left - holder.scrollLeft;
    return {
        left,
        right: left + width,
        top,
        bottom: top + view.getTotalTableHeight()
    };
}
function getBandOrigin(edge) {
    const view = this.hot.view;
    return ({
        start: view.getRowHeaderWidth(),
        top: view.getColumnHeaderHeight(),
        end: 0,
        bottom: 0
    })[edge];
}
function showGuide(edge, drag) {
    const { trackSizes, count, pointer, headerSize, rootRect, visibleRect } = drag;
    const offset = headerSize + trackSizes.slice(0, count).reduce((sum, size)=>sum + size, 0);
    const length = isColumnEdge(edge) ? visibleRect.right - visibleRect.left : visibleRect.bottom - visibleRect.top;
    _class_private_field_set(this, _guide, _class_private_method_get(this, _placeIndicator, placeIndicator).call(this, _class_private_field_get(this, _guide), 'ht-freeze-bar-guide', edge, rootRect, visibleRect, offset));
    // the pointer is kept inside the tracks, so the shadow never lies over the headers before them
    _class_private_field_set(this, _ghost, _class_private_method_get(this, _placeIndicator, placeIndicator).call(this, _class_private_field_get(this, _ghost), 'ht-freeze-bar-ghost', edge, rootRect, visibleRect, Math.min(Math.max(pointer, headerSize), length)));
}
function placeIndicator(element, className, edge, rootRect, visibleRect, position) {
    const columns = isColumnEdge(edge);
    const view = this.hot.view;
    const indicator = element ?? this.hot.rootDocument.createElement('div');
    if (!element) {
        indicator.className = `${className} ${className}--${columns ? 'columns' : 'rows'}`;
        this.hot.rootElement.appendChild(indicator);
    }
    const style = indicator.style;
    const headerStrip = columns ? view.getColumnHeaderHeight() : view.getRowHeaderWidth();
    // the offset is measured from the visible edge, the indicator is placed from the root element's edge
    const scale = _class_private_method_get(this, _getScale, getScale).call(this);
    const shift = {
        left: (visibleRect.left - rootRect.left) / scale.x,
        right: (rootRect.right - visibleRect.right) / scale.x,
        top: (visibleRect.top - rootRect.top) / scale.y,
        bottom: (rootRect.bottom - visibleRect.bottom) / scale.y
    };
    let along;
    let across;
    if (columns) {
        along = growsFromStart(edge) !== this.hot.isRtl() ? 'left' : 'right';
        across = 'top';
    } else {
        along = growsFromStart(edge) ? 'top' : 'bottom';
        across = this.hot.isRtl() ? 'right' : 'left';
    }
    const thickness = columns ? 'width' : 'height';
    const crossSize = columns ? 'height' : 'width';
    style.position = 'absolute';
    style.pointerEvents = 'none';
    style.left = 'auto';
    style.right = 'auto';
    style.top = 'auto';
    style.bottom = 'auto';
    style.margin = '0';
    style[along] = `${position + shift[along]}px`;
    style[across] = `${shift[across]}px`;
    style.setProperty('--ht-freeze-bar-header', `${headerStrip}px`);
    style[thickness] = 'var(--ht-sizing-size-1)';
    // centered on the position
    style[`margin${along[0].toUpperCase()}${along.slice(1)}`] = 'calc(var(--ht-sizing-size-1) / -2)';
    style[crossSize] = `${columns ? (visibleRect.bottom - visibleRect.top) / scale.y : (visibleRect.right - visibleRect.left) / scale.x}px`;
    return indicator;
}
function setHover(edge, hovered) {
    const pieces = [
        _class_private_field_get(this, _bars)[edge],
        ..._class_private_field_get(this, _segments)[edge]?.values() ?? []
    ].filter((piece)=>!!piece);
    _class_private_field_set(this, _hoveredEdge, hovered ? edge : null);
    if (!hovered || _class_private_field_get(this, _drag)) {
        pieces.forEach((piece)=>piece.classList.remove('ht-freeze-bar--hover'));
        return;
    }
    const columns = isColumnEdge(edge);
    const view = this.hot.view;
    const visible = _class_private_method_get(this, _measureFrame, measureFrame).call(this, this.hot.rootElement.getBoundingClientRect()).rendered;
    const scale = _class_private_method_get(this, _getScale, getScale).call(this);
    const rtl = this.hot.isRtl();
    const rowHeaderWidth = view.getRowHeaderWidth();
    const columnHeaderHeight = view.getColumnHeaderHeight();
    pieces.forEach((piece)=>{
        const rect = piece.getBoundingClientRect();
        // The header strip the bar crosses (the column headers for a column bar, the row headers for a row bar), in
        // the coordinates of the piece: the distance to its edge is scaled, the size of the headers is not.
        let from;
        let to;
        if (columns) {
            from = (visible.top - rect.top) / scale.y;
            to = from + columnHeaderHeight;
        } else if (rtl) {
            to = (visible.right - rect.left) / scale.x;
            from = to - rowHeaderWidth;
        } else {
            from = (visible.left - rect.left) / scale.x;
            to = from + rowHeaderWidth;
        }
        piece.style.setProperty('--ht-freeze-bar-header-from', `${from}px`);
        piece.style.setProperty('--ht-freeze-bar-header-to', `${to}px`);
        piece.classList.add('ht-freeze-bar--hover');
    });
}
function setActive(edge, active) {
    [
        _class_private_field_get(this, _bars)[edge],
        ..._class_private_field_get(this, _segments)[edge]?.values() ?? []
    ].forEach((piece)=>{
        piece?.classList.toggle('ht-freeze-bar--active', active);
    });
    this.hot.rootElement.classList.toggle('ht-freeze-bar-dragging', active);
}
function hideGuide() {
    _class_private_field_get(this, _guide)?.remove();
    _class_private_field_get(this, _ghost)?.remove();
    _class_private_field_set(this, _guide, null);
    _class_private_field_set(this, _ghost, null);
}
function onKeyDown(edge, event) {
    // Escape gives the focus back to the grid and goes on to the page, so a modal around the grid still closes on it
    if (event.key === 'Escape') {
        // a bar reached with Tab has an unknown focus source, so the grid does not listen yet
        this.hot.listen();
        this.hot.getFocusManager().focusOnHighlightedCell();
        return;
    }
    // Undo and redo go through: they put the frozen counts back, and a bar that holds the focus must not take them away.
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && !event.altKey && (key === 'z' || key === 'y')) {
        return;
    }
    // The grid keeps listening while a bar has the focus, so a key the bar does not use must not reach it: Delete
    // would clear the selected cell, and Enter or a letter would open its editor. Chords are stopped too, because
    // `Ctrl+X` or `Ctrl+Enter` would reach a grid shortcut that writes to the selected cell. Nothing calls
    // `preventDefault`, so Tab and the browser's own chords keep their default.
    event.stopPropagation();
    if (event.key === 'F6') {
        event.preventDefault();
        _class_private_method_get(this, _focusBar, focusBar).call(this, event.shiftKey ? -1 : 1);
        return;
    }
    if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
    }
    const columns = isColumnEdge(edge);
    // The bar of a start or top band grows towards the end of the grid. The bar of an end or bottom band
    // grows towards the start, so its arrows point the other way. In RTL the horizontal arrows swap again.
    const rtl = columns && this.hot.isRtl();
    const forwardKey = columns ? 'ArrowRight' : 'ArrowDown';
    const backwardKey = columns ? 'ArrowLeft' : 'ArrowUp';
    const forward = growsFromStart(edge) ? forwardKey : backwardKey;
    const backward = growsFromStart(edge) ? backwardKey : forwardKey;
    const current = _class_private_method_get(this, _getDrawnCount, getDrawnCount).call(this, edge);
    const flip = columns && rtl ? -1 : 1;
    let target = null;
    if (event.key === forward) {
        target = current + flip;
    } else if (event.key === backward) {
        target = current - flip;
    } else if (event.key === 'Home') {
        target = 0;
    } else if (event.key === 'End') {
        // as many as fit, but never fewer than there are
        target = Math.max(current, _class_private_method_get(this, _getMaxCount, getMaxCount).call(this, edge));
    }
    if (target === null) {
        return;
    }
    event.preventDefault();
    // hidden tracks have no size, so a step over them would change nothing visible
    const steppedOverHidden = _class_private_method_get(this, _stepOverHidden, stepOverHidden).call(this, edge, current, target);
    // A grow is cut down to what fits, as `End` is. Without it a step from the drawn count would ask for one more
    // track that does not fit, and below a larger configured count that reads as a shrink.
    const stepped = steppedOverHidden > current ? Math.min(steppedOverHidden, Math.max(_class_private_method_get(this, _getMaxCount, getMaxCount).call(this, edge), current)) : steppedOverHidden;
    // a step that lands on the drawn count (`End` when the band already fills the viewport, a grow that cannot
    // fit) changes nothing visible, so it must not replace a configured count that is larger than what is drawn
    if (stepped !== current) {
        _class_private_method_get(this, _applyCount, applyCount).call(this, edge, stepped, 'keyboard');
    }
}
function stepOverHidden(edge, current, target) {
    const total = isColumnEdge(edge) ? this.hot.countCols() : this.hot.countRows();
    const step = Math.sign(target - current);
    // no change was asked for, so nothing is moved or cut down
    if (step === 0) {
        return current;
    }
    // A step up stops at the last track and never lowers the count, even when the count is above the number of
    // tracks (the data is still loading). A step down is one step from where the count is.
    let next = step > 0 ? Math.min(target, total) : target;
    // A step changes what is on screen only when the track it freezes (up) or unfreezes (down) is shown. Going up
    // that is the track before the new count, going down it is the track at the new count.
    const changedTrack = ()=>step > 0 ? next - 1 : next;
    while(changedTrack() >= 0 && changedTrack() < total && _class_private_method_get(this, _getEdgeTrackSize, getEdgeTrackSize).call(this, edge, changedTrack()) === 0){
        next += step;
    }
    return step > 0 ? Math.max(current, Math.min(next, total)) : Math.max(0, next);
}
function registerShortcuts() {
    const context = this.hot.getShortcutManager().getContext('grid');
    // F6 only claims the key when there is a bar to focus, so it stays the browser's key otherwise
    const options = {
        runOnlyIf: ()=>this.enabled && _class_private_method_get(this, _getFocusableBars, getFocusableBars).call(this).length > 0,
        group: SHORTCUTS_GROUP
    };
    context?.addShortcut({
        keys: [
            [
                'F6'
            ]
        ],
        callback: ()=>_class_private_method_get(this, _focusBar, focusBar).call(this, 1),
        ...options
    });
    context?.addShortcut({
        keys: [
            [
                'Shift',
                'F6'
            ]
        ],
        callback: ()=>_class_private_method_get(this, _focusBar, focusBar).call(this, -1),
        ...options
    });
}
function getFocusableBars() {
    return EDGES.map((edge)=>_class_private_field_get(this, _separators)[edge]).filter((separator)=>!!separator?.isConnected);
}
function focusBar(direction) {
    const bars = _class_private_method_get(this, _getFocusableBars, getFocusableBars).call(this);
    if (bars.length === 0) {
        return false;
    }
    const current = bars.indexOf((0, _element.getDeepActiveElement)(this.hot.rootDocument));
    const fallback = direction === 1 ? 0 : bars.length - 1;
    const next = current === -1 ? fallback : (current + direction + bars.length) % bars.length;
    // the separator is a hidden node next to the grid, so the page must not scroll to it
    bars[next].focus({
        preventScroll: true
    });
    return true;
}
function unregisterShortcuts() {
    this.hot.getShortcutManager().getContext('grid')?.removeShortcutsByGroup(SHORTCUTS_GROUP);
}
function teardown() {
    var _this, _this1, _ref;
    (_this = _class_private_field_get(_ref = _this1 = this, _abortDrag)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    _class_private_method_get(this, _hideGuide, hideGuide).call(this);
    _class_private_field_set(this, _drag, null);
    _class_private_field_set(this, _hoveredEdge, null);
    Object.values(_class_private_field_get(this, _bars)).forEach((bar)=>bar?.remove());
    EDGES.forEach((edge)=>_class_private_method_get(this, _removeSeparator, removeSeparator).call(this, edge));
    Object.values(_class_private_field_get(this, _segments)).forEach((pieces)=>pieces?.forEach((piece)=>piece.remove()));
    _class_private_field_get(this, _scrollAncestors).forEach((element)=>element.removeEventListener('scroll', _class_private_field_get(this, _onScroll)));
    _class_private_field_get(this, _scrollAncestors).clear();
    _class_private_field_set(this, _bars, {});
    _class_private_field_set(this, _separators, {});
    _class_private_field_set(this, _segments, {});
    this.hot.rootElement?.classList.remove('ht-freeze-bar-columns', 'ht-freeze-bar-rows');
}
