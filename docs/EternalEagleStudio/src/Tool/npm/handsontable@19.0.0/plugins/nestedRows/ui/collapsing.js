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
const _event = require("../../../helpers/dom/event");
const _errors = require("../../../helpers/errors");
const _array = require("../../../helpers/array");
const _number = require("../../../helpers/number");
const _element = require("../../../helpers/dom/element");
const _base = /*#__PURE__*/ _interop_require_default(require("./_base"));
const _headers = /*#__PURE__*/ _interop_require_default(require("./headers"));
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
const actionDictionary = new Map([
    [
        'collapse',
        {
            beforeHook: 'beforeRowCollapse',
            afterHook: 'afterRowCollapse'
        }
    ],
    [
        'expand',
        {
            beforeHook: 'beforeRowExpand',
            afterHook: 'afterRowExpand'
        }
    ]
]);
var /**
   * Whether this stash holds the selection's grid-tracking grow (see `collapsedRowsStash.stash()`).
   */ _holdsGridTrackingFits = /*#__PURE__*/ new WeakMap(), /**
   * The body of `collapseChildren()`, run inside its undo step.
   *
   * @param {number|object} row The parent row.
   * @param {boolean} forceRender Whether to render the table after the function ends.
   * @param {boolean} doTrimming Whether collapsing should trim the rows.
   * @returns {Array}
   */ _collapseChildren = /*#__PURE__*/ new WeakSet(), /**
   * The body of `collapseMultipleChildren()`, run inside its undo step.
   *
   * @param {Array} rows Rows to collapse (including their children).
   * @param {boolean} forceRender `true` if the table should be rendered after finishing the function.
   * @param {boolean} doTrimming Whether collapsing should trim the rows.
   */ _collapseMultipleChildren = /*#__PURE__*/ new WeakSet(), /**
   * The body of `expandChildren()`, run inside its undo step.
   *
   * @param {number|object} row Parent row.
   * @param {boolean} forceRender Whether to render the table after the function ends.
   * @param {boolean} doTrimming Whether the rows should be untrimmed when the function finishes.
   * @returns {number[]}
   */ _expandChildren = /*#__PURE__*/ new WeakSet(), /**
   * The body of `expandMultipleChildren()`, run inside its undo step.
   *
   * @param {Array} rows Array of rows which children are about to be expanded.
   * @param {boolean} forceRender `true` if the table should render after finishing the function.
   * @param {boolean} doTrimming `true` if the rows should be untrimmed after finishing the function.
   */ _expandMultipleChildren = /*#__PURE__*/ new WeakSet(), /**
   * The body of `applyCollapsedRowsChange()`.
   *
   * @param {number[]} parents Physical row indexes of the parents to act on.
   * @param {string} action Either `'collapse'` or `'expand'`.
   * @param {boolean} shouldRunHooks `false` skips both hooks.
   * @param {boolean} forceRender `false` leaves the render to the caller.
   * @returns {{performed: boolean, vetoed: boolean}}
   */ _applyCollapsedRowsChange = /*#__PURE__*/ new WeakSet(), /**
   * Builds the collapsed-parents list the grid will hold once the action finishes.
   *
   * @param {number[]} currentCollapsedRows Physical indexes of the currently collapsed parents.
   * @param {number[]} parents Physical indexes of the parents being collapsed or expanded.
   * @param {boolean} isCollapse `true` for a collapse, `false` for an expand.
   * @returns {number[]} Physical row indexes, sorted ascending.
   */ _getDestinationCollapsedRows = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the physical row index points at a row that can be collapsed, meaning it exists
   * and has children.
   *
   * @param {number} parent Physical row index.
   * @returns {boolean}
   */ _isCollapsibleParent = /*#__PURE__*/ new WeakSet(), /**
   * Compares the collapsed-parents list against a snapshot taken before an action ran.
   *
   * @param {number[]} snapshot Physical row indexes captured before the action.
   * @returns {boolean} `true` when nothing changed.
   */ _isSameCollapsedState = /*#__PURE__*/ new WeakSet(), /**
   * Physical row indexes of every top-level row that has children.
   *
   * @returns {number[]}
   */ _getTopLevelParents = /*#__PURE__*/ new WeakSet(), /**
   * Records where the selection sits, so a collapse that trims it away can put it back somewhere.
   *
   * The PHYSICAL row is what is kept: the highlight stores a VISUAL row, and the trim is exactly
   * what invalidates that. Read from the ACTIVE range rather than the last one, because the active
   * layer is the one `Selection#deselectIfHighlightStranded()` judges - reading a different layer
   * would fire on a selection the core left alone, or stay silent on the one it dropped.
   *
   * @returns {{physicalRow: number, column: number}|null} The anchor, or `null` when there is no
   * selection or the highlight names no row.
   */ _captureSelectionAnchor = /*#__PURE__*/ new WeakSet(), /**
   * Puts the selection back on the nearest row that is still visible, when a collapse left the grid
   * with none at all.
   *
   * Collapsing is backed by a trimming map, so a collapsed row leaves visual index space altogether.
   * The selection holds a VISUAL row, which the trim invalidates, and
   * `Selection#deselectIfHighlightStranded()` then drops it: DOM focus falls back to `<body>` and the
   * grid stops answering the keyboard until the user clicks into it again.
   *
   * The walk starts at the record the user actually picked, and only then climbs to its ancestors.
   * Starting at the parent is wrong, because the core drops a selection for two different reasons:
   * the picked row was trimmed, OR it survived while rows ABOVE it were trimmed, which slides its
   * visual index down until the stored one is past the last row. In that second case the record is
   * still on screen - collapsing one section must not move the user onto the parent of another.
   *
   * From there it keeps climbing until a row with a visual index turns up, rather than stopping at
   * the first ancestor this plugin did not collapse: another trimming map can be hiding it, since
   * Filters, `trimRows` and Pagination all share this index space.
   *
   * Only the "dropped it entirely" case is filled in. A selection whose extent tracks the grid - a
   * full-column selection anchored in the column header, or a select-all - is CLAMPED by the core
   * rather than dropped, and survives the trim in a form the user still recognises; replacing that
   * with a single cell would throw away a repair the core deliberately made.
   *
   * @param {{physicalRow: number, column: number}} anchor Where the selection was before the trim.
   */ _restoreSelection = /*#__PURE__*/ new WeakSet();
/**
 * Class responsible for the UI for collapsing and expanding groups.
 *
 * @private
 * @class
 * @augments BaseUI
 */ class CollapsingUI extends _base.default {
    /**
   * Releases the selection's grid-tracking grow this stash holds, if it holds it. `applyStash()` calls
   * it once the parents are collapsed again, so the held grow is applied to the re-collapsed grid.
   * `disablePlugin()` calls it for a stash that is never applied - a removal's deferred re-collapse
   * overtaken by a disable or an `updateSettings()` - so the hold cannot outlive the stash. Its expand
   * stays in place then, so the held grow is applied to the expanded grid. During a destroy `Core` has
   * already suspended the grow for good, so nothing is applied there.
   *
   * @param {boolean} applyPending Whether to apply the grows recorded while the hold lasted.
   */ releaseGridTrackingFits(applyPending) {
        if (!_class_private_field_get(this, _holdsGridTrackingFits)) {
            return;
        }
        _class_private_field_set(this, _holdsGridTrackingFits, false);
        this.hot.selection?.resumeGridTrackingFits(applyPending);
    }
    /**
   * Collapse the children of the row passed as an argument.
   *
   * @param {number|object} row The parent row.
   * @param {boolean} [forceRender=true] Whether to render the table after the function ends.
   * @param {boolean} [doTrimming=true] I determine whether collapsing should envolve trimming rows.
   * @returns {Array}
   */ collapseChildren(row, forceRender = true, doTrimming = true) {
        return this.plugin.runOperation('collapse_rows', ()=>_class_private_method_get(this, _collapseChildren, collapseChildren).call(this, row, forceRender, doTrimming));
    }
    /**
   * Collapse multiple children.
   *
   * @param {Array} rows Rows to collapse (including their children).
   * @param {boolean} [forceRender=true] `true` if the table should be rendered after finishing the function.
   * @param {boolean} [doTrimming=true] I determine whether collapsing should envolve trimming rows.
   */ collapseMultipleChildren(rows, forceRender = true, doTrimming = true) {
        this.plugin.runOperation('collapse_rows', ()=>_class_private_method_get(this, _collapseMultipleChildren, collapseMultipleChildren).call(this, rows, forceRender, doTrimming));
    }
    /**
   * Collapse a single row.
   *
   * @param {number} rowIndex Index of the row to collapse.
   * @param {boolean} [recursive=true] `true` if it should collapse the row's children.
   */ collapseRow(rowIndex, recursive = true) {
        this.collapseRows([
            rowIndex
        ], recursive);
    }
    /**
   * Collapse multiple rows.
   *
   * @param {Array} rowIndexes Array of row indexes to collapse.
   * @param {boolean} [recursive=true] `true` if it should collapse the rows' children.
   * @param {boolean} [doTrimming=true] I determine whether collapsing should envolve trimming rows.
   * @returns {Array} Rows prepared for trimming (or trimmed, if doTrimming == true).
   */ collapseRows(rowIndexes, recursive = true, doTrimming = false) {
        const rowsToTrim = [];
        (0, _array.arrayEach)(rowIndexes, (elem)=>{
            rowsToTrim.push(elem);
            if (recursive) {
                this.collapseChildRows(elem, rowsToTrim);
            }
        });
        if (doTrimming) {
            this.trimRows(rowsToTrim);
        }
        return rowsToTrim;
    }
    /**
   * Collapse child rows of the row at the provided index.
   *
   * @param {number} parentIndex Index of the parent node.
   * @param {Array} [rowsToTrim=[]] Array of rows to trim. Defaults to an empty array.
   * @param {boolean} [recursive] `true` if the collapsing process should be recursive.
   * @param {boolean} [doTrimming=true] I determine whether collapsing should envolve trimming rows.
   */ collapseChildRows(parentIndex, rowsToTrim = [], recursive, doTrimming = false) {
        if (this.dataManager.hasChildren(parentIndex)) {
            const parentObject = this.dataManager.getDataObject(parentIndex);
            (0, _array.arrayEach)(parentObject.__children ?? [], (elem)=>{
                const elemIndex = this.dataManager.getRowIndex(elem);
                if (elemIndex !== null) {
                    rowsToTrim.push(elemIndex);
                    this.collapseChildRows(elemIndex, rowsToTrim);
                }
            });
        }
        if (doTrimming) {
            this.trimRows(rowsToTrim);
        }
    }
    /**
   * Expand a single row.
   *
   * @param {number} rowIndex Index of the row to expand.
   * @param {boolean} [recursive=true] `true` if it should expand the row's children recursively.
   */ expandRow(rowIndex, recursive = true) {
        this.expandRows([
            rowIndex
        ], recursive);
    }
    /**
   * Expand multiple rows.
   *
   * @param {Array} rowIndexes Array of indexes of the rows to expand.
   * @param {boolean} [recursive=true] `true` if it should expand the rows' children recursively.
   * @param {boolean} [doTrimming=true] I determine whether collapsing should envolve trimming rows.
   * @returns {Array} Array of row indexes to be untrimmed.
   */ expandRows(rowIndexes, recursive = true, doTrimming = false) {
        const rowsToUntrim = [];
        (0, _array.arrayEach)(rowIndexes, (elem)=>{
            rowsToUntrim.push(elem);
            if (recursive) {
                this.expandChildRows(elem, rowsToUntrim);
            }
        });
        if (doTrimming) {
            this.untrimRows(rowsToUntrim);
        }
        return rowsToUntrim;
    }
    /**
   * Expand child rows of the provided index.
   *
   * @param {number} parentIndex Index of the parent row.
   * @param {Array} [rowsToUntrim=[]] Array of the rows to be untrimmed.
   * @param {boolean} [recursive] `true` if it should expand the rows' children recursively.
   * @param {boolean} [doTrimming=false] I determine whether collapsing should envolve trimming rows.
   */ expandChildRows(parentIndex, rowsToUntrim = [], recursive, doTrimming = false) {
        if (this.dataManager.hasChildren(parentIndex)) {
            const parentObject = this.dataManager.getDataObject(parentIndex);
            (0, _array.arrayEach)(parentObject.__children ?? [], (elem)=>{
                if (!this.isAnyParentCollapsed(elem)) {
                    const elemIndex = this.dataManager.getRowIndex(elem);
                    if (elemIndex !== null) {
                        rowsToUntrim.push(elemIndex);
                        this.expandChildRows(elemIndex, rowsToUntrim);
                    }
                }
            });
        }
        if (doTrimming) {
            this.untrimRows(rowsToUntrim);
        }
    }
    /**
   * Expand the children of the row passed as an argument.
   *
   * @param {number|object} row Parent row.
   * @param {boolean} [forceRender=true] Whether to render the table after the function ends.
   * @param {boolean} [doTrimming=true] If set to `true`, the trimming will be applied when the function finishes.
   * @returns {number[]}
   */ expandChildren(row, forceRender = true, doTrimming = true) {
        return this.plugin.runOperation('expand_rows', ()=>_class_private_method_get(this, _expandChildren, expandChildren).call(this, row, forceRender, doTrimming));
    }
    /**
   * Expand multiple rows' children.
   *
   * @param {Array} rows Array of rows which children are about to be expanded.
   * @param {boolean} [forceRender=true] `true` if the table should render after finishing the function.
   * @param {boolean} [doTrimming=true] `true` if the rows should be untrimmed after finishing the function.
   */ expandMultipleChildren(rows, forceRender = true, doTrimming = true) {
        this.plugin.runOperation('expand_rows', ()=>_class_private_method_get(this, _expandMultipleChildren, expandMultipleChildren).call(this, rows, forceRender, doTrimming));
    }
    /**
   * Returns the physical indexes of the parent rows that are collapsed right now.
   *
   * The list is sorted ascending so hook payloads are stable and comparable between calls.
   *
   * @returns {number[]} Physical row indexes of collapsed parents.
   */ getCollapsedParents() {
        return this.collapsedRows.slice().sort((a, b)=>a - b);
    }
    /**
   * Collapses or expands the given parent rows and fires the matching pair of hooks.
   *
   * This is the single choke point for every collapse and expand in the plugin - the row header
   * button, the Enter shortcut, and the public plugin methods all run through it, so all of them
   * produce the same state change and the same hooks.
   *
   * @param {number[]} parents Physical row indexes of the parents to act on.
   * @param {string} action Either `'collapse'` or `'expand'`.
   * @param {boolean} [shouldRunHooks=true] `false` skips both hooks - used when replaying state that the
   * user already chose, such as restoring after an `updateSettings` call.
   * @param {boolean} [forceRender=true] `false` leaves the render to the caller, for the cases where one
   * runs right afterwards anyway.
   * @returns {boolean} `true` if the collapsed state actually changed.
   * @fires Hooks#beforeRowCollapse
   * @fires Hooks#afterRowCollapse
   * @fires Hooks#beforeRowExpand
   * @fires Hooks#afterRowExpand
   */ toggleCollapsedRows(parents, action, shouldRunHooks = true, forceRender = true) {
        return this.applyCollapsedRowsChange(parents, action, shouldRunHooks, forceRender).performed;
    }
    /**
   * Same as `toggleCollapsedRows`, but it also reports whether a `before*` hook blocked the action.
   *
   * A caller that performs two passes needs that apart from `performed`: `performed` is `false` both
   * when a hook blocked the change and when there was simply nothing to do, and those two cases call
   * for opposite decisions.
   *
   * @param {number[]} parents Physical row indexes of the parents to act on.
   * @param {string} action Either `'collapse'` or `'expand'`.
   * @param {boolean} [shouldRunHooks=true] `false` skips both hooks.
   * @param {boolean} [forceRender=true] `false` leaves the render to the caller.
   * @returns {{performed: boolean, vetoed: boolean}} `performed` says the collapsed state changed,
   * `vetoed` says a `before*` hook returned `false`.
   * @fires Hooks#beforeRowCollapse
   * @fires Hooks#afterRowCollapse
   * @fires Hooks#beforeRowExpand
   * @fires Hooks#afterRowExpand
   */ applyCollapsedRowsChange(parents, action, shouldRunHooks = true, forceRender = true) {
        // A user's collapse or expand is one undo step. A replay of a state chosen earlier (a settings
        // update, a data reload) runs hook-silent and is not recorded.
        if (!shouldRunHooks) {
            return _class_private_method_get(this, _applyCollapsedRowsChange, applyCollapsedRowsChange).call(this, parents, action, false, forceRender);
        }
        return this.plugin.runOperation(action === 'collapse' ? 'collapse_rows' : 'expand_rows', ()=>_class_private_method_get(this, _applyCollapsedRowsChange, applyCollapsedRowsChange).call(this, parents, action, true, forceRender));
    }
    /**
   * Collapse all collapsable rows.
   */ collapseAll() {
        this.toggleCollapsedRows(_class_private_method_get(this, _getTopLevelParents, getTopLevelParents).call(this), 'collapse');
    }
    /**
   * Expand all collapsable rows.
   *
   * Acts on the top-level parents, which leaves a parent that was collapsed inside another one
   * collapsed. Use `NestedRows#expandAll` to expand every level.
   */ expandAll() {
        this.toggleCollapsedRows(_class_private_method_get(this, _getTopLevelParents, getTopLevelParents).call(this), 'expand');
    }
    /**
   * Collapsed parents ordered from the shallowest to the deepest, so an ancestor is always handled
   * before its own descendants.
   *
   * @returns {number[]} Physical row indexes.
   */ getCollapsedParentsShallowestFirst() {
        return this.getCollapsedParents().map((row)=>({
                row,
                level: this.dataManager.getRowLevel(row) ?? 0
            })).sort((a, b)=>a.level - b.level).map(({ row })=>row);
    }
    /**
   * Trim rows.
   *
   * @param {Array} rows Physical row indexes.
   */ trimRows(rows) {
        this.hot.batchExecution(()=>{
            (0, _array.arrayEach)(rows, (physicalRow)=>{
                this.plugin.collapsedRowsMap.setValueAtIndex(physicalRow, true);
            });
        }, true);
    }
    /**
   * Untrim rows.
   *
   * @param {Array} rows Physical row indexes.
   */ untrimRows(rows) {
        this.hot.batchExecution(()=>{
            (0, _array.arrayEach)(rows, (physicalRow)=>{
                this.plugin.collapsedRowsMap.setValueAtIndex(physicalRow, false);
            });
        }, true);
    }
    /**
   * Check if all child rows are collapsed.
   *
   * @private
   * @param {number|object|null} row The parent row. `null` for the top level.
   * @returns {boolean}
   */ areChildrenCollapsed(row) {
        let rowObj = isNaN(row) ? row : this.dataManager.getDataObject(row);
        let allCollapsed = true;
        // Checking the children of the top-level "parent"
        if (rowObj === null || rowObj === undefined) {
            rowObj = {
                __children: this.dataManager.data
            };
        }
        if (rowObj && this.dataManager.hasChildren(rowObj)) {
            (0, _array.arrayEach)(rowObj.__children, (elem)=>{
                const rowIndex = this.dataManager.getRowIndex(elem);
                if (rowIndex === null || !this.plugin.collapsedRowsMap.getValueAtIndex(rowIndex)) {
                    allCollapsed = false;
                    return false;
                }
            });
        }
        return allCollapsed;
    }
    /**
   * Check if any of the row object parents are collapsed.
   *
   * @private
   * @param {object} rowObj Row object.
   * @returns {boolean}
   */ isAnyParentCollapsed(rowObj) {
        let parent = rowObj;
        while(parent !== null){
            parent = this.dataManager.getRowParent(parent);
            const parentIndex = this.dataManager.getRowIndex(parent);
            if (parentIndex !== null && this.collapsedRows.indexOf(parentIndex) > -1) {
                return true;
            }
        }
        return false;
    }
    /**
   * Toggle collapsed state. Callback for the `beforeOnCellMousedown` hook.
   *
   * @private
   * @param {MouseEvent} event `mousedown` event.
   * @param {object} coords Coordinates of the clicked cell/header.
   */ toggleState(event, coords, _TD) {
        if (coords.col >= 0) {
            return;
        }
        const row = this.translateTrimmedRow(coords.row);
        // By ancestor, not by the target's own class: the button hosts a real icon element whose
        // markup a theme `icons` renderer may extend, and the press may then target that markup.
        if ((0, _element.eventTargetEl)(event).closest(`.${_headers.default.CSS_CLASSES.button}`) !== null) {
            this.plugin.toggleParentByUser(row, this.areChildrenCollapsed(row) ? 'expand' : 'collapse');
            (0, _event.stopImmediatePropagation)(event);
        }
    }
    /**
   * Translate visual row after trimming to physical base row index.
   *
   * @private
   * @param {number} row Row index.
   * @returns {number} Base row index.
   */ translateTrimmedRow(row) {
        return this.hot.toPhysicalRow(row);
    }
    /**
   * Translate physical row after trimming to visual base row index.
   *
   * @private
   * @param {number} row Row index.
   * @returns {number} Base row index.
   */ untranslateTrimmedRow(row) {
        return this.hot.toVisualRow(row);
    }
    /**
   * Helper function to render the table.
   *
   * @private
   */ renderTable() {
        this.hot.render();
    }
    /**
   * Initializes the collapsing UI component and sets up the stash mechanism for preserving collapsed row state across operations.
   */ constructor(nestedRowsPlugin, hotInstance){
        super(nestedRowsPlugin, hotInstance), _class_private_method_init(this, _collapseChildren), _class_private_method_init(this, _collapseMultipleChildren), _class_private_method_init(this, _expandChildren), _class_private_method_init(this, _expandMultipleChildren), _class_private_method_init(this, _applyCollapsedRowsChange), _class_private_method_init(this, _getDestinationCollapsedRows), _class_private_method_init(this, _isCollapsibleParent), _class_private_method_init(this, _isSameCollapsedState), _class_private_method_init(this, _getTopLevelParents), _class_private_method_init(this, _captureSelectionAnchor), _class_private_method_init(this, _restoreSelection), _class_private_field_init(this, _holdsGridTrackingFits, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _holdsGridTrackingFits, false);
        /**
     * Reference to the TrimRows plugin.
     */ this.dataManager = this.plugin.dataManager;
        this.collapsedRows = [];
        this.collapsedRowsStash = {
            stash: (forceRender = false)=>{
                this.lastCollapsedRows = this.collapsedRows.slice(0);
                // The expand below is transient: `applyStash()` collapses the same parents again, after the
                // insert, removal or move it brackets - for a removal a tick later. A whole-column selection
                // must not grow onto that height, or its highlights reach past the rows the re-collapse takes
                // away (`TR was expected to be rendered but is not`). The grow is held until `applyStash()`,
                // which then fits the selection to the grid the operation actually left (DEV-152).
                // Held only when there is something to expand, so a stash with nothing collapsed - every row
                // removal stashes - cannot leave a hold behind on a path that never applies it.
                if (!_class_private_field_get(this, _holdsGridTrackingFits) && this.lastCollapsedRows.length > 0) {
                    _class_private_field_set(this, _holdsGridTrackingFits, true);
                    this.hot.selection.suspendGridTrackingFits();
                }
                // Workaround for wrong indexes being set in the trimRows plugin
                _class_private_method_get(this, _expandMultipleChildren, expandMultipleChildren).call(this, this.lastCollapsedRows ?? [], forceRender, true);
            },
            shiftStash: (baseIndex, targetIndex = undefined, delta = 1)=>{
                const targetIdx = targetIndex === null || targetIndex === undefined ? Infinity : targetIndex;
                (0, _array.arrayEach)(this.lastCollapsedRows ?? [], (elem, i)=>{
                    if (elem >= baseIndex && elem < targetIdx) {
                        this.lastCollapsedRows[i] = elem + delta;
                    }
                });
            },
            applyStash: (forceRender = true)=>{
                let isCollapsed = false;
                try {
                    _class_private_method_get(this, _collapseMultipleChildren, collapseMultipleChildren).call(this, this.lastCollapsedRows ?? [], forceRender, true);
                    this.lastCollapsedRows = undefined;
                    isCollapsed = true;
                } finally{
                    // A re-collapse that threw drops the held grows: applying them runs the selection hooks.
                    this.releaseGridTrackingFits(isCollapsed);
                }
            },
            trimStash: (realElementIndex, amount)=>{
                (0, _number.rangeEach)(realElementIndex, realElementIndex + amount - 1, (i)=>{
                    const indexOfElement = this.lastCollapsedRows.indexOf(i);
                    if (indexOfElement > -1) {
                        this.lastCollapsedRows.splice(indexOfElement, 1);
                    }
                });
            }
        };
    }
}
function collapseChildren(row, forceRender, doTrimming) {
    const rowsToCollapse = [];
    let rowObject = null;
    let rowIndex = null;
    let rowsToTrim = null;
    if (isNaN(row)) {
        rowObject = row;
        rowIndex = this.dataManager.getRowIndex(rowObject);
    } else {
        rowObject = this.dataManager.getDataObject(row);
        rowIndex = row;
    }
    const hasChildren = !!rowObject && this.dataManager.hasChildren(rowObject);
    if (hasChildren) {
        (0, _array.arrayEach)(rowObject.__children, (elem)=>{
            const childIndex = this.dataManager.getRowIndex(elem);
            // Skip children the cache does not know about - `getRowIndex` returns `null` for a row
            // object that is no longer part of the current nested structure.
            if (childIndex !== null) {
                rowsToCollapse.push(childIndex);
            }
        });
    }
    rowsToTrim = this.collapseRows(rowsToCollapse, true, false);
    if (doTrimming) {
        this.trimRows(rowsToTrim);
    }
    if (forceRender) {
        this.renderTable();
    }
    // Only a row that actually has children can be collapsed. Without this check pressing Enter on a
    // leaf row header would record that leaf as a collapsed parent.
    if (hasChildren && rowIndex !== null && this.collapsedRows.indexOf(rowIndex) === -1) {
        this.collapsedRows.push(rowIndex);
    }
    return rowsToTrim;
}
function collapseMultipleChildren(rows, forceRender, doTrimming) {
    const rowsToTrim = [];
    (0, _array.arrayEach)(rows, (elem)=>{
        // Not `push(...rows)`: a parent with many children would overflow the call stack.
        (0, _array.arrayEach)(_class_private_method_get(this, _collapseChildren, collapseChildren).call(this, elem, false, false), (row)=>{
            rowsToTrim.push(row);
        });
    });
    if (doTrimming) {
        this.trimRows(rowsToTrim);
    }
    if (forceRender) {
        this.renderTable();
    }
}
function expandChildren(row, forceRender, doTrimming) {
    const rowsToExpand = [];
    let rowObject = null;
    let rowIndex = null;
    let rowsToUntrim = null;
    if (isNaN(row)) {
        rowObject = row;
        rowIndex = this.dataManager.getRowIndex(row);
    } else {
        rowObject = this.dataManager.getDataObject(row);
        rowIndex = row;
    }
    const collapsedIndex = rowIndex === null ? -1 : this.collapsedRows.indexOf(rowIndex);
    // `indexOf` returns -1 for a row that is not collapsed, and `splice(-1, 1)` would drop the last
    // tracked parent instead of doing nothing.
    if (collapsedIndex > -1) {
        this.collapsedRows.splice(collapsedIndex, 1);
    }
    if (rowObject && this.dataManager.hasChildren(rowObject)) {
        (0, _array.arrayEach)(rowObject.__children, (elem)=>{
            const childIndex = this.dataManager.getRowIndex(elem);
            if (childIndex !== null) {
                rowsToExpand.push(childIndex);
            }
        });
    }
    rowsToUntrim = this.expandRows(rowsToExpand, true, false);
    if (doTrimming) {
        this.untrimRows(rowsToUntrim);
    }
    if (forceRender) {
        this.renderTable();
    }
    return rowsToUntrim;
}
function expandMultipleChildren(rows, forceRender, doTrimming) {
    const rowsToUntrim = [];
    (0, _array.arrayEach)(rows, (elem)=>{
        // Not `push(...rows)`: a parent with many children would overflow the call stack.
        (0, _array.arrayEach)(_class_private_method_get(this, _expandChildren, expandChildren).call(this, elem, false, false), (row)=>{
            rowsToUntrim.push(row);
        });
    });
    if (doTrimming) {
        this.untrimRows(rowsToUntrim);
    }
    if (forceRender) {
        this.renderTable();
    }
}
function applyCollapsedRowsChange(parents, action, shouldRunHooks, forceRender) {
    const actionTranslator = actionDictionary.get(action);
    if (!actionTranslator) {
        (0, _errors.throwWithCause)(`Unsupported action is passed (${action}).`);
    }
    if (!Array.isArray(parents)) {
        return {
            performed: false,
            vetoed: false
        };
    }
    const isCollapse = action === 'collapse';
    // Two conditions, and both are about whether the user is the one collapsing.
    //
    // `shouldRunHooks` separates a gesture from a replay: every path that re-collapses a state the
    // user chose earlier - `updatePlugin()`, `#onAfterUpdateData()` - passes `false` here precisely
    // because it is not a new action. The marker is opt-IN rather than opt-out so that any collapse
    // path added later leaves the selection alone until it says otherwise.
    //
    // `isListening()` separates the grid from the page around it. `selectCell()` scrolls and takes
    // the focus, which is right when the user is working IN the grid and rude when they are not: an
    // app calling `collapseAll()` from its own toolbar button would otherwise have the focus yanked
    // off that button mid-keyboard-navigation. A grid the user is not in keeps the behaviour it has
    // always had - the core drops the stranded selection and nothing takes its place.
    //
    // Read before the trim: afterwards the highlight's visual row no longer names the record the
    // user picked.
    const selectionAnchor = isCollapse && shouldRunHooks && this.hot.isListening() ? _class_private_method_get(this, _captureSelectionAnchor, captureSelectionAnchor).call(this) : null;
    const currentCollapsedRows = this.getCollapsedParents();
    // The action is possible only when every index points at a row that really has children. An
    // impossible action still reports through the hooks, matching the CollapsibleColumns plugin.
    const actionPossible = parents.length > 0 && parents.every((parent)=>_class_private_method_get(this, _isCollapsibleParent, isCollapsibleParent).call(this, parent));
    const destinationCollapsedRows = _class_private_method_get(this, _getDestinationCollapsedRows, getDestinationCollapsedRows).call(this, currentCollapsedRows, parents, isCollapse);
    if (shouldRunHooks) {
        const isActionAllowed = this.hot.runHooks(actionTranslator.beforeHook, currentCollapsedRows, destinationCollapsedRows, actionPossible);
        if (isActionAllowed === false) {
            return {
                performed: false,
                vetoed: true
            };
        }
    }
    if (actionPossible) {
        if (isCollapse) {
            _class_private_method_get(this, _collapseMultipleChildren, collapseMultipleChildren).call(this, parents, false, true);
        } else {
            _class_private_method_get(this, _expandMultipleChildren, expandMultipleChildren).call(this, parents, false, true);
        }
    }
    const isActionPerformed = !_class_private_method_get(this, _isSameCollapsedState, isSameCollapsedState).call(this, currentCollapsedRows);
    if (isActionPerformed && forceRender) {
        this.renderTable();
    }
    // After `collapsedRows` has been updated and the table repainted, so an `afterSelection`
    // consumer reading `getCollapsedParents()` sees the collapse that caused the move - and before
    // `afterRowCollapse`, so that hook reports the selection the user is left with.
    if (selectionAnchor !== null) {
        _class_private_method_get(this, _restoreSelection, restoreSelection).call(this, selectionAnchor);
    }
    if (shouldRunHooks) {
        this.hot.runHooks(actionTranslator.afterHook, currentCollapsedRows, destinationCollapsedRows, actionPossible, isActionPerformed);
    }
    return {
        performed: isActionPerformed,
        vetoed: false
    };
}
function getDestinationCollapsedRows(currentCollapsedRows, parents, isCollapse) {
    const collapsible = parents.filter((parent)=>_class_private_method_get(this, _isCollapsibleParent, isCollapsibleParent).call(this, parent));
    if (isCollapse) {
        const destination = currentCollapsedRows.slice();
        collapsible.forEach((parent)=>{
            if (destination.indexOf(parent) === -1) {
                destination.push(parent);
            }
        });
        return destination.sort((a, b)=>a - b);
    }
    return currentCollapsedRows.filter((parent)=>collapsible.indexOf(parent) === -1);
}
function isCollapsibleParent(parent) {
    if (!Number.isInteger(parent) || parent < 0) {
        return false;
    }
    const rowObject = this.dataManager.getDataObject(parent);
    return !!rowObject && this.dataManager.hasChildren(rowObject);
}
function isSameCollapsedState(snapshot) {
    const current = this.getCollapsedParents();
    return current.length === snapshot.length && current.every((row, index)=>row === snapshot[index]);
}
function getTopLevelParents() {
    const data = this.dataManager.getData() ?? [];
    const parents = [];
    (0, _array.arrayEach)(data, (elem)=>{
        if (this.dataManager.hasChildren(elem)) {
            const rowIndex = this.dataManager.getRowIndex(elem);
            if (rowIndex !== null) {
                parents.push(rowIndex);
            }
        }
    });
    return parents;
}
function captureSelectionAnchor() {
    const highlight = this.hot.getSelectedRangeActive()?.highlight;
    // A highlight on a column header names no row, so a row trim cannot strand it.
    if (!highlight || highlight.row === null || highlight.row < 0 || highlight.col === null) {
        return null;
    }
    const physicalRow = this.hot.toPhysicalRow(highlight.row);
    if (physicalRow === null) {
        return null;
    }
    return {
        physicalRow,
        column: highlight.col
    };
}
function restoreSelection(anchor) {
    if (this.hot.getSelectedRangeActive()) {
        return;
    }
    let physicalRow = anchor.physicalRow;
    while(physicalRow !== null){
        const visualRow = this.hot.toVisualRow(physicalRow);
        if (visualRow !== null) {
            this.hot.selectCell(visualRow, anchor.column);
            return;
        }
        const parent = this.dataManager.getRowParent(physicalRow);
        physicalRow = parent === null ? null : this.dataManager.getRowIndex(parent);
    }
}
const _default = CollapsingUI;
