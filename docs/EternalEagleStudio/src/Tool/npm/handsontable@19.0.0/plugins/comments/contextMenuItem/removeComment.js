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
        return removeCommentItem;
    }
});
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _utils = require("../../../utils/menu/utils");
const _utils1 = require("../utils");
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
function removeCommentItem(plugin) {
    return {
        key: 'commentsRemove',
        name () {
            return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT);
        },
        callback () {
            const range = this.getSelectedRangeActive();
            if (!range) {
                return;
            }
            // Every cell's removal is one undo step together. A cell without a comment, or hidden under a
            // merged block, is skipped – the same cells `disabled()` ignores – so the click writes no
            // `comment: undefined` meta and no undo entry for it (DEV-263).
            plugin.runOperation('comment', ()=>range.forAll((row, column)=>{
                    if (row >= 0 && column >= 0 && (0, _utils1.hasCommentAtCell)(this, row, column)) {
                        plugin.removeCommentAtCell(row, column, false);
                    }
                }));
            this.render();
        },
        disabled () {
            const range = this.getSelectedRangeActive();
            if (!range || range.highlight.isHeader() || this.selection.isEntireRowSelected() && this.selection.isEntireColumnSelected() || this.countRenderedRows() === 0 || this.countRenderedCols() === 0) {
                return true;
            }
            // The callback removes every comment in the range, so the item stays available while any cell
            // in it has one, and is disabled when there is nothing to remove (DEV-263).
            return !(0, _utils.checkSelectionConsistency)([
                range
            ], (row, col)=>(0, _utils1.hasCommentAtCell)(this, row, col));
        }
    };
}
