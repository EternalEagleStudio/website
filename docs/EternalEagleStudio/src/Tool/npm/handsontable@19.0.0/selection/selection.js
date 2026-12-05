"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return _default;
    }
});
const _highlight = /*#__PURE__*/ _interop_require_wildcard(require("./highlight/highlight"));
const _range = /*#__PURE__*/ _interop_require_default(require("./range"));
const _object = require("./../helpers/object");
const _mixed = require("./../helpers/mixed");
const _number = require("./../helpers/number");
const _localHooks = /*#__PURE__*/ _interop_require_default(require("./../mixins/localHooks"));
const _moveCells = require("./moveCells");
const _transformation = require("./transformation");
const _utils = require("./utils");
const _templateLiteralTag = require("./../helpers/templateLiteralTag");
const _errors = require("../helpers/errors");
const _a11y = require("../helpers/a11y");
const _cellBlocks = require("./cellBlocks");
const _focusOrder = require("./focusOrder");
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
/**
 * Checks if the value is a focus-position object with integer `row` and `col` fields.
 *
 * @param {unknown} value The value to check.
 * @returns {boolean}
 */ function isFocusPositionObject(value) {
    return typeof value === 'object' && value !== null && Number.isInteger(value.row) && Number.isInteger(value.col);
}
/**
 * Snaps a shifted index to the nearest non-hidden index. Used after a selection shift so a
 * single-line selection does not land on a hidden (non-rendered) row or column. Snapping is
 * limited to single-line selections - a wider range legitimately keeps hidden indexes within its
 * bounds (they stay part of copy/fill ranges), so its corners are returned unchanged. Headers
 * (negative indexes) are returned unchanged as well.
 *
 * @param {IndexMapper} indexMapper The row or column index mapper to query for visibility.
 * @param {number} index The shifted visual index to snap.
 * @param {boolean} isSingleLine Whether the selection spans a single row/column on this axis.
 * @returns {number}
 */ function snapToNearestVisible(indexMapper, index, isSingleLine) {
    if (!isSingleLine || index < 0) {
        return index;
    }
    const nearestIndex = indexMapper.getNearestNotHiddenIndex(index, 1, true);
    return nearestIndex === null ? index : nearestIndex;
}
/**
 * The grid-tracking snapshot of an update that cannot grow anything (it changes no trimmed index, or
 * nothing is selected). Shared, so such an update allocates nothing. Never mutated.
 */ const NO_GRID_TRACKING_LAYERS = new Set();
var _extenderTransformation = /*#__PURE__*/ new WeakMap(), _focusTransformation = /*#__PURE__*/ new WeakMap(), /**
   * The flag which determines if the focus selection was changed.
   *
   * @type {boolean}
   */ _isFocusSelectionChanged = /*#__PURE__*/ new WeakMap(), /**
   * When sets disable highlighting the headers even when the logical coordinates points on them.
   *
   * @type {boolean}
   */ _disableHeadersHighlight = /*#__PURE__*/ new WeakMap(), /**
   * The source of the selection. It can be one of the following values: `mouse`, `unknown` or any other string.
   *
   * @type {'mouse' | 'unknown' | string}
   */ _selectionSource = /*#__PURE__*/ new WeakMap(), /**
   * `true` while the current selection transformation is driven by Tab / Shift+Tab navigation. Tab
   * cycles through cells keeping the row it moves along, so a plugin adjusting a horizontal move
   * (mergeCells) can tell it apart from an arrow key, whose delta is otherwise identical.
   *
   * @type {boolean}
   */ _duringTabNavigation = /*#__PURE__*/ new WeakMap(), /**
   * The number of expected layers. It is used mostly to track when the last selection layer of non-contiguous
   * selection is applied, thus the viewport scroll is triggered.
   *
   * @param {number}
   */ _expectedLayersCount = /*#__PURE__*/ new WeakMap(), /**
   * The index of the active range layer. Active range layer is the layer that has visible focus highlight.
   * Focus highlight may jump between selection range layers.
   *
   * @type {number}
   */ _activeSelectionLayer = /*#__PURE__*/ new WeakMap(), /**
   * Physical-coordinate copies captured independently for row and column trimming cache rebuilds.
   * They exist only while an editor is open, so ordinary mapper updates do not retain selection state.
   *
   * A STACK per axis, not one slot, because `IndexMapper#updateCache()` can nest: a consumer of
   * `hidingChangesObservable` (emitted between `beforeCacheUpdate` and `cacheUpdated`) that touches
   * a trimming map runs a whole inner update inside the outer one's window. One slot per axis let
   * the inner update's capture overwrite the outer's, and its `afterCacheUpdate` discard clear it -
   * the outer restore then silently did nothing and left the selection on stale coordinates with an
   * editor open, which is the corruption this class exists to prevent. Every entry is pushed by
   * `capturePhysicalSelection()` (`null` when the update must not restore) and popped by
   * `discardPhysicalSelectionSnapshot()`, which `IndexMapper` pairs through a `finally`.
   *
   * @type {Array[]}
   */ _physicalSelectionSnapshots = /*#__PURE__*/ new WeakMap(), /**
   * The layers whose extent covered the WHOLE axis when an index-mapper update started, one set per
   * update, kept per axis as a stack for the same nesting reason as
   * {@link Selection#physicalSelectionSnapshots}. Pushed by `capturePhysicalSelection()` whether or not
   * an editor is open, and popped beside that snapshot by `discardPhysicalSelectionSnapshot()`.
   *
   * `fitGridTrackingExtents()` reads it to re-pin those layers to the post-update axis length, which
   * is what lets a full-column selection or a select-all GROW when an untrim brings rows back
   * (DEV-152). Coverage has to be measured here, before the update, because afterwards the range
   * cannot tell "covered the old axis" apart from "named the first N records".
   *
   * @type {object}
   */ _gridTrackingLayerSnapshots = /*#__PURE__*/ new WeakMap(), /**
   * The grid-tracking layers whose grow `fitGridTrackingExtents()` had to postpone, per axis. A grow
   * waits while an `alter()` scope is open or while `Core` replaces the data set, and is applied
   * when the last of those closes (`resumeShifts()`, `resumeGridTrackingFits()`).
   *
   * @type {object}
   */ _pendingGridTrackingFits = /*#__PURE__*/ new WeakMap(), /**
   * The number of open data-replacement scopes (`suspendGridTrackingFits()`). While any is open, the
   * `DataMap` may be torn down, so a grow cannot commit its highlights and is postponed.
   *
   * @type {number}
   */ _gridTrackingFitSuspensions = /*#__PURE__*/ new WeakMap(), /**
   * The axis whose restore dropped the whole selection and still owes an `afterDeselect`, or `null`.
   *
   * Tagged with the axis rather than a bare flag so the notification cannot be consumed by the other
   * axis: a consumer of `afterRowSequenceCacheUpdate` that triggers a COLUMN mapper update nests a
   * `cacheUpdated` whose notification would otherwise fire the row axis's debt early - before
   * `EditorManager` has discarded the stranded editor, which is the whole point of deferring it.
   *
   * @type {'row'|'column'|null}
   */ _deferredDeselect = /*#__PURE__*/ new WeakMap(), /**
   * Visual layer index of the range currently hovered while `selectionHandles` is on, or `null`.
   *
   * @type {number | null}
   */ _handlesHoveredLayer = /*#__PURE__*/ new WeakMap(), /**
   * The PHYSICAL row of the record the active highlight points at, or `null` when there is no
   * selection or the highlight sits on a header.
   *
   * The highlight itself stores a VISUAL coordinate, which a trimming index map can invalidate
   * without touching it - the collapsed visual space no longer holds the record the user picked.
   * The physical index is what survives that, and `IndexMapper#updateCache()` rebuilds every cache
   * BEFORE it fires `cacheUpdated`, so it cannot be recovered afterwards. It has to be captured
   * while the selection is being laid, which is what `#captureHighlightRecord()` does.
   *
   * @type {number | null}
   */ _highlightPhysicalRow = /*#__PURE__*/ new WeakMap(), /**
   * Set by `destroy()`. Laying a range closes and saves an open editor, and a listener of that save can
   * destroy the grid while a method of this class is still running. The methods that lay more than one
   * range, or fire a hook after the range, stop when it is set.
   *
   * @type {boolean}
   */ _isDestroyed = /*#__PURE__*/ new WeakMap(), /**
   * The PHYSICAL column of the record the active highlight points at, or `null`. The column twin of
   * {@link Selection#highlightPhysicalRow}.
   *
   * @type {number | null}
   */ _highlightPhysicalColumn = /*#__PURE__*/ new WeakMap(), /**
   * The selection layers whose ROW extent spans the whole grid by construction rather than naming
   * particular records - a full-column selection or a select-all.
   *
   * Kept per LAYER, like the header-selection sets beside it: a non-contiguous selection can hold a
   * full column in one layer and a plain cell range in another, and the repair judges whichever
   * layer is active.
   *
   * Recorded by the API that creates such a selection, because nothing about the resulting range
   * can be read back to tell the two apart later. The tempting signals all fail: the range's own
   * corner is only negative when the grid renders headers (`colHeaders` is off by default),
   * `isEntireColumnSelected()` measures the range against the CURRENT row count that a trim has
   * already changed, and the header-selection sets exclude a corner select-all by design.
   *
   * @type {Set<number>}
   */ _rowExtentSpansGrid = /*#__PURE__*/ new WeakMap(), /**
   * The selection layers whose COLUMN extent spans the whole grid by construction - a full-row
   * selection or a select-all. The column counterpart of {@link Selection#rowExtentSpansGrid}.
   *
   * @type {Set<number>}
   */ _columnExtentSpansGrid = /*#__PURE__*/ new WeakMap(), /**
   * The structural-change scopes currently open, innermost last. `alter()` opens one around its
   * whole run.
   *
   * A scope's `sequence` orders it against the others, and it is stamped when that scope's DATA
   * CHANGE lands - not when the scope opens. The two are different orders, and only the first one
   * is correct: a nested `alter()` fired from a `before*` hook makes its change BEFORE the enclosing
   * call makes its own, while one fired from an `after*` hook or a cache-update makes it after.
   * Ordering by scope-open time gets the `before*` case backwards and shifts the selection the wrong
   * way (DEV-2755 review).
   *
   * A scope with no data change of its own - an amount-0 `alter()` - is stamped when it asks for its
   * shift instead, which puts it after whatever had already changed by then.
   *
   * A scope that does not OWN its count changes (`ownsIndexChange: false`) is never stamped. `Core`
   * opens one around the spare rows and columns it appends by itself, so such an append is never
   * read as the enclosing `alter()`'s own change landing.
   *
   * @type {Array}
   */ _shiftScopes = /*#__PURE__*/ new WeakMap(), /**
   * Hands out the scope sequence numbers.
   *
   * @type {number}
   */ _shiftSequence = /*#__PURE__*/ new WeakMap(), /**
   * Row shifts held back while an enclosing scope still owes the selection a repair.
   *
   * @type {Array}
   */ _pendingRowShifts = /*#__PURE__*/ new WeakMap(), /**
   * The column counterpart of `#pendingRowShifts`.
   *
   * @type {Array}
   */ _pendingColumnShifts = /*#__PURE__*/ new WeakMap(), /**
   * Supplies the blocks (merged cells) a cell range must cover whole, or `null` when nothing groups cells.
   */ _cellBlockProvider = /*#__PURE__*/ new WeakMap(), /**
   * The cell the highlight was on before it snapped to a block's top-left. An arrow key moves from
   * that cell, so a vertical move out of a block keeps the column it was entered on. Set where the
   * highlight settles, used once by the next arrow-key move, and cleared by a new selection.
   */ _blockEntryFocus = /*#__PURE__*/ new WeakMap(), _blockFocusOrder = /*#__PURE__*/ new WeakMap(), /**
   * The step of the focus move in progress, as the public `modifyTransformFocus` hook left it.
   */ _focusDelta = /*#__PURE__*/ new WeakMap(), /**
   * Applies the row and column highlights (the `currentRowClassName` / `currentColClassName` indicator)
   * for the given cell range.
   *
   * @param {CellRange} cellRange The cell range to highlight.
   * @param {object | null | undefined} rowHighlight The row highlight instance.
   * @param {object | null | undefined} columnHighlight The column highlight instance.
   */ _applyRowColumnHighlights = /*#__PURE__*/ new WeakSet(), /**
   * Builds the header-extent coordinates a row/column highlight spans – the row and column ends in
   * header space. Shared by the row/column highlight and the header highlight so the asymmetric
   * `from` clamp stays in one place.
   *
   * @param {CellRange} cellRange The cell range to highlight.
   * @param {boolean} spanAllHeaderLevels When `true`, the header axis spans every rendered header
   * level (leaf to outermost group), as `currentRowClassName`/`currentColClassName` do. When `false`,
   * it stays pinned to the leaf level only – the plain header highlight (`currentHeaderClassName`,
   * on by default) deliberately does not widen to parent/group header cells, unlike the active-header
   * highlight (`Ctrl`+`Space`), which already spans every level through a separate code path.
   * @returns {{ rowCoordsFrom: CellCoords, rowCoordsTo: CellCoords, columnCoordsFrom: CellCoords, columnCoordsTo: CellCoords }}
   */ _createHeaderExtentCoords = /*#__PURE__*/ new WeakSet(), /**
   * Applies header-type highlights for the given cell range.
   *
   * @param {CellRange} cellRange The cell range to highlight.
   * @param {number} layerLevel The selection layer being painted.
   * @param {number} countRows The total number of rows.
   * @param {number} countCols The total number of columns.
   * @param {object | null | undefined} rowHeaderHighlight The row header highlight instance.
   * @param {object | null | undefined} columnHeaderHighlight The column header highlight instance.
   * @param {object | null | undefined} activeRowHeaderHighlight The active row header highlight instance.
   * @param {object | null | undefined} activeColumnHeaderHighlight The active column header highlight instance.
   * @param {object | null | undefined} activeCornerHeaderHighlight The active corner header highlight instance.
   */ _applyHeaderHighlights = /*#__PURE__*/ new WeakSet(), /**
   * Sets the selection focus, as `setRangeFocus()` does. Enter and Tab pass `placedEntry`: their focus
   * is already on a block's first visible cell, so the highlight is not snapped, and `placedEntry` is
   * the cell an arrow key leaves the block from. A selection that a hook starts from inside goes
   * through `setRangeFocus()` and gets neither.
   *
   * @param {CellCoords} coords The CellCoords instance with defined visual coordinates.
   * @param {number} layerIndex The layer index to set the focus on.
   * @param {CellCoords | null} placedEntry The entry cell of a focus Enter or Tab placed, or `null`.
   */ _setRangeFocus = /*#__PURE__*/ new WeakSet(), /**
   * Drops every held shift on both axes. Each one was computed for the selection that existed when
   * it was recorded, so a selection laid or cleared since then is not one it can describe.
   */ _discardHeldShifts = /*#__PURE__*/ new WeakSet(), /**
   * Writes every held shift on both axes.
   */ _flushShifts = /*#__PURE__*/ new WeakSet(), /**
   * Stamps the innermost open scope if its data change has not stamped it already, and returns the
   * number a shift asked for now belongs to.
   *
   * @returns {number}
   */ _stampInnermostScope = /*#__PURE__*/ new WeakSet(), /**
   * Whether a scope OUTSIDE the innermost one has already changed the data and not yet repaired the
   * selection for it. That is the only state in which a nested shift has to wait.
   *
   * @returns {boolean}
   */ _hasPendingEnclosingChange = /*#__PURE__*/ new WeakSet(), /**
   * Orders the recorded shifts by the moment the change behind each one landed, and reduces them to
   * the `[index, amount]` pairs the fold works on.
   *
   * @param {Array} pending The recorded shifts for one axis.
   * @returns {Array<Array<number>>}
   */ _takeShifts = /*#__PURE__*/ new WeakSet(), /**
   * Applies a sequence of row shifts to the last selection layer as one update.
   *
   * The arithmetic is folded first and the result is clamped into the grid ONCE, at the end. Writing
   * each shift on its own would clamp in between, and an intermediate clamp both applies a repair
   * another shift in the sequence still owes and exposes an out-of-range selection to
   * `afterSelection` (DEV-2755).
   *
   * @param {Array<Array<number>>} shifts The `[visualRowIndex, amount]` pairs to apply, in order.
   */ _applyRowShifts = /*#__PURE__*/ new WeakSet(), /**
   * Applies a sequence of column shifts to the last selection layer as one update. The column
   * counterpart of `#applyRowShifts()`, and it folds and clamps for the same reason.
   *
   * @param {Array<Array<number>>} shifts The `[visualColumnIndex, amount]` pairs to apply, in order.
   */ _applyColumnShifts = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the range is exactly one block, so the user sees it as one cell. Only the block
   * covering the range's top-start cell can match, so it costs one lookup. Header coordinates count
   * as `0`, so a full column whose only cells are one block counts as that block.
   *
   * @param {CellRange} cellRange The range to test.
   * @returns {boolean}
   */ _isOneCellBlock = /*#__PURE__*/ new WeakSet(), /**
   * Lays a cell range out over the blocks before its highlight is set: the range grows until it cuts
   * no block, and the highlight moves onto the top-left of the block it sits in. The cell the
   * highlight was on is remembered for the next arrow-key move. A range made from a header is left
   * as it is, and its highlight is remembered as it is.
   *
   * @param {CellRange} cellRange The range being changed, in place.
   * @param {CellCoords | null} [placedEntry=null] For a focus Enter or Tab placed, the cell to remember
   * instead of the highlight, which is then left where it is.
   */ _applyCellBlocks = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the layer the selection is changing was made from a column or a row header. Enter
   * or Tab can make that an earlier layer than the last one.
   *
   * @returns {boolean}
   */ _isActiveLayerSelectedByHeader = /*#__PURE__*/ new WeakSet(), /**
   * Changes an arrow-key step that starts in a block so it leaves the whole block (DEV-161). First
   * the highlight goes back to the cell the block was entered on, so a vertical move keeps the entry
   * column. A horizontal move onto the cell beside the block lands on the block's topmost visible
   * row, so a block is addressed by its top-left however it was entered (DEV-102). Tab keeps its row.
   *
   * @param {CellCoords} delta The step, changed in place.
   */ _stepOverCellBlock = /*#__PURE__*/ new WeakSet(), /**
   * Changes a Shift+Arrow step so the range's end leaves every block it would stop inside. The step
   * starts from the edge line that cuts no block, and a scratch copy of the range is grown over the
   * blocks the moved end touches, so the end lands past them. A range made from a header keeps its
   * own extent: it crosses every block in its columns or rows.
   *
   * @param {CellCoords} delta The step, changed in place.
   */ _stepEndOverCellBlocks = /*#__PURE__*/ new WeakSet(), /**
   * Changes the Shift+Arrow step on one axis. See `#stepEndOverCellBlocks()`.
   *
   * @param {'row'|'col'} axis The axis to change.
   * @param {CellCoords} delta The step, changed in place.
   * @param {CellRange} range The range being extended.
   * @param {CellRange} scratchRange A copy of the range, grown in place.
   * @param {CellBlock[]} blocks The blocks on screen.
   */ _stepEndAxisOverBlocks = /*#__PURE__*/ new WeakSet(), /**
   * Returns the index mapper of an axis.
   *
   * @param {'row'|'col'} axis The axis.
   * @returns {IndexMapper}
   */ _getAxisIndexMapper = /*#__PURE__*/ new WeakSet(), /**
   * Counts the rendered rows or columns between two visual indexes, both included.
   *
   * @param {'row'|'col'} axis The axis to count on.
   * @param {number} from The first visual index.
   * @param {number} to The last visual index.
   * @returns {number}
   */ _countRenderableInRange = /*#__PURE__*/ new WeakSet(), /**
   * Returns the direction a range runs in along an axis (`N-S` or `S-N` for rows, `W-E` or `E-W` for
   * columns).
   *
   * @param {CellRange} range The range.
   * @param {'row'|'col'} axis The axis.
   * @returns {string}
   */ _getAxisDirection = /*#__PURE__*/ new WeakSet(), /**
   * Finds where Enter or Tab moves the focus inside a range that holds blocks (DEV-161). The focus
   * walks the focus order instead of the cells: it stops once on each block the layer covers whole,
   * never on a cell a block covers, and wraps to the next layer when the rest of this one is blocks.
   * Returns `null` with no provider or no step, and the cell-by-cell move stands.
   *
   * @param {CellCoords} transformedCoords Where the cell-by-cell move put the focus.
   * @param {number} transformedLayer The layer the cell-by-cell move put the focus on.
   * @returns {{coords: CellCoords, entry: CellCoords, layerIndex: number} | null}
   */ _findBlockFocus = /*#__PURE__*/ new WeakSet(), /**
   * Builds the focus order from the selection, puts it on the node the focus is on, and steps it
   * once in the direction of the move.
   *
   * @param {CellRange} range The active range, before the move.
   * @param {{row: number, col: number}} delta The step of the move.
   * @returns {FocusNodeData}
   */ _stepBlockFocusOrder = /*#__PURE__*/ new WeakSet(), /**
   * Puts the highlight back on the cell the block was entered on, where that cell is still rendered,
   * and forgets it.
   *
   * @param {CellCoords} highlight The highlight of the range being moved, changed in place.
   */ _restoreBlockEntryFocus = /*#__PURE__*/ new WeakSet(), /**
   * Changes the step on one axis so it moves from the highlight past the block's far edge, onto the
   * nearest visible line. With no visible line there, the step runs to the grid's edge.
   *
   * @param {'row'|'col'} axis The axis to change.
   * @param {CellCoords} delta The step, changed in place.
   * @param {CellCoords} highlight The highlight the step starts from.
   * @param {CellBlock} block The block the highlight sits in.
   * @returns {boolean} `true` when the step lands on the visible line next to the block.
   */ _stepAxisOverBlock = /*#__PURE__*/ new WeakSet(), /**
   * Captures the record the active highlight points at, so a later trimming index map can be asked
   * whether that record is still there. Runs wherever the highlight settles - see
   * {@link Selection#highlightPhysicalRow} for why it cannot be read back on demand.
   *
   * @private
   */ _captureHighlightRecord = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether one axis of a coordinate has been left past the last index.
   *
   * Applied to the highlight AND to both range corners, because a paste sizes its fill loop from
   * the corners: a range whose far corner outruns the axis writes down to it and appends records,
   * whatever the highlight is doing.
   *
   * @private
   * @param {number | null} visualIndex The visual index on that axis.
   * @param {number} count The number of visual indexes on that axis.
   * @returns {boolean}
   */ _isAxisOutOfRange = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether one axis of the highlight no longer addresses the record it was captured on,
   * although the coordinate itself still addresses something.
   *
   * This is the half an open editor is exempt from: a write through such a coordinate lands on a
   * real record rather than appending, and `EditorManager` keeps the selection there on purpose.
   *
   * @private
   * @param {number | null} visualIndex The highlight's visual index on that axis.
   * @param {number | null} physicalIndex The captured physical index on that axis, if any.
   * @param {IndexMapper} indexMapper The index mapper for that axis.
   * @param {number} count The number of visual indexes on that axis.
   * @returns {boolean}
   */ _isAxisRecordGone = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the current selection is eligible for a `moveCells` drag at all: the feature is
   * on (the setting is enabled AND the plugin has not been disabled at runtime), no editor is open,
   * visual selection is not disabled, and the selection shape passes {@link canMoveRange}
   * (exactly one contiguous range that is not a full row, full column, or header selection).
   * Mirrors the eligibility gate applied when a move drag starts, so the move zone and grab
   * cursor never show for a selection that a drag would reject. The editor check matches
   * {@link Selection#isCellCornerVisible} — starting a drag mid-edit would swallow the mousedown
   * that normally commits the editor, so the release could rewrite a cell whose editor still holds
   * an uncommitted value.
   *
   * @private
   * @returns {boolean}
   */ _isSelectionMovable = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the fill handle may be drawn at all. The `fillHandle` setting alone is not enough:
   * once the Autofill plugin is disabled or destroyed at runtime (`getPlugin('autofill').destroy()`)
   * the setting still reads `true`, and a handle drawn from it does nothing when dragged (DEV-775).
   * A grid that never registered the plugin (a tree-shaken build without `AutofillPlugin`) keeps
   * drawing the handle from the setting, as it always has - that is a separate question, and hiding
   * it there would change every such grid's look. A non-contiguous selection hides it too (DEV-540).
   *
   * @returns {boolean}
   */ _isFillHandleAvailable = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the selection consists of more than one range (Ctrl/Cmd+click, or `selectCells()`
   * with several ranges). The fill handle is hidden then (DEV-540), as in spreadsheet applications:
   * Autofill fills from the last range only, so a handle there would silently ignore every other one.
   * `isMultiple()` cannot answer this – it asks whether the ACTIVE range spans more than one cell.
   *
   * @returns {boolean}
   */ _isNonContiguous = /*#__PURE__*/ new WeakSet(), /**
   * Re-indexes the current update's grid-tracking snapshot after a restore re-indexed the layers,
   * like every other layer-keyed set. Left on the pre-restore indexes, a dropped layer would hand its
   * slot to the next one, and `fitGridTrackingExtents()` could grow a full-column layer the user had
   * shrunk, because it still carries the sticky "spans the grid" flag.
   *
   * @param {'row'|'column'} axis The mapper axis whose snapshot is re-indexed.
   * @param {Array} restoredRanges The kept layers with their pre-restore indexes.
   */ _remapGridTrackingLayerSnapshot = /*#__PURE__*/ new WeakSet(), /**
   * Drops the whole selection from inside a restore, and OWES the `afterDeselect` that a
   * `deselect()` would have run.
   *
   * The notification cannot be sent from here. `Core` answers `afterDeselect` with
   * `EditorManager#closeEditor()`, which SAVES the pending value, and this runs before the public
   * cache-update hooks - so the editor whose record the trim removed is still open, and closing it
   * would commit the edit through the coordinates this drop exists to abandon, appending records.
   * `EditorManager` discards that editor inside those hooks; `notifyDeferredDeselect()` fires
   * afterwards, when closing is a no-op. On develop the same drop went through
   * `deselectIfHighlightStranded()`, which is already past that point, which is why it could
   * deselect directly.
   *
   * @param {'row'|'column'} axis The mapper axis whose restore dropped the selection.
   */ _clearForRestore = /*#__PURE__*/ new WeakSet(), /**
   * Whether a grid-tracking grow has to wait - see `fitGridTrackingExtents()`.
   *
   * @returns {boolean}
   */ _isGridTrackingFitPostponed = /*#__PURE__*/ new WeakSet(), /**
   * Applies the grows `fitGridTrackingExtents()` postponed, once neither window is open any more.
   */ _flushPendingGridTrackingFits = /*#__PURE__*/ new WeakSet(), /**
   * Drops every postponed grid-tracking grow on both axes.
   */ _discardPendingGridTrackingFits = /*#__PURE__*/ new WeakSet(), /**
   * Moves the far corner of each listed layer onto the last index of the axis as it is now.
   *
   * A layer is re-checked against the CURRENT flags, because a repair that ran since the coverage was
   * measured may have dropped or re-indexed the layers the set names.
   *
   * @param {'row'|'column'} axis The axis to pin.
   * @param {ReadonlySet<number>} gridTrackingLayers The layers that covered the whole axis.
   * @returns {boolean} Whether any layer changed.
   */ _pinGridTrackingLayers = /*#__PURE__*/ new WeakSet(), /**
   * Commits a grid-tracking fit the way the shrink side commits its clamp: through `refresh()`, under
   * the `shift` source unless a caller named one, so the selection hooks fire for the grow as they do
   * for the shrink, and a listener that keeps state per selection (`afterSelectionEnd`) sees the grown
   * range. `shift` keeps the viewport still and the editor closed, which is what `alter()`'s own re-lay
   * of the selection does.
   *
   * With an editor open the editor owns the selection and the hooks would re-prepare it, so the
   * highlights are re-committed directly instead, as the editor-open restore does.
   */ _commitGridTrackingFit = /*#__PURE__*/ new WeakSet(), /**
   * Runs `refresh()` under the `shift` source when no caller named one. `refresh()` otherwise marks
   * `refresh`, which scrolls the viewport to the re-laid selection - a trim or an untrim under a
   * full-column selection would jump a scrolled grid to its top or bottom.
   */ _refreshAsShift = /*#__PURE__*/ new WeakSet(), /**
   * Maps all three coordinate sets in a selection range through a coordinate factory.
   *
   * @param {CellRange} range The range whose coordinates should be mapped.
   * @param {function(CellCoords): CellCoords} mapCoords The coordinate mapping function.
   * @returns {CellRange} The mapped range.
   */ _mapRangeCoordinates = /*#__PURE__*/ new WeakSet(), /**
   * Converts a visual index to a physical one while preserving header sentinels and unresolved
   * coordinates.
   *
   * @param {number|null} index The visual index.
   * @param {IndexMapper} indexMapper The axis mapper.
   * @returns {number|null} The physical index.
   */ _getPhysicalIndex = /*#__PURE__*/ new WeakSet(), /**
   * Collects the layers whose extent covers the whole axis right now, measured by `#spansWholeAxis()`
   * against the axis's current not-trimmed length.
   *
   * @param {'row'|'column'} axis The axis to measure.
   * @returns {Set<number>} The indexes of the layers that span the whole axis.
   */ _collectGridTrackingLayers = /*#__PURE__*/ new WeakSet(), /**
   * Tests whether a layer's extent along one axis TRACKS THE GRID rather than naming records. It
   * takes BOTH a declaration of intent and the geometry to back it, and neither half is sufficient:
   *
   *   - Intent comes from the `…ExtentSpansGrid` set for this axis, written by `selectAll()`,
   *     `selectColumns()` and `selectRows()`. Geometry alone would mean a drag-selected range that
   *     happens to reach both ends of the grid gets re-pinned, and it names records - so a later
   *     untrim would grow it onto records the user never selected.
   *   - Geometry is required because that set is STICKY: it is written when the selection is laid
   *     and cleared only wholesale, so a `Shift+Up` that shrinks a full-column selection to rows 0-3
   *     leaves it still saying "spans the grid". Re-pinning then grows the range back to the whole
   *     column and `Ctrl+Enter` fills a row the user had excluded.
   *
   * The `selectedByRowHeader` / `selectedByColumnHeader` sets are NOT consulted, which their own
   * field JSDoc explains: they are written only when a header is rendered, so they answer "should a
   * header be highlighted", not "does this extent span the grid".
   *
   * Only meaningful BEFORE an index-mapper update: afterwards the length is the new one and the range
   * still describes the old space.
   *
   * @param {CellRange} range The visual range of the layer.
   * @param {number} layerIndex The layer index of the range.
   * @param {'row'|'column'} axis The axis to test.
   * @param {number} axisLength The not-trimmed length of that axis.
   * @returns {boolean}
   */ _spansWholeAxis = /*#__PURE__*/ new WeakSet(), /**
   * Tests whether every real coordinate in a physical range resolved on the updated axis.
   *
   * @param {CellRange} range The range mapped to physical coordinates.
   * @param {'row'|'column'} axis The mapped axis.
   * @returns {boolean} Whether all three coordinates resolved.
   */ _hasResolvedPhysicalRange = /*#__PURE__*/ new WeakSet(), /**
   * Records the physical indexes a range covers along one axis, in `from`-to-`to` order, so a
   * trimmed corner can later be shrunk onto the nearest record the user actually selected.
   *
   * Whole-row and whole-column layers are skipped: they re-pin to the axis boundaries on restore,
   * so walking their span would cost one pass over the grid for a result that is never read.
   *
   * @param {CellRange} range The range being captured, in visual coordinates.
   * @param {'row'|'column'} axis The mapper axis being updated.
   * @param {IndexMapper} indexMapper The mapper for that axis, still holding its pre-update cache.
   * @param {boolean} spansAxis Whether the range's extent along this axis covered the whole axis.
   * @returns {number[]} The covered physical indexes, without header sentinels.
   */ _capturePhysicalSpan = /*#__PURE__*/ new WeakSet(), /**
   * Finds the visual index of the first record in a captured span that survived the update,
   * scanning from whichever end of the range lost its corner.
   *
   * @param {number[]} physicalSpan The physical indexes the range covered, in `from`-to-`to` order.
   * @param {'row'|'column'} axis The mapper axis being restored.
   * @param {boolean} searchFromStart Whether to scan from the `from` end rather than the `to` end.
   * @returns {number|null} The surviving record's visual index, or `null` when none survived.
   */ _nearestSurvivingVisualIndex = /*#__PURE__*/ new WeakSet(), /**
   * Converts a physical index to a visual one while preserving header sentinels.
   *
   * @param {number|null} index The physical index.
   * @param {IndexMapper} indexMapper The axis mapper.
   * @returns {number|null} The visual index.
   */ _getVisualIndex = /*#__PURE__*/ new WeakSet(), /**
   * Creates post-update visual coordinates from one axis's physical snapshot.
   *
   * @param {CellCoords} physicalCoords The physical-coordinate snapshot.
   * @param {CellCoords} visualCoordsBeforeUpdate The coordinates before the mapper update.
   * @param {'row'|'column'} axis The mapper axis being restored.
   * @param {number} [forcedVisualIndex] A boundary required by a whole-row or whole-column selection.
   * @param {number|null} [fallbackVisualIndex=null] Where the coordinate lands when its record was trimmed.
   * @returns {CellCoords|null} Rebased visual coordinates, or `null` for a trimmed record.
   */ _createVisualCoords = /*#__PURE__*/ new WeakSet(), /**
   * Restores one range. A partially trimmed range SHRINKS onto its surviving records rather than
   * being dropped, because `Ctrl+Enter` fills every selected layer: dropping a partially trimmed
   * layer would leave the records the user actually selected unwritten while the fill still reached
   * the layers that survived, writing the typed value onto records they never edited. Trimming only
   * removes records, so the survivors of a contiguous range stay contiguous and a `CellRange` still
   * describes them exactly. The ACTIVE layer with nothing left parks on its focus's pre-update slot
   * when the trim left that slot in range, and is dropped when the slot addresses nothing; a
   * non-active layer is dropped either way, as it is when its focus alone was trimmed, rather than
   * having its highlight moved onto a neighbouring record.
   *
   * Whole-row and whole-column ranges keep spanning the complete opposite axis after its size changes.
   *
   * @param {CellRange} physicalRange The physical-coordinate snapshot.
   * @param {CellRange} visualRange The range before the mapper update.
   * @param {number[]} physicalSpan The physical indexes the range covered along the restored axis.
   * @param {boolean} spansAxis Whether the range's extent along this axis covered the whole axis.
   * @param {number} layerIndex The range's original layer index.
   * @param {'row'|'column'} axis The mapper axis being restored.
   * @param {PhysicalSelectionSnapshot} snapshot The selection state captured with the range.
   * @returns {CellRange|null} The restored range, or `null` when it has nothing left to describe.
   */ _restorePhysicalRange = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a restored rectangle covers a record the captured range did not.
   *
   * A trimming map does not only REMOVE records: `IndexMapper` raises `trimmedIndexesChanged` for any
   * trimming-map write, so clearing a filter or calling `untrimRow()` reaches the restore too. The
   * survivors of a removal stay contiguous, which is what lets a shrunk range still be one
   * `CellRange` - but a record REVEALED between two corners lands inside the rectangle those corners
   * describe, and `Ctrl+Enter` would then fill a row the user never selected.
   *
   * Grid-tracking extents are exempt: their corners name no records, so covering a revealed record
   * is exactly what they are supposed to do.
   *
   * @param {CellCoords} from The restored `from` corner.
   * @param {CellCoords} to The restored `to` corner.
   * @param {number[]} physicalSpan The physical indexes the range covered before the update.
   * @param {boolean} spansAxis Whether the range's extent along this axis covered the whole axis.
   * @param {'row'|'column'} axis The mapper axis being restored.
   * @returns {boolean}
   */ _coversForeignRecords = /*#__PURE__*/ new WeakSet(), /**
   * Re-indexes a set of layer markers after unresolved ranges are removed. Every piece of selection
   * state keyed by layer index goes through this - the two header-selection sets and the two
   * grid-tracking extent sets - because dropping one layer shifts every layer below it.
   *
   * @param {Set<number>} layers The original layer indexes.
   * @param {Array} restoredRanges The ranges that survived restoration.
   * @returns {Set<number>} Markers aligned with the restored range array.
   */ _remapLayerSet = /*#__PURE__*/ new WeakSet();
/**
 * @class Selection
 * @util
 */ class Selection {
    /**
   * Updates the CSS class names used for row, column, header, and active header highlights based on
   * the current settings. Call this after settings change via `updateSettings()`.
   */ updateHighlightClassNames() {
        this.highlight.updateHighlightClassNames({
            rowClassName: this.settings.currentRowClassName,
            columnClassName: this.settings.currentColClassName,
            headerClassName: this.settings.currentHeaderClassName,
            activeHeaderClassName: this.settings.activeHeaderClassName
        });
    }
    /**
   * Gets all selection range layers of the selection.
   *
   * @returns {SelectionRange}
   */ getSelectedRange() {
        return this.selectedRange;
    }
    /**
   * Gets the active selection range layer.
   *
   * @returns {CellRange}
   */ getActiveSelectedRange() {
        return this.selectedRange.peekByIndex(_class_private_field_get(this, _activeSelectionLayer));
    }
    /**
   * Gets the index of the active selection range layer.
   *
   * @returns {number}
   */ getActiveSelectionLayerIndex() {
        return _class_private_field_get(this, _activeSelectionLayer);
    }
    /**
   * Sets the index of the active selection range layer.
   *
   * @param {number} layerIndex The index of the active selection range layer.
   */ setActiveSelectionLayerIndex(layerIndex) {
        _class_private_field_set(this, _activeSelectionLayer, layerIndex);
    }
    /**
   * Marks the source of the selection. It can be one of the following values: `mouse`, or any other string.
   * Also clears the Tab-navigation flag, so a later command cannot inherit a stale Tab classification
   * if the previous transform threw before `markEndSource()`. Call `markTabNavigation()` after this
   * when the command itself is Tab / Shift+Tab.
   *
   * @param {'mouse' | 'unknown' | string} sourceName The source name.
   */ markSource(sourceName) {
        _class_private_field_set(this, _selectionSource, sourceName);
        // Every command opens with `markSource()`, so clearing the Tab-navigation flag here resets a
        // flag a throw might have left set, before the next command's transform reads it. A Tab command
        // calls `markTabNavigation()` right after, to set it for its own transform.
        _class_private_field_set(this, _duringTabNavigation, false);
    }
    /**
   * Marks that the current selection transformation is driven by Tab / Shift+Tab navigation.
   */ markTabNavigation() {
        _class_private_field_set(this, _duringTabNavigation, true);
    }
    /**
   * Returns whether the current selection transformation is driven by Tab / Shift+Tab navigation.
   *
   * @returns {boolean}
   */ isDuringTabNavigation() {
        return _class_private_field_get(this, _duringTabNavigation);
    }
    /**
   * Marks end of the selection source. It restores the selection source to default value which is 'unknown'.
   */ markEndSource() {
        _class_private_field_set(this, _selectionSource, 'unknown');
        _class_private_field_set(this, _duringTabNavigation, false);
    }
    /**
   * Returns the source of the selection.
   *
   * @returns {'mouse' | 'unknown' | string}
   */ getSelectionSource() {
        return _class_private_field_get(this, _selectionSource);
    }
    /**
   * Set the number of expected layers. The method is not obligatory to call. It is used mostly internally
   * to determine when the last selection layer of non-contiguous is applied, thus the viewport scroll is triggered.
   *
   * @param {number} layersCount The number of expected layers.
   */ setExpectedLayers(layersCount) {
        _class_private_field_set(this, _expectedLayersCount, layersCount);
    }
    /**
   * Indicate that selection process began. It sets internally `.inProgress` property to `true`.
   */ begin() {
        this.inProgress = true;
    }
    /**
   * Marks the selection as belonging to a destroyed grid, so a method that is still running when the
   * grid is destroyed stops at its next range instead of reading the destroyed grid.
   */ destroy() {
        _class_private_field_set(this, _isDestroyed, true);
    }
    /**
   * Indicate that selection process finished. It sets internally `.inProgress` property to `false`.
   */ finish() {
        this.runLocalHooks('afterSelectionFinished', Array.from(this.selectedRange));
        this.inProgress = false;
        _class_private_field_set(this, _expectedLayersCount, -1);
    }
    /**
   * Check if the process of selecting the cell/cells is in progress.
   *
   * @returns {boolean}
   */ isInProgress() {
        return this.inProgress;
    }
    /**
   * Starts selection range on given coordinate object.
   *
   * @param {CellCoords} coords Visual coords.
   * @param {boolean} [multipleSelection] If `true`, selection will be worked in 'multiple' mode. This option works
   *                                      only when 'selectionMode' is set as 'multiple'. If the argument is not defined
   *                                      the default trigger will be used.
   * @param {boolean} [fragment=false] If `true`, the selection will be treated as a partial selection where the
   *                                   `setRangeEnd` method won't be called on every `setRangeStart` call.
   * @param {CellCoords} [highlightCoords] If set, allows changing the coordinates of the highlight/focus cell.
   */ setRangeStart(coords, multipleSelection, fragment = false, highlightCoords = coords) {
        const isMultipleMode = this.settings.selectionMode === 'multiple';
        const isMultipleSelection = (0, _mixed.isUndefined)(multipleSelection) ? this.tableProps.getShortcutManager().isCtrlPressed() : multipleSelection;
        // We are creating copy. We would like to modify just the start of the selection by below hook. Then original coords
        // should be handled by next methods.
        const coordsClone = coords.clone();
        // A held shift describes the selection this call replaces. Every write the shifts make
        // themselves takes the queues first, so nothing of theirs is lost here.
        _class_private_method_get(this, _discardHeldShifts, discardHeldShifts).call(this);
        _class_private_field_set(this, _disableHeadersHighlight, false);
        _class_private_field_set(this, _isFocusSelectionChanged, false);
        _class_private_field_set(this, _blockEntryFocus, null);
        this.runLocalHooks(`beforeSetRangeStart${fragment ? 'Only' : ''}`, coordsClone);
        if (!isMultipleMode || isMultipleMode && !isMultipleSelection && (0, _mixed.isUndefined)(multipleSelection)) {
            this.selectedRange.clear();
            this.highlight.getAreas().forEach((highlight)=>highlight.clear());
            this.highlight.getLayeredAreas().forEach((highlight)=>highlight.clear());
            this.highlight.getRowHeaders().forEach((highlight)=>highlight.clear());
            this.highlight.getColumnHeaders().forEach((highlight)=>highlight.clear());
            this.highlight.getActiveRowHeaders().forEach((highlight)=>highlight.clear());
            this.highlight.getActiveColumnHeaders().forEach((highlight)=>highlight.clear());
            this.highlight.getActiveCornerHeaders().forEach((highlight)=>highlight.clear());
            this.highlight.getRowHighlights().forEach((highlight)=>highlight.clear());
            this.highlight.getColumnHighlights().forEach((highlight)=>highlight.clear());
        }
        this.selectedRange.add(coordsClone).current()?.setHighlight(highlightCoords.clone());
        if (this.getLayerLevel() === 0) {
            this.selectedByRowHeader.clear();
            this.selectedByColumnHeader.clear();
            // Dropped with the header sets, and for the same reason: a fresh selection at layer 0
            // replaces whatever the previous one spanned.
            _class_private_field_get(this, _rowExtentSpansGrid).clear();
            _class_private_field_get(this, _columnExtentSpansGrid).clear();
        }
        // Captured here as well as in `setRangeFocus()`, for the `fragment` path: it leaves the
        // highlight written above as the final one, because `setRangeEnd()` never runs.
        _class_private_method_get(this, _captureHighlightRecord, captureHighlightRecord).call(this);
        if (!fragment) {
            this.setRangeEnd(coords);
        }
    }
    /**
   * Starts selection range on given coordinate object.
   *
   * @param {CellCoords} coords Visual coords.
   * @param {boolean} [multipleSelection] If `true`, selection will be worked in 'multiple' mode. This option works
   *                                      only when 'selectionMode' is set as 'multiple'. If the argument is not defined
   *                                      the default trigger will be used.
   * @param {CellCoords} [highlightCoords] If set, allows changing the coordinates of the highlight/focus cell.
   */ setRangeStartOnly(coords, multipleSelection, highlightCoords = coords) {
        this.setRangeStart(coords, multipleSelection, true, highlightCoords);
    }
    /**
   * Ends selection range on given coordinate object.
   *
   * @param {CellCoords} coords Visual coords.
   * @param {number} [layerIndex] The layer index to set the end on. If not provided, the current layer level is used.
   */ setRangeEnd(coords, layerIndex = this.getLayerLevel()) {
        if (this.selectedRange.isEmpty()) {
            return;
        }
        this.setActiveSelectionLayerIndex(layerIndex);
        const coordsClone = coords.clone();
        const countRows = this.tableProps.countRows();
        const countCols = this.tableProps.countCols();
        const isSingle = this.getActiveSelectedRange()?.clone().setTo(coords).isSingleHeader();
        // Ignore processing the end range when the header selection starts overlapping the corner and
        // the selection is not a single header highlight.
        if ((countRows > 0 || countCols > 0) && (countRows === 0 && (coordsClone.col ?? 0) < 0 && !isSingle || countCols === 0 && (coordsClone.row ?? 0) < 0 && !isSingle)) {
            return;
        }
        this.runLocalHooks('beforeSetRangeEnd', coordsClone);
        this.begin();
        const cellRange = this.getActiveSelectedRange();
        if (!cellRange) {
            return;
        }
        if (!this.settings.navigableHeaders) {
            cellRange.highlight.normalize();
        }
        if (this.settings.selectionMode === 'single') {
            cellRange.setFrom(cellRange.highlight);
            cellRange.setTo(cellRange.highlight);
        } else {
            const horizontalDir = cellRange.getHorizontalDirection();
            const verticalDir = cellRange.getVerticalDirection();
            const isMultiple = this.isMultiple();
            cellRange.setTo(coordsClone);
            if (isMultiple && (horizontalDir !== cellRange.getHorizontalDirection() || cellRange.getWidth() === 1 && !cellRange.includes(cellRange.highlight))) {
                cellRange.from.assign({
                    col: cellRange.highlight.col ?? undefined
                });
            }
            if (isMultiple && (verticalDir !== cellRange.getVerticalDirection() || cellRange.getHeight() === 1 && !cellRange.includes(cellRange.highlight))) {
                cellRange.from.assign({
                    row: cellRange.highlight.row ?? undefined
                });
            }
        }
        // Prevent creating "area" selection that overlaps headers.
        if (countRows > 0 && countCols > 0) {
            if (!this.settings.navigableHeaders || this.settings.navigableHeaders && !cellRange.isSingleHeader()) {
                cellRange.to.normalize();
            }
        }
        _class_private_method_get(this, _applyCellBlocks, applyCellBlocks).call(this, cellRange);
        this.runLocalHooks('beforeHighlightSet');
        this.setRangeFocus(this.getActiveSelectedRange()?.highlight ?? cellRange.highlight, layerIndex);
        this.applyAndCommit(this.getActiveSelectedRange() ?? cellRange, layerIndex);
        const isLastLayer = _class_private_field_get(this, _expectedLayersCount) === -1 || this.selectedRange.size() === _class_private_field_get(this, _expectedLayersCount);
        this.runLocalHooks('afterSetRangeEnd', coords, isLastLayer);
    }
    /**
   * Applies and commits the selection to all layers (using the Walkontable Selection API) based on the selection (CellRanges)
   * collected in the `selectedRange` module.
   *
   * @param {CellRange} [cellRange] The cell range to apply. If not provided, the current selection is used.
   * @param {number} [layerLevel] The layer level to apply. If not provided, the current layer level is used.
   */ applyAndCommit(cellRange = this.getActiveSelectedRange(), layerLevel = this.getLayerLevel()) {
        if (!cellRange) {
            return;
        }
        const countRows = this.tableProps.countRows();
        const countCols = this.tableProps.countCols();
        this.highlight.useLayerLevel(layerLevel);
        const areaHighlight = this.highlight.createArea();
        const layeredAreaHighlight = this.highlight.createLayeredArea();
        const rowHeaderHighlight = this.highlight.createRowHeader();
        const columnHeaderHighlight = this.highlight.createColumnHeader();
        const activeRowHeaderHighlight = this.highlight.createActiveRowHeader();
        const activeColumnHeaderHighlight = this.highlight.createActiveColumnHeader();
        const activeCornerHeaderHighlight = this.highlight.createActiveCornerHeader();
        const rowHighlight = this.highlight.createRowHighlight();
        const columnHighlight = this.highlight.createColumnHighlight();
        areaHighlight?.clear();
        layeredAreaHighlight?.clear();
        rowHeaderHighlight?.clear();
        columnHeaderHighlight?.clear();
        activeRowHeaderHighlight?.clear();
        activeColumnHeaderHighlight?.clear();
        activeCornerHeaderHighlight?.clear();
        rowHighlight?.clear();
        columnHighlight?.clear();
        // Resolved once - each call routes through `getCellMeta`, and `applyAndCommit()` runs on every
        // selection change (once per mousemove during a drag-select).
        const isFocusEnabled = this.highlight.isEnabledFor(_highlight.FOCUS_TYPE, cellRange.highlight);
        const isAreaEnabled = this.highlight.isEnabledFor(_highlight.AREA_TYPE, cellRange.highlight);
        const isHeaderEnabled = this.highlight.isEnabledFor(_highlight.HEADER_TYPE, cellRange.highlight);
        if (isAreaEnabled && (this.isMultiple(cellRange) || layerLevel >= 1)) {
            areaHighlight?.add(cellRange.from).add(cellRange.to).commit();
            layeredAreaHighlight?.add(cellRange.from).add(cellRange.to).commit();
            if (layerLevel === 1) {
                // For single cell selection in the same layer, we do not create area selection to prevent blue background.
                // When non-consecutive selection is performed we have to add that missing area selection to the previous layer
                // based on previous coordinates. It only occurs when the previous selection wasn't select multiple cells.
                const previousRange = this.selectedRange.peekByIndex(layerLevel - 1);
                if (previousRange) {
                    this.highlight.useLayerLevel(layerLevel - 1);
                    this.highlight.createArea()?.add(previousRange.from).commit().syncWith(previousRange);
                    this.highlight.createLayeredArea()?.add(previousRange.from).commit().syncWith(previousRange);
                    this.highlight.useLayerLevel(layerLevel);
                }
            }
        }
        // The row and column highlights carry the `currentRowClassName` / `currentColClassName` indicator on
        // the body cells (and the row/column header). They are selection feedback rather than header
        // selection, so they are shown whenever any selection type is enabled and hidden only when every
        // type is off - `disableVisualSelection: true`, or an array holding all of `'current'`, `'area'`,
        // and `'header'`. This is checked against the three named types rather than the highlights' own
        // `ROW_TYPE` / `COLUMN_TYPE` deliberately: the latter would keep the indicator on for the all-three
        // array, whereas turning every selection type off must hide it, as it did before DEV-228. Gating
        // them on `HEADER_TYPE` alone made `disableVisualSelection: 'header'` strip them from the body cells.
        if (isFocusEnabled || isAreaEnabled || isHeaderEnabled) {
            _class_private_method_get(this, _applyRowColumnHighlights, applyRowColumnHighlights).call(this, cellRange, rowHighlight, columnHighlight);
        }
        if (isHeaderEnabled) {
            _class_private_method_get(this, _applyHeaderHighlights, applyHeaderHighlights).call(this, cellRange, layerLevel, countRows, countCols, rowHeaderHighlight, columnHeaderHighlight, activeRowHeaderHighlight, activeColumnHeaderHighlight, activeCornerHeaderHighlight);
        }
    }
    /**
   * Sets the selection focus position at the specified coordinates.
   *
   * @param {CellCoords} coords The CellCoords instance with defined visual coordinates.
   * @param {number} [layerIndex] The layer index to set the focus on.
   */ setRangeFocus(coords, layerIndex = this.getLayerLevel()) {
        _class_private_method_get(this, _setRangeFocus, setRangeFocus).call(this, coords, layerIndex, null);
    }
    /**
   * Selects cell relative to the current cell (if possible).
   *
   * @param {number} rowDelta Rows number to move, value can be passed as negative number.
   * @param {number} colDelta Columns number to move, value can be passed as negative number.
   * @param {boolean} [createMissingRecords=false] If `true` the new rows/columns will be created if necessary.
   * Otherwise, row/column will be created according to `minSpareRows/minSpareCols` settings of Handsontable.
   */ transformStart(rowDelta, colDelta, createMissingRecords = false) {
        if (!this.isSelected()) {
            return;
        }
        const { visualCoords } = _class_private_field_get(this, _extenderTransformation).transformStart(rowDelta, colDelta, createMissingRecords);
        this.setRangeStart(visualCoords, undefined, false, visualCoords);
    }
    /**
   * Sets selection end cell relative to the current selection end cell (if possible).
   *
   * @param {number} rowDelta Rows number to move, value can be passed as negative number.
   * @param {number} colDelta Columns number to move, value can be passed as negative number.
   */ transformEnd(rowDelta, colDelta) {
        if (!this.isSelected()) {
            return;
        }
        const { visualCoords, selectionLayer } = _class_private_field_get(this, _extenderTransformation).transformEnd(rowDelta, colDelta);
        this.setRangeEnd(visualCoords, selectionLayer);
    }
    /**
   * Transforms the focus cell selection relative to the current focus position.
   *
   * @param {number} rowDelta Rows number to move, value can be passed as negative number.
   * @param {number} colDelta Columns number to move, value can be passed as negative number.
   */ transformFocus(rowDelta, colDelta) {
        if (!this.isSelected()) {
            return;
        }
        _class_private_field_set(this, _focusDelta, null);
        const { selectionLayer, visualCoords } = _class_private_field_get(this, _focusTransformation).transformStart(rowDelta, colDelta);
        const blockFocus = _class_private_method_get(this, _findBlockFocus, findBlockFocus).call(this, visualCoords, selectionLayer);
        if (blockFocus) {
            _class_private_method_get(this, _setRangeFocus, setRangeFocus).call(this, blockFocus.coords, blockFocus.layerIndex, blockFocus.entry);
        } else {
            this.setRangeFocus(visualCoords.normalize(), selectionLayer);
        }
    }
    /**
   * Opens a structural-change scope. Until the matching `resumeShifts()`, a shift asked for by a
   * scope opened INSIDE this one is held back and composed with this one's own shift - but only
   * once this one's data change has actually landed.
   *
   * `alter()` renumbers the index space before it repairs the selection, so an `alter()` fired from
   * a hook in between works on a selection that is stale for the enclosing call too. Its own repair
   * then clamps the out-of-range range back into the grid - doing the enclosing call's job - and the
   * enclosing shift lands one row further than the records actually moved (DEV-2755).
   *
   * Before that data change there is nothing owed and nothing to compose, so a nested call there
   * repairs the selection immediately, exactly as it did before this scope existed. That is the
   * ordinary shape of an `alter()` fired from `beforeAlter` or `beforeRemoveRow`.
   *
   * @param {boolean} [ownsIndexChange=true] `false` opens a scope whose count changes are not its
   * own - the rows and columns `Core` appends to keep `minSpareRows` and the like. Such a scope is
   * never stamped and never holds anything back; an `alter()` fired inside it opens its own scope.
   */ suspendShifts(ownsIndexChange = true) {
        _class_private_field_get(this, _shiftScopes).push({
            sequence: null,
            ownsIndexChange
        });
    }
    /**
   * Closes the innermost structural-change scope. Closing the OUTERMOST one empties the held shifts,
   * so a change that never reached a shift of its own - a removal that emptied the grid, a cancelled
   * action, a throwing hook - cannot leave an inner scope's repair for the next one to apply against
   * a different grid.
   *
   * @param {boolean} [applyHeld=true] `false` drops the held shifts instead of writing them. `alter()`
   * passes it when its action threw: writing them runs the selection hooks, and one that throws
   * there would replace the error already on its way out.
   */ resumeShifts(applyHeld = true) {
        _class_private_field_get(this, _shiftScopes).pop();
        if (_class_private_field_get(this, _shiftScopes).length > 0) {
            return;
        }
        if (applyHeld) {
            try {
                _class_private_method_get(this, _flushShifts, flushShifts).call(this);
            } catch (error) {
                // The flush runs the selection hooks. A consumer that throws there must not leave a postponed
                // grow behind for the next, unrelated scope to apply to whatever is selected by then.
                _class_private_method_get(this, _discardPendingGridTrackingFits, discardPendingGridTrackingFits).call(this);
                throw error;
            }
            // AFTER the shifts: a grid-tracking grow postponed inside the scope re-pins the far corner to
            // the axis as the whole action left it, so the shifts must not move it again afterwards.
            _class_private_method_get(this, _flushPendingGridTrackingFits, flushPendingGridTrackingFits).call(this);
        } else {
            _class_private_method_get(this, _discardHeldShifts, discardHeldShifts).call(this);
            _class_private_method_get(this, _discardPendingGridTrackingFits, discardPendingGridTrackingFits).call(this);
        }
    }
    /**
   * Writes the shifts held back for scopes nested inside the innermost one, for a scope that repairs
   * the selection by `refresh()` rather than by a shift of its own (`ContextMenu.removeRow` and
   * `ContextMenu.removeColumn`). `refresh()` clamps against the grid as it is AFTER every nested
   * change, so a held shift written after it moves the selection one record too far.
   *
   * Holds off on the same rule as `shiftRows()`: while an enclosing scope still owes a repair.
   */ flushHeldShifts() {
        if (_class_private_method_get(this, _hasPendingEnclosingChange, hasPendingEnclosingChange).call(this)) {
            return;
        }
        _class_private_method_get(this, _flushShifts, flushShifts).call(this);
    }
    /**
   * Records that the open scope's data change has landed, which is what orders it against the other
   * scopes and what arms the hold for anything nested inside it from here on.
   *
   * Called from the index mapper's `cacheUpdated` handler in `core.ts`, which runs after the
   * renumbering and BEFORE the public cache-update hook - so an `alter()` a consumer of that hook
   * fires already sees this scope as owing a repair, while one fired from a `before*` hook does not.
   *
   * A multi-group `alter()` lands several changes and re-stamps on each, so a shift asked for after
   * a group sorts behind anything nested before it.
   *
   * Only a change the scope OWNS stamps it. The handler also fires for count changes no `alter()`
   * makes - a spare row `setDataAtCell()` appends - and when it lands decides nothing: a `before*`
   * hook runs inside the same data call as the enclosing change, so such an append can land on
   * either side of it. `Core` runs those appends in a scope that does not own them.
   */ markStructuralIndexChange() {
        const scope = _class_private_field_get(this, _shiftScopes)[_class_private_field_get(this, _shiftScopes).length - 1];
        if (scope && scope.ownsIndexChange) {
            _class_private_field_set(this, _shiftSequence, _class_private_field_get(this, _shiftSequence) + 1);
            scope.sequence = _class_private_field_get(this, _shiftSequence);
        }
    }
    /**
   * Transforms the last selection layer down or up by the index count.
   *
   * The write is DEFERRED while an enclosing structural-change scope still owes the selection a
   * repair - see `suspendShifts()`. The caller cannot read the shifted selection back on that path;
   * it is settled by the time the enclosing `alter()` returns.
   *
   * @param {number} visualRowIndex Visual row index from which the selection will be shifted.
   * @param {number} amount The number of rows to shift the selection.
   */ shiftRows(visualRowIndex, amount) {
        // Dropped rather than recorded, which is what this did before the scopes existed: a shift asked
        // for while nothing is selected repairs nothing, and recording it would let an enclosing scope
        // apply it later to a selection made in between.
        if (!this.isSelected()) {
            return;
        }
        _class_private_field_get(this, _pendingRowShifts).push({
            sequence: _class_private_method_get(this, _stampInnermostScope, stampInnermostScope).call(this),
            index: visualRowIndex,
            amount
        });
        // The shift waits only while an ENCLOSING scope owes the selection a repair - that is the whole
        // window in which writing it now would apply the enclosing call's correction as well as this
        // one's. Everywhere else, including inside a scope whose own change has not landed yet, it goes
        // straight through as it always did.
        if (_class_private_method_get(this, _hasPendingEnclosingChange, hasPendingEnclosingChange).call(this)) {
            return;
        }
        // BOTH axes, not only this one: a column shift a nested call asked for is held for this repair
        // too, and it must be taken before the write below lays a new selection, which drops whatever
        // is still held (`setRangeStart()`).
        _class_private_method_get(this, _flushShifts, flushShifts).call(this);
    }
    /**
   * Transforms the last selection layer left or right by the index count. Deferred under an
   * enclosing scope on the same rule as `shiftRows()`.
   *
   * @param {number} visualColumnIndex Visual column index from which the selection will be shifted.
   * @param {number} amount The number of columns to shift the selection.
   */ shiftColumns(visualColumnIndex, amount) {
        // The column half of the rules spelled out in `shiftRows()`.
        if (!this.isSelected()) {
            return;
        }
        _class_private_field_get(this, _pendingColumnShifts).push({
            sequence: _class_private_method_get(this, _stampInnermostScope, stampInnermostScope).call(this),
            index: visualColumnIndex,
            amount
        });
        if (_class_private_method_get(this, _hasPendingEnclosingChange, hasPendingEnclosingChange).call(this)) {
            return;
        }
        _class_private_method_get(this, _flushShifts, flushShifts).call(this);
    }
    /**
   * Returns currently used layer level.
   *
   * @returns {number} Returns layer level starting from 0. If no selection was added to the table -1 is returned.
   */ getLayerLevel() {
        return this.selectedRange.size() - 1;
    }
    /**
   * Returns `true` if currently there is a selection on the screen, `false` otherwise.
   *
   * @returns {boolean}
   */ isSelected() {
        return !this.selectedRange.isEmpty();
    }
    /**
   * Returns information if we have a multi-selection. This method check multi-selection only on the latest layer of
   * the selection.
   *
   * @param {CellRange} [cellRange] The cell range to check. If not provided, the latest selection layer is used.
   * @returns {boolean}
   */ isMultiple(cellRange = this.getActiveSelectedRange()) {
        if (!this.isSelected() || !cellRange) {
            return false;
        }
        const isMultipleListener = (0, _object.createObjectPropListener)(!cellRange.isSingle() && !_class_private_method_get(this, _isOneCellBlock, isOneCellBlock).call(this, cellRange));
        this.runLocalHooks('afterIsMultipleSelection', isMultipleListener);
        return isMultipleListener.value;
    }
    /**
   * Registers the source of the blocks (merged cells) a cell range must cover whole. Pass `null` to
   * stop growing ranges. There is one slot, and MergeCells overwrites it whenever it is enabled.
   *
   * @private
   * @param {CellBlockProvider|null} provider The block source.
   */ setCellBlockProvider(provider) {
        _class_private_field_set(this, _cellBlockProvider, provider);
    }
    /**
   * Tells whether the `moveCells` move zone should show on the area (multi-cell) selection border:
   * the selection is movable (see {@link Selection##isSelectionMovable}) and spans more than one cell.
   *
   * @private
   * @returns {boolean}
   */ isRangeMovable() {
        const range = this.getActiveSelectedRange();
        return _class_private_method_get(this, _isSelectionMovable, isSelectionMovable).call(this) && !!range && !range.isSingle();
    }
    /**
   * Tells whether the `moveCells` move zone should show on the focus (single-cell) selection border:
   * the selection is movable (see {@link Selection##isSelectionMovable}) and there is exactly one
   * selected cell.
   *
   * @private
   * @returns {boolean}
   */ isSingleCellMovable() {
        const range = this.getActiveSelectedRange();
        return _class_private_method_get(this, _isSelectionMovable, isSelectionMovable).call(this) && !!range && range.isSingle();
    }
    /**
   * Checks if the last selection involves changing the focus cell position only.
   *
   * @returns {boolean}
   */ isFocusSelectionChanged() {
        return this.isSelected() && _class_private_field_get(this, _isFocusSelectionChanged);
    }
    /**
   * Returns `true` if the selection was applied by clicking to the row header. If the `layerLevel`
   * argument is passed then only that layer will be checked. Otherwise, it checks if any row header
   * was clicked on any selection layer level.
   *
   * @param {number} [layerLevel=this.getLayerLevel()] Selection layer level to check.
   * @returns {boolean}
   */ isSelectedByRowHeader(layerLevel = this.getLayerLevel()) {
        return !this.isSelectedByCorner() && (layerLevel === -1 ? this.selectedByRowHeader.size > 0 : this.selectedByRowHeader.has(layerLevel));
    }
    /**
   * Returns `true` if the selection consists of entire rows (including their headers). If the `layerLevel`
   * argument is passed then only that layer will be checked. Otherwise, it checks the selection for all layers.
   *
   * @param {number} [layerLevel=this.getLayerLevel()] Selection layer level to check.
   * @returns {boolean}
   */ isEntireRowSelected(layerLevel = this.getLayerLevel()) {
        const tester = (range)=>{
            const { col } = range.getOuterTopStartCorner();
            const rowHeaders = this.tableProps.countRowHeaders();
            const countCols = this.tableProps.countCols();
            return (rowHeaders > 0 && (col ?? 0) < 0 || rowHeaders === 0) && range.getWidth() === countCols;
        };
        if (layerLevel === -1) {
            return Array.from(this.selectedRange).some((range)=>tester(range));
        }
        const range = this.selectedRange.peekByIndex(layerLevel);
        return range ? tester(range) : false;
    }
    /**
   * Returns `true` if the selection was applied by clicking to the column header. If the `layerLevel`
   * argument is passed then only that layer will be checked. Otherwise, it checks if any column header
   * was clicked on any selection layer level.
   *
   * @param {number} [layerLevel=this.getLayerLevel()] Selection layer level to check.
   * @returns {boolean}
   */ isSelectedByColumnHeader(layerLevel = this.getLayerLevel()) {
        return !this.isSelectedByCorner() && (layerLevel === -1 ? this.selectedByColumnHeader.size > 0 : this.selectedByColumnHeader.has(layerLevel));
    }
    /**
   * Returns `true` if the selection consists of entire columns (including their headers). If the `layerLevel`
   * argument is passed then only that layer will be checked. Otherwise, it checks the selection for all layers.
   *
   * @param {number} [layerLevel=this.getLayerLevel()] Selection layer level to check.
   * @returns {boolean}
   */ isEntireColumnSelected(layerLevel = this.getLayerLevel()) {
        const tester = (range)=>{
            const { row } = range.getOuterTopStartCorner();
            const colHeaders = this.tableProps.countColHeaders();
            const countRows = this.tableProps.countRows();
            return (colHeaders > 0 && (row ?? 0) < 0 || colHeaders === 0) && range.getHeight() === countRows;
        };
        if (layerLevel === -1) {
            return Array.from(this.selectedRange).some((range)=>tester(range));
        }
        const range = this.selectedRange.peekByIndex(layerLevel);
        return range ? tester(range) : false;
    }
    /**
   * Returns `true` if the selection was applied by clicking on the row or column header on any layer level.
   *
   * @returns {boolean}
   */ isSelectedByAnyHeader() {
        return this.isSelectedByRowHeader(-1) || this.isSelectedByColumnHeader(-1) || this.isSelectedByCorner();
    }
    /**
   * Returns `true` if the selection was applied by clicking on the left-top corner overlay.
   *
   * @returns {boolean}
   */ isSelectedByCorner() {
        return this.selectedByColumnHeader.has(this.getLayerLevel()) && this.selectedByRowHeader.has(this.getLayerLevel());
    }
    /**
   * Returns `true` if coords is within selection coords. This method iterates through all selection layers to check if
   * the coords object is within selection range.
   *
   * @param {CellCoords} coords The CellCoords instance with defined visual coordinates.
   * @returns {boolean}
   */ inInSelection(coords) {
        return this.selectedRange.includes(coords);
    }
    /**
   * Returns the visual layer index of the selected range containing the given coords, or `null`.
   * When multiple ranges overlap the coord, the topmost layer (highest index) wins.
   *
   * @param {CellCoords} coords The visual cell coordinates to test.
   * @returns {number | null} The highest-index (topmost) layer that contains `coords`, or `null` if none do.
   */ getLayerContaining(coords) {
        if (this.selectedRange.isEmpty()) {
            return null;
        }
        for(let layer = this.selectedRange.size() - 1; layer >= 0; layer--){
            if (this.selectedRange.peekByIndex(layer)?.includes(coords)) {
                return layer;
            }
        }
        return null;
    }
    /**
   * Returns `true` if the cell corner should be visible.
   *
   * @private
   * @returns {boolean} `true` if the corner element has to be visible, `false` otherwise.
   */ isCellCornerVisible() {
        return _class_private_method_get(this, _isFillHandleAvailable, isFillHandleAvailable).call(this) && !this.isMultiple();
    }
    /**
   * Returns `true` if the cell coordinates are visible (renderable).
   *
   * @private
   * @param {CellCoords} coords The cell coordinates to check.
   * @returns {boolean}
   */ isCellVisible(coords) {
        const renderableCoords = this.tableProps.visualToRenderableCoords(coords);
        return renderableCoords.row !== null && renderableCoords.col !== null;
    }
    /**
   * Returns `true` if the area corner should be visible.
   *
   * @param {number} layerLevel The layer level.
   * @returns {boolean} `true` if the corner element has to be visible, `false` otherwise.
   */ isAreaCornerVisible(layerLevel) {
        if (Number.isInteger(layerLevel) && layerLevel !== this.getLayerLevel()) {
            return false;
        }
        return _class_private_method_get(this, _isFillHandleAvailable, isFillHandleAvailable).call(this) && this.isMultiple();
    }
    /**
   * Tells whether the adjustment handles should render for the given highlight layer.
   *
   * @private
   * @param {number} layerLevel The area highlight layer level.
   * @returns {boolean}
   */ isAdjustHandlesVisibleFor(layerLevel) {
        // The editor check matches `isCellCornerVisible`/`isAreaCornerVisible`: the handles must not
        // render (nor start a drag) while a cell editor holds an uncommitted value. The plugin check
        // keeps a runtime `disablePlugin()` effective even though the setting still reads `true`.
        if (this.settings.selectionHandles !== true || this.tableProps.isEditorOpened() || !this.tableProps.isPluginEnabled('selectionHandles')) {
            return false;
        }
        if (this.settings.selectionMode === 'single') {
            return false;
        }
        if (_class_private_field_get(this, _handlesHoveredLayer) !== layerLevel) {
            return false;
        }
        // Hide handles for full-row, full-column, and select-all selections
        // because those cannot be meaningfully resized via edge handles.
        // A select-all range spans all columns (isEntireRowSelected) AND all rows
        // (isEntireColumnSelected), so it is already covered by those two checks —
        // no separate isSelectedByCorner() call is needed here, and adding one would
        // incorrectly suppress handles on valid non-top layers in multiple-selection
        // mode (isSelectedByCorner() always inspects the topmost layer via getLayerLevel()).
        if (this.isEntireRowSelected(layerLevel) || this.isEntireColumnSelected(layerLevel)) {
            return false;
        }
        return true;
    }
    /**
   * Returns the selection layer currently showing adjustment handles, or `null`.
   * This is an internal method used by the SelectionHandles plugin's hover and drag wiring, and is
   * not part of the public API.
   *
   * @private
   * @returns {number | null}
   */ getHandlesHoveredLayer() {
        return _class_private_field_get(this, _handlesHoveredLayer);
    }
    /**
   * Sets which selection layer currently shows adjustment handles and asks for a redraw of the
   * borders. This is an internal method called by the SelectionHandles plugin's hover wiring, and is
   * not part of the public API.
   *
   * The hovered layer is read only when the borders are drawn (`isAdjustHandlesVisibleFor`), so a
   * redraw is all it needs. It must not replay the selection through `refresh()`: a replay fires the
   * public selection hooks on every hover, and the Core scrolls the replayed range back into view,
   * which stalled and snapped back a wheel scroll made with the pointer over a selection.
   *
   * @private
   * @param {number | null} layer The hovered layer level, or `null` to hide all handles.
   */ setHandlesHoveredLayer(layer) {
        if (_class_private_field_get(this, _handlesHoveredLayer) === layer) {
            return;
        }
        _class_private_field_set(this, _handlesHoveredLayer, layer);
        this.runLocalHooks('afterSetHandlesHoveredLayer', layer);
    }
    /**
   * Clear the selection by resetting the collected ranges and highlights.
   */ clear() {
        // TODO: collections selectedByColumnHeader and selectedByRowHeader should be clear too.
        this.selectedRange.clear();
        this.highlight.clear();
        _class_private_field_set(this, _highlightPhysicalRow, null);
        _class_private_field_set(this, _highlightPhysicalColumn, null);
        _class_private_field_get(this, _rowExtentSpansGrid).clear();
        _class_private_field_get(this, _columnExtentSpansGrid).clear();
    }
    /**
   * Re-reads the record the active highlight points at from its VISUAL coordinate.
   *
   * Called when a structural change (a row or column insert or remove) has renumbered the physical
   * space: the captured physical index then addresses a different record, while the visual
   * coordinate came through intact because the index mapper moved the visual space with it. So the
   * visual side is the trustworthy one here, and the record is read back from it - the same repair
   * `EditorManager#recaptureEditedRecord()` applies to the edited cell.
   *
   * Called for the same reason after a PERMUTATION (a sort, a row move), which rewrites the
   * visual-to-physical mapping while trimming nothing.
   *
   * This method is not part of the public API and should not be called by a consumer.
   *
   * @private
   */ recaptureHighlightRecord() {
        _class_private_method_get(this, _captureHighlightRecord, captureHighlightRecord).call(this);
    }
    /**
   * Deselects when a trimming index map has left the active highlight pointing at something other
   * than the record it was put on. Returns whether the selection was dropped.
   *
   * A trimmed row leaves the visual space entirely, unlike a hidden one, so the highlight's visual
   * coordinate can outlive the record it addressed. Writing through such a coordinate is what makes
   * `applyChanges()` APPEND records to the data set - a paste, a Ctrl+Enter commit or an autofill
   * all read the selection corners directly - so the selection is dropped rather than moved.
   *
   * Three shapes reach that corruption and all are checked here:
   *   - the record is gone, and the coordinate now addresses a different one that took its place;
   *   - the record survives further up, and the coordinate is left past the last row;
   *   - the highlight is fine but a CORNER of the range is left past the last row, which a paste
   *     still writes down to.
   *
   * ONE shape is deliberately not covered: a trim above the highlight that leaves the coordinate in
   * range while shifting the record out from under it (trimming row 0 with row 3 highlighted moves
   * that record to visual 2, and visual 3 now holds its neighbor). Closing it means deselecting on
   * every trim above the selection, which is a wider behavior change than this repair takes on.
   *
   * The rule reads the ACTIVE layer's highlight only. When it fires the whole selection goes, so a
   * stranded coordinate in a non-active layer of a multi-layer selection is not tracked.
   *
   * This method is not part of the public API and should not be called by a consumer.
   *
   * @private
   * @param {object} [options] Options.
   * @param {boolean} [options.unresolvableOnly=false] Drop only a coordinate that addresses nothing
   *                                                   at all, leaving one whose record merely
   *                                                   changed. Set while an editor is open, where
   *                                                   `EditorManager` keeps the selection on purpose
   *                                                   so the user can carry on typing into the cell
   *                                                   now under the cursor - a write there lands on
   *                                                   a real record, while an unresolvable
   *                                                   coordinate would append new ones.
   * @returns {boolean}
   */ deselectIfHighlightStranded({ unresolvableOnly = false } = {}) {
        if (!this.isSelected()) {
            return false;
        }
        const range = this.getActiveSelectedRange();
        if (!range) {
            return false;
        }
        const { highlight, from, to } = range;
        const { row, col } = highlight;
        const maxRow = this.tableProps.rowIndexMapper.getNotTrimmedIndexesLength() - 1;
        const maxColumn = this.tableProps.columnIndexMapper.getNotTrimmedIndexesLength() - 1;
        // Both counts are sized from the index mappers rather than `countRows()`/`countCols()`: those
        // read through the DataMap, which `updateData()` tears down and rebuilds while cache updates
        // are still firing. The mappers own the trimmed visual space anyway, which is what is tested.
        //
        // The two measures differ only where `maxRows`/`maxCols` binds - `DataMap#getLength()` is
        // `Math.min(notTrimmedLength, maxRows)` - which makes this test the more permissive of the two,
        // while `applyChanges()` grows the data set against the clamped one. That gap is unreachable:
        // it is non-empty only when the setting is below the not-trimmed length, and in exactly that
        // case a trim leaves the clamped count untouched, so a coordinate that was in range before the
        // trim is still in range after it.
        //
        // The HIGHLIGHT is tested alongside both corners. It normally sits between them, so the corner
        // test usually subsumes it - but it is checked in its own right rather than by assumption,
        // because nothing in this class holds the highlight inside the range, and a highlight the
        // corners do not cover is exactly the coordinate a commit would write through.
        const isRowOutOfRange = _class_private_method_get(this, _isAxisOutOfRange, isAxisOutOfRange).call(this, row, maxRow + 1) || _class_private_method_get(this, _isAxisOutOfRange, isAxisOutOfRange).call(this, from.row, maxRow + 1) || _class_private_method_get(this, _isAxisOutOfRange, isAxisOutOfRange).call(this, to.row, maxRow + 1);
        const isColumnOutOfRange = _class_private_method_get(this, _isAxisOutOfRange, isAxisOutOfRange).call(this, col, maxColumn + 1) || _class_private_method_get(this, _isAxisOutOfRange, isAxisOutOfRange).call(this, from.col, maxColumn + 1) || _class_private_method_get(this, _isAxisOutOfRange, isAxisOutOfRange).call(this, to.col, maxColumn + 1);
        if (isRowOutOfRange || isColumnOutOfRange) {
            // A header anchor says an extent TRACKS THE GRID rather than naming records, and it says so
            // PER AXIS. Anchoring in the column header (`from.row < 0`) is what makes a full-column
            // selection span every row, so a shorter grid means a shorter selection and clamping is what
            // it already meant. Anchoring in the row header (`from.col < 0`) says the same about columns.
            //
            // The two must not be conflated: a full-row selection is anchored in the ROW header, yet its
            // row index still names one particular record. Clamping that onto whichever row survives
            // would slide the selection to a neighbor, and the next paste would overwrite it - the silent
            // wrong-record write this repair exists to prevent. So each axis is judged by its own anchor.
            //
            // Read from the header-selection state rather than the range's corners. A negative corner
            // says the same thing only when the grid HAS headers - `selectColumns()` on a grid without
            // `colHeaders`, which is the default, anchors `from.row` at 0 - so testing the coordinate
            // would drop exactly the full-column selections this branch exists to keep. The state sets
            // are written by `selectColumns()`/`selectRows()` whether or not headers are rendered, and
            // `refresh()` carries them across, so they survive the trim.
            //
            // `isEntireColumnSelected()` cannot answer this either: it compares the range height against
            // the CURRENT row count, which the trim has already changed, so it reads false exactly here.
            const activeLayer = this.getActiveSelectionLayerIndex();
            const isRowExtentTracked = _class_private_field_get(this, _rowExtentSpansGrid).has(activeLayer);
            const isColumnExtentTracked = _class_private_field_get(this, _columnExtentSpansGrid).has(activeLayer);
            if (isRowOutOfRange && !isRowExtentTracked || isColumnOutOfRange && !isColumnExtentTracked) {
                this.deselect();
                return true;
            }
            // Clamped under `shift`, the source `alter()`'s removals re-lay the selection with, unless a
            // caller already named one: `refresh()` otherwise marks `refresh`, which scrolls the viewport
            // to the clamped selection - a trim or a collapse under a full-column selection jumped a
            // scrolled grid to the top. It also matters for DEV-152: NestedRows expands every parent around
            // an "Insert child row" and collapses them again, so the grow on the expand is followed by this
            // clamp on the collapse, and the clamp must not move the viewport the user never asked to move.
            _class_private_method_get(this, _refreshAsShift, refreshAsShift).call(this);
            return false;
        }
        if (unresolvableOnly) {
            return false;
        }
        const isRecordGone = _class_private_method_get(this, _isAxisRecordGone, isAxisRecordGone).call(this, row, _class_private_field_get(this, _highlightPhysicalRow), this.tableProps.rowIndexMapper, maxRow + 1) || _class_private_method_get(this, _isAxisRecordGone, isAxisRecordGone).call(this, col, _class_private_field_get(this, _highlightPhysicalColumn), this.tableProps.columnIndexMapper, maxColumn + 1);
        if (!isRecordGone) {
            return false;
        }
        this.deselect();
        return true;
    }
    /**
   * Deselects all selected cells.
   */ deselect() {
        if (!this.isSelected()) {
            return;
        }
        this.inProgress = false;
        // A postponed grow describes the layers this call drops.
        _class_private_method_get(this, _discardPendingGridTrackingFits, discardPendingGridTrackingFits).call(this);
        this.clear();
        this.runLocalHooks('afterDeselect');
    }
    /**
   * Selects all cells and headers.
   *
   * @param {boolean} [includeRowHeaders=false] `true` If the selection should include the row headers,
   * `false` otherwise.
   * @param {boolean} [includeColumnHeaders=false] `true` If the selection should include the column
   * headers, `false` otherwise.
   * @param {object} [options] Additional object with options.
   * @param {{row: number, col: number} | CellCoords | boolean} [options.focusPosition] The argument allows changing the cell/header
   * focus position. The value takes an object with a `row` and `col` properties from -N to N, where
   * negative values point to the headers and positive values point to the cell range. If `false`, the focus
   * position won't be changed. When the {@link Options#navigableHeaders} option is disabled (the default), a
   * `focusPosition` that points to a header is relocated to the nearest cell in the data set.
   * @param {boolean} [options.disableHeadersHighlight] If `true`, disables highlighting the headers even when
   * the logical coordinates points on them. This only suppresses the highlight shown on headers of a fully-selected
   * row or column. It doesn't affect the focus indicator on the individual cell or header that holds the focus,
   * which stays visible even when {@link Options#navigableHeaders} moves the focus onto a header.
   */ selectAll(includeRowHeaders = false, includeColumnHeaders = false, options = {
        focusPosition: false,
        disableHeadersHighlight: false
    }) {
        const nrOfRows = this.tableProps.countRows();
        const nrOfColumns = this.tableProps.countCols();
        const countRowHeaders = this.tableProps.countRowHeaders();
        const countColHeaders = this.tableProps.countColHeaders();
        const rowFrom = includeColumnHeaders ? -countColHeaders : 0;
        const columnFrom = includeRowHeaders ? -countRowHeaders : 0;
        // We can't select cells when there is no data.
        if (rowFrom === 0 && columnFrom === 0 && (nrOfRows === 0 || nrOfColumns === 0)) {
            return;
        }
        let highlight = this.getActiveSelectedRange()?.highlight;
        const { focusPosition, disableHeadersHighlight } = options;
        if (isFocusPositionObject(focusPosition)) {
            highlight = this.tableProps.createCellCoords((0, _number.clamp)(focusPosition.row, rowFrom, nrOfRows - 1), (0, _number.clamp)(focusPosition.col, columnFrom, nrOfColumns - 1));
        }
        const startCoords = this.tableProps.createCellCoords(rowFrom, columnFrom);
        const endCoords = this.tableProps.createCellCoords(nrOfRows - 1, nrOfColumns - 1);
        this.clear();
        this.runLocalHooks('beforeSelectAll', startCoords, endCoords, highlight);
        this.setRangeStartOnly(startCoords, undefined, highlight);
        _class_private_field_set(this, _disableHeadersHighlight, disableHeadersHighlight ?? false);
        // Recorded for BOTH axes and without a header condition. The header-state writes below are
        // deliberately conditional - they drive header highlighting, which only means something when a
        // header is rendered - so they cannot answer "does this extent span the grid".
        _class_private_field_get(this, _rowExtentSpansGrid).add(this.getLayerLevel());
        _class_private_field_get(this, _columnExtentSpansGrid).add(this.getLayerLevel());
        if (columnFrom < 0) {
            this.selectedByRowHeader.add(this.getLayerLevel());
        }
        if (rowFrom < 0) {
            this.selectedByColumnHeader.add(this.getLayerLevel());
        }
        this.setRangeEnd(endCoords);
        if (_class_private_field_get(this, _isDestroyed)) {
            return;
        }
        this.runLocalHooks('afterSelectAll', startCoords, endCoords, highlight);
        this.finish();
    }
    /**
   * Make multiple, non-contiguous selection specified by `row` and `column` values or a range of cells
   * finishing at `endRow`, `endColumn`. The method supports two input formats, first as an array of arrays such
   * as `[[rowStart, columnStart, rowEnd, columnEnd]]` and second format as an array of CellRange objects.
   * If the passed ranges have another format the exception will be thrown.
   *
   * @param {Array[]|CellRange[]} selectionRanges The coordinates which define what the cells should be selected.
   * @returns {boolean} Returns `true` if selection was successful, `false` otherwise.
   */ selectCells(selectionRanges) {
        const selectionType = (0, _utils.detectSelectionType)(selectionRanges);
        if (selectionType === _utils.SELECTION_TYPE_EMPTY) {
            return false;
        } else if (selectionType === _utils.SELECTION_TYPE_UNRECOGNIZED) {
            (0, _errors.throwWithCause)((0, _templateLiteralTag.toSingleLine)`Unsupported format of the selection ranges was passed. To select cells pass\x20
        the coordinates as an array of arrays ([[rowStart, columnStart/columnPropStart, rowEnd,\x20
        columnEnd/columnPropEnd]]) or as an array of CellRange objects.`);
        }
        const selectionSchemaNormalizer = (0, _utils.normalizeSelectionFactory)(selectionType, {
            createCellCoords: (...args)=>this.tableProps.createCellCoords(...args),
            createCellRange: (...args)=>this.tableProps.createCellRange(...args),
            propToCol: (prop)=>this.tableProps.propToCol(prop),
            keepDirection: true
        });
        const navigableHeaders = this.settings.navigableHeaders;
        const tableParams = {
            countRows: this.tableProps.countRows(),
            countCols: this.tableProps.countCols(),
            countRowHeaders: navigableHeaders ? this.tableProps.countRowHeaders() : 0,
            countColHeaders: navigableHeaders ? this.tableProps.countColHeaders() : 0
        };
        // Check if every layer of the coordinates are valid.
        const isValid = !selectionRanges.some((selection)=>{
            const cellRange = selectionSchemaNormalizer(selection);
            const rangeValidity = cellRange.isValid(tableParams);
            return !(rangeValidity && !cellRange.containsHeaders() || rangeValidity && cellRange.containsHeaders() && cellRange.isSingleHeader());
        });
        if (isValid) {
            this.clear();
            this.setExpectedLayers(selectionRanges.length);
            for(let i = 0; i < selectionRanges.length; i++){
                const { from, to } = selectionSchemaNormalizer(selectionRanges[i]);
                this.setRangeStartOnly(from.clone(), false);
                this.setRangeEnd(to.clone());
                if (_class_private_field_get(this, _isDestroyed)) {
                    return isValid;
                }
            }
            this.finish();
        }
        return isValid;
    }
    /**
   * Select column specified by `startColumn` visual index or column property or a range of columns finishing at
   * `endColumn`.
   *
   * @param {number|string} startColumn Visual column index or column property from which the selection starts.
   * @param {number|string} [endColumn] Visual column index or column property from to the selection finishes.
   * @param {number | { row: number, col: number }} [focusPosition=0] The argument allows changing the cell/header focus
   * position. The value can take visual row index from -N to N, where negative values point to the headers and positive
   * values point to the cell range. An object with `row` and `col` properties also can be passed to change the focus
   * position horizontally.
   * @returns {boolean} Returns `true` if selection was successful, `false` otherwise.
   */ selectColumns(startColumn, endColumn = startColumn, focusPosition = 0) {
        const start = typeof startColumn === 'string' ? this.tableProps.propToCol(startColumn) : startColumn;
        const end = typeof endColumn === 'string' ? this.tableProps.propToCol(endColumn) : endColumn;
        const countRows = this.tableProps.countRows();
        const countCols = this.tableProps.countCols();
        const countColHeaders = this.tableProps.countColHeaders();
        const columnHeaderLastIndex = countColHeaders === 0 ? 0 : -countColHeaders;
        const fromCoords = this.tableProps.createCellCoords(columnHeaderLastIndex, start);
        const toCoords = this.tableProps.createCellCoords(countRows - 1, end);
        const isValid = this.tableProps.createCellRange(fromCoords, fromCoords, toCoords).isValid({
            countRows,
            countCols,
            countRowHeaders: 0,
            countColHeaders
        });
        if (isValid) {
            let highlightRow = 0;
            let highlightColumn = 0;
            if (isFocusPositionObject(focusPosition)) {
                highlightRow = (0, _number.clamp)(focusPosition.row ?? 0, columnHeaderLastIndex, countRows - 1);
                highlightColumn = (0, _number.clamp)(focusPosition.col ?? 0, Math.min(start, end), Math.max(start, end));
            } else {
                highlightRow = (0, _number.clamp)(typeof focusPosition === 'number' ? focusPosition : 0, columnHeaderLastIndex, countRows - 1);
                highlightColumn = start;
            }
            const highlight = this.tableProps.createCellCoords(highlightRow, highlightColumn);
            const fromRow = countColHeaders === 0 ? 0 : (0, _number.clamp)(highlight.row ?? 0, columnHeaderLastIndex, -1);
            const toRow = countRows - 1;
            const from = this.tableProps.createCellCoords(fromRow, start);
            const to = this.tableProps.createCellCoords(toRow, end);
            this.runLocalHooks('beforeSelectColumns', from, to, highlight);
            this.setRangeStartOnly(from, undefined, highlight);
            this.selectedByColumnHeader.add(this.getLayerLevel());
            // A column selection covers every row by construction, so its row extent follows the grid.
            _class_private_field_get(this, _rowExtentSpansGrid).add(this.getLayerLevel());
            this.setRangeEnd(to);
            if (_class_private_field_get(this, _isDestroyed)) {
                return isValid;
            }
            this.runLocalHooks('afterSelectColumns', from, to, highlight);
            // For mouse-driven selection the process is finished by the document-level `mouseup`/`touchend`
            // handler once the user releases the button. Finishing here as well would fire `afterSelectionEnd`
            // prematurely on the initial `mousedown`, causing it to run twice for a header drag (#7133).
            if (this.getSelectionSource() !== 'mouse') {
                this.finish();
            }
        }
        return isValid;
    }
    /**
   * Select row specified by `startRow` visual index or a range of rows finishing at `endRow`.
   *
   * @param {number} startRow Visual row index from which the selection starts.
   * @param {number} [endRow] Visual row index from to the selection finishes.
   * @param {number | { row: number, col: number }} [focusPosition=0] The argument allows changing the cell/header focus
   * position. The value can take visual row index from -N to N, where negative values point to the headers and positive
   * values point to the cell range. An object with `row` and `col` properties also can be passed to change the focus
   * position horizontally.
   * @returns {boolean} Returns `true` if selection was successful, `false` otherwise.
   */ selectRows(startRow, endRow = startRow, focusPosition = 0) {
        const countRows = this.tableProps.countRows();
        const countCols = this.tableProps.countCols();
        const countRowHeaders = this.tableProps.countRowHeaders();
        const rowHeaderLastIndex = countRowHeaders === 0 ? 0 : -countRowHeaders;
        const fromCoords = this.tableProps.createCellCoords(startRow, rowHeaderLastIndex);
        const toCoords = this.tableProps.createCellCoords(endRow, countCols - 1);
        const isValid = this.tableProps.createCellRange(fromCoords, fromCoords, toCoords).isValid({
            countRows,
            countCols,
            countRowHeaders,
            countColHeaders: 0
        });
        if (isValid) {
            let highlightRow = 0;
            let highlightColumn = 0;
            if (isFocusPositionObject(focusPosition)) {
                highlightRow = (0, _number.clamp)(focusPosition.row ?? 0, Math.min(startRow, endRow), Math.max(startRow, endRow));
                highlightColumn = (0, _number.clamp)(focusPosition.col ?? 0, rowHeaderLastIndex, countCols - 1);
            } else {
                highlightRow = startRow;
                highlightColumn = (0, _number.clamp)(typeof focusPosition === 'number' ? focusPosition : 0, rowHeaderLastIndex, countCols - 1);
            }
            const highlight = this.tableProps.createCellCoords(highlightRow, highlightColumn);
            const fromColumn = countRowHeaders === 0 ? 0 : (0, _number.clamp)(highlight.col ?? 0, rowHeaderLastIndex, -1);
            const toColumn = countCols - 1;
            const from = this.tableProps.createCellCoords(startRow, fromColumn);
            const to = this.tableProps.createCellCoords(endRow, toColumn);
            this.runLocalHooks('beforeSelectRows', from, to, highlight);
            this.setRangeStartOnly(from, undefined, highlight);
            this.selectedByRowHeader.add(this.getLayerLevel());
            // A row selection covers every column by construction.
            _class_private_field_get(this, _columnExtentSpansGrid).add(this.getLayerLevel());
            this.setRangeEnd(to);
            if (_class_private_field_get(this, _isDestroyed)) {
                return isValid;
            }
            this.runLocalHooks('afterSelectRows', from, to, highlight);
            // For mouse-driven selection the process is finished by the document-level `mouseup`/`touchend`
            // handler once the user releases the button. Finishing here as well would fire `afterSelectionEnd`
            // prematurely on the initial `mousedown`, causing it to run twice for a header drag (#7133).
            if (this.getSelectionSource() !== 'mouse') {
                this.finish();
            }
        }
        return isValid;
    }
    /**
   * Allows importing the selection for all layers from the provided array of CellRange objects.
   * The method clears the current selection and sets the new one without triggering any
   * selection related hooks.
   *
   * @param {SelectionState} selectionState The selection state to import.
   */ importSelection({ ranges, activeRange, activeSelectionLayer, selectedByRowHeader, selectedByColumnHeader, disableHeadersHighlight, rowExtentSpansGrid = [], columnExtentSpansGrid = [] }) {
        if (ranges.length === 0) {
            return;
        }
        this.selectedRange.clear();
        this.highlight.clear();
        this.inProgress = false;
        _class_private_field_set(this, _disableHeadersHighlight, disableHeadersHighlight);
        this.selectedByRowHeader = new Set(selectedByRowHeader);
        this.selectedByColumnHeader = new Set(selectedByColumnHeader);
        _class_private_field_set(this, _rowExtentSpansGrid, new Set(rowExtentSpansGrid));
        _class_private_field_set(this, _columnExtentSpansGrid, new Set(columnExtentSpansGrid));
        this.setActiveSelectionLayerIndex(0);
        ranges.forEach((cellRange, selectionLayerIndex)=>{
            this.selectedRange.push(cellRange);
            this.applyAndCommit(cellRange, selectionLayerIndex);
        });
        this.setRangeFocus(activeRange.highlight, activeSelectionLayer);
        _class_private_field_set(this, _disableHeadersHighlight, false);
        this.inProgress = false;
    }
    /**
   * Exports all selection layers with other properties related to the selection state.
   *
   * @returns {SelectionState}
   */ exportSelection() {
        return {
            ranges: Array.from(this.selectedRange).map((range)=>range.clone()),
            activeRange: this.getActiveSelectedRange(),
            activeSelectionLayer: this.getActiveSelectionLayerIndex(),
            selectedByRowHeader: Array.from(this.selectedByRowHeader),
            selectedByColumnHeader: Array.from(this.selectedByColumnHeader),
            disableHeadersHighlight: _class_private_field_get(this, _disableHeadersHighlight),
            // Carried like the header state beside it: a consumer that stashes the selection, deselects,
            // and restores it later - `dialog` and `emptyDataState` both do - would otherwise hand back a
            // full-column or select-all selection that no longer knows it spans the grid, and the next
            // trim would drop it instead of clamping it.
            rowExtentSpansGrid: Array.from(_class_private_field_get(this, _rowExtentSpansGrid)),
            columnExtentSpansGrid: Array.from(_class_private_field_get(this, _columnExtentSpansGrid))
        };
    }
    /**
   * Captures every resolvable selection layer along one axis before a trimming mapper replaces its
   * visual-to-physical cache. Header coordinates remain untouched because they are sentinels.
   *
   * @private
   * @param {'row'|'column'} axis The mapper axis being updated.
   * @param {boolean} canRestore Whether this update's shape allows a restore at all. A `false` pushes
   *                             an empty entry, which keeps the push/pop pairing with
   *                             `discardPhysicalSelectionSnapshot()` intact for nested updates.
   * @param {boolean} [changesTrimming=true] Whether this update changes the trimmed indexes. Only such
   *                                         an update can grow a grid-tracking layer, so any other one
   *                                         pushes a shared empty entry instead of measuring every layer.
   */ capturePhysicalSelection(axis, canRestore = true, changesTrimming = true) {
        const activeRange = this.getActiveSelectedRange();
        // Taken on EVERY trimming update, before the editor gate below: the grow it feeds is the
        // no-editor repair's job, and that repair has no other way to know the pre-update coverage.
        _class_private_field_get(this, _gridTrackingLayerSnapshots)[axis].push(changesTrimming && activeRange ? _class_private_method_get(this, _collectGridTrackingLayers, collectGridTrackingLayers).call(this, axis) : NO_GRID_TRACKING_LAYERS);
        if (!canRestore || !this.tableProps.isEditorOpened() || !activeRange) {
            _class_private_field_get(this, _physicalSelectionSnapshots)[axis].push(null);
            return;
        }
        const indexMapper = axis === 'row' ? this.tableProps.rowIndexMapper : this.tableProps.columnIndexMapper;
        const gridTrackingStack = _class_private_field_get(this, _gridTrackingLayerSnapshots)[axis];
        const gridTrackingLayers = gridTrackingStack[gridTrackingStack.length - 1];
        const coordinateKey = axis === 'row' ? 'row' : 'col';
        const ranges = [];
        this.selectedRange.ranges.forEach((range, originalLayerIndex)=>{
            const physical = _class_private_method_get(this, _mapRangeCoordinates, mapRangeCoordinates).call(this, range, (coords)=>{
                const physicalCoords = coords.clone();
                physicalCoords[coordinateKey] = _class_private_method_get(this, _getPhysicalIndex, getPhysicalIndex).call(this, coords[coordinateKey], indexMapper);
                return physicalCoords;
            });
            if (_class_private_method_get(this, _hasResolvedPhysicalRange, hasResolvedPhysicalRange).call(this, physical, axis)) {
                // Whether this layer's extent along the restored axis TRACKS THE GRID, which decides
                // whether the restore re-pins it to the axis boundaries or shrinks it onto survivors.
                // `#spansWholeAxis()` holds the rule; it was measured above, against the pre-update length.
                const spansAxis = gridTrackingLayers.has(originalLayerIndex);
                ranges.push({
                    physical,
                    visual: range.clone(),
                    physicalSpan: _class_private_method_get(this, _capturePhysicalSpan, capturePhysicalSpan).call(this, range, axis, indexMapper, spansAxis),
                    spansAxis,
                    originalLayerIndex
                });
            }
        });
        if (!ranges.some(({ originalLayerIndex })=>originalLayerIndex === _class_private_field_get(this, _activeSelectionLayer))) {
            _class_private_field_get(this, _physicalSelectionSnapshots)[axis].push(null);
            return;
        }
        _class_private_field_get(this, _physicalSelectionSnapshots)[axis].push({
            ranges,
            activeSelectionLayer: _class_private_field_get(this, _activeSelectionLayer),
            selectedByRowHeader: new Set(this.selectedByRowHeader),
            selectedByColumnHeader: new Set(this.selectedByColumnHeader),
            // Carried for the same reason as the header sets, and it is the same kind of state: both are
            // keyed by LAYER INDEX, and the restore re-indexes the layers it keeps. Left behind, a
            // full-column or select-all layer would hand its "spans the grid" flag to whichever layer
            // inherited its slot, and `deselectIfHighlightStranded()` would then clamp the wrong one.
            rowExtentSpansGrid: new Set(_class_private_field_get(this, _rowExtentSpansGrid)),
            columnExtentSpansGrid: new Set(_class_private_field_get(this, _columnExtentSpansGrid)),
            disableHeadersHighlight: _class_private_field_get(this, _disableHeadersHighlight),
            selectionSource: _class_private_field_get(this, _selectionSource)
        });
    }
    /**
   * Rebuilds the selection from one axis's physical snapshot after a pure trimming update. This
   * directly commits highlights so selection hooks cannot prepare an editor while caches unwind.
   *
   * The snapshot is CONSUMED rather than popped: `discardPhysicalSelectionSnapshot()` owns the pop,
   * so a nested update's entry cannot be taken for this one's.
   *
   * @private
   * @param {'row'|'column'} axis The mapper axis that was updated.
   */ restorePhysicalSelection(axis) {
        const stack = _class_private_field_get(this, _physicalSelectionSnapshots)[axis];
        const snapshot = stack.length > 0 ? stack[stack.length - 1] : null;
        if (stack.length > 0) {
            stack[stack.length - 1] = null;
        }
        if (!snapshot) {
            return;
        }
        const rowsLength = this.tableProps.rowIndexMapper.getNotTrimmedIndexesLength();
        const columnsLength = this.tableProps.columnIndexMapper.getNotTrimmedIndexesLength();
        if (rowsLength === 0 || columnsLength === 0) {
            _class_private_method_get(this, _clearForRestore, clearForRestore).call(this, axis);
            return;
        }
        const restoredRanges = [];
        snapshot.ranges.forEach(({ physical, visual, physicalSpan, spansAxis, originalLayerIndex })=>{
            const range = _class_private_method_get(this, _restorePhysicalRange, restorePhysicalRange).call(this, physical, visual, physicalSpan, spansAxis, originalLayerIndex, axis, snapshot);
            if (range) {
                restoredRanges.push({
                    range,
                    originalLayerIndex
                });
            }
        });
        const activeSelectionLayer = restoredRanges.findIndex(({ originalLayerIndex })=>originalLayerIndex === snapshot.activeSelectionLayer);
        // An ACTIVE layer that could not be restored takes the whole selection with it, and it is never
        // replaced by whichever layer inherits its slot. The only way to lose it is a range whose every
        // record the trim removed AND whose own visual slot the same trim left out of range, so nothing
        // addressable is left to keep: the editor bound to it is discarded on the hook behind this one,
        // and a write through that coordinate would APPEND records. That is exactly what
        // `Selection#deselectIfHighlightStranded()` drops for a selection with no editor, and the other
        // layers go with it there too, for the same reason - the fill and paste paths read the ACTIVE
        // range, so promoting a bystander layer would hand them a selection the user never made.
        //
        if (restoredRanges.length === 0 || activeSelectionLayer === -1) {
            _class_private_method_get(this, _clearForRestore, clearForRestore).call(this, axis);
            return;
        }
        this.selectedRange.ranges = restoredRanges.map(({ range })=>range);
        _class_private_field_set(this, _activeSelectionLayer, activeSelectionLayer);
        this.selectedByRowHeader = _class_private_method_get(this, _remapLayerSet, remapLayerSet).call(this, snapshot.selectedByRowHeader, restoredRanges);
        this.selectedByColumnHeader = _class_private_method_get(this, _remapLayerSet, remapLayerSet).call(this, snapshot.selectedByColumnHeader, restoredRanges);
        _class_private_field_set(this, _rowExtentSpansGrid, _class_private_method_get(this, _remapLayerSet, remapLayerSet).call(this, snapshot.rowExtentSpansGrid, restoredRanges));
        _class_private_field_set(this, _columnExtentSpansGrid, _class_private_method_get(this, _remapLayerSet, remapLayerSet).call(this, snapshot.columnExtentSpansGrid, restoredRanges));
        _class_private_method_get(this, _remapGridTrackingLayerSnapshot, remapGridTrackingLayerSnapshot).call(this, axis, restoredRanges);
        _class_private_field_set(this, _disableHeadersHighlight, snapshot.disableHeadersHighlight);
        _class_private_field_set(this, _selectionSource, snapshot.selectionSource);
        _class_private_field_get(this, _extenderTransformation).setActiveLayerIndex(_class_private_field_get(this, _activeSelectionLayer));
        _class_private_field_get(this, _focusTransformation).setActiveLayerIndex(_class_private_field_get(this, _activeSelectionLayer));
        this.commitHighlightsDirectly();
    }
    /**
   * Re-commits every layer's highlight from the current ranges without the selection-change hooks.
   *
   * The index-mapper callers run where those hooks are unsafe: `afterSelection` makes `EditorManager`
   * prepare an editor, which reads the source data through a `DataMap` that a data load may have torn
   * down, and the scroll answer would jump the viewport. MergeCells calls it from the next view render
   * after the merged cells change, because the area fill was committed while the range was still
   * several cells. `isMultiple()` still asks `afterIsMultipleSelection`. That hook is not a
   * selection-change hook.
   *
   * @private
   */ commitHighlightsDirectly() {
        this.highlight.clear();
        this.selectedRange.ranges.forEach((range, layerIndex)=>this.applyAndCommit(range, layerIndex));
        const activeRange = this.getActiveSelectedRange();
        this.highlight.useLayerLevel(_class_private_field_get(this, _activeSelectionLayer));
        this.highlight.getFocus().clear();
        if (activeRange && this.highlight.isEnabledFor(_highlight.FOCUS_TYPE, activeRange.highlight)) {
            this.highlight.getFocus().add(activeRange.highlight).commit().syncWith(activeRange);
        }
    }
    /**
   * Runs an `afterDeselect` that a restore owes, once the public cache-update hooks of the SAME axis
   * have run. Stays silent when anything re-selected in the meantime - a `Filters#filter()`
   * re-selecting the highlighted column is the case - because the selection the notification would
   * describe is back.
   *
   * @private
   * @param {'row'|'column'} axis The axis whose public cache-update hook has just run.
   */ notifyDeferredDeselect(axis) {
        if (_class_private_field_get(this, _deferredDeselect) !== axis) {
            return;
        }
        _class_private_field_set(this, _deferredDeselect, null);
        if (!this.isSelected()) {
            this.runLocalHooks('afterDeselect');
        }
    }
    /**
   * Pops one axis's snapshot when its mapper update finishes, restored or not. Paired with the push
   * in `capturePhysicalSelection()` by `IndexMapper`'s `try/finally`, so a nested update cannot
   * discard the entry the outer update is still going to read.
   *
   * @private
   * @param {'row'|'column'} axis The mapper axis whose snapshot should be dropped.
   */ discardPhysicalSelectionSnapshot(axis) {
        _class_private_field_get(this, _physicalSelectionSnapshots)[axis].pop();
        _class_private_field_get(this, _gridTrackingLayerSnapshots)[axis].pop();
    }
    /**
   * Re-pins every layer whose extent covered the whole axis when the current index-mapper update
   * started to the axis as it is now. A full-column selection or a select-all therefore GROWS when
   * an untrim (a NestedRows expand, `untrimRows()`, `untrimAll()`) brings rows back (DEV-152), and it
   * is clamped onto the shorter axis when a trim takes rows away. For a non-active layer this is the
   * only repair that clamps it, because `deselectIfHighlightStranded()` reads the active layer only.
   *
   * Nothing else reads the far corner when the axis GROWS: it is still in range, so the selection
   * kept its old height and silently stopped being a whole column, and the next paste or fill skipped
   * the rows that came back.
   *
   * Only the layers `#spansWholeAxis()` accepted before the update are touched, so a full-column
   * selection the user shrank with `Shift+Up`, and a cell range that merely reached the last row,
   * keep naming the records they named. The highlight is left where it is.
   *
   * The grow is POSTPONED in two windows, and applied when the last of them closes:
   *
   *   - an `alter()` scope (`suspendShifts()`): NestedRows expands every parent for the length of an
   *     insert or remove (`collapsedRowsStash`), which arrives here as an ordinary untrim. Growing
   *     onto that transient height left highlights past the rows the removal then took away, and the
   *     next draw threw `TR was expected to be rendered but is not`. A consumer that untrims from an
   *     `afterRemoveRow` hook lands here too, and `alter()` only SHIFTS the selection afterwards, so
   *     the grow is applied by `resumeShifts()` once the shifts are written.
   *   - a data replacement (`suspendGridTrackingFits()`): `replaceData()` destroys the `DataMap`
   *     before `beforeUpdateData`, and a NestedRows parent collapsed there is untrimmed from that
   *     hook, so committing the highlights read cells through the destroyed `DataMap` and threw
   *     `Cannot read properties of null (reading 'rowIndexMapper')`.
   *
   * This method is not part of the public API and should not be called by a consumer.
   *
   * @private
   * @param {'row'|'column'} axis The mapper axis that was updated.
   */ fitGridTrackingExtents(axis) {
        const stack = _class_private_field_get(this, _gridTrackingLayerSnapshots)[axis];
        const gridTrackingLayers = stack.length > 0 ? stack[stack.length - 1] : null;
        if (!gridTrackingLayers || gridTrackingLayers.size === 0 || !this.isSelected()) {
            return;
        }
        if (_class_private_method_get(this, _isGridTrackingFitPostponed, isGridTrackingFitPostponed).call(this)) {
            gridTrackingLayers.forEach((layerIndex)=>_class_private_field_get(this, _pendingGridTrackingFits)[axis].add(layerIndex));
            return;
        }
        if (_class_private_method_get(this, _pinGridTrackingLayers, pinGridTrackingLayers).call(this, axis, gridTrackingLayers)) {
            _class_private_method_get(this, _commitGridTrackingFit, commitGridTrackingFit).call(this);
        }
    }
    /**
   * Opens a data-replacement scope. Until the matching `resumeGridTrackingFits()`, a grid-tracking
   * grow is recorded instead of applied, because `Core` has torn the `DataMap` down and the highlight
   * commit reads cells through it.
   *
   * This method is not part of the public API and should not be called by a consumer.
   *
   * @private
   */ suspendGridTrackingFits() {
        _class_private_field_set(this, _gridTrackingFitSuspensions, _class_private_field_get(this, _gridTrackingFitSuspensions) + 1);
    }
    /**
   * Closes a data-replacement scope. Closing the last one applies the grows recorded meanwhile, unless
   * an `alter()` scope is still open, which applies them itself when it closes.
   *
   * This method is not part of the public API and should not be called by a consumer.
   *
   * @private
   * @param {boolean} [applyPending=true] `false` drops the recorded grows instead of applying them.
   * `Core` passes it when the data replacement threw.
   */ resumeGridTrackingFits(applyPending = true) {
        _class_private_field_set(this, _gridTrackingFitSuspensions, Math.max(0, _class_private_field_get(this, _gridTrackingFitSuspensions) - 1));
        if (!applyPending) {
            _class_private_method_get(this, _discardPendingGridTrackingFits, discardPendingGridTrackingFits).call(this);
            return;
        }
        _class_private_method_get(this, _flushPendingGridTrackingFits, flushPendingGridTrackingFits).call(this);
    }
    /**
   * Refreshes the whole selection by clearing, reapplying and committing (calculating visual to renderable indexes)
   * the selection by using already added visual ranges. The method can be useful when underneath some indexes
   * was hidden/showed or dataset size was changed or the range of the cell ranges was modified. Then, to see the
   * changes in the selection the method may be needed to be called. The method modifies the visual ranges if needed.
   */ refresh() {
        if (!this.isSelected()) {
            return;
        }
        const countRows = this.tableProps.countRows();
        const countColumns = this.tableProps.countCols();
        if (countRows === 0 || countColumns === 0) {
            this.deselect();
            return;
        }
        const ranges = this.selectedRange.ranges.map((range)=>range.clone());
        const selectionSource = this.getSelectionSource();
        if (selectionSource === 'unknown') {
            this.markSource('refresh');
        }
        const selectedByRowHeader = new Set(this.selectedByRowHeader);
        const selectedByColumnHeader = new Set(this.selectedByColumnHeader);
        const rowExtentSpansGrid = new Set(_class_private_field_get(this, _rowExtentSpansGrid));
        const columnExtentSpansGrid = new Set(_class_private_field_get(this, _columnExtentSpansGrid));
        this.clear();
        this.setExpectedLayers(ranges.length);
        ranges.forEach((range)=>{
            const { from, to, highlight } = range;
            const maxRows = countRows - 1;
            const maxColumns = countColumns - 1;
            highlight.assign({
                row: (0, _number.clamp)(highlight.row ?? 0, this.settings.navigableHeaders ? -Infinity : 0, maxRows),
                col: (0, _number.clamp)(highlight.col ?? 0, this.settings.navigableHeaders ? -Infinity : 0, maxColumns)
            });
            from.assign({
                row: (0, _number.clamp)(from.row ?? 0, -Infinity, maxRows),
                col: (0, _number.clamp)(from.col ?? 0, -Infinity, maxColumns)
            });
            to.assign({
                row: (0, _number.clamp)(to.row ?? 0, -Infinity, maxRows),
                col: (0, _number.clamp)(to.col ?? 0, -Infinity, maxColumns)
            });
            this.setRangeStartOnly(from, true, highlight);
            this.setRangeEnd(to);
        });
        this.selectedByRowHeader = selectedByRowHeader;
        this.selectedByColumnHeader = selectedByColumnHeader;
        _class_private_field_set(this, _rowExtentSpansGrid, rowExtentSpansGrid);
        _class_private_field_set(this, _columnExtentSpansGrid, columnExtentSpansGrid);
        this.finish();
        this.markEndSource();
    }
    /**
   * Refreshes the whole selection by only recommitting values. In terms of the selection the committing
   * values means that the cell ranges are again recalculated to the renderable indexes - the visual
   * indexes are not touched. The method can be useful when underneath some indexes was hidden/showed
   * which affects the selection. In that cases the method may be needed to be called.
   */ commit() {
        const customSelections = this.highlight.getCustomSelections();
        customSelections.forEach((customSelection)=>{
            customSelection.commit();
        });
        if (!this.isSelected()) {
            return;
        }
        const currentLayer = this.getLayerLevel();
        const cellRange = this.getActiveSelectedRange();
        if (cellRange && this.highlight.isEnabledFor(_highlight.FOCUS_TYPE, cellRange.highlight)) {
            this.highlight.getFocus().commit().syncWith(cellRange);
        }
        // `syncWith()` above can move the visual highlight onto the nearest visible cell, so the record
        // it points at goes stale here. Re-reading it is deliberately NOT done inside this method: a
        // single cache update can carry a hiding change and a trimming one together, and a re-read
        // would rebase the captured record onto whichever record now sits at the stale coordinate,
        // defeating the very test the caller is about to run. The Core owns that call and makes it only
        // when nothing was trimmed - see `repairSelection()` in `core.ts`.
        // Rewriting rendered ranges going through all layers.
        for(let layerLevel = 0; layerLevel < this.selectedRange.size(); layerLevel += 1){
            this.highlight.useLayerLevel(layerLevel);
            const areaHighlight = this.highlight.createArea();
            const areaLayeredHighlight = this.highlight.createLayeredArea();
            const rowHeaderHighlight = this.highlight.createRowHeader();
            const columnHeaderHighlight = this.highlight.createColumnHeader();
            const activeRowHeaderHighlight = this.highlight.createActiveRowHeader();
            const activeColumnHeaderHighlight = this.highlight.createActiveColumnHeader();
            const activeCornerHeaderHighlight = this.highlight.createActiveCornerHeader();
            const rowHighlight = this.highlight.createRowHighlight();
            const columnHighlight = this.highlight.createColumnHighlight();
            areaHighlight?.commit();
            areaLayeredHighlight?.commit();
            rowHeaderHighlight?.commit();
            columnHeaderHighlight?.commit();
            activeRowHeaderHighlight?.commit();
            activeColumnHeaderHighlight?.commit();
            activeCornerHeaderHighlight?.commit();
            rowHighlight?.commit();
            columnHighlight?.commit();
        }
        // Reverting starting layer for the Highlight.
        this.highlight.useLayerLevel(currentLayer);
    }
    /**
   * Initializes the Selection manager with grid settings and table API references, and sets up transformation modules and highlight layers.
   */ constructor(settings, tableProps){
        _class_private_method_init(this, _applyRowColumnHighlights);
        _class_private_method_init(this, _createHeaderExtentCoords);
        _class_private_method_init(this, _applyHeaderHighlights);
        _class_private_method_init(this, _setRangeFocus);
        _class_private_method_init(this, _discardHeldShifts);
        _class_private_method_init(this, _flushShifts);
        _class_private_method_init(this, _stampInnermostScope);
        _class_private_method_init(this, _hasPendingEnclosingChange);
        _class_private_method_init(this, _takeShifts);
        _class_private_method_init(this, _applyRowShifts);
        _class_private_method_init(this, _applyColumnShifts);
        _class_private_method_init(this, _isOneCellBlock);
        _class_private_method_init(this, _applyCellBlocks);
        _class_private_method_init(this, _isActiveLayerSelectedByHeader);
        _class_private_method_init(this, _stepOverCellBlock);
        _class_private_method_init(this, _stepEndOverCellBlocks);
        _class_private_method_init(this, _stepEndAxisOverBlocks);
        _class_private_method_init(this, _getAxisIndexMapper);
        _class_private_method_init(this, _countRenderableInRange);
        _class_private_method_init(this, _getAxisDirection);
        _class_private_method_init(this, _findBlockFocus);
        _class_private_method_init(this, _stepBlockFocusOrder);
        _class_private_method_init(this, _restoreBlockEntryFocus);
        _class_private_method_init(this, _stepAxisOverBlock);
        _class_private_method_init(this, _captureHighlightRecord);
        _class_private_method_init(this, _isAxisOutOfRange);
        _class_private_method_init(this, _isAxisRecordGone);
        _class_private_method_init(this, _isSelectionMovable);
        _class_private_method_init(this, _isFillHandleAvailable);
        _class_private_method_init(this, _isNonContiguous);
        _class_private_method_init(this, _remapGridTrackingLayerSnapshot);
        _class_private_method_init(this, _clearForRestore);
        _class_private_method_init(this, _isGridTrackingFitPostponed);
        _class_private_method_init(this, _flushPendingGridTrackingFits);
        _class_private_method_init(this, _discardPendingGridTrackingFits);
        _class_private_method_init(this, _pinGridTrackingLayers);
        _class_private_method_init(this, _commitGridTrackingFit);
        _class_private_method_init(this, _refreshAsShift);
        _class_private_method_init(this, _mapRangeCoordinates);
        _class_private_method_init(this, _getPhysicalIndex);
        _class_private_method_init(this, _collectGridTrackingLayers);
        _class_private_method_init(this, _spansWholeAxis);
        _class_private_method_init(this, _hasResolvedPhysicalRange);
        _class_private_method_init(this, _capturePhysicalSpan);
        _class_private_method_init(this, _nearestSurvivingVisualIndex);
        _class_private_method_init(this, _getVisualIndex);
        _class_private_method_init(this, _createVisualCoords);
        _class_private_method_init(this, _restorePhysicalRange);
        _class_private_method_init(this, _coversForeignRecords);
        _class_private_method_init(this, _remapLayerSet);
        /**
   * The module for modifying coordinates of the start and end selection.
   *
   * @type {ExtenderTransformation}
   */ _class_private_field_init(this, _extenderTransformation, {
            writable: true,
            value: void 0
        });
        /**
   * The module for modifying coordinates of the focus selection.
   *
   * @type {FocusTransformation}
   */ _class_private_field_init(this, _focusTransformation, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isFocusSelectionChanged, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _disableHeadersHighlight, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _selectionSource, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _duringTabNavigation, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _expectedLayersCount, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _activeSelectionLayer, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _physicalSelectionSnapshots, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _gridTrackingLayerSnapshots, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pendingGridTrackingFits, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _gridTrackingFitSuspensions, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _deferredDeselect, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _handlesHoveredLayer, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _highlightPhysicalRow, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isDestroyed, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _highlightPhysicalColumn, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rowExtentSpansGrid, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _columnExtentSpansGrid, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _shiftScopes, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _shiftSequence, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pendingRowShifts, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pendingColumnShifts, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cellBlockProvider, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _blockEntryFocus, {
            writable: true,
            value: void 0
        });
        /**
   * The order Enter and Tab move the focus in inside a range that holds blocks. Rebuilt from the
   * selection on every such move, so it never has to follow other selection changes.
   *
   * @type {FocusOrder}
   */ _class_private_field_init(this, _blockFocusOrder, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _focusDelta, {
            writable: true,
            value: void 0
        });
        /**
   * The flag which determines if the selection is in progress.
   *
   * @type {boolean}
   */ this.inProgress = false;
        /**
   * Selection data layer (handle visual coordinates).
   *
   * @type {SelectionRange}
   */ this.selectedRange = new _range.default((highlight, from, to)=>{
            return this.tableProps.createCellRange(highlight, from, to);
        });
        /**
   * The collection of the selection layer levels where the whole row was selected using the row header or
   * the corner header.
   *
   * @type {Set<number>}
   */ this.selectedByRowHeader = new Set();
        /**
   * The collection of the selection layer levels where the whole column was selected using the column header or
   * the corner header.
   *
   * @type {Set<number>}
   */ this.selectedByColumnHeader = new Set();
        _class_private_field_set(this, _isFocusSelectionChanged, false);
        _class_private_field_set(this, _disableHeadersHighlight, false);
        _class_private_field_set(this, _selectionSource, 'unknown');
        _class_private_field_set(this, _duringTabNavigation, false);
        _class_private_field_set(this, _expectedLayersCount, -1);
        _class_private_field_set(this, _activeSelectionLayer, 0);
        _class_private_field_set(this, _physicalSelectionSnapshots, {
            row: [],
            column: []
        });
        _class_private_field_set(this, _gridTrackingLayerSnapshots, {
            row: [],
            column: []
        });
        _class_private_field_set(this, _pendingGridTrackingFits, {
            row: new Set(),
            column: new Set()
        });
        _class_private_field_set(this, _gridTrackingFitSuspensions, 0);
        _class_private_field_set(this, _deferredDeselect, null);
        _class_private_field_set(this, _handlesHoveredLayer, null);
        _class_private_field_set(this, _highlightPhysicalRow, null);
        _class_private_field_set(this, _isDestroyed, false);
        _class_private_field_set(this, _highlightPhysicalColumn, null);
        _class_private_field_set(this, _rowExtentSpansGrid, new Set());
        _class_private_field_set(this, _columnExtentSpansGrid, new Set());
        _class_private_field_set(this, _shiftScopes, []);
        _class_private_field_set(this, _shiftSequence, 0);
        _class_private_field_set(this, _pendingRowShifts, []);
        _class_private_field_set(this, _pendingColumnShifts, []);
        _class_private_field_set(this, _cellBlockProvider, null);
        _class_private_field_set(this, _blockEntryFocus, null);
        _class_private_field_set(this, _focusDelta, null);
        this.settings = settings;
        this.tableProps = tableProps;
        this.highlight = new _highlight.default({
            headerClassName: settings.currentHeaderClassName,
            activeHeaderClassName: settings.activeHeaderClassName,
            rowClassName: settings.currentRowClassName,
            columnClassName: settings.currentColClassName,
            cellAttributes: [
                (0, _a11y.A11Y_SELECTED)()
            ],
            rowIndexMapper: this.tableProps.rowIndexMapper,
            columnIndexMapper: this.tableProps.columnIndexMapper,
            disabledCellSelection: (row, column)=>this.tableProps.isDisabledCellSelection(row, column),
            cellCornerVisible: ()=>this.isCellCornerVisible(),
            areaCornerVisible: (layerLevel)=>this.isAreaCornerVisible(layerLevel),
            adjustHandlesVisible: (layerLevel)=>this.isAdjustHandlesVisibleFor(layerLevel),
            moveEnabled: ()=>this.isRangeMovable(),
            cellMoveEnabled: ()=>this.isSingleCellMovable(),
            visualToRenderableCoords: (coords)=>this.tableProps.visualToRenderableCoords(coords),
            renderableToVisualCoords: (coords)=>this.tableProps.renderableToVisualCoords(coords),
            createCellCoords: (row, column)=>this.tableProps.createCellCoords(row, column),
            createCellRange: (highlight, from, to)=>this.tableProps.createCellRange(highlight, from, to)
        });
        _class_private_field_set(this, _extenderTransformation, new _transformation.ExtenderTransformation(this.selectedRange, {
            ...this.tableProps,
            navigableHeaders: ()=>!!settings.navigableHeaders,
            fixedRowsBottom: ()=>Number(settings.fixedRowsBottom),
            // Floored like the band the renderer draws: a fraction below 1 or a negative number freezes no column.
            fixedColumnsEnd: ()=>Math.max(Math.floor(Number(settings.fixedColumnsEnd)) || 0, 0),
            minSpareRows: ()=>Number(settings.minSpareRows),
            minSpareCols: ()=>Number(settings.minSpareCols),
            autoWrapRow: ()=>!!settings.autoWrapRow,
            autoWrapCol: ()=>!!settings.autoWrapCol
        }));
        _class_private_field_set(this, _focusTransformation, new _transformation.FocusTransformation(this.selectedRange, {
            ...this.tableProps,
            navigableHeaders: ()=>!!settings.navigableHeaders,
            fixedRowsBottom: ()=>0,
            fixedColumnsEnd: ()=>0,
            minSpareRows: ()=>0,
            minSpareCols: ()=>0,
            autoWrapRow: ()=>true,
            autoWrapCol: ()=>true
        }));
        _class_private_field_get(this, _extenderTransformation).addLocalHook('beforeTransformStart', (delta)=>{
            // Before the public hook, so a listener sees the step that already skips the block.
            _class_private_method_get(this, _stepOverCellBlock, stepOverCellBlock).call(this, delta);
            this.runLocalHooks('beforeModifyTransformStart', delta);
        });
        _class_private_field_get(this, _extenderTransformation).addLocalHook('afterTransformStart', (...args)=>this.runLocalHooks('afterModifyTransformStart', ...args));
        _class_private_field_get(this, _extenderTransformation).addLocalHook('beforeTransformEnd', (delta)=>{
            // Before the public hook, so a listener sees the step that already skips the blocks.
            _class_private_method_get(this, _stepEndOverCellBlocks, stepEndOverCellBlocks).call(this, delta);
            this.runLocalHooks('beforeModifyTransformEnd', delta);
        });
        _class_private_field_get(this, _extenderTransformation).addLocalHook('afterTransformEnd', (...args)=>this.runLocalHooks('afterModifyTransformEnd', ...args));
        _class_private_field_get(this, _extenderTransformation).addLocalHook('insertRowRequire', (...args)=>this.runLocalHooks('insertRowRequire', ...args));
        _class_private_field_get(this, _extenderTransformation).addLocalHook('insertColRequire', (...args)=>this.runLocalHooks('insertColRequire', ...args));
        _class_private_field_get(this, _extenderTransformation).addLocalHook('beforeRowWrap', (...args)=>this.runLocalHooks('beforeRowWrap', ...args));
        _class_private_field_get(this, _extenderTransformation).addLocalHook('beforeColumnWrap', (...args)=>this.runLocalHooks('beforeColumnWrap', ...args));
        _class_private_field_get(this, _focusTransformation).addLocalHook('beforeTransformStart', (delta)=>{
            this.runLocalHooks('beforeModifyTransformFocus', delta);
            // After the public hook, so a listener that changes the step changes where the focus goes.
            _class_private_field_set(this, _focusDelta, {
                row: delta.row ?? 0,
                col: delta.col ?? 0
            });
        });
        _class_private_field_get(this, _focusTransformation).addLocalHook('afterTransformStart', (...args)=>this.runLocalHooks('afterModifyTransformFocus', ...args));
        _class_private_field_set(this, _blockFocusOrder, new _focusOrder.FocusOrder({
            blockGetter: (row, column)=>_class_private_field_get(this, _cellBlockProvider)?.getBlockAt(row, column) ?? null,
            rowIndexMapper: this.tableProps.rowIndexMapper,
            columnIndexMapper: this.tableProps.columnIndexMapper
        }));
    }
}
function applyRowColumnHighlights(cellRange, rowHighlight, columnHighlight) {
    if (cellRange.isSingleHeader()) {
        return;
    }
    const { rowCoordsFrom, rowCoordsTo, columnCoordsFrom, columnCoordsTo } = _class_private_method_get(this, _createHeaderExtentCoords, createHeaderExtentCoords).call(this, cellRange, true);
    // In `selectionMode: 'single'`, setRangeEnd() already collapses `from`/`to` to the same row/column
    // on the data axis, so adding both ends here is safe and is what widens the header axis to every
    // header level instead of just the leaf one.
    rowHighlight?.add(rowCoordsFrom).add(rowCoordsTo).commit();
    columnHighlight?.add(columnCoordsFrom).add(columnCoordsTo).commit();
}
function createHeaderExtentCoords(cellRange, spanAllHeaderLevels) {
    const rowHeaderLevel = spanAllHeaderLevels ? Math.min(-this.tableProps.countRowHeaders(), -1) : -1;
    const columnHeaderLevel = spanAllHeaderLevels ? Math.min(-this.tableProps.countColHeaders(), -1) : -1;
    return {
        rowCoordsFrom: this.tableProps.createCellCoords(Math.max(cellRange.from.row ?? 0, 0), rowHeaderLevel),
        rowCoordsTo: this.tableProps.createCellCoords(cellRange.to.row ?? 0, -1),
        columnCoordsFrom: this.tableProps.createCellCoords(columnHeaderLevel, Math.max(cellRange.from.col ?? 0, 0)),
        columnCoordsTo: this.tableProps.createCellCoords(-1, cellRange.to.col ?? 0)
    };
}
function applyHeaderHighlights(cellRange, layerLevel, countRows, countCols, rowHeaderHighlight, columnHeaderHighlight, activeRowHeaderHighlight, activeColumnHeaderHighlight, activeCornerHeaderHighlight) {
    if (!cellRange.isSingleHeader()) {
        const { rowCoordsFrom, rowCoordsTo, columnCoordsFrom, columnCoordsTo } = _class_private_method_get(this, _createHeaderExtentCoords, createHeaderExtentCoords).call(this, cellRange, false);
        if (this.settings.selectionMode === 'single') {
            rowHeaderHighlight?.add(rowCoordsFrom).commit();
            columnHeaderHighlight?.add(columnCoordsFrom).commit();
        } else {
            rowHeaderHighlight?.add(rowCoordsFrom).add(rowCoordsTo).commit();
            columnHeaderHighlight?.add(columnCoordsFrom).add(columnCoordsTo).commit();
        }
    }
    const highlightRowHeaders = !_class_private_field_get(this, _disableHeadersHighlight) && this.isEntireRowSelected(layerLevel) && (countCols > 0 && countCols === cellRange.getWidth() || countCols === 0 && this.isSelectedByRowHeader(layerLevel));
    const highlightColumnHeaders = !_class_private_field_get(this, _disableHeadersHighlight) && this.isEntireColumnSelected(layerLevel) && (countRows > 0 && countRows === cellRange.getHeight() || countRows === 0 && this.isSelectedByColumnHeader(layerLevel));
    if (highlightRowHeaders) {
        activeRowHeaderHighlight?.add(this.tableProps.createCellCoords(Math.max(cellRange.from.row ?? 0, 0), Math.min(-this.tableProps.countRowHeaders(), -1))).add(this.tableProps.createCellCoords(Math.max(cellRange.to.row ?? 0, 0), -1)).commit();
    }
    if (highlightColumnHeaders) {
        activeColumnHeaderHighlight?.add(this.tableProps.createCellCoords(Math.min(-this.tableProps.countColHeaders(), -1), Math.max(cellRange.from.col ?? 0, 0))).add(this.tableProps.createCellCoords(-1, Math.max(cellRange.to.col ?? 0, 0))).commit();
    }
    if (highlightRowHeaders && highlightColumnHeaders) {
        activeCornerHeaderHighlight?.add(this.tableProps.createCellCoords(-this.tableProps.countColHeaders(), -this.tableProps.countRowHeaders())).add(this.tableProps.createCellCoords(-1, -1)).commit();
    }
}
function setRangeFocus(coords, layerIndex, placedEntry) {
    if (this.selectedRange.isEmpty()) {
        return;
    }
    this.setActiveSelectionLayerIndex(layerIndex);
    _class_private_field_get(this, _extenderTransformation).setActiveLayerIndex(layerIndex);
    _class_private_field_get(this, _focusTransformation).setActiveLayerIndex(layerIndex);
    const cellRange = this.getActiveSelectedRange();
    if (!this.inProgress) {
        this.runLocalHooks('beforeSetFocus', coords);
    }
    if (!cellRange) {
        return;
    }
    const focusHighlight = this.highlight.getFocus();
    focusHighlight.clear();
    cellRange.setHighlight(coords);
    if (!this.inProgress) {
        _class_private_method_get(this, _applyCellBlocks, applyCellBlocks).call(this, cellRange, placedEntry);
        this.runLocalHooks('beforeHighlightSet');
    }
    if (this.highlight.isEnabledFor(_highlight.FOCUS_TYPE, cellRange.highlight)) {
        focusHighlight.add(cellRange.highlight).commit().syncWith(cellRange);
    }
    if (!this.inProgress) {
        _class_private_field_set(this, _isFocusSelectionChanged, true);
        this.runLocalHooks('afterSetFocus', cellRange.highlight);
    }
    // Last, because two things can move the highlight after it is written above: `syncWith()` snaps
    // it onto the nearest visible cell, and a consumer of `afterSetFocus` can reassign it outright.
    // Capturing any earlier records a cell the focus is no longer on, so the next trim judges the
    // wrong record.
    _class_private_method_get(this, _captureHighlightRecord, captureHighlightRecord).call(this);
}
function discardHeldShifts() {
    // Emptied in place: `setRangeStart()` calls this on every selection, and a flush reads a sorted
    // copy, never these arrays.
    _class_private_field_get(this, _pendingRowShifts).length = 0;
    _class_private_field_get(this, _pendingColumnShifts).length = 0;
}
function flushShifts() {
    // The common case - a scope closes with nothing held - allocates nothing.
    if (_class_private_field_get(this, _pendingRowShifts).length === 0 && _class_private_field_get(this, _pendingColumnShifts).length === 0) {
        return;
    }
    // BOTH axes are taken and cleared before EITHER is written. `#applyRowShifts()` ends in
    // `setRangeEnd()`, whose `afterSelectionEnd` consumers can throw, and a column shift still
    // queued at that moment would otherwise be applied by the next `alter()` against a grid it was
    // never computed for.
    const rowShifts = _class_private_method_get(this, _takeShifts, takeShifts).call(this, _class_private_field_get(this, _pendingRowShifts));
    const columnShifts = _class_private_method_get(this, _takeShifts, takeShifts).call(this, _class_private_field_get(this, _pendingColumnShifts));
    _class_private_field_set(this, _pendingRowShifts, []);
    _class_private_field_set(this, _pendingColumnShifts, []);
    _class_private_method_get(this, _applyRowShifts, applyRowShifts).call(this, rowShifts);
    _class_private_method_get(this, _applyColumnShifts, applyColumnShifts).call(this, columnShifts);
}
function stampInnermostScope() {
    const scope = _class_private_field_get(this, _shiftScopes)[_class_private_field_get(this, _shiftScopes).length - 1];
    if (!scope) {
        return 0;
    }
    if (scope.sequence === null) {
        _class_private_field_set(this, _shiftSequence, _class_private_field_get(this, _shiftSequence) + 1);
        scope.sequence = _class_private_field_get(this, _shiftSequence);
    }
    return scope.sequence;
}
function hasPendingEnclosingChange() {
    for(let index = 0; index < _class_private_field_get(this, _shiftScopes).length - 1; index++){
        if (_class_private_field_get(this, _shiftScopes)[index].sequence !== null) {
            return true;
        }
    }
    return false;
}
function takeShifts(pending) {
    return pending.slice().sort((shiftA, shiftB)=>shiftA.sequence - shiftB.sequence).map(({ index, amount })=>[
            index,
            amount
        ]);
}
function applyRowShifts(shifts) {
    // An empty flush must stay a no-op: the corner branch below re-selects everything and fires the
    // selection hooks whether or not there is anything to shift.
    if (shifts.length === 0 || !this.isSelected()) {
        return;
    }
    const range = this.getActiveSelectedRange();
    if (this.isSelectedByCorner()) {
        this.selectAll(true, true, {
            disableHeadersHighlight: true
        });
        return;
    }
    if (!range) {
        return;
    }
    const { from, to, highlight } = range;
    const isSelectedByRowHeader = this.isSelectedByRowHeader();
    const isSelectedByColumnHeader = this.isSelectedByColumnHeader();
    let fromRow = from.row ?? 0;
    let toRow = to.row ?? 0;
    let highlightRow = highlight.row ?? 0;
    // What each shift is gated on: it moves the range only when the range starts at or below the
    // index it shifts from. Carried through the fold, so a later shift is tested against where the
    // earlier ones have already put the range.
    let topStartRow = range.getOuterTopStartCorner().row ?? 0;
    let isRangeShifted = false;
    let isHighlightShifted = false;
    shifts.forEach(([visualRowIndex, amount])=>{
        if (!isSelectedByColumnHeader && topStartRow < visualRowIndex) {
            return;
        }
        const coordsStartAmount = isSelectedByColumnHeader ? 0 : amount;
        isRangeShifted = true;
        fromRow += coordsStartAmount;
        topStartRow += coordsStartAmount;
        toRow += amount;
        if (highlightRow >= visualRowIndex) {
            isHighlightShifted = true;
            highlightRow += amount;
        }
    });
    if (!isRangeShifted) {
        return;
    }
    const countRows = this.tableProps.countRows();
    const minRow = isSelectedByColumnHeader ? -1 : 0;
    // After shifting, a single-row selection can land on a row that is hidden (e.g. removing a
    // row next to a hidden one), leaving the highlight on a non-rendered row. Snap it to the
    // nearest visible row (see snapToNearestVisible for the single-line scoping rationale).
    const isSingleRow = from.row === to.row;
    const clampToVisibleRow = (visualRow)=>snapToNearestVisible(this.tableProps.rowIndexMapper, visualRow, isSingleRow);
    const rowExtentSpansGrid = new Set(_class_private_field_get(this, _rowExtentSpansGrid));
    const columnExtentSpansGrid = new Set(_class_private_field_get(this, _columnExtentSpansGrid));
    // Remove from the stack the last added selection as that selection below will be
    // replaced by new transformed selection.
    this.getSelectedRange().pop();
    const coordsStart = this.tableProps.createCellCoords(clampToVisibleRow((0, _number.clamp)(fromRow, minRow, countRows - 1)), from.col ?? 0);
    const coordsEnd = this.tableProps.createCellCoords(clampToVisibleRow((0, _number.clamp)(toRow, minRow, countRows - 1)), to.col ?? 0);
    this.markSource('shift');
    if (isHighlightShifted) {
        this.setRangeStartOnly(coordsStart, true, this.tableProps.createCellCoords(clampToVisibleRow((0, _number.clamp)(highlightRow, 0, countRows - 1)), highlight.col ?? 0));
    } else {
        this.setRangeStartOnly(coordsStart, true);
    }
    if (isSelectedByRowHeader) {
        this.selectedByRowHeader.add(this.getLayerLevel());
    }
    if (isSelectedByColumnHeader) {
        this.selectedByColumnHeader.add(this.getLayerLevel());
    }
    // Re-laying the range through `setRangeStartOnly()` cleared these, and a shift does not change
    // what the selection spans - a full column is still a full column after a row is inserted.
    _class_private_field_set(this, _rowExtentSpansGrid, rowExtentSpansGrid);
    _class_private_field_set(this, _columnExtentSpansGrid, columnExtentSpansGrid);
    this.setRangeEnd(coordsEnd);
    this.markEndSource();
}
function applyColumnShifts(shifts) {
    if (shifts.length === 0 || !this.isSelected()) {
        return;
    }
    const range = this.getActiveSelectedRange();
    if (this.isSelectedByCorner()) {
        this.selectAll(true, true, {
            disableHeadersHighlight: true
        });
        return;
    }
    if (!range) {
        return;
    }
    const { from, to, highlight } = range;
    const isSelectedByRowHeader = this.isSelectedByRowHeader();
    const isSelectedByColumnHeader = this.isSelectedByColumnHeader();
    let fromColumn = from.col ?? 0;
    let toColumn = to.col ?? 0;
    let highlightColumn = highlight.col ?? 0;
    // The column half of the gate spelled out in `#applyRowShifts()`.
    let topStartColumn = range.getOuterTopStartCorner().col ?? 0;
    let isRangeShifted = false;
    let isHighlightShifted = false;
    shifts.forEach(([visualColumnIndex, amount])=>{
        if (!isSelectedByRowHeader && topStartColumn < visualColumnIndex) {
            return;
        }
        const coordsStartAmount = isSelectedByRowHeader ? 0 : amount;
        isRangeShifted = true;
        fromColumn += coordsStartAmount;
        topStartColumn += coordsStartAmount;
        toColumn += amount;
        if (highlightColumn >= visualColumnIndex) {
            isHighlightShifted = true;
            highlightColumn += amount;
        }
    });
    if (!isRangeShifted) {
        return;
    }
    const countCols = this.tableProps.countCols();
    const minColumn = isSelectedByRowHeader ? -1 : 0;
    // After shifting, a single-column selection can land on a column that is hidden (e.g. removing
    // a column next to a hidden one), leaving the highlight on a non-rendered column. Snap it to
    // the nearest visible column (see snapToNearestVisible for the single-line scoping rationale).
    const isSingleColumn = from.col === to.col;
    const clampToVisibleColumn = (visualColumn)=>snapToNearestVisible(this.tableProps.columnIndexMapper, visualColumn, isSingleColumn);
    const rowExtentSpansGrid = new Set(_class_private_field_get(this, _rowExtentSpansGrid));
    const columnExtentSpansGrid = new Set(_class_private_field_get(this, _columnExtentSpansGrid));
    // Remove from the stack the last added selection as that selection below will be
    // replaced by new transformed selection.
    this.getSelectedRange().pop();
    const coordsStart = this.tableProps.createCellCoords(from.row ?? 0, clampToVisibleColumn((0, _number.clamp)(fromColumn, minColumn, countCols - 1)));
    const coordsEnd = this.tableProps.createCellCoords(to.row ?? 0, clampToVisibleColumn((0, _number.clamp)(toColumn, minColumn, countCols - 1)));
    this.markSource('shift');
    if (isHighlightShifted) {
        this.setRangeStartOnly(coordsStart, true, this.tableProps.createCellCoords(highlight.row ?? 0, clampToVisibleColumn((0, _number.clamp)(highlightColumn, 0, countCols - 1))));
    } else {
        this.setRangeStartOnly(coordsStart, true);
    }
    if (isSelectedByRowHeader) {
        this.selectedByRowHeader.add(this.getLayerLevel());
    }
    if (isSelectedByColumnHeader) {
        this.selectedByColumnHeader.add(this.getLayerLevel());
    }
    // Re-laying the range through `setRangeStartOnly()` cleared these, and a shift does not change
    // what the selection spans - a full column is still a full column after a row is inserted.
    _class_private_field_set(this, _rowExtentSpansGrid, rowExtentSpansGrid);
    _class_private_field_set(this, _columnExtentSpansGrid, columnExtentSpansGrid);
    this.setRangeEnd(coordsEnd);
    this.markEndSource();
}
function isOneCellBlock(cellRange) {
    if (_class_private_field_get(this, _cellBlockProvider) === null) {
        return false;
    }
    const { row, col } = cellRange.getTopStartCorner();
    const block = row === null || col === null ? null : _class_private_field_get(this, _cellBlockProvider).getBlockAt(row, col);
    return block !== null && (0, _cellBlocks.isRangeOneBlock)(cellRange, [
        block
    ]);
}
function applyCellBlocks(cellRange, placedEntry = null) {
    if (_class_private_field_get(this, _cellBlockProvider) === null) {
        return;
    }
    const { highlight } = cellRange;
    if (_class_private_method_get(this, _isActiveLayerSelectedByHeader, isActiveLayerSelectedByHeader).call(this)) {
        _class_private_field_set(this, _blockEntryFocus, placedEntry ?? highlight.clone());
        return;
    }
    (0, _cellBlocks.expandRangeToBlocks)(cellRange, _class_private_field_get(this, _cellBlockProvider).getBlocks(), false);
    if (highlight.row === null || highlight.col === null) {
        return;
    }
    const block = _class_private_field_get(this, _cellBlockProvider).getBlockAt(highlight.row, highlight.col);
    _class_private_field_set(this, _blockEntryFocus, placedEntry ?? highlight.clone());
    // Enter and Tab put the highlight on the block's first visible cell themselves. Snapping it to the
    // corner would let `syncWith()` move a hidden corner to the range's first visible cell instead.
    if (block !== null && placedEntry === null) {
        // The top-left can be hidden. `VisualSelection#syncWith()` then moves the visual highlight on.
        highlight.assign({
            row: block.row,
            col: block.col
        });
    }
}
function isActiveLayerSelectedByHeader() {
    const layerIndex = this.getActiveSelectionLayerIndex();
    return this.isSelectedByColumnHeader(layerIndex) || this.isSelectedByRowHeader(layerIndex);
}
function stepOverCellBlock(delta) {
    const provider = _class_private_field_get(this, _cellBlockProvider);
    const range = this.getActiveSelectedRange();
    if (provider === null || !range) {
        return;
    }
    const { highlight } = range;
    _class_private_method_get(this, _restoreBlockEntryFocus, restoreBlockEntryFocus).call(this, highlight);
    if (highlight.row === null || highlight.col === null) {
        return;
    }
    const block = provider.getBlockAt(highlight.row, highlight.col);
    if (block === null) {
        return;
    }
    const landsOnAdjacentColumn = _class_private_method_get(this, _stepAxisOverBlock, stepAxisOverBlock).call(this, 'col', delta, highlight, block);
    if (delta.row === 0 && landsOnAdjacentColumn && !this.isDuringTabNavigation()) {
        // Assigning a hidden row throws "Renderable coords are not visible" from the transform.
        const topVisibleRow = this.tableProps.rowIndexMapper.getNearestNotHiddenIndex(block.row, 1);
        if (topVisibleRow !== null && topVisibleRow <= block.row + block.rowspan - 1) {
            highlight.row = topVisibleRow;
        }
    }
    _class_private_method_get(this, _stepAxisOverBlock, stepAxisOverBlock).call(this, 'row', delta, highlight, block);
}
function stepEndOverCellBlocks(delta) {
    const provider = _class_private_field_get(this, _cellBlockProvider);
    const range = this.getActiveSelectedRange();
    if (provider === null || !range || _class_private_method_get(this, _isActiveLayerSelectedByHeader, isActiveLayerSelectedByHeader).call(this)) {
        return;
    }
    const blocks = provider.getBlocks();
    // One copy for both axes: the row step reads what the column step grew.
    const scratchRange = range.clone();
    _class_private_method_get(this, _stepEndAxisOverBlocks, stepEndAxisOverBlocks).call(this, 'col', delta, range, scratchRange, blocks);
    _class_private_method_get(this, _stepEndAxisOverBlocks, stepEndAxisOverBlocks).call(this, 'row', delta, range, scratchRange, blocks);
}
function stepEndAxisOverBlocks(axis, delta, range, scratchRange, blocks) {
    const step = delta[axis] ?? 0;
    if (step === 0) {
        return;
    }
    const scanDirection = step < 0 ? -1 : 1;
    const toIndex = range.to[axis] ?? 0;
    let next = (0, _cellBlocks.findNonIntersectingIndex)(blocks, range, axis, scanDirection, toIndex) + step;
    const movedEnd = this.tableProps.createCellCoords(range.to.row ?? 0, range.to.col ?? 0);
    movedEnd[axis] = next;
    scratchRange.expand(movedEnd);
    (0, _cellBlocks.expandRangeToBlocks)(scratchRange, blocks, true);
    const [towardStart, towardEnd] = axis === 'row' ? [
        'S-N',
        'N-S'
    ] : [
        'E-W',
        'W-E'
    ];
    const direction = _class_private_method_get(this, _getAxisDirection, getAxisDirection).call(this, range, axis);
    const scratchDirection = _class_private_method_get(this, _getAxisDirection, getAxisDirection).call(this, scratchRange, axis);
    if (scanDirection < 0 && direction === towardStart && scratchDirection === towardStart) {
        next = scratchRange.getTopStartCorner()[axis] ?? next;
    } else if (scanDirection > 0 && direction === towardEnd && scratchDirection === towardEnd) {
        next = scratchRange.getBottomEndCorner()[axis] ?? next;
    }
    // Search back toward the range, so the end lands on a visible line it actually reaches.
    const nearest = _class_private_method_get(this, _getAxisIndexMapper, getAxisIndexMapper).call(this, axis).getNearestNotHiddenIndex(next, scanDirection < 0 ? 1 : -1);
    if (nearest === null) {
        return;
    }
    delta[axis] = scanDirection < 0 ? -Math.max(_class_private_method_get(this, _countRenderableInRange, countRenderableInRange).call(this, axis, nearest, toIndex) - 1, 1) : Math.max(_class_private_method_get(this, _countRenderableInRange, countRenderableInRange).call(this, axis, toIndex, nearest) - 1, 1);
}
function getAxisIndexMapper(axis) {
    return axis === 'row' ? this.tableProps.rowIndexMapper : this.tableProps.columnIndexMapper;
}
function countRenderableInRange(axis, from, to) {
    return axis === 'row' ? this.tableProps.countRenderableRowsInRange(from, to) : this.tableProps.countRenderableColumnsInRange(from, to);
}
function getAxisDirection(range, axis) {
    return axis === 'row' ? range.getVerticalDirection() : range.getHorizontalDirection();
}
function findBlockFocus(transformedCoords, transformedLayer) {
    const delta = _class_private_field_get(this, _focusDelta);
    const range = this.getActiveSelectedRange();
    _class_private_field_set(this, _focusDelta, null);
    if (_class_private_field_get(this, _cellBlockProvider) === null || delta === null || !range || delta.row === 0 && delta.col === 0) {
        return null;
    }
    const node = _class_private_method_get(this, _stepBlockFocusOrder, stepBlockFocusOrder).call(this, range, delta);
    // With no node to start from the order answers `undefined` (see `FocusOrder#getNextVerticalNode`).
    if (!node) {
        return null;
    }
    const { selectionLayer, rowStart, rowEnd, colStart, colEnd } = node;
    const { row, column } = _class_private_field_get(this, _blockFocusOrder).getNodeAnchor(node);
    const coords = this.tableProps.createCellCoords(row, column);
    const isEnteredInNode = selectionLayer === transformedLayer && transformedCoords.row !== null && transformedCoords.col !== null && transformedCoords.row >= rowStart && transformedCoords.row <= rowEnd && transformedCoords.col >= colStart && transformedCoords.col <= colEnd;
    // The focus lands on the node's first visible cell, in a header selection too. The cell the
    // cell-by-cell move reached is the entry when it is in the node, so an arrow key leaves the
    // block from the side the focus came from. Otherwise the move skipped it, and the entry is the
    // cell the focus is on.
    return {
        coords,
        entry: isEnteredInNode ? transformedCoords.clone() : coords.clone(),
        layerIndex: selectionLayer
    };
}
function stepBlockFocusOrder(range, delta) {
    const focusOrder = _class_private_field_get(this, _blockFocusOrder);
    const focus = range.highlight.clone().normalize();
    focusOrder.buildFocusOrder(Array.from(this.selectedRange));
    if (focus.row !== null && focus.col !== null) {
        focusOrder.setActiveNode(focus.row, focus.col, this.getActiveSelectionLayerIndex());
    }
    if (!range.highlight.isCell()) {
        // From a header, the first step lands on the cell the header points at, not on the one after it.
        if (delta.row > 0 || delta.col > 0) {
            focusOrder.setPrevNodeAsActive();
        } else if (range.getHorizontalDirection() === 'E-W' && delta.col < 0 || range.getVerticalDirection() === 'S-N' && delta.row < 0) {
            focusOrder.setNextNodeAsActive();
        }
    }
    if (delta.col !== 0) {
        return delta.col < 0 ? focusOrder.getPrevHorizontalNode() : focusOrder.getNextHorizontalNode();
    }
    return delta.row < 0 ? focusOrder.getPrevVerticalNode() : focusOrder.getNextVerticalNode();
}
function restoreBlockEntryFocus(highlight) {
    const entry = _class_private_field_get(this, _blockEntryFocus);
    if (entry === null) {
        return;
    }
    const { rowIndexMapper, columnIndexMapper } = this.tableProps;
    if (entry.row !== null && rowIndexMapper.getRenderableFromVisualIndex(entry.row) !== null) {
        highlight.row = entry.row;
    }
    if (entry.col !== null && columnIndexMapper.getRenderableFromVisualIndex(entry.col) !== null) {
        highlight.col = entry.col;
    }
    _class_private_field_set(this, _blockEntryFocus, null);
}
function stepAxisOverBlock(axis, delta, highlight, block) {
    const step = delta[axis] ?? 0;
    const position = highlight[axis] ?? 0;
    if (step === 0) {
        return false;
    }
    const isRow = axis === 'row';
    const mapper = _class_private_method_get(this, _getAxisIndexMapper, getAxisIndexMapper).call(this, axis);
    const start = isRow ? block.row : block.col;
    const end = start + (isRow ? block.rowspan : block.colspan) - 1;
    const isInside = position >= start && position <= end;
    if (step < 0) {
        const nearest = mapper.getNearestNotHiddenIndex(isInside ? start - 1 : end, -1);
        delta[axis] = nearest === null ? -_class_private_method_get(this, _countRenderableInRange, countRenderableInRange).call(this, axis, 0, position) : -Math.max(_class_private_method_get(this, _countRenderableInRange, countRenderableInRange).call(this, axis, nearest, position) - 1, 1);
        return nearest !== null;
    }
    const nearest = mapper.getNearestNotHiddenIndex(isInside ? end + 1 : start, 1);
    const lastIndex = isRow ? this.tableProps.countRows() : this.tableProps.countCols();
    delta[axis] = nearest === null ? _class_private_method_get(this, _countRenderableInRange, countRenderableInRange).call(this, axis, position, lastIndex) : Math.max(_class_private_method_get(this, _countRenderableInRange, countRenderableInRange).call(this, axis, position, nearest) - 1, 1);
    return nearest !== null;
}
function captureHighlightRecord() {
    const highlight = this.getActiveSelectedRange()?.highlight;
    if (!highlight) {
        _class_private_field_set(this, _highlightPhysicalRow, null);
        _class_private_field_set(this, _highlightPhysicalColumn, null);
        return;
    }
    const { row, col } = highlight;
    // A header carries no record, so there is nothing to follow - a negative index captures as
    // `null` and the stranded check then falls back to the range test for that axis.
    _class_private_field_set(this, _highlightPhysicalRow, row === null || row < 0 ? null : this.tableProps.rowIndexMapper.getPhysicalFromVisualIndex(row));
    _class_private_field_set(this, _highlightPhysicalColumn, col === null || col < 0 ? null : this.tableProps.columnIndexMapper.getPhysicalFromVisualIndex(col));
}
function isAxisOutOfRange(visualIndex, count) {
    // Headers are outside the record space and keep their own coordinates. An axis trimmed away
    // ENTIRELY is excluded too: that is a grid with nothing on that axis rather than a stale
    // selection, and selecting headers over it stays meaningful - copying with every row trimmed
    // yields an empty table, and column headers still copy. Established, tested behavior.
    if (visualIndex === null || visualIndex < 0 || count === 0) {
        return false;
    }
    return visualIndex > count - 1;
}
function isAxisRecordGone(visualIndex, physicalIndex, indexMapper, count) {
    if (visualIndex === null || visualIndex < 0 || count === 0 || physicalIndex === null) {
        return false;
    }
    return indexMapper.getVisualFromPhysicalIndex(physicalIndex) === null;
}
function isSelectionMovable() {
    if (this.settings.moveCells !== true || this.settings.disableVisualSelection || this.tableProps.isEditorOpened() || !this.tableProps.isPluginEnabled('moveCells')) {
        return false;
    }
    return (0, _moveCells.canMoveRange)({
        rangeCount: this.getSelectedRange().size(),
        isEntireRow: this.isEntireRowSelected(),
        isEntireColumn: this.isEntireColumnSelected(),
        isHeader: this.isSelectedByRowHeader() || this.isSelectedByColumnHeader()
    });
}
function isFillHandleAvailable() {
    if (!this.settings.fillHandle || this.tableProps.isEditorOpened() || _class_private_method_get(this, _isNonContiguous, isNonContiguous).call(this)) {
        return false;
    }
    return !this.tableProps.isPluginRegistered('autofill') || this.tableProps.isPluginEnabled('autofill');
}
function isNonContiguous() {
    return this.selectedRange.size() > 1;
}
function remapGridTrackingLayerSnapshot(axis, restoredRanges) {
    const stack = _class_private_field_get(this, _gridTrackingLayerSnapshots)[axis];
    if (stack.length > 0) {
        stack[stack.length - 1] = _class_private_method_get(this, _remapLayerSet, remapLayerSet).call(this, stack[stack.length - 1], restoredRanges);
    }
}
function clearForRestore(axis) {
    this.clear();
    this.selectedByRowHeader.clear();
    this.selectedByColumnHeader.clear();
    this.inProgress = false;
    _class_private_field_set(this, _deferredDeselect, axis);
}
function isGridTrackingFitPostponed() {
    return _class_private_field_get(this, _shiftScopes).length > 0 || _class_private_field_get(this, _gridTrackingFitSuspensions) > 0;
}
function flushPendingGridTrackingFits() {
    if (_class_private_method_get(this, _isGridTrackingFitPostponed, isGridTrackingFitPostponed).call(this)) {
        return;
    }
    const { row: rowLayers, column: columnLayers } = _class_private_field_get(this, _pendingGridTrackingFits);
    if (rowLayers.size === 0 && columnLayers.size === 0) {
        return;
    }
    // Taken and cleared before anything is written: the commit runs the selection hooks, and a
    // consumer that throws there must not leave a grow for the next, unrelated update to apply.
    const pendingRowLayers = new Set(rowLayers);
    const pendingColumnLayers = new Set(columnLayers);
    _class_private_method_get(this, _discardPendingGridTrackingFits, discardPendingGridTrackingFits).call(this);
    if (!this.isSelected()) {
        return;
    }
    const isRowPinned = _class_private_method_get(this, _pinGridTrackingLayers, pinGridTrackingLayers).call(this, 'row', pendingRowLayers);
    const isColumnPinned = _class_private_method_get(this, _pinGridTrackingLayers, pinGridTrackingLayers).call(this, 'column', pendingColumnLayers);
    if (isRowPinned || isColumnPinned) {
        _class_private_method_get(this, _commitGridTrackingFit, commitGridTrackingFit).call(this);
    }
}
function discardPendingGridTrackingFits() {
    _class_private_field_get(this, _pendingGridTrackingFits).row.clear();
    _class_private_field_get(this, _pendingGridTrackingFits).column.clear();
}
function pinGridTrackingLayers(axis, gridTrackingLayers) {
    if (gridTrackingLayers.size === 0) {
        return false;
    }
    const indexMapper = axis === 'row' ? this.tableProps.rowIndexMapper : this.tableProps.columnIndexMapper;
    const extentSpansGrid = axis === 'row' ? _class_private_field_get(this, _rowExtentSpansGrid) : _class_private_field_get(this, _columnExtentSpansGrid);
    const coordinateKey = axis === 'row' ? 'row' : 'col';
    // Sized from the MAPPER, like `deselectIfHighlightStranded()`: `countRows()` reads the DataMap,
    // which a data load tears down while cache updates still fire. The cap mirrors
    // `DataMap#getLength()`, so the selection never reaches past what the grid shows.
    const maxCount = axis === 'row' ? this.settings.maxRows : this.settings.maxCols;
    const lastIndex = Math.min(indexMapper.getNotTrimmedIndexesLength(), maxCount ?? Infinity) - 1;
    let isChanged = false;
    if (lastIndex < 0) {
        return false;
    }
    this.selectedRange.ranges.forEach((range, layerIndex)=>{
        if (!gridTrackingLayers.has(layerIndex) || !extentSpansGrid.has(layerIndex) || range.to[coordinateKey] === lastIndex) {
            return;
        }
        range.to[coordinateKey] = lastIndex;
        isChanged = true;
    });
    return isChanged;
}
function commitGridTrackingFit() {
    if (this.tableProps.isEditorOpened()) {
        this.commitHighlightsDirectly();
        return;
    }
    _class_private_method_get(this, _refreshAsShift, refreshAsShift).call(this);
}
function refreshAsShift() {
    const isSourceUnset = this.getSelectionSource() === 'unknown';
    if (isSourceUnset) {
        this.markSource('shift');
    }
    try {
        this.refresh();
    } finally{
        if (isSourceUnset) {
            this.markEndSource();
        }
    }
}
function mapRangeCoordinates(range, mapCoords) {
    return this.tableProps.createCellRange(mapCoords(range.highlight), mapCoords(range.from), mapCoords(range.to));
}
function getPhysicalIndex(index, indexMapper) {
    if (index === null || index < 0) {
        return index;
    }
    return indexMapper.getPhysicalFromVisualIndex(index);
}
function collectGridTrackingLayers(axis) {
    const indexMapper = axis === 'row' ? this.tableProps.rowIndexMapper : this.tableProps.columnIndexMapper;
    // Read from the MAPPER, not from `countRows()`/`countCols()`: those resolve through `DataMap`,
    // which `updateData()` tears down and rebuilds while cache updates are still firing, and the
    // mapper owns the trimmed visual space this measures anyway. `deselectIfHighlightStranded()`
    // sizes the same test the same way, for the same reason.
    const axisLength = indexMapper.getNotTrimmedIndexesLength();
    const gridTrackingLayers = new Set();
    this.selectedRange.ranges.forEach((range, layerIndex)=>{
        if (_class_private_method_get(this, _spansWholeAxis, spansWholeAxis).call(this, range, layerIndex, axis, axisLength)) {
            gridTrackingLayers.add(layerIndex);
        }
    });
    return gridTrackingLayers;
}
function spansWholeAxis(range, layerIndex, axis, axisLength) {
    const extentSpansGrid = axis === 'row' ? _class_private_field_get(this, _rowExtentSpansGrid) : _class_private_field_get(this, _columnExtentSpansGrid);
    const coordinateKey = axis === 'row' ? 'row' : 'col';
    const fromIndex = range.from[coordinateKey];
    const toIndex = range.to[coordinateKey];
    return extentSpansGrid.has(layerIndex) && (fromIndex ?? 0) <= 0 && (toIndex ?? -1) >= axisLength - 1;
}
function hasResolvedPhysicalRange(range, axis) {
    const coordinateKey = axis === 'row' ? 'row' : 'col';
    return [
        range.highlight,
        range.from,
        range.to
    ].every((coords)=>coords[coordinateKey] !== null);
}
function capturePhysicalSpan(range, axis, indexMapper, spansAxis) {
    const coordinateKey = axis === 'row' ? 'row' : 'col';
    const fromIndex = range.from[coordinateKey];
    const toIndex = range.to[coordinateKey];
    // A grid-tracking extent names no records along this axis, so there is nothing to survive and
    // the walk below would allocate one entry per index in the grid to say so.
    if (spansAxis || fromIndex === null || toIndex === null) {
        return [];
    }
    const step = toIndex >= fromIndex ? 1 : -1;
    const span = [];
    for(let visualIndex = fromIndex; step > 0 ? visualIndex <= toIndex : visualIndex >= toIndex; visualIndex += step){
        const physicalIndex = _class_private_method_get(this, _getPhysicalIndex, getPhysicalIndex).call(this, visualIndex, indexMapper);
        if (physicalIndex !== null && physicalIndex >= 0) {
            span.push(physicalIndex);
        }
    }
    return span;
}
function nearestSurvivingVisualIndex(physicalSpan, axis, searchFromStart) {
    const indexMapper = axis === 'row' ? this.tableProps.rowIndexMapper : this.tableProps.columnIndexMapper;
    for(let offset = 0; offset < physicalSpan.length; offset++){
        const physicalIndex = physicalSpan[searchFromStart ? offset : physicalSpan.length - 1 - offset];
        const visualIndex = indexMapper.getVisualFromPhysicalIndex(physicalIndex);
        if (visualIndex !== null) {
            return visualIndex;
        }
    }
    return null;
}
function getVisualIndex(index, indexMapper) {
    if (index !== null && index < 0) {
        return index;
    }
    return index === null ? null : indexMapper.getVisualFromPhysicalIndex(index);
}
function createVisualCoords(physicalCoords, visualCoordsBeforeUpdate, axis, forcedVisualIndex, fallbackVisualIndex = null) {
    const indexMapper = axis === 'row' ? this.tableProps.rowIndexMapper : this.tableProps.columnIndexMapper;
    const coordinateKey = axis === 'row' ? 'row' : 'col';
    const visualIndex = forcedVisualIndex ?? _class_private_method_get(this, _getVisualIndex, getVisualIndex).call(this, physicalCoords[coordinateKey], indexMapper) ?? fallbackVisualIndex;
    if (visualIndex === null) {
        return null;
    }
    const visualCoords = visualCoordsBeforeUpdate.clone();
    visualCoords[coordinateKey] = visualIndex;
    return visualCoords;
}
function restorePhysicalRange(physicalRange, visualRange, physicalSpan, spansAxis, layerIndex, axis, snapshot) {
    const coordinateKey = axis === 'row' ? 'row' : 'col';
    const isActiveLayer = layerIndex === snapshot.activeSelectionLayer;
    const indexMapper = axis === 'row' ? this.tableProps.rowIndexMapper : this.tableProps.columnIndexMapper;
    const axisLength = indexMapper.getNotTrimmedIndexesLength();
    let fromBoundary;
    let toBoundary;
    // A grid-tracking extent is re-pinned to the axis boundaries, because that is what it always
    // meant: a shorter grid is a shorter selection. `spansAxis` required both the layer's
    // grid-tracking flag and full coverage at capture time, so neither a shrunk full-column
    // selection nor a drag-selected range that merely reached both ends comes through here - both
    // name records, and re-pinning either would let `Ctrl+Enter` fill rows the user never selected.
    if (spansAxis) {
        const anchor = visualRange.from[coordinateKey];
        fromBoundary = anchor !== null && anchor < 0 ? anchor : 0;
        toBoundary = axisLength - 1;
    }
    const survivingFromEnd = _class_private_method_get(this, _nearestSurvivingVisualIndex, nearestSurvivingVisualIndex).call(this, physicalSpan, axis, true);
    const survivingToEnd = _class_private_method_get(this, _nearestSurvivingVisualIndex, nearestSurvivingVisualIndex).call(this, physicalSpan, axis, false);
    // Every corner a trim removed has to be replaced by an index in the POST-update visual space.
    // The corner's own PRE-update slot is not one: it and a surviving corner rebased through the
    // mapper differ by however many records the same update trimmed ABOVE the range, so mixing them
    // slides the restored range down onto records the user never selected, and the next fill writes
    // into them. A survivor of the range's own span is in the right space by construction.
    //
    // The focus falls back the same way `from` does, which keeps it inside the shrunk range. Losing
    // it is not what drops a layer: the editor bound to a trimmed focus is discarded by
    // `EditorManager` on the hook behind this one, and that decision reads the editor's OWN captured
    // physical index rather than this highlight.
    //
    // With NO survivor there is no such index, and what happens then is decided by the focus's own
    // pre-update slot, on the rule `Selection#deselectIfHighlightStranded()` already applies to a
    // selection with no editor: keep a coordinate that still ADDRESSES something, drop one that
    // addresses nothing. A slot the trim left inside the grid is a parking spot for the cursor, not
    // a claim about records - the editor is discarded, and the next keystroke re-prepares against
    // whichever record now sits there, so the write lands on a real record instead of appending. All
    // three corners take that one slot together, so the range collapses onto that single cell rather
    // than spanning whatever now sits between two independently stale corners. A slot the trim left
    // PAST the last index addresses nothing, is not clamped inward onto a record the trim merely slid
    // into view, and drops the layer instead.
    //
    // Only the ACTIVE layer parks: the user keeps typing there, and `re-prepares from post-trim state
    // when the user keeps typing after the discard` pins that. A non-active layer with nothing left
    // is dropped, as is one whose focus alone is gone - moving another layer's highlight onto a
    // neighbouring record would make `applyAndCommit` paint a selection the user never made. When it
    // is the active layer that has nothing addressable left, `restorePhysicalSelection()` clears the
    // whole selection rather than promoting a bystander into the active slot.
    //
    // A GRID-TRACKING extent is the exception to the drop, and the same exception
    // `deselectIfHighlightStranded()` already carries: its corners name no records, so only its
    // focus can strand, and clamping that focus is what a shorter grid always meant. Dropping a
    // still-valid full-column or select-all selection because the row its focus sat on went away
    // would be a regression against the no-editor repair, which clamps it.
    const focusVisualIndex = visualRange.highlight[coordinateKey];
    const isFocusSlotAddressable = focusVisualIndex !== null && focusVisualIndex >= 0 && focusVisualIndex < axisLength;
    let fallbackVisualIndex = null;
    if (survivingFromEnd === null) {
        if (spansAxis) {
            fallbackVisualIndex = (0, _number.clamp)(focusVisualIndex ?? 0, 0, axisLength - 1);
        } else if (isActiveLayer && isFocusSlotAddressable) {
            fallbackVisualIndex = focusVisualIndex;
        }
    }
    const highlight = _class_private_method_get(this, _createVisualCoords, createVisualCoords).call(this, physicalRange.highlight, visualRange.highlight, axis, undefined, isActiveLayer || spansAxis ? survivingFromEnd ?? fallbackVisualIndex : null);
    const from = _class_private_method_get(this, _createVisualCoords, createVisualCoords).call(this, physicalRange.from, visualRange.from, axis, fromBoundary, survivingFromEnd ?? fallbackVisualIndex);
    const to = _class_private_method_get(this, _createVisualCoords, createVisualCoords).call(this, physicalRange.to, visualRange.to, axis, toBoundary, survivingToEnd ?? fallbackVisualIndex);
    if (!highlight || !from || !to) {
        return null;
    }
    if (_class_private_method_get(this, _coversForeignRecords, coversForeignRecords).call(this, from, to, physicalSpan, spansAxis, axis)) {
        // The rectangle gained a record the user never selected, and a `CellRange` cannot exclude it.
        // The active layer collapses onto its focus, which is the one coordinate the user is
        // demonstrably on; a bystander layer is dropped rather than painted over strangers.
        if (!isActiveLayer) {
            return null;
        }
        const focusOnly = _class_private_method_get(this, _createVisualCoords, createVisualCoords).call(this, physicalRange.highlight, visualRange.highlight, axis, undefined, survivingFromEnd ?? fallbackVisualIndex);
        return focusOnly ? this.tableProps.createCellRange(focusOnly, focusOnly.clone(), focusOnly.clone()) : null;
    }
    return this.tableProps.createCellRange(highlight, from, to);
}
function coversForeignRecords(from, to, physicalSpan, spansAxis, axis) {
    if (spansAxis || physicalSpan.length === 0) {
        return false;
    }
    const coordinateKey = axis === 'row' ? 'row' : 'col';
    const fromIndex = from[coordinateKey];
    const toIndex = to[coordinateKey];
    if (fromIndex === null || toIndex === null) {
        return false;
    }
    const indexMapper = axis === 'row' ? this.tableProps.rowIndexMapper : this.tableProps.columnIndexMapper;
    const selectedRecords = new Set(physicalSpan);
    const lowerIndex = Math.min(fromIndex, toIndex);
    const upperIndex = Math.max(fromIndex, toIndex);
    for(let visualIndex = Math.max(lowerIndex, 0); visualIndex <= upperIndex; visualIndex++){
        const physicalIndex = _class_private_method_get(this, _getPhysicalIndex, getPhysicalIndex).call(this, visualIndex, indexMapper);
        if (physicalIndex !== null && physicalIndex >= 0 && !selectedRecords.has(physicalIndex)) {
            return true;
        }
    }
    return false;
}
function remapLayerSet(layers, restoredRanges) {
    const remappedLayers = new Set();
    restoredRanges.forEach(({ originalLayerIndex }, restoredLayerIndex)=>{
        if (layers.has(originalLayerIndex)) {
            remappedLayers.add(restoredLayerIndex);
        }
    });
    return remappedLayers;
}
(0, _object.mixin)(Selection, _localHooks.default);
const _default = Selection;
