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
        return alignmentItem;
    }
});
const _utils = require("../utils");
const _separator = require("./separator");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _object = require("../../../helpers/object");
const _rendererClassNames = require("../../../helpers/rendererClassNames");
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
const KEY = 'alignment';
/**
 * Reads the `className` the user holds on a cell. The class names a renderer appended are left out, so
 * a write built from it does not hand them over as the user's own.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @returns {object} A cell descriptor that holds the user's `className`.
 */ function getUserClassNameDescriptor(hot, row, col) {
    const cellMeta = hot.getCellMetaTransient(row, col);
    return {
        className: (0, _rendererClassNames.stripRendererClassNames)(cellMeta, cellMeta.className)
    };
}
/**
 * Aligns the selected cells, as one user action (one undo step).
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {string} type `horizontal` or `vertical`.
 * @param {string} alignment The alignment class name.
 */ function applyAlignment(hot, type, alignment) {
    hot.runOperation('cell_alignment', ()=>{
        const selectedRange = hot.getSelectedRange() ?? [];
        // The snapshot holds the alignment class names only. A custom class is not part of the alignment state.
        const stateBefore = (0, _utils.getAlignmentClasses)(selectedRange, (row, col)=>(0, _utils.getAlignmentClassNames)(getUserClassNameDescriptor(hot, row, col).className));
        // The undo step holds plain copies: the ranges are the selection's own and change with it, and a hook
        // listener may edit the `stateBefore` it receives.
        hot._getOperationScope().describe({
            stateBefore: (0, _object.deepClone)(stateBefore),
            range: (0, _object.deepClone)(selectedRange),
            type,
            alignment
        });
        hot.runHooks('beforeCellAlignment', stateBefore, selectedRange, type, alignment);
        (0, _utils.align)(selectedRange, type, alignment, (row, col)=>getUserClassNameDescriptor(hot, row, col), (row, col, key, value)=>hot.setCellMeta(row, col, key, value));
        hot.render();
    }, 'ContextMenu.alignment');
}
function alignmentItem() {
    return {
        key: KEY,
        name () {
            return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_ALIGNMENT);
        },
        disabled () {
            if (this.countRows() === 0 || this.countCols() === 0) {
                return true;
            }
            const range = this.getSelectedRangeActive();
            if (!range) {
                return true;
            }
            if (range.isSingleHeader()) {
                return true;
            }
            return !(this.getSelectedRange() && !this.selection.isSelectedByCorner());
        },
        submenu: {
            items: [
                {
                    key: `${KEY}:left`,
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT);
                    },
                    callback () {
                        applyAlignment(this, 'horizontal', 'htLeft');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:center`,
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER);
                    },
                    callback () {
                        applyAlignment(this, 'horizontal', 'htCenter');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:right`,
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT);
                    },
                    callback () {
                        applyAlignment(this, 'horizontal', 'htRight');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:justify`,
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY);
                    },
                    callback () {
                        applyAlignment(this, 'horizontal', 'htJustify');
                    },
                    disabled: false
                },
                {
                    name: _separator.KEY
                },
                {
                    key: `${KEY}:top`,
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP);
                    },
                    callback () {
                        applyAlignment(this, 'vertical', 'htTop');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:middle`,
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE);
                    },
                    callback () {
                        applyAlignment(this, 'vertical', 'htMiddle');
                    },
                    disabled: false
                },
                {
                    key: `${KEY}:bottom`,
                    name () {
                        return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM);
                    },
                    callback () {
                        applyAlignment(this, 'vertical', 'htBottom');
                    },
                    disabled: false
                }
            ]
        }
    };
}
