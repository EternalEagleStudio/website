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
    get KEY () {
        return KEY;
    },
    get /**
 * @returns {object}
 */ default () {
        return readOnlyItem;
    }
});
const _function = require("../../../helpers/function");
const _object = require("../../../helpers/object");
const _utils = require("../utils");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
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
const KEY = 'make_read_only';
/**
 * Reports whether the `cells` option owns a cell's `readOnly` state, `true` or `false`. It is
 * evaluated on a probe that inherits from the cell meta, so a function that assigns
 * `this.readOnly = ...` is seen as well as one that returns `{ readOnly }`, and nothing leaks into
 * the meta being checked.
 *
 * @param {object} cellMeta The cell's transient meta.
 * @returns {boolean}
 */ function isReadOnlyOwnedByCells(cellMeta) {
    if (!(0, _function.isFunction)(cellMeta.cells)) {
        return false;
    }
    const probe = Object.create(cellMeta);
    const cellSettings = cellMeta.cells.call(probe, cellMeta.row, cellMeta.col, cellMeta.prop);
    return (0, _object.hasOwnProperty)(probe, 'readOnly') || (0, _object.isObject)(cellSettings) && (0, _object.hasOwnProperty)(cellSettings, 'readOnly');
}
/**
 * Returns a check for whether a cell's read-only state is owned by someone else and cannot be
 * toggled. Two owners exist:
 *  - the ColumnSummary plugin, which writes `readOnly` on a summary cell and vetoes any other write
 *    that would clear it (DEV-148);
 *  - the `cells` option, which is evaluated again on top of every stored value, so a `readOnly` it
 *    sets, `true` or `false`, always wins over `setCellMeta()` (DEV-149).
 *
 * The `cells` lock applies only to a selection that also holds a cell `cells` does not own. A
 * selection made only of owned cells keeps the behavior it always had, because the menu item would
 * otherwise vanish from every grid whose `cells()` sets `readOnly` on every cell.
 *
 * The plugin is resolved once per call, not once per cell, because the item walks the whole
 * selection on every menu draw. The `cells` function is asked only when one is configured, so a
 * plain grid pays nothing.
 *
 * @param {Core} hot The Handsontable instance.
 * @returns {Function} A `(row, col, cellMeta) => owner` check, taking visual indexes and the
 * cell's transient meta, which every caller has already read. The owner is `'summary'`, `'cells'`,
 * or `null` for a cell that can be toggled, so the result can be used as a plain truthy check.
 */ function getLockedCellCheck(hot) {
    const columnSummary = hot.getPlugin('columnSummary');
    const isSummaryEnabled = columnSummary?.enabled === true;
    let hasCellFreeOfCells;
    // A hidden cell under a merged block is not a cell the user can toggle, so it does not count.
    const isFreeOfCells = (row, col)=>{
        const cellMeta = hot.getCellMetaTransient(row, col);
        return !cellMeta.hidden && !isReadOnlyOwnedByCells(cellMeta);
    };
    return (row, col, cellMeta)=>{
        if (isSummaryEnabled && columnSummary.isLockedSummaryCell(row, col)) {
            return 'summary';
        }
        if (!isReadOnlyOwnedByCells(cellMeta)) {
            return null;
        }
        hasCellFreeOfCells ??= (0, _utils.checkSelectionConsistency)(hot.getSelectedRange() ?? [], isFreeOfCells);
        return hasCellFreeOfCells ? 'cells' : null;
    };
}
/**
 * Reports whether every, no, or only some of the selected cells are read-only. Two kinds of cell
 * are left out: a hidden cell under a merged block, because the block's state sits on its top-left
 * cell, and a cell whose read-only state is locked (see `getLockedCellCheck()`).
 *
 * @param {Core} hot The Handsontable instance.
 * @returns {boolean|string}
 */ function getReadOnlyState(hot) {
    const isLocked = getLockedCellCheck(hot);
    return (0, _utils.getSelectionCheckState)(hot.getSelectedRange() ?? [], (row, col)=>{
        const cellMeta = hot.getCellMetaTransient(row, col);
        return cellMeta.hidden || isLocked(row, col, cellMeta) ? null : Boolean(cellMeta.readOnly);
    });
}
function readOnlyItem() {
    return {
        key: KEY,
        checkable: true,
        // The single source for both the check mark the renderer draws and the item's `aria-checked`
        // state, which is why this item declares no `ariaChecked` of its own any more.
        checked () {
            return getReadOnlyState(this);
        },
        // No `ariaLabel`: the renderer falls back to the item's label, and these two were the same
        // translated phrase once the check mark stopped living inside the name.
        name () {
            return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_READ_ONLY);
        },
        callback () {
            const ranges = this.getSelectedRange() ?? [];
            // "At least one", unlike the mark: a partly read-only selection is made writable as a whole.
            // Asked of `checkSelectionConsistency()`, which stops at the first read-only cell.
            //
            // A locked cell is left out of the whole click (DEV-148). A read-only summary cell would
            // otherwise make every selection that holds it "at least one read-only", so a column with a
            // summary could never be made read-only, and the loop below would unlock the summary.
            //
            // `hasLockedCell` rides this same walk for free - `isLocked()` is already called for every
            // cell it visits, so tracking it costs no extra `getCellMetaTransient` read. That matters: a
            // plain selection (no summary plugin, or nothing locked in it) must keep reading exactly as
            // many cells as before - a pre-existing DEV-136 test pins the count for the no-match walk.
            //
            // The write loop below must skip locked cells too, and asking again would read every cell a
            // second time. So each walk files the locked cells it meets in `lockedCells`. Together the
            // walks cover the whole selection: the first one is complete when it finds no read-only cell,
            // and when it stops early the undo snapshot pass below reads every cell.
            const isLocked = getLockedCellCheck(this);
            const lockedCells = new Map();
            let hasLockedCell = false;
            const isReadOnlyCell = (row, col)=>{
                const cellMeta = this.getCellMetaTransient(row, col);
                const owner = isLocked(row, col, cellMeta);
                if (owner) {
                    hasLockedCell = true;
                    lockedCells.set(`${row}:${col}`, {
                        row,
                        col,
                        owner,
                        readOnly: Boolean(cellMeta.readOnly)
                    });
                    return false;
                }
                return Boolean(cellMeta.readOnly);
            };
            const atLeastOneReadOnly = (0, _utils.checkSelectionConsistency)(ranges, isReadOnlyCell);
            const readOnly = !atLeastOneReadOnly;
            // Reached through `executeCommand()`, which gates on `disabled` and not on `hidden`: with
            // nothing toggleable, do not record an undo step that changes nothing. Only worth asking when
            // the walk above actually found a locked cell - `hasLockedCell` is false whenever ColumnSummary
            // is absent or nothing in the selection is locked, and then this can never trigger. Matches
            // `hidden()`'s own definition of toggleable below - a hidden cell under a merge is excluded
            // there too, or a selection of only a locked summary block (its hidden covered cells included)
            // would pass this check on the covered cells alone and still write to them.
            if (hasLockedCell && !atLeastOneReadOnly) {
                const isToggleable = (row, col)=>{
                    const cellMeta = this.getCellMetaTransient(row, col);
                    return !isLocked(row, col, cellMeta) && !cellMeta.hidden;
                };
                if (!(0, _utils.checkSelectionConsistency)(ranges, isToggleable)) {
                    return;
                }
            }
            // The snapshot is what `beforeReadOnlyToggle` and the step's description report; undo and redo
            // replay the journal of the writes below instead. Making the selection read-only:
            // `checkSelectionConsistency()` above found no match, which means it already walked every cell
            // to confirm that – so every affected cell's prior state is `false`, and an empty snapshot says
            // so (a cell with no explicit entry reads as `false`) with no further reads. Making it writable
            // needs the REAL per-cell states, because the check above stopped at the FIRST read-only cell
            // and knows nothing about the rest – only a second, full pass can report a mixed selection.
            // That pass records a locked cell as it really is (read-only). The write loop skips a locked
            // cell, so the journal never holds one and undo and redo leave it alone (DEV-148, DEV-149).
            const stateBefore = atLeastOneReadOnly ? (0, _utils.getReadOnlyStates)(ranges, (row, col)=>{
                const cellMeta = this.getCellMetaTransient(row, col);
                const owner = isLocked(row, col, cellMeta);
                if (owner) {
                    lockedCells.set(`${row}:${col}`, {
                        row,
                        col,
                        owner,
                        readOnly: Boolean(cellMeta.readOnly)
                    });
                }
                return Boolean(cellMeta.readOnly);
            }) : {};
            // The empty snapshot is not true for a cell `cells()` made read-only: report it as it is, so a
            // `beforeReadOnlyToggle` listener does not read it as writable. A column summary cell is left
            // out on purpose, ColumnSummary vetoes the write.
            if (!atLeastOneReadOnly) {
                lockedCells.forEach(({ row, col, owner, readOnly: isReadOnly })=>{
                    if (owner === 'cells' && isReadOnly) {
                        (stateBefore[row] ??= [])[col] = true;
                    }
                });
            }
            // The whole selection is one undo step, under the action type the toggle has always recorded.
            // UndoRedo restores the `readOnly` meta from its journal; the step carries the toggle's own
            // description (plain copies of the ranges – the selection's are live objects).
            this.runOperation('read_only_toggle', ()=>{
                this._getOperationScope().describe({
                    stateBefore,
                    ranges: (0, _object.deepClone)(ranges),
                    readOnly
                });
                this.runHooks('beforeReadOnlyToggle', stateBefore, ranges, readOnly);
                for (const range of ranges){
                    range.forAll((row, col)=>{
                        if (row >= 0 && col >= 0 && (lockedCells.size === 0 || !lockedCells.has(`${row}:${col}`))) {
                            this.setCellMeta(row, col, 'readOnly', readOnly);
                        }
                    });
                }
            }, 'ContextMenu.read_only_toggle');
            this.render();
        },
        // Hidden, not disabled, when nothing in the selection can be toggled, that is a selection made
        // only of read-only summary cells (DEV-148). A wider selection keeps the item and toggles the rest.
        hidden () {
            const isLocked = getLockedCellCheck(this);
            let hasLockedCell = false;
            // Stops at the first cell that can be toggled, so a large selection is not walked to the end.
            const hasToggleableCell = (0, _utils.checkSelectionConsistency)(this.getSelectedRange() ?? [], (row, col)=>{
                const cellMeta = this.getCellMetaTransient(row, col);
                if (isLocked(row, col, cellMeta)) {
                    hasLockedCell = true;
                    return false;
                }
                return !cellMeta.hidden;
            });
            return hasLockedCell && !hasToggleableCell;
        },
        disabled () {
            const range = this.getSelectedRangeActive();
            if (!range) {
                return true;
            }
            if (range.isSingleHeader()) {
                return true;
            }
            if (this.selection.isSelectedByCorner()) {
                return true;
            }
            if (this.countRows() === 0 || this.countCols() === 0) {
                return true;
            }
            if (!this.getSelectedRange()?.length) {
                return true;
            }
            return false;
        }
    };
}
