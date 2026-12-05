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
    get NestedRows () {
        return NestedRows;
    },
    get PLUGIN_KEY () {
        return PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return PLUGIN_PRIORITY;
    }
});
const _base = require("../base");
const _dataManager = /*#__PURE__*/ _interop_require_wildcard(require("./data/dataManager"));
const _collapsing = /*#__PURE__*/ _interop_require_default(require("./ui/collapsing"));
const _headers = /*#__PURE__*/ _interop_require_default(require("./ui/headers"));
const _contextMenu = /*#__PURE__*/ _interop_require_default(require("./ui/contextMenu"));
const _isValidDataSource = require("./utils/isValidDataSource");
const _console = require("../../helpers/console");
const _object = require("../../helpers/object");
const _contexts = require("../../shortcuts/contexts");
const _rowMoveController = /*#__PURE__*/ _interop_require_default(require("./utils/rowMoveController"));
const _a11yAnnouncer = require("../../utils/a11yAnnouncer");
const _guards = require("../../shortcuts/guards");
const _constants = require("../../i18n/constants");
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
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
const PLUGIN_KEY = 'nestedRows';
const PLUGIN_PRIORITY = 300;
const SHORTCUTS_GROUP = PLUGIN_KEY;
/**
 * The source the fill handle inserts its rows with (`Autofill#addRow()`).
 */ const AUTOFILL_INSERT_SOURCE = 'Autofill.fill';
/**
 * Error message for the wrong data type error.
 */ const WRONG_DATA_TYPE_ERROR = 'The Nested Rows plugin requires an Array of Objects as a dataset to be' + ' provided. The plugin has been disabled.';
/**
 * Tells whether a value is a state `NestedRows#captureState()` recorded.
 *
 * @param {*} value The value to test.
 * @returns {boolean}
 */ function isCollapsedParentsState(value) {
    return typeof value === 'object' && value !== null && 'collapsedRows' in value && Array.isArray(value.collapsedRows);
}
var /**
   * Allows skipping the render cycle if set as `true`.
   *
   * @type {boolean}
   */ _skipRender = /*#__PURE__*/ new WeakMap(), /**
   * Allows skipping the internal Core methods call if set as `true`.
   *
   * @type {boolean}
   */ _skipCoreAPIModifiers = /*#__PURE__*/ new WeakMap(), /**
   * Tree paths of the parents that were collapsed when `updateData()` started, kept only until the
   * new structure is cached and they can be collapsed again.
   *
   * @type {number[][]}
   */ _collapsedParentPaths = /*#__PURE__*/ new WeakMap(), /**
   * Tree paths held by a stash that an outer operation left open when `updateData()` started.
   * `null` means there was no open stash.
   *
   * @type {number[][]|null}
   */ _stashedParentPaths = /*#__PURE__*/ new WeakMap(), /**
   * `true` while `updatePlugin()` tears the plugin down only to build it again. The treegrid row
   * attributes stay on the rows then: the next draw writes only the values that changed, so a
   * rebuild of an unchanged tree - every re-render in React - touches none of them.
   *
   * @type {boolean}
   */ _isRebuilding = /*#__PURE__*/ new WeakMap(), /**
   * The row an insert through the Core API was anchored on, recorded in `beforeCreateRow` and consumed
   * by the `beforeDataSplice` call that follows it. See `#onBeforeCreateRow`.
   *
   * @type {RowObject|null}
   */ _insertAnchor = /*#__PURE__*/ new WeakMap(), /**
   * `true` from an enable held back until the `loadData()` that brings the plugin its data. Core's
   * `_applySettingsAndData()` (the sheets bar on a sheet switch) applies the settings while the grid
   * still holds the previous dataset, and an enable then takes its data from the load that follows,
   * through `#onBeforeLoadData`, instead of validating the previous dataset, which is not nested and
   * would turn the plugin off.
   *
   * @type {boolean}
   */ _awaitsDataLoad = /*#__PURE__*/ new WeakMap(), /**
   * `true` while the plugin is off because the data it was given is not an array of objects. The user's
   * `nestedRows` setting is left as it was, and the next `loadData()` or `updateData()` with an array of
   * objects, or an `updateSettings()` call that carries `nestedRows`, turns the plugin back on.
   *
   * @type {boolean}
   */ _waitsForObjectData = /*#__PURE__*/ new WeakMap(), /**
   * The body of `expandToLevel()`, run inside its operation.
   *
   * @param {number} level The deepest level whose parents stay expanded.
   */ _expandToLevel = /*#__PURE__*/ new WeakSet(), /**
   * Calls back for every editable cell, in a column range, of the rows hidden under a collapsed
   * parent that is visible at or above `endRow`. A parent collapsed inside a collapsed parent is not
   * visible, and its rows are reached through the outer parent's subtree, so no row is visited twice.
   *
   * @param {number} endRow The last visual row to look under.
   * @param {number} startColumn The first visual column.
   * @param {number} endColumn The last visual column.
   * @param {Function} callback Receives the cell. Returning `false` stops the walk.
   */ _eachCollapsedRowCell = /*#__PURE__*/ new WeakSet(), /**
   * Calls back for every editable cell of one physical row in a column range. The cell meta is read
   * by physical coordinates: the row is trimmed, so a visual read would resolve to another row.
   *
   * @param {number} physicalRow The physical row index.
   * @param {number} startColumn The first visual column.
   * @param {number} endColumn The last visual column.
   * @param {Function} callback Receives the cell. Returning `false` stops the walk.
   * @returns {boolean} `false` when the callback stopped the walk.
   */ _eachEditableCellInRow = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a row is trimmed by a map other than this plugin's own, which is how TrimRows
   * keeps a row out of the grid.
   *
   * @param {number} physicalRow The physical row index.
   * @returns {boolean}
   */ _isTrimmedByAnotherMap = /*#__PURE__*/ new WeakSet(), /**
   * Walks the nested structure depth-first and calls back for every row that has children.
   *
   * @param {Array} nodes Row objects to walk.
   * @param {Function} callback Receives the physical row index and the nesting level.
   * @param {number} [level=0] The nesting level of `nodes`.
   */ _eachParent = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the plugin can act on the grid right now.
   *
   * `disablePlugin()` unregisters the `nestedRows` index map but leaves `collapsingUI` and
   * `collapsedRowsMap` in place, so a write to the map afterwards is silently dropped. Without this
   * check the public methods would report a state change that never reached the grid.
   *
   * @returns {boolean}
   */ _isOperational = /*#__PURE__*/ new WeakSet(), /**
   * Translates a visual row index into a physical one.
   *
   * @param {number} row Visual row index.
   * @returns {number|null} `null` when the argument is not a valid, existing visual row.
   */ _toPhysicalRow = /*#__PURE__*/ new WeakSet(), /**
   * Translates a visual row index into a physical one, for the methods that act on a parent row.
   *
   * Returns `null` when the plugin is not ready, so the caller can bail out before reaching the
   * CollapsingUI. Whether the row is really a parent is decided by the CollapsingUI, which reports it
   * through the hooks.
   *
   * @param {number} row Visual row index.
   * @returns {number|null}
   */ _toPhysicalParentRow = /*#__PURE__*/ new WeakSet(), /**
   * Collapses or expands a single parent, addressed by its visual row index.
   *
   * @param {number} row Visual row index of the parent.
   * @param {string} action Either `'collapse'` or `'expand'`.
   * @returns {boolean} `true` if the collapsed state changed.
   */ _toggleParentAt = /*#__PURE__*/ new WeakSet(), /**
   * `beforeRowMove` hook callback.
   *
   * @param {Array} rows Array of visual row indexes to be moved.
   * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements
   *   will be placed after the moving action. To check the visualization of the final index, please take a look at
   *   [documentation](@/guides/rows/row-summary/row-summary.md).
   * @param {undefined|number} dropIndex Visual row index, being a drop index for the moved rows. Points to where we
   *   are going to drop the moved elements. To check visualization of drop index please take a look at
   *   [documentation](@/guides/rows/row-summary/row-summary.md).
   * @param {boolean} movePossible Indicates if it's possible to move rows to the desired position.
   * @fires Hooks#afterRowMove
   * @returns {boolean}
   */ _onBeforeRowMove = /*#__PURE__*/ new WeakMap(), /**
   * `beforeOnCellMousedown` hook callback.
   *
   * @param {MouseEvent} event Mousedown event.
   * @param {object} coords Cell coords.
   * @param {HTMLElement} TD Clicked cell.
   */ _onBeforeOnCellMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * The row index mapper's `beforeCacheUpdate` and `cacheUpdated` local hook callback. Drops the
   * data manager's reachable-sibling counts around a cache change (a trim, an untrim, a collapse, a
   * filter), so `aria-posinset`/`aria-setsize` are recounted on the next read.
   */ _onRowIndexCacheUpdated = /*#__PURE__*/ new WeakMap(), /**
   * `modifyFiltersMatchedRows` hook callback. Keeps the tree whole while the Filters plugin filters:
   * a matching row keeps its ancestors, so it is never shown without its parents (and a collapse
   * cannot leave the grid empty), and its descendants, so a matching parent shows its whole subtree
   * (DEV-512). A row that matches only through blank cells keeps its ancestors but not its
   * subtree, so an empty parent cell cannot bring back the children the filter excluded.
   *
   * @param {number[]} matchedRows Physical indexes of the rows that match every condition.
   * @param {number[]} blankMatchedRows Physical indexes of the matching rows whose every conditioned
   * column reads empty.
   * @returns {number[]}
   */ _onModifyFiltersMatchedRows = /*#__PURE__*/ new WeakMap(), /**
   * Provide custom source data filtering. It's handled by core method and replaces the native filtering.
   *
   * @param {number} index The index where the data filtering starts.
   * @param {number} amount An amount of rows which filtering applies to.
   * @param {number} physicalRows Physical row indexes.
   * @returns {Array}
   */ _onFilterData = /*#__PURE__*/ new WeakMap(), /**
   * `afterContextMenuDefaultOptions` hook callback.
   *
   * @param {object} defaultOptions The default context menu items order.
   * @returns {boolean}
   */ _onAfterContextMenuDefaultOptions = /*#__PURE__*/ new WeakMap(), /**
   * Returns the visual row of the row header that holds the focus, or `null` when the focus is
   * anywhere else - on a cell, on a column header, or on a selection of several rows.
   *
   * A click on a row header selects the whole row: the highlight sits on the header, and the range
   * runs to the last column. That still counts as a focused row header, so the keys answer the same
   * way whether the header was reached by a click or by the keyboard.
   *
   * The Ctrl/Cmd+arrow chords claim the key whenever this answers a row, even while an overlay
   * covers the grid body, so they never fall through to the grid's jump to the row's edge: that
   * jump moved the selection onto a covered cell, fired the selection hooks, and was only then put
   * back on the header.
   *
   * @returns {number|null}
   */ _getFocusedRowHeaderRow = /*#__PURE__*/ new WeakSet(), /**
   * Returns the visual row of the focused row header that a tree key may act on: the one
   * `#getFocusedRowHeaderRow()` answers, or `null` while an overlay covers the grid
   * body, where a collapse would change rows the user cannot see.
   *
   * @returns {number|null}
   */ _getFocusedRowHeader = /*#__PURE__*/ new WeakSet(), /**
   * Resolves what a <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+arrow chord pressed on a focused row header does,
   * or `null` when it does nothing. The chord is claimed either way, so it never reaches the grid's
   * jump to the row's edge from a row header.
   *
   * The inline-end chord (`ArrowRight`, or `ArrowLeft` in RTL) expands a collapsed parent. The
   * inline-start chord collapses an expanded parent, and otherwise moves the focus to the parent
   * row's header. An expanded parent's or a leaf's inline-end chord and a top-level row's
   * inline-start chord do nothing. So does the walk to a parent that is not rendered (trimmed by
   * another plugin, or hidden), because a focus moved there would leave the keyboard user with no
   * visible position.
   *
   * @param {'ArrowLeft'|'ArrowRight'} key The arrow of the pressed chord.
   * @returns {Function|null}
   */ _getTreeArrowCommand = /*#__PURE__*/ new WeakSet(), /**
   * Runs the treegrid command of a <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+arrow chord, and claims the chord so
   * the grid does not also move the selection.
   *
   * @param {'ArrowLeft'|'ArrowRight'} key The arrow of the pressed chord.
   * @returns {boolean} Always `false`, which stops the other shortcuts bound to the key.
   */ _runTreeArrowCommand = /*#__PURE__*/ new WeakSet(), /**
   * Returns the text that names a row in an announcement: the text its row header shows, or its
   * 1-based row number when the header shows nothing. No column is guessed to hold a name - the first
   * one may as well be an ID, a price, or a checkbox. The text is read from the rendered header
   * rather than from `rowHeaders`, because a header configured as HTML would otherwise be announced
   * with its markup. Every announcing gesture starts on the row's header, so it is rendered.
   *
   * @param {number} physicalRow Physical row index.
   * @returns {string}
   */ _getRowLabel = /*#__PURE__*/ new WeakSet(), /**
   * `afterUpdateSettings` hook callback. The treegrid row attributes are written from
   * `afterGetRowHeader`, which stops firing once `rowHeaders` is switched off, so the rows rendered
   * until then are cleared here. Only a call that names `rowHeaders` can switch them off, so any
   * other call skips the walk.
   *
   * @param {object} newSettings The settings object passed to `updateSettings()`.
   */ _onAfterUpdateSettings = /*#__PURE__*/ new WeakMap(), /**
   * `afterGetRowHeader` hook callback.
   *
   * @param {number} row Row index.
   * @param {HTMLElement} TH Row header element.
   */ _onAfterGetRowHeader = /*#__PURE__*/ new WeakMap(), /**
   * `modifyRowHeaderWidth` hook callback.
   *
   * The indentation this plugin draws needs a floor under the row header width. Another handler may
   * already have answered per row header level - `AutoRowHeaderSize` does - so an array is widened
   * entry by entry rather than being fed to `Math.max`, which would turn it into `NaN`.
   *
   * @param {number|number[]} rowHeaderWidth The initial row header width(s).
   * @returns {number|number[]}
   */ _onModifyRowHeaderWidth = /*#__PURE__*/ new WeakMap(), /**
   * `onAfterRemoveRow` hook callback.
   *
   * @param {number} index Removed row.
   * @param {number} amount Amount of removed rows.
   * @param {Array} logicRows An array of the removed physical rows.
   * @param {string} source Source of action.
   */ _onAfterRemoveRow = /*#__PURE__*/ new WeakMap(), /**
   * Adds every descendant of the given node, at every depth, to the set of rows to remove.
   *
   * Bounded by the flatten cache, never by the live tree. `getRowIndex()` answers `null` for a row object the
   * cache does not know, and a row the cache does not know has no index to remove. Taking the subtree's SIZE
   * from the live `__children` instead – through `countChildren()`, and adding a contiguous range after the
   * parent – produces indexes past the parent's own subtree whenever the two disagree, and those rows belong
   * to another branch: a child pushed straight into the source data followed by a plain `render()` (nothing on
   * that path re-caches) then deletes a sibling parent and its children outright.
   *
   * @param {object} node The parent node whose descendants are collected.
   * @param {Set} removedRows Accumulator of physical indexes to remove.
   */ _collectDescendants = /*#__PURE__*/ new WeakMap(), /**
   * Callback for the `beforeRemoveRow` change list of removed physical indexes by reference. Removing a parent
   * node has the effect of removing its whole subtree, at every depth – removing the parent object from the
   * source array takes every descendant with it, so a descendant left out of this list would survive in the
   * index maps as a row with no data behind it.
   *
   * Registered with `orderIndex: -1`, so it runs before every default-order `beforeRemoveRow` listener. A
   * listener that reads the list, or vetoes the removal based on it, has to see the whole subtree. Registration
   * order alone cannot guarantee that: it follows `PLUGIN_PRIORITY`, and it changes when this plugin is enabled
   * at runtime.
   *
   * @param {number} index Visual index of starter row.
   * @param {number} amount Amount of rows to be removed.
   * @param {Array} physicalRows List of physical indexes.
   */ _onBeforeRemoveRow = /*#__PURE__*/ new WeakMap(), /**
   * `beforeAddChild` hook callback.
   */ _onBeforeAddChild = /*#__PURE__*/ new WeakMap(), /**
   * `afterAddChild` hook callback.
   *
   * @param {object} parent Parent element.
   * @param {object} element New child element.
   */ _onAfterAddChild = /*#__PURE__*/ new WeakMap(), /**
   * `beforeDetachChild` hook callback.
   */ _onBeforeDetachChild = /*#__PURE__*/ new WeakMap(), /**
   * `afterDetachChild` hook callback.
   *
   * @param {object} parent Parent element.
   * @param {object} element New child element.
   * @param {number} finalElementRowIndex The final row index of the detached element.
   */ _onAfterDetachChild = /*#__PURE__*/ new WeakMap(), /**
   * Checks whether the last row of the flattened tree is the provided row or one of its descendants,
   * which is when a sibling appended after it lands at the end of the flattened tree.
   *
   * @param {object} rowObject The row object to check.
   * @returns {boolean}
   */ _endsWithSubtreeOf = /*#__PURE__*/ new WeakSet(), /**
   * Returns the row object an insert is anchored on, or `null` for an insert that names no row.
   *
   * Two inserts name a row: one with a row index, and the fill handle's, which appends past the
   * last row while it continues the rows the user drags from, so it is anchored on the last row the
   * user sees. That is the last RENDERED row, not `countRows() - 1`: HiddenRows keeps a hidden row in
   * the visual space, so the last visual row can be one the user cannot see. The fill handle passes
   * no index on purpose: an explicit one would make the Core move the last row's index map values (a
   * hidden row, a manual height) onto the new row. Any other insert with no row index
   * (`minSpareRows`, `minRows`, a paste or an edit past the last row, `alter('insert_row_below')`)
   * keeps appending a top-level row. The plugin's own hand-built inserts never reach the Core splice.
   *
   * @param {number} index The visual index of the row the insert is anchored on.
   * @param {string} [source] The source of the call.
   * @returns {object|null}
   */ _findInsertAnchor = /*#__PURE__*/ new WeakSet(), /**
   * `beforeCreateRow` hook callback. Records the row an insert is anchored on (see
   * `#findInsertAnchor()`), so that `onBeforeDataSplice()` can tell "below the last row" from a
   * plain append. Every Core insert runs this hook before it splices, and the anchor is replaced on
   * every call, so the anchor of an insert a listener vetoed never reaches the next one.
   *
   * @param {number} index The visual index of the row the insert is anchored on.
   * @param {number} amount The number of rows to insert.
   * @param {string} [source] The source of the call.
   */ _onBeforeCreateRow = /*#__PURE__*/ new WeakMap(), /**
   * `afterCreateRow` hook callback.
   */ _onAfterCreateRow = /*#__PURE__*/ new WeakMap(), /**
   * `beforeViewRender` hook callback.
   *
   * @param {boolean} force Indicates if the render call was triggered by a change of settings or data.
   * @param {object} skipRender An object, holder for skipRender functionality.
   */ _onBeforeViewRender = /*#__PURE__*/ new WeakMap(), /**
   * Checks the incoming data and turns the plugin off when it cannot work with it.
   *
   * @param {Array} data The source data.
   * @returns {boolean} `true` when the plugin accepts the data.
   */ _acceptsData = /*#__PURE__*/ new WeakSet(), /**
   * Keeps the plugin off until it gets data it can handle. The plugin's own hooks are gone once it is
   * disabled, so the next data load is watched through hooks added on the Handsontable instance.
   * `beforeLoadData` takes `orderIndex: 1` for the same reason the plugin's own listener does: the sheets
   * bar redirects the load at the default order, and the data checked here has to be the redirected one.
   */ _waitForObjectData = /*#__PURE__*/ new WeakSet(), /**
   * Stops watching the data loads that `#waitForObjectData()` started watching.
   */ _stopWaitingForObjectData = /*#__PURE__*/ new WeakSet(), /**
   * Turns the plugin back on for incoming data it can handle, when the settings still ask for it.
   *
   * @param {Array} data The incoming data.
   * @returns {boolean} `true` when the plugin is on and takes the data.
   */ _resumeFor = /*#__PURE__*/ new WeakSet(), /**
   * `beforeLoadData` hook callback, added while the plugin waits for data it can handle.
   *
   * @param {Array} data The source data.
   */ _onBeforeLoadDataWhileWaiting = /*#__PURE__*/ new WeakMap(), /**
   * `beforeUpdateData` hook callback, added while the plugin waits for data it can handle.
   *
   * @param {Array} data The source data.
   */ _onBeforeUpdateDataWhileWaiting = /*#__PURE__*/ new WeakMap(), /**
   * Forgets which parents are collapsed, and untrims the rows that collapse had hidden.
   *
   * All three stores are keyed by physical row index, and none of those indexes means anything once
   * the data is replaced: the collapsed-parents list, the trimming map, and the stash an outer
   * operation left open.
   *
   * @param {boolean} untrimRows `true` also clears the trimming map. `loadData()` passes `false`,
   * because `initIndexMappers()` resets every map moments later and doing it twice costs a second
   * row index cache rebuild.
   */ _clearCollapsedState = /*#__PURE__*/ new WeakSet(), /**
   * Translates physical row indexes into tree paths, dropping the rows the current cache does not
   * know about.
   *
   * @param {number[]} rows Physical row indexes.
   * @returns {number[][]}
   */ _toTreePaths = /*#__PURE__*/ new WeakSet(), /**
   * Translates tree paths back into physical row indexes, keeping only the rows that still exist and
   * still have children.
   *
   * Order is left alone. Collapsing changes which rows are trimmed, not their physical indexes, so
   * an ancestor and its descendant can be collapsed in either order for the same result.
   *
   * @param {number[][]} paths Tree paths.
   * @returns {number[]} Physical row indexes.
   */ _toCollapsibleRows = /*#__PURE__*/ new WeakSet(), /**
   * `beforeLoadData` hook callback.
   *
   * `loadData()` resets the rows' states, so the collapsed parents are dropped along with them.
   *
   * @param {Array} data The source data.
   */ _onBeforeLoadData = /*#__PURE__*/ new WeakMap(), /**
   * `beforeUpdateData` hook callback.
   *
   * `updateData()` keeps the rows' states, so the collapsed parents have to survive the swap. They
   * cannot be carried over as physical row indexes: those shift as soon as any parent gains or
   * loses a child, and the stale indexes then hide the wrong rows - parent rows included. The
   * parents are remembered as tree paths instead, and collapsed again in `afterUpdateData`, once
   * the index maps have been resized to the new data.
   *
   * @param {Array} data The source data.
   */ _onBeforeUpdateData = /*#__PURE__*/ new WeakMap(), /**
   * `afterUpdateData` hook callback.
   *
   * Collapses the parents that were collapsed before the update and are still parents in the new
   * data, and re-points an open stash at the same rows. A parent that the new data dropped, or that
   * no longer has children, is simply forgotten.
   */ _onAfterUpdateData = /*#__PURE__*/ new WeakMap();
class NestedRows extends _base.BasePlugin {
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
        return _featuregenerated.LICENSE;
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link NestedRows#enablePlugin} method is called.
   *
   * It answers `false` while the plugin waits for data it can handle, so a settings update that does not
   * carry `nestedRows` does not turn it on over the same data.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !_class_private_field_get(this, _waitsForObjectData) && !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        // A collapse only folds the children away: the filter still evaluates them, so their values
        // must stay in the Filters plugin's "Filter by value" list (DEV-512).
        this.collapsedRowsMap = this.hot.rowIndexMapper.createAndRegisterIndexMap('nestedRows', 'trimming', false, {
            keepsRowsInFilterScope: true
        });
        this.dataManager = new _dataManager.default(this, this.hot);
        // `beforeCacheUpdate` drops the counts before the public `afterRowSequenceCacheUpdate` hook
        // runs, and `cacheUpdated` again: a read in between would refill them from the old state.
        this.hot.rowIndexMapper.addLocalHook('beforeCacheUpdate', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.hot.rowIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.collapsingUI = new _collapsing.default(this, this.hot);
        this.headersUI = new _headers.default(this, this.hot);
        this.contextMenuUI = new _contextMenu.default(this, this.hot);
        this.rowMoveController = new _rowMoveController.default(this);
        this.addHook('beforeViewRender', _class_private_field_get(this, _onBeforeViewRender));
        this.addHook('modifyRowData', this.onModifyRowData.bind(this));
        this.addHook('modifySourceLength', this.onModifySourceLength.bind(this));
        this.addHook('beforeDataSplice', this.onBeforeDataSplice.bind(this));
        this.addHook('filterData', _class_private_field_get(this, _onFilterData));
        this.addHook('modifyFiltersMatchedRows', _class_private_field_get(this, _onModifyFiltersMatchedRows));
        this.addHook('afterContextMenuDefaultOptions', _class_private_field_get(this, _onAfterContextMenuDefaultOptions));
        this.addHook('afterGetRowHeader', _class_private_field_get(this, _onAfterGetRowHeader));
        this.addHook('beforeOnCellMouseDown', _class_private_field_get(this, _onBeforeOnCellMouseDown));
        // `orderIndex: -1` puts the subtree expansion ahead of every default-order listener, so each of
        // them reads the final removal list. At the default order a lower-priority plugin (Formulas, 260)
        // saw the parent alone and removed only that row from HyperFormula. See `#onBeforeRemoveRow`.
        this.addHook('beforeRemoveRow', _class_private_field_get(this, _onBeforeRemoveRow), -1);
        this.addHook('afterRemoveRow', _class_private_field_get(this, _onAfterRemoveRow));
        this.addHook('beforeAddChild', _class_private_field_get(this, _onBeforeAddChild));
        this.addHook('afterAddChild', _class_private_field_get(this, _onAfterAddChild));
        this.addHook('beforeDetachChild', _class_private_field_get(this, _onBeforeDetachChild));
        this.addHook('afterDetachChild', _class_private_field_get(this, _onAfterDetachChild));
        this.addHook('modifyRowHeaderWidth', _class_private_field_get(this, _onModifyRowHeaderWidth));
        this.addHook('beforeCreateRow', _class_private_field_get(this, _onBeforeCreateRow));
        this.addHook('afterCreateRow', _class_private_field_get(this, _onAfterCreateRow));
        this.addHook('beforeRowMove', _class_private_field_get(this, _onBeforeRowMove));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadData), 1);
        this.addHook('beforeUpdateData', _class_private_field_get(this, _onBeforeUpdateData));
        this.addHook('afterUpdateData', _class_private_field_get(this, _onAfterUpdateData));
        this.addHook('afterUpdateSettings', _class_private_field_get(this, _onAfterUpdateSettings));
        this.registerShortcuts();
        super.enablePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   *
   * The header decoration is stripped last, after the hooks are gone. `afterGetRowHeader` is the
   * only code that ever removes it, and Walkontable recycles `<th>` elements, so anything left in
   * one once that hook is unregistered stays for the instance's life (DEV-2982). Stripping before
   * the teardown would leave a window: `unregisterMap()` fires the public
   * `afterRowSequenceCacheUpdate` hook, and a consumer rendering from it would re-decorate the
   * headers while `afterGetRowHeader` is still registered.
   */ disablePlugin() {
        this.hot.rowIndexMapper.removeLocalHook('beforeCacheUpdate', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.hot.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.hot.rowIndexMapper.unregisterMap('nestedRows');
        this.unregisterShortcuts();
        super.disablePlugin();
        // A stash still open here is never applied: a fresh CollapsingUI replaces this one, and the expand
        // it made stays in place. The grow it held is applied now, so a whole-column selection covers the
        // rows that expand brought back. Only AFTER the hooks are gone: a removal's stash window also
        // skips renders (`#skipRender`), and the grow renders.
        this.collapsingUI?.releaseGridTrackingFits(true);
        this.headersUI.removeRenderedLevelIndicators();
        if (!_class_private_field_get(this, _isRebuilding)) {
            this.headersUI.removeRenderedRowAttributes();
        }
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *  - [`nestedRows`](@/api/options.md#nestedrows)
   *
   * Whenever the data manager is empty – which is every enable transition, because `enablePlugin()`
   * builds a fresh one – the source data is taken from the settings. See the plugin's `AGENTS.md` for
   * why it cannot come from `getSourceData()`.
   */ updatePlugin() {
        // `disablePlugin` unregisters the trimming map and `enablePlugin` builds a brand new CollapsingUI,
        // so the collapsed state has to be copied out before the teardown and replayed afterwards.
        // Without this every `updateSettings` call that carries the `nestedRows` key expands the grid -
        // which, in React, is every parent re-render.
        const collapsedParents = this.collapsingUI?.getCollapsedParents() ?? [];
        _class_private_field_set(this, _isRebuilding, true);
        this.disablePlugin();
        _class_private_field_set(this, _isRebuilding, false);
        // We store a state of the data manager.
        let currentSourceData = this.dataManager.getData();
        const isDataManagerEmpty = currentSourceData === null;
        if (isDataManagerEmpty && this.isDataLoadPending()) {
            this.enablePlugin();
            _class_private_field_set(this, _awaitsDataLoad, true);
            super.updatePlugin();
            return;
        }
        if (isDataManagerEmpty) {
            currentSourceData = this.hot.getSettings().data;
            // Checked before the second `enablePlugin()`. On an enable transition the first one already
            // ran inside `BasePlugin#onUpdateSettings`, so this only skips the rebuild, not the whole
            // build-up.
            if (!_class_private_method_get(this, _acceptsData, acceptsData).call(this, currentSourceData)) {
                this.headersUI.removeRenderedRowAttributes();
                return;
            }
        }
        this.enablePlugin();
        // After enabling plugin previously stored data is restored.
        this.dataManager.updateWithData(currentSourceData);
        if (collapsedParents.length > 0) {
            // Replaying a state the user already chose is not a new action, so the hooks stay silent. Firing
            // them here would report a collapse on every settings update.
            this.collapsingUI.toggleCollapsedRows(collapsedParents, 'collapse', false);
        }
        super.updatePlugin();
    }
    /**
   * Sizes the row header to the depth of the tree. Core runs it once after each enable or update, when the
   * data is loaded, before the next render: `enablePlugin()` builds a new `HeadersUI` whose width cache starts
   * empty, and left empty the header keeps the grid default and clips the indentation and the collapse button.
   *
   * @private
   */ onGridReady() {
        this.headersUI.updateRowHeaderWidth(undefined, false);
    }
    /**
   * Keeps the row index maps in step with a plugin that `updateSettings()` just turned on or off.
   *
   * @private
   * @param {object} newSettings New set of settings passed to the `updateSettings()` method.
   */ onUpdateSettings(newSettings) {
        const wasEnabled = this.enabled;
        if ((0, _object.hasOwnProperty)(newSettings, PLUGIN_KEY)) {
            _class_private_method_get(this, _stopWaitingForObjectData, stopWaitingForObjectData).call(this);
        }
        super.onUpdateSettings(newSettings);
        if (wasEnabled === this.enabled || _class_private_field_get(this, _awaitsDataLoad)) {
            return;
        }
        // The toggle renumbers the physical space, so an editor open over it addresses a record that is
        // about to move or disappear. It is discarded rather than committed: saving would write the
        // in-progress value through coordinates the shrink has already invalidated.
        const activeEditor = this.hot.getActiveEditor();
        if (activeEditor?.isOpened()) {
            activeEditor.cancelChanges();
        }
        this.hot.rowIndexMapper.fitToLength(this.hot.countSourceRows());
        // Nothing else clamps here: `updateSettings()` follows this hook with `adjustRowsAndCols()` and a
        // render, neither of which touches the selection, so a range laid over the flattened tree would
        // survive into the shorter grid and append records on the next fill or paste.
        //
        // Sourced as `updateData`, which is what this is from the selection's point of view, and which
        // `core.ts` lists in `ignoreScrollSources`. Left unsourced, `refresh()` labels itself `refresh`,
        // which is NOT in that list, so a toggle scrolled the viewport back onto the selected cell -
        // measured, a grid scrolled to row 11 jumped back to the top.
        this.hot.selection.markSource('updateData');
        try {
            this.hot.selection.refresh();
        } finally{
            this.hot.selection.markEndSource();
        }
        // Every recorded undo step addresses rows by their physical index in the previous numbering, and
        // flattening the tree renumbers them – even when the row count stays the same, which the undo
        // stack cannot detect on its own. `loadData` drops the history for the same reason.
        this.hot.getPlugin('undoRedo')?.clear();
        // The grid needs two draw passes to settle on the new row count - the second one, the Core's own,
        // runs right after this hook. Measured without this line, on a `height: 'auto'` grid: an off/on
        // round trip paints four of the six rows and stays there until something unrelated nudges it.
        this.hot.render();
    }
    /**
   * Register shortcuts responsible for toggling collapsible columns.
   *
   * @private
   */ registerShortcuts() {
        const context = this.hot.getShortcutManager().getContext('grid');
        context?.addShortcut({
            keys: [
                [
                    'Enter'
                ]
            ],
            callback: ()=>{
                const row = this.collapsingUI.translateTrimmedRow(_class_private_method_get(this, _getFocusedRowHeader, getFocusedRowHeader).call(this));
                this.toggleParentByUser(row, this.collapsingUI.areChildrenCollapsed(row) ? 'expand' : 'collapse');
                // prevent default Enter behavior (move to the next row within a selection range)
                return false;
            },
            runOnlyIf: ()=>_class_private_method_get(this, _getFocusedRowHeader, getFocusedRowHeader).call(this) !== null,
            group: SHORTCUTS_GROUP,
            relativeToGroup: _contexts.EDITOR_EDIT_GROUP,
            position: 'before'
        });
        context?.addShortcuts([
            {
                keys: [
                    [
                        'ArrowRight',
                        'Control/Meta'
                    ]
                ],
                callback: ()=>_class_private_method_get(this, _runTreeArrowCommand, runTreeArrowCommand).call(this, 'ArrowRight'),
                runOnlyIf: ()=>_class_private_method_get(this, _getFocusedRowHeaderRow, getFocusedRowHeaderRow).call(this) !== null
            },
            {
                keys: [
                    [
                        'ArrowLeft',
                        'Control/Meta'
                    ]
                ],
                callback: ()=>_class_private_method_get(this, _runTreeArrowCommand, runTreeArrowCommand).call(this, 'ArrowLeft'),
                runOnlyIf: ()=>_class_private_method_get(this, _getFocusedRowHeaderRow, getFocusedRowHeaderRow).call(this) !== null
            }
        ], {
            captureCtrl: true,
            group: SHORTCUTS_GROUP,
            relativeToGroup: _contexts.GRID_GROUP,
            position: 'before'
        });
    }
    /**
   * Collapses or expands a parent row in answer to a user gesture - the row header button, or a key
   * pressed on a focused row header - and announces the result to assistive technologies through a
   * polite live region.
   *
   * The public methods do not announce: an app calling them knows what it changed and can tell the
   * user itself, and `collapseAll()` would otherwise queue one message per parent.
   *
   * The <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+arrow keys reach this method too. On a focused row header they
   * replace the grid's own jump to the row's edge outright - with nothing to expand, collapse, or walk
   * up to, they do nothing - so the chord means one thing on a tree row's header. From a cell the jump
   * is untouched. The plain arrows are left to the grid's navigation, which is the WAI-ARIA treegrid
   * pattern's cell-focus mode: there the arrows only move the focus. The number of rows shown counts
   * rendered rows, so rows the `HiddenRows` plugin hides are left out.
   *
   * @private
   * @param {number} physicalRow Physical index of the parent row.
   * @param {'collapse'|'expand'} action The change to make.
   * @returns {boolean} `true` when the state changed.
   */ toggleParentByUser(physicalRow, action) {
        const { rowIndexMapper } = this.hot;
        const rowsBefore = rowIndexMapper.getRenderableIndexesLength();
        const performed = this.collapsingUI.toggleCollapsedRows([
            physicalRow
        ], action);
        if (performed && this.hot.getSettings().ariaTags) {
            const label = _class_private_method_get(this, _getRowLabel, getRowLabel).call(this, physicalRow);
            const message = action === 'expand' ? this.hot.getTranslatedPhrase(_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED, {
                label,
                count: rowIndexMapper.getRenderableIndexesLength() - rowsBefore
            }) : this.hot.getTranslatedPhrase(_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED, {
                label
            });
            (0, _a11yAnnouncer.announce)(String(message ?? ''), 'polite');
        }
        return performed;
    }
    /**
   * Unregister shortcuts responsible for toggling collapsible columns.
   *
   * @private
   */ unregisterShortcuts() {
        this.hot.getShortcutManager().getContext('grid')?.removeShortcutsByGroup(SHORTCUTS_GROUP);
    }
    /**
   * Collapses every top-level parent row, which hides all of their descendants.
   *
   * A parent that was already collapsed inside another one stays collapsed.
   *
   * @fires Hooks#beforeRowCollapse
   * @fires Hooks#afterRowCollapse
   */ collapseAll() {
        if (!_class_private_method_get(this, _isOperational, isOperational).call(this)) {
            return;
        }
        this.collapsingUI.collapseAll();
    }
    /**
   * Expands every collapsed parent row at every nesting level, so no row stays hidden.
   *
   * @fires Hooks#beforeRowExpand
   * @fires Hooks#afterRowExpand
   */ expandAll() {
        if (!_class_private_method_get(this, _isOperational, isOperational).call(this)) {
            return;
        }
        this.collapsingUI.toggleCollapsedRows(this.collapsingUI.getCollapsedParentsShallowestFirst(), 'expand');
    }
    /**
   * Collapses a parent row, which hides its children.
   *
   * @param {number} row Visual row index of the parent.
   * @returns {boolean} `true` if the collapsed state changed. `false` when the row is not a parent,
   * when it is already collapsed, or when the {@link Hooks#beforeRowCollapse} hook blocked the action.
   * @fires Hooks#beforeRowCollapse
   * @fires Hooks#afterRowCollapse
   */ collapseParent(row) {
        return _class_private_method_get(this, _toggleParentAt, toggleParentAt).call(this, row, 'collapse');
    }
    /**
   * Expands a parent row, which shows its children again.
   *
   * @param {number} row Visual row index of the parent.
   * @returns {boolean} `true` if the collapsed state changed. `false` when the row is not a parent,
   * when it is already expanded, or when the {@link Hooks#beforeRowExpand} hook blocked the action.
   * @fires Hooks#beforeRowExpand
   * @fires Hooks#afterRowExpand
   */ expandParent(row) {
        return _class_private_method_get(this, _toggleParentAt, toggleParentAt).call(this, row, 'expand');
    }
    /**
   * Collapses an expanded parent row, or expands a collapsed one. This is the same action as clicking
   * the button in the row header or pressing Enter on it.
   *
   * @param {number} row Visual row index of the parent.
   * @returns {boolean} `true` if the collapsed state changed.
   * @fires Hooks#beforeRowCollapse
   * @fires Hooks#afterRowCollapse
   * @fires Hooks#beforeRowExpand
   * @fires Hooks#afterRowExpand
   */ toggleParent(row) {
        const physicalRow = _class_private_method_get(this, _toPhysicalParentRow, toPhysicalParentRow).call(this, row);
        if (physicalRow === null) {
            return false;
        }
        const isCollapsed = this.dataManager.isParent(physicalRow) && this.collapsingUI.areChildrenCollapsed(physicalRow);
        return this.collapsingUI.toggleCollapsedRows([
            physicalRow
        ], isCollapsed ? 'expand' : 'collapse');
    }
    /**
   * Returns the physical row indexes of every parent row that is collapsed.
   *
   * The indexes are physical, not visual, because a parent collapsed inside another collapsed parent
   * is trimmed and therefore has no visual index at all. Physical indexes are also what you want to
   * store when saving the state. Convert one with {@link Core#toVisualRow}.
   *
   * @returns {number[]} Physical row indexes, sorted ascending.
   */ getCollapsedParents() {
        if (!_class_private_method_get(this, _isOperational, isOperational).call(this)) {
            return [];
        }
        return this.collapsingUI.getCollapsedParents();
    }
    /**
   * Checks whether a parent row is collapsed.
   *
   * @param {number} row Visual row index of the parent.
   * @returns {boolean} `true` if the row is a parent and its children are hidden.
   */ isParentCollapsed(row) {
        const physicalRow = _class_private_method_get(this, _toPhysicalParentRow, toPhysicalParentRow).call(this, row);
        // A row without children is never collapsed. The check matters because
        // `areChildrenCollapsed` answers "are all children collapsed", which is vacuously `true`
        // for a row that has none.
        if (physicalRow === null || !this.dataManager.isParent(physicalRow)) {
            return false;
        }
        return this.collapsingUI.areChildrenCollapsed(physicalRow);
    }
    /**
   * Checks whether a row has children.
   *
   * @param {number} row Visual row index.
   * @returns {boolean}
   */ isParent(row) {
        const physicalRow = _class_private_method_get(this, _toPhysicalRow, toPhysicalRow).call(this, row);
        if (physicalRow === null) {
            return false;
        }
        return this.dataManager.isParent(physicalRow);
    }
    /**
   * Returns how deeply a row is nested. Top-level rows are at level `0`.
   *
   * @param {number} row Visual row index.
   * @returns {number|null} The nesting level, or `null` when the row does not exist.
   */ getRowLevel(row) {
        const physicalRow = _class_private_method_get(this, _toPhysicalRow, toPhysicalRow).call(this, row);
        if (physicalRow === null) {
            return null;
        }
        return this.dataManager.getRowLevel(physicalRow);
    }
    /**
   * Returns the parent of a row.
   *
   * A visible row always has visible ancestors, so the returned index is visual like the argument.
   *
   * @param {number} row Visual row index.
   * @returns {number|null} Visual row index of the parent, or `null` for a top-level row.
   */ getRowParent(row) {
        const physicalRow = _class_private_method_get(this, _toPhysicalRow, toPhysicalRow).call(this, row);
        if (physicalRow === null) {
            return null;
        }
        const parentObject = this.dataManager.getRowParent(physicalRow);
        const parentPhysicalRow = this.dataManager.getRowIndex(parentObject);
        if (parentPhysicalRow === null) {
            return null;
        }
        const parentVisualRow = this.hot.toVisualRow(parentPhysicalRow);
        return parentVisualRow === null ? null : parentVisualRow;
    }
    /**
   * Counts the children of a row.
   *
   * @param {number} row Visual row index.
   * @param {boolean} [recursive=false] `true` counts every descendant, `false` counts only the direct
   * children.
   * @returns {number}
   */ countChildren(row, recursive = false) {
        const physicalRow = _class_private_method_get(this, _toPhysicalRow, toPhysicalRow).call(this, row);
        if (physicalRow === null) {
            return 0;
        }
        if (recursive) {
            return this.dataManager.countChildren(physicalRow);
        }
        const rowObject = this.dataManager.getDataObject(physicalRow);
        return (rowObject?.__children ?? []).length;
    }
    /**
   * Expands every ancestor of a row, so that a row hidden inside collapsed parents becomes visible.
   *
   * Takes a physical row index, because the row you want to reveal is hidden and therefore has no
   * visual index.
   *
   * @param {number} row Physical row index of the row to reveal.
   * @returns {boolean} `true` if anything was expanded.
   * @fires Hooks#beforeRowExpand
   * @fires Hooks#afterRowExpand
   */ expandToRow(row) {
        if (!_class_private_method_get(this, _isOperational, isOperational).call(this) || !Number.isInteger(row) || row < 0) {
            return false;
        }
        const collapsedAncestors = [];
        let parentObject = this.dataManager.getRowParent(row);
        while(parentObject !== null){
            const parentRow = this.dataManager.getRowIndex(parentObject);
            if (parentRow === null) {
                break;
            }
            if (this.collapsingUI.getCollapsedParents().indexOf(parentRow) > -1) {
                collapsedAncestors.push(parentRow);
            }
            parentObject = this.dataManager.getRowParent(parentObject);
        }
        if (collapsedAncestors.length === 0) {
            return false;
        }
        // Shallowest first, so an ancestor is expanded before its own descendants.
        return this.collapsingUI.toggleCollapsedRows(collapsedAncestors.reverse(), 'expand');
    }
    /**
   * Shows rows down to the given nesting level and collapses everything deeper.
   *
   * Level `0` leaves only the top-level rows visible.
   *
   * This runs as two steps - an expand and a collapse - so it fires both pairs of hooks. Returning
   * `false` from {@link Hooks#beforeRowExpand} cancels the whole call and leaves the grid as it was.
   * Returning `false` from {@link Hooks#beforeRowCollapse} blocks only the collapse step, so the
   * expand step stays applied.
   *
   * @param {number} level The deepest nesting level that stays expanded.
   * @fires Hooks#beforeRowCollapse
   * @fires Hooks#afterRowCollapse
   * @fires Hooks#beforeRowExpand
   * @fires Hooks#afterRowExpand
   */ expandToLevel(level) {
        if (!_class_private_method_get(this, _isOperational, isOperational).call(this) || !Number.isInteger(level) || level < 0) {
            return;
        }
        this.runOperation('expand_to_level', ()=>_class_private_method_get(this, _expandToLevel, expandToLevel).call(this, level));
    }
    /**
   * Clears a column range, including the rows that collapsed parents hide.
   *
   * A collapsed parent's descendants are trimmed, so they have no visual index, and a clear that
   * walks the visual rows of a column - the predefined "Clear column" menu item - never reaches them
   * (DEV-150). `clearVisibleRows` clears the visual rows exactly as it would without this plugin,
   * with its validators, its `beforeChange`/`afterChange` hooks, and its selection untouched. The
   * rows hidden under a collapsed parent that is visible at or above `endRow` are then cleared in the
   * source data, by row object, so a listener that restructures the tree during the visible clear
   * cannot redirect the write. They report through `afterSetSourceDataAtCell`, not `afterChange`,
   * and are not validated, as every `setSourceDataAtCell()` write. Read-only cells and rows trimmed
   * by another plugin (TrimRows) are skipped, as the visible clear skips them.
   *
   * Both writes run in one `change` operation, so UndoRedo records them as one undo step.
   *
   * @private
   * @param {number} endRow The last visual row the clear reaches.
   * @param {number} startColumn The first visual column to clear.
   * @param {number} endColumn The last visual column to clear.
   * @param {string} source The change source both writes carry.
   * @param {Function} clearVisibleRows Clears the visual rows.
   */ clearCollapsedRows(endRow, startColumn, endColumn, source, clearVisibleRows) {
        const cells = [];
        if (_class_private_method_get(this, _isOperational, isOperational).call(this)) {
            _class_private_method_get(this, _eachCollapsedRowCell, eachCollapsedRowCell).call(this, endRow, startColumn, endColumn, (cell)=>{
                cells.push(cell);
            });
        }
        if (cells.length === 0) {
            clearVisibleRows();
            return;
        }
        this.runOperation('change', ()=>{
            clearVisibleRows();
            const writes = [];
            cells.forEach(({ rowObject, prop })=>{
                const physicalRow = this.dataManager.getRowIndex(rowObject);
                if (physicalRow !== null) {
                    writes.push([
                        physicalRow,
                        prop,
                        null
                    ]);
                }
            });
            if (writes.length > 0) {
                this.hot.setSourceDataAtCell(writes, undefined, undefined, source);
            }
        }, undefined, source);
    }
    /**
   * Tells whether a column range holds an editable cell in a row that a collapsed parent hides.
   * The "Clear column" item reads it to stay enabled when every visible cell is read-only.
   *
   * @private
   * @param {number} endRow The last visual row to look under.
   * @param {number} startColumn The first visual column.
   * @param {number} endColumn The last visual column.
   * @returns {boolean}
   */ hasEditableCollapsedRowCell(endRow, startColumn, endColumn) {
        let found = false;
        if (_class_private_method_get(this, _isOperational, isOperational).call(this)) {
            _class_private_method_get(this, _eachCollapsedRowCell, eachCollapsedRowCell).call(this, endRow, startColumn, endColumn, ()=>{
                found = true;
                return false;
            });
        }
        return found;
    }
    /**
   * Enable the modify hook skipping flag - allows retrieving the data from Handsontable without this plugin's
   * modifications.
   *
   * @private
   */ disableCoreAPIModifiers() {
        _class_private_field_set(this, _skipCoreAPIModifiers, true);
    }
    /**
   * Disable the modify hook skipping flag.
   *
   * @private
   */ enableCoreAPIModifiers() {
        _class_private_field_set(this, _skipCoreAPIModifiers, false);
    }
    /**
   * The modifyRowData hook callback.
   *
   * @private
   * @param {number} row Visual row index.
   * @returns {boolean}
   */ onModifyRowData(row) {
        if (_class_private_field_get(this, _skipCoreAPIModifiers)) {
            return;
        }
        return this.dataManager.getDataObject(row);
    }
    /**
   * Modify the source data length to match the length of the nested structure.
   *
   * @private
   * @returns {number}
   */ onModifySourceLength() {
        if (_class_private_field_get(this, _skipCoreAPIModifiers)) {
            return;
        }
        return this.dataManager.countAllRows();
    }
    /**
   * Returns the shape of the nested source, for UndoRedo. When it did not change since the previous
   * capture, the previous shape itself is returned.
   *
   * @private
   * @param {*} previous The value the previous capture returned.
   * @returns {object|undefined}
   */ captureSourceStructure(previous) {
        if (!_class_private_method_get(this, _isOperational, isOperational).call(this)) {
            return undefined;
        }
        return this.dataManager.captureShape(previous);
    }
    /**
   * Puts the nested source back into a shape `captureSourceStructure()` returned.
   *
   * @private
   * @param {*} state The recorded shape.
   */ restoreSourceStructure(state) {
        if (_class_private_method_get(this, _isOperational, isOperational).call(this) && (0, _dataManager.isNestedRowsShape)(state)) {
            this.dataManager.restoreShape(state);
        }
    }
    /**
   * Returns the parents the user collapsed, for UndoRedo. The rows they trim are restored with the
   * rest of the index maps. When the list did not change since the previous capture, the previous
   * state itself is returned.
   *
   * @private
   * @param {*} previous The value the previous capture returned.
   * @returns {object|undefined}
   */ captureState(previous) {
        if (!_class_private_method_get(this, _isOperational, isOperational).call(this)) {
            return undefined;
        }
        const collapsedRows = this.collapsingUI.collapsedRows;
        if (isCollapsedParentsState(previous) && previous.collapsedRows.length === collapsedRows.length && previous.collapsedRows.every((row, index)=>row === collapsedRows[index])) {
            return previous;
        }
        return {
            collapsedRows: collapsedRows.slice()
        };
    }
    /**
   * Puts back the collapsed parents a `captureState()` call recorded.
   *
   * @private
   * @param {*} state The recorded state.
   */ restoreState(state) {
        if (_class_private_method_get(this, _isOperational, isOperational).call(this) && isCollapsedParentsState(state)) {
            this.collapsingUI.collapsedRows = state.collapsedRows.slice();
        }
    }
    /**
   * The collapsed parents are rows, so a `columns` settings update never makes a collapse unsafe to
   * undo.
   *
   * @private
   * @returns {number[]}
   */ getStateColumns() {
        return [];
    }
    /**
   * @private
   * @param {number} index The index where the data was spliced.
   * @param {number} amount An amount of items to remove.
   * @param {object} element An element to add.
   * @returns {boolean}
   */ onBeforeDataSplice(index, amount, element) {
        const anchor = _class_private_field_get(this, _insertAnchor);
        // Defensive: `#onBeforeCreateRow` replaces the anchor before every Core insert anyway.
        _class_private_field_set(this, _insertAnchor, null);
        if (_class_private_field_get(this, _skipCoreAPIModifiers)) {
            return true;
        }
        // An insert below the last row of the tree. The splice index alone reads as "past the end", which
        // the check below would hand to the Core as a top-level append, so the new rows join the anchor's
        // parent instead. Only the end is handled here: there every level lands at the same flattened
        // position, so the index maps and the cell meta the Core already shifted stay in step.
        if (anchor !== null && index === this.dataManager.countAllRows() && _class_private_method_get(this, _endsWithSubtreeOf, endsWithSubtreeOf).call(this, anchor)) {
            this.dataManager.appendSiblings(anchor, element);
            return false;
        }
        if (this.dataManager.isRowHighestLevel(index)) {
            return true;
        }
        this.dataManager.spliceData(index, amount, [
            element
        ]);
        return false;
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_method_get(this, _stopWaitingForObjectData, stopWaitingForObjectData).call(this);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _expandToLevel), _class_private_method_init(this, _eachCollapsedRowCell), _class_private_method_init(this, _eachEditableCellInRow), _class_private_method_init(this, _isTrimmedByAnotherMap), _class_private_method_init(this, _eachParent), _class_private_method_init(this, _isOperational), _class_private_method_init(this, _toPhysicalRow), _class_private_method_init(this, _toPhysicalParentRow), _class_private_method_init(this, _toggleParentAt), _class_private_method_init(this, _getFocusedRowHeaderRow), _class_private_method_init(this, _getFocusedRowHeader), _class_private_method_init(this, _getTreeArrowCommand), _class_private_method_init(this, _runTreeArrowCommand), _class_private_method_init(this, _getRowLabel), _class_private_method_init(this, _endsWithSubtreeOf), _class_private_method_init(this, _findInsertAnchor), _class_private_method_init(this, _acceptsData), _class_private_method_init(this, _waitForObjectData), _class_private_method_init(this, _stopWaitingForObjectData), _class_private_method_init(this, _resumeFor), _class_private_method_init(this, _clearCollapsedState), _class_private_method_init(this, _toTreePaths), _class_private_method_init(this, _toCollapsibleRows), _class_private_field_init(this, _skipRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _skipCoreAPIModifiers, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _collapsedParentPaths, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _stashedParentPaths, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isRebuilding, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _insertAnchor, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _awaitsDataLoad, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _waitsForObjectData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeRowMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeOnCellMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRowIndexCacheUpdated, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyFiltersMatchedRows, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onFilterData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterContextMenuDefaultOptions, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterUpdateSettings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetRowHeader, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyRowHeaderWidth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRemoveRow, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _collectDescendants, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeRemoveRow, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeAddChild, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterAddChild, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeDetachChild, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDetachChild, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeCreateRow, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterCreateRow, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeViewRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeLoadDataWhileWaiting, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeUpdateDataWhileWaiting, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeUpdateData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterUpdateData, {
            writable: true,
            value: void 0
        }), /**
   * Reference to the DataManager instance.
   *
   * @private
   * @type {object}
   */ this.dataManager = null, /**
   * Reference to the HeadersUI instance.
   *
   * @private
   * @type {object}
   */ this.headersUI = null, /**
   * Reference to the CollapsingUI instance.
   *
   * @private
   * @type {object}
   */ this.collapsingUI = null, /**
   * Reference to the ContextMenuUI instance.
   *
   * @private
   * @type {object}
   */ this.contextMenuUI = null, /**
   * Reference to the RowMoveController instance.
   *
   * @private
   * @type {object}
   */ this.rowMoveController = null, /**
   * Map of skipped rows by plugin.
   *
   * @private
   * @type {null|TrimmingMap}
   */ this.collapsedRowsMap = null, _class_private_field_set(this, _skipRender, false), _class_private_field_set(this, _skipCoreAPIModifiers, false), _class_private_field_set(this, _collapsedParentPaths, []), _class_private_field_set(this, _stashedParentPaths, null), _class_private_field_set(this, _isRebuilding, false), _class_private_field_set(this, _insertAnchor, null), _class_private_field_set(this, _awaitsDataLoad, false), _class_private_field_set(this, _waitsForObjectData, false), _class_private_field_set(this, _onBeforeRowMove, (rows, finalIndex, dropIndex, movePossible)=>{
            return this.rowMoveController.onBeforeRowMove(rows, finalIndex, dropIndex, movePossible);
        }), _class_private_field_set(this, _onBeforeOnCellMouseDown, (event, coords, TD)=>{
            this.collapsingUI.toggleState(event, coords, TD);
        }), _class_private_field_set(this, _onRowIndexCacheUpdated, ()=>{
            this.dataManager?.invalidateSetPositions();
        }), _class_private_field_set(this, _onModifyFiltersMatchedRows, (matchedRows, blankMatchedRows)=>{
            return this.dataManager.getRowsToKeepForMatches(matchedRows, blankMatchedRows);
        }), _class_private_field_set(this, _onFilterData, (index, amount, physicalRows)=>{
            this.collapsingUI.collapsedRowsStash.stash();
            this.collapsingUI.collapsedRowsStash.trimStash(physicalRows[0], amount);
            this.collapsingUI.collapsedRowsStash.shiftStash(physicalRows[0], null, -1 * amount);
            this.dataManager.filterData(index, amount, physicalRows);
            _class_private_field_set(this, _skipRender, true);
            return this.dataManager.getData().slice(); // Data contains reference sometimes.
        }), _class_private_field_set(this, _onAfterContextMenuDefaultOptions, (defaultOptions)=>{
            return this.contextMenuUI.appendOptions(defaultOptions);
        }), _class_private_field_set(this, _onAfterUpdateSettings, (newSettings)=>{
            if ('rowHeaders' in newSettings && !this.hot.hasRowHeaders()) {
                this.headersUI.removeRenderedRowAttributes();
            }
        }), _class_private_field_set(this, _onAfterGetRowHeader, (row, TH)=>{
            this.headersUI.appendLevelIndicators(row, TH);
        }), _class_private_field_set(this, _onModifyRowHeaderWidth, (rowHeaderWidth)=>{
            const minimumWidth = this.headersUI.rowHeaderWidthCache ?? 0;
            if (Array.isArray(rowHeaderWidth)) {
                // Only the first level. The cached minimum is the room THIS plugin's own header needs for its
                // indentation and its collapse button; the levels after it come from
                // `afterGetRowHeaderRenderers` and draw neither, so raising them to a deep tree's minimum
                // would inflate a narrow numbering column for nothing.
                return rowHeaderWidth.map((levelWidth, headerLevel)=>headerLevel === 0 ? Math.max(minimumWidth, levelWidth) : levelWidth);
            }
            return Math.max(minimumWidth, rowHeaderWidth);
        }), _class_private_field_set(this, _onAfterRemoveRow, (index, amount, logicRows, source)=>{
            if (source === this.pluginName) {
                return;
            }
            // Collapsing the stashed parents again is part of the removal, and it runs a tick later. The
            // removal's undo step is held open until then; otherwise the collapse records a step of its own,
            // and the first undo expands the parents. During an undo replay the hold keeps it unrecorded.
            const scope = this.hot._getOperationScope();
            const hasStash = (this.collapsingUI.lastCollapsedRows?.length ?? 0) > 0;
            const hold = hasStash || scope.isSuppressed() ? scope.hold() : null;
            const reapplyStash = ()=>{
                _class_private_field_set(this, _skipRender, false);
                this.headersUI.updateRowHeaderWidth();
                this.collapsingUI.collapsedRowsStash.applyStash();
            };
            this.hot._registerTimeout(()=>{
                try {
                    if (hold === null) {
                        reapplyStash();
                    } else {
                        hold.resume(reapplyStash);
                    }
                } finally{
                    hold?.release();
                }
            });
        }), _class_private_field_set(this, _collectDescendants, (node, removedRows)=>{
            const children = node?.__children;
            // A truthy non-array `__children` must stop the walk here. `cacheNode()` iterates whatever it is given, so
            // a string is cached as one node per character, and treating those as rows corrupts the data.
            if (!Array.isArray(children)) {
                return;
            }
            children.forEach((child)=>{
                const childRowIndex = this.dataManager.getRowIndex(child);
                // Stop at a node the cache does not know, rather than walking past it. `cacheNode()` caches a parent
                // before its children, so in a consistent cache an unknown node has no known descendants and this
                // changes nothing. It matters when the cache and the tree have drifted: a descendant the cache still
                // remembers from an earlier shape would hand back an index that now addresses a different row.
                if (childRowIndex === null) {
                    return;
                }
                removedRows.add(childRowIndex);
                _class_private_field_get(this, _collectDescendants).call(this, child, removedRows);
            });
        }), _class_private_field_set(this, _onBeforeRemoveRow, (index, amount, physicalRows)=>{
            const modifiedPhysicalRows = Array.from(physicalRows.reduce((removedRows, physicalIndex)=>{
                // Purely an optimization – the accumulator is a Set, so re-walking a subtree adds nothing. An ancestor
                // already listed this row, which means its descendants are already collected, and without this a
                // selection spanning a parent and its children walks the same subtree once per row in it.
                if (removedRows.has(physicalIndex)) {
                    return removedRows;
                }
                removedRows.add(physicalIndex);
                if (this.dataManager.isParent(physicalIndex)) {
                    _class_private_field_get(this, _collectDescendants).call(this, this.dataManager.getDataObject(physicalIndex), removedRows);
                }
                return removedRows;
            }, new Set()));
            // Modifying hook's argument by the reference.
            physicalRows.length = 0;
            // Never `push(...list)` here: the list now holds one entry per descendant, and a spread that wide
            // overflows the call stack (measured between 80k and 130k rows).
            modifiedPhysicalRows.forEach((physicalIndex)=>{
                physicalRows.push(physicalIndex);
            });
        }), _class_private_field_set(this, _onBeforeAddChild, ()=>{
            this.collapsingUI.collapsedRowsStash.stash();
        }), _class_private_field_set(this, _onAfterAddChild, (parent, element)=>{
            const newChildRowIndex = this.dataManager.getRowIndex(element);
            if (newChildRowIndex !== null) {
                this.collapsingUI.collapsedRowsStash.shiftStash(newChildRowIndex);
            }
            this.collapsingUI.collapsedRowsStash.applyStash();
            this.headersUI.updateRowHeaderWidth(undefined);
        }), _class_private_field_set(this, _onBeforeDetachChild, ()=>{
            this.collapsingUI.collapsedRowsStash.stash();
        }), _class_private_field_set(this, _onAfterDetachChild, (parent, element, finalElementRowIndex)=>{
            this.collapsingUI.collapsedRowsStash.shiftStash(finalElementRowIndex, null, -1);
            this.collapsingUI.collapsedRowsStash.applyStash();
            this.headersUI.updateRowHeaderWidth(undefined);
        }), _class_private_field_set(this, _onBeforeCreateRow, (index, amount, source)=>{
            _class_private_field_set(this, _insertAnchor, _class_private_method_get(this, _findInsertAnchor, findInsertAnchor).call(this, index, source));
        }), _class_private_field_set(this, _onAfterCreateRow, ()=>{
            this.dataManager.rewriteCache();
        }), _class_private_field_set(this, _onBeforeViewRender, (force, skipRender)=>{
            if (_class_private_field_get(this, _skipRender)) {
                skipRender.skipRender = true;
            }
        }), _class_private_field_set(this, _onBeforeLoadDataWhileWaiting, (data)=>{
            if (_class_private_method_get(this, _resumeFor, resumeFor).call(this, data)) {
                _class_private_field_get(this, _onBeforeLoadData).call(this, data);
            }
        }), _class_private_field_set(this, _onBeforeUpdateDataWhileWaiting, (data)=>{
            if (_class_private_method_get(this, _resumeFor, resumeFor).call(this, data)) {
                _class_private_field_get(this, _onBeforeUpdateData).call(this, data);
            }
        }), _class_private_field_set(this, _onBeforeLoadData, (data)=>{
            _class_private_field_set(this, _awaitsDataLoad, false);
            if (!_class_private_method_get(this, _acceptsData, acceptsData).call(this, data)) {
                return;
            }
            _class_private_method_get(this, _clearCollapsedState, clearCollapsedState).call(this, false);
            this.dataManager.setData(data);
            this.dataManager.rewriteCache();
        }), _class_private_field_set(this, _onBeforeUpdateData, (data)=>{
            if (!_class_private_method_get(this, _acceptsData, acceptsData).call(this, data)) {
                return;
            }
            const openStash = this.collapsingUI?.lastCollapsedRows;
            _class_private_field_set(this, _collapsedParentPaths, _class_private_method_get(this, _toTreePaths, toTreePaths).call(this, this.collapsingUI?.getCollapsedParents() ?? []));
            // An outer operation - add child, detach child, remove row, row move - may hold the collapsed
            // state in an open stash instead, having expanded the grid for the duration. That copy has to
            // be re-pointed as well, or `applyStash()` collapses whatever now sits at the old indexes.
            _class_private_field_set(this, _stashedParentPaths, openStash ? _class_private_method_get(this, _toTreePaths, toTreePaths).call(this, openStash) : null);
            _class_private_method_get(this, _clearCollapsedState, clearCollapsedState).call(this, true);
            this.dataManager.setData(data);
            this.dataManager.rewriteCache();
        }), _class_private_field_set(this, _onAfterUpdateData, ()=>{
            const paths = _class_private_field_get(this, _collapsedParentPaths);
            const stashedPaths = _class_private_field_get(this, _stashedParentPaths);
            _class_private_field_set(this, _collapsedParentPaths, []);
            _class_private_field_set(this, _stashedParentPaths, null);
            if (!this.collapsingUI || !this.dataManager) {
                return;
            }
            if (stashedPaths !== null) {
                this.collapsingUI.lastCollapsedRows = _class_private_method_get(this, _toCollapsibleRows, toCollapsibleRows).call(this, stashedPaths);
            }
            const parentsToCollapse = _class_private_method_get(this, _toCollapsibleRows, toCollapsibleRows).call(this, paths);
            if (parentsToCollapse.length === 0) {
                return;
            }
            // Replaying a state the user already chose is not a new action, so the hooks stay silent. The caller paints
            // once this hook returns (`replaceData()` for `updateData()`, `fitGridToSettings()` for `updateSettings()`),
            // so a render here would be a second one.
            this.collapsingUI.toggleCollapsedRows(parentsToCollapse, 'collapse', false, false);
            // The Core clamped the selection before this hook ran, against a grid that was still fully
            // expanded. Trimming does not re-clamp it - `selection.commit()` only follows hidden indexes -
            // so without this the highlight can sit past the last row.
            this.hot.selection.refresh();
        });
    }
}
function expandToLevel(level) {
    const toCollapse = [];
    const toExpand = [];
    // `batch` suspends rendering as well as index-map recalculation. This runs two passes, and each
    // one renders on its own, so without it the grid would render the intermediate state where the
    // deeper rows are briefly untrimmed.
    this.hot.batch(()=>{
        const data = this.dataManager.getData() ?? [];
        _class_private_method_get(this, _eachParent, eachParent).call(this, data, (parentRow, parentLevel)=>{
            if (parentLevel >= level) {
                toCollapse.push(parentRow);
            } else {
                toExpand.push(parentRow);
            }
        });
        // Expand from the shallowest down, so each parent is reachable when its turn comes, then
        // collapse from the deepest up.
        //
        // The expand pass is checked for a veto, not for `performed`: `performed` is also `false` when
        // every shallower parent is already open, which is the common case and must not stop the
        // collapse pass. A `beforeRowExpand` veto cancels the whole call, so the grid keeps the state it
        // had. A veto on the collapse pass below leaves the expand applied - see the method's JSDoc.
        if (toExpand.length > 0 && this.collapsingUI.applyCollapsedRowsChange(toExpand, 'expand').vetoed) {
            return;
        }
        if (toCollapse.length > 0) {
            this.collapsingUI.toggleCollapsedRows(toCollapse.reverse(), 'collapse');
        }
    });
}
function eachCollapsedRowCell(endRow, startColumn, endColumn, callback) {
    const descendants = new Set();
    this.collapsingUI.getCollapsedParents().forEach((physicalParent)=>{
        const visualParent = this.hot.toVisualRow(physicalParent);
        if (visualParent !== null && visualParent <= endRow) {
            _class_private_field_get(this, _collectDescendants).call(this, this.dataManager.getDataObject(physicalParent), descendants);
        }
    });
    for (const physicalRow of descendants){
        if (!_class_private_method_get(this, _isTrimmedByAnotherMap, isTrimmedByAnotherMap).call(this, physicalRow) && _class_private_method_get(this, _eachEditableCellInRow, eachEditableCellInRow).call(this, physicalRow, startColumn, endColumn, callback) === false) {
            return;
        }
    }
}
function eachEditableCellInRow(physicalRow, startColumn, endColumn, callback) {
    const metaManager = this.hot._getMetaManager();
    const rowObject = this.dataManager.getDataObject(physicalRow);
    // A range anchored in the row header starts at column -1, which names no cell.
    for(let visualColumn = Math.max(startColumn, 0); visualColumn <= endColumn; visualColumn++){
        const physicalColumn = this.hot.toPhysicalColumn(visualColumn) ?? visualColumn;
        const { readOnly } = metaManager.getCellMetaTransient(physicalRow, physicalColumn, {
            visualRow: physicalRow,
            visualColumn
        });
        const prop = this.hot.colToProp(visualColumn);
        if (!readOnly && prop !== null && callback({
            rowObject,
            prop
        }) === false) {
            return false;
        }
    }
    return true;
}
function isTrimmedByAnotherMap(physicalRow) {
    return this.hot.rowIndexMapper.trimmingMapsCollection.get().some((map)=>map !== this.collapsedRowsMap && map.getValueAtIndex(physicalRow) === true);
}
function eachParent(nodes, callback, level = 0) {
    nodes.forEach((node)=>{
        if (!this.dataManager.hasChildren(node)) {
            return;
        }
        const physicalRow = this.dataManager.getRowIndex(node);
        if (physicalRow !== null) {
            callback(physicalRow, level);
        }
        _class_private_method_get(this, _eachParent, eachParent).call(this, node.__children ?? [], callback, level + 1);
    });
}
function isOperational() {
    return this.enabled && !!this.dataManager && !!this.collapsingUI;
}
function toPhysicalRow(row) {
    if (!_class_private_method_get(this, _isOperational, isOperational).call(this) || !Number.isInteger(row) || row < 0) {
        return null;
    }
    const physicalRow = this.hot.toPhysicalRow(row);
    return physicalRow === null || physicalRow === undefined ? null : physicalRow;
}
function toPhysicalParentRow(row) {
    return _class_private_method_get(this, _toPhysicalRow, toPhysicalRow).call(this, row);
}
function toggleParentAt(row, action) {
    const physicalRow = _class_private_method_get(this, _toPhysicalParentRow, toPhysicalParentRow).call(this, row);
    if (physicalRow === null) {
        return false;
    }
    return this.collapsingUI.toggleCollapsedRows([
        physicalRow
    ], action);
}
function getFocusedRowHeaderRow() {
    const activeRange = this.hot.getSelectedRangeActive();
    const highlight = activeRange?.highlight;
    if (!highlight || !this.hot.selection.isCellVisible(highlight) || highlight.col !== -1 || highlight.row === null || highlight.row < 0 || activeRange.from.row !== highlight.row || activeRange.to.row !== highlight.row) {
        return null;
    }
    return highlight.row;
}
function getFocusedRowHeader() {
    return (0, _guards.isGridBodyCovered)(this.hot) ? null : _class_private_method_get(this, _getFocusedRowHeaderRow, getFocusedRowHeaderRow).call(this);
}
function getTreeArrowCommand(key) {
    const visualRow = _class_private_method_get(this, _getFocusedRowHeader, getFocusedRowHeader).call(this);
    if (visualRow === null) {
        return null;
    }
    const physicalRow = this.collapsingUI.translateTrimmedRow(visualRow);
    const isParent = this.dataManager.isParent(physicalRow);
    const isCollapsed = isParent && this.collapsingUI.areChildrenCollapsed(physicalRow);
    const isInlineEnd = key === 'ArrowRight' !== this.hot.isRtl();
    if (isInlineEnd) {
        return isCollapsed ? ()=>this.toggleParentByUser(physicalRow, 'expand') : null;
    }
    if (isParent && !isCollapsed) {
        return ()=>this.toggleParentByUser(physicalRow, 'collapse');
    }
    const parent = this.dataManager.getRowParent(physicalRow);
    const parentPhysicalRow = parent ? this.dataManager.getRowIndex(parent) : null;
    const parentVisualRow = parentPhysicalRow === null ? null : this.hot.toVisualRow(parentPhysicalRow);
    if (parentVisualRow === null || this.hot.rowIndexMapper.isHidden(parentPhysicalRow)) {
        return null;
    }
    return ()=>this.hot.selectCell(parentVisualRow, -1);
}
function runTreeArrowCommand(key) {
    _class_private_method_get(this, _getTreeArrowCommand, getTreeArrowCommand).call(this, key)?.();
    return false;
}
function getRowLabel(physicalRow) {
    const visualRow = this.hot.toVisualRow(physicalRow);
    if (visualRow === null) {
        return '';
    }
    const rowHeader = this.hot.getCell(visualRow, -1, true)?.querySelector('.rowHeader')?.textContent ?? '';
    return rowHeader.trim() === '' ? `${visualRow + 1}` : rowHeader.trim();
}
function endsWithSubtreeOf(rowObject) {
    let node = this.dataManager.getDataObject(this.dataManager.countAllRows() - 1);
    while(node){
        if (node === rowObject) {
            return true;
        }
        node = this.dataManager.getRowParent(node);
    }
    return false;
}
function findInsertAnchor(index, source) {
    if (typeof source === 'string' && source.startsWith('NestedRows.')) {
        return null;
    }
    let anchorRow = null;
    if (Number.isInteger(index) && index >= 0 && index < this.hot.countRows()) {
        anchorRow = index;
    } else if (source === AUTOFILL_INSERT_SOURCE) {
        const renderableRows = this.hot.rowIndexMapper.getRenderableIndexesLength();
        anchorRow = renderableRows > 0 ? this.hot.rowIndexMapper.getVisualFromRenderableIndex(renderableRows - 1) : null;
    }
    const physicalRow = anchorRow === null ? null : this.hot.toPhysicalRow(anchorRow);
    return physicalRow === null ? null : this.dataManager.getDataObject(physicalRow) ?? null;
}
function acceptsData(data) {
    if ((0, _isValidDataSource.isValidDataSource)(data)) {
        return true;
    }
    (0, _console.error)(WRONG_DATA_TYPE_ERROR);
    this.disablePlugin();
    _class_private_method_get(this, _waitForObjectData, waitForObjectData).call(this);
    return false;
}
function waitForObjectData() {
    if (_class_private_field_get(this, _waitsForObjectData)) {
        return;
    }
    _class_private_field_set(this, _waitsForObjectData, true);
    this.hot.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadDataWhileWaiting), 1);
    this.hot.addHook('beforeUpdateData', _class_private_field_get(this, _onBeforeUpdateDataWhileWaiting));
}
function stopWaitingForObjectData() {
    if (!_class_private_field_get(this, _waitsForObjectData)) {
        return;
    }
    _class_private_field_set(this, _waitsForObjectData, false);
    this.hot.removeHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadDataWhileWaiting));
    this.hot.removeHook('beforeUpdateData', _class_private_field_get(this, _onBeforeUpdateDataWhileWaiting));
}
function resumeFor(data) {
    if (!(0, _isValidDataSource.isValidDataSource)(data)) {
        return false;
    }
    _class_private_method_get(this, _stopWaitingForObjectData, stopWaitingForObjectData).call(this);
    if (!this.isEnabled() || this.isHardConflictBlocked()) {
        return false;
    }
    this.enablePlugin();
    return this.enabled;
}
function clearCollapsedState(untrimRows) {
    if (!this.collapsingUI) {
        return;
    }
    if (this.collapsingUI.lastCollapsedRows) {
        this.collapsingUI.lastCollapsedRows = [];
    }
    // Nothing is trimmed when no parent is collapsed, and the early return is load-bearing:
    // `core.unit.js` asserts exactly one `cacheUpdated` on init with `nestedRows: true`, and a data
    // load runs on every grid init.
    if (this.collapsingUI.collapsedRows.length === 0) {
        return;
    }
    this.collapsingUI.collapsedRows.length = 0;
    if (untrimRows) {
        this.collapsedRowsMap?.clear();
    }
}
function toTreePaths(rows) {
    return rows.map((row)=>this.dataManager.getRowTreePath(row)).filter((path)=>path !== null);
}
function toCollapsibleRows(paths) {
    return paths.map((path)=>this.dataManager.getRowIndexByTreePath(path)).filter((row)=>row !== null && this.dataManager.hasChildren(row));
}
