"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, /**
 * @param {Comments} plugin The Comments plugin instance.
 * @returns {object}
 */ "default", {
    enumerable: true,
    get: function() {
        return readOnlyCommentItem;
    }
});
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _utils = require("../../../utils/menu/utils");
const _utils1 = require("../utils");
const _constants1 = require("../constants");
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
 * Reads whether a cell's comment is read-only, or `null` when the cell does not take part: a hidden
 * cell under a merged block, or a cell holding no comment (see `hasCommentInMeta()`).
 *
 * @param {Core} hot The Handsontable instance.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @returns {boolean|null}
 */ function getCommentReadOnlyState(hot, row, col) {
    // One transient read serves both the check and the flag; the click asks twice per cell.
    const cellMeta = hot.getCellMetaTransient(row, col);
    if (!(0, _utils1.hasCommentInMeta)(cellMeta)) {
        return null;
    }
    return !!cellMeta[_constants1.META_COMMENT][_constants1.META_READONLY];
}
function readOnlyCommentItem(plugin) {
    return {
        key: 'commentsReadOnly',
        name () {
            return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT);
        },
        checked () {
            return (0, _utils.getSelectionCheckState)(this.getSelectedRange() ?? [], (row, col)=>getCommentReadOnlyState(this, row, col));
        },
        callback () {
            const range = this.getSelectedRangeActive();
            if (!range) {
                return;
            }
            // One state for every comment, as `make_read_only` does, so a mixed mark clears on click: any
            // read-only comment makes them all writable, otherwise they all become read-only.
            const atLeastOneReadOnly = (0, _utils.checkSelectionConsistency)([
                range
            ], (row, col)=>getCommentReadOnlyState(this, row, col) === true);
            // Every cell's change is one undo step together.
            plugin.runOperation('comment', ()=>range.forAll((row, column)=>{
                    if (row >= 0 && column >= 0 && getCommentReadOnlyState(this, row, column) !== null) {
                        plugin.updateCommentMeta(row, column, {
                            [_constants1.META_READONLY]: !atLeastOneReadOnly
                        });
                    }
                }));
        },
        disabled () {
            const range = this.getSelectedRangeActive();
            if (!range || range.highlight.isHeader() || this.selection.isEntireRowSelected() && this.selection.isEntireColumnSelected() || this.countRenderedRows() === 0 || this.countRenderedCols() === 0) {
                return true;
            }
            // The callback toggles every comment in the range, so the item stays available while any
            // cell in it has one, not only the highlighted cell.
            return !(0, _utils.checkSelectionConsistency)([
                range
            ], (row, col)=>(0, _utils1.hasCommentAtCell)(this, row, col));
        }
    };
}
