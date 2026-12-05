"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, /**
 * @param {HiddenColumns} hiddenColumnsPlugin The plugin instance.
 * @returns {object}
 */ "default", {
    enumerable: true,
    get: function() {
        return showColumnItem;
    }
});
const _array = require("../../../helpers/array");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _hiddenIndexes = require("../../../utils/hiddenIndexes");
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
function showColumnItem(hiddenColumnsPlugin) {
    const columns = [];
    return {
        key: 'hidden_columns_show',
        name () {
            const pluralForm = columns.length > 1 ? 1 : 0;
            return this.getTranslatedPhrase(_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN, pluralForm);
        },
        callback () {
            if (columns.length === 0) {
                return;
            }
            let startVisualColumn = columns[0];
            let endVisualColumn = columns[columns.length - 1];
            // Add to the selection one more visual column on the left.
            startVisualColumn = this.columnIndexMapper.getNearestNotHiddenIndex(startVisualColumn - 1, -1) ?? 0;
            // Add to the selection one more visual column on the right.
            endVisualColumn = this.columnIndexMapper.getNearestNotHiddenIndex(endVisualColumn + 1, 1) ?? this.countCols() - 1;
            hiddenColumnsPlugin.showColumns(columns);
            this.render();
            const allColumnsSelected = endVisualColumn - startVisualColumn + 1 === this.countCols();
            // When all headers needs to be selected then do nothing. The header selection is
            // automatically handled by corner click.
            if (!allColumnsSelected) {
                this.selectColumns(startVisualColumn, endVisualColumn);
            }
        },
        disabled: false,
        hidden () {
            const hiddenPhysicalColumns = (0, _array.arrayMap)(hiddenColumnsPlugin.getHiddenColumns(), (visualColumnIndex)=>{
                return this.toPhysicalColumn(visualColumnIndex);
            });
            if (!(this.selection.isSelectedByColumnHeader() || this.selection.isSelectedByCorner()) || hiddenPhysicalColumns.length < 1) {
                return true;
            }
            columns.length = 0;
            const selectedRangeActive = this.getSelectedRangeActive();
            if (!selectedRangeActive) {
                return true;
            }
            const visualStartColumn = selectedRangeActive.getTopStartCorner().col;
            const visualEndColumn = selectedRangeActive.getBottomEndCorner().col;
            const columnIndexMapper = this.columnIndexMapper;
            const renderableStartColumn = visualStartColumn !== null ? columnIndexMapper.getRenderableFromVisualIndex(visualStartColumn) : null;
            const renderableEndColumn = visualEndColumn !== null ? columnIndexMapper.getRenderableFromVisualIndex(visualEndColumn) : null;
            const notTrimmedColumnIndexes = columnIndexMapper.getNotTrimmedIndexes();
            const hiddenPhysicalLookup = new Set(hiddenPhysicalColumns.filter((physical)=>typeof physical === 'number'));
            const physicalColumnIndexes = [];
            if (visualStartColumn !== visualEndColumn) {
                if (visualStartColumn === null || visualEndColumn === null) {
                    return true;
                }
                const visualColumnsInRange = visualEndColumn - visualStartColumn + 1;
                const renderedColumnsInRange = (renderableEndColumn ?? 0) - (renderableStartColumn ?? 0) + 1;
                // Collect not trimmed columns if there are some hidden columns in the selection range.
                if (visualColumnsInRange > renderedColumnsInRange) {
                    const physicalIndexesInRange = notTrimmedColumnIndexes.slice(visualStartColumn, visualEndColumn + 1);
                    physicalIndexesInRange.forEach((physicalIndex)=>{
                        if (hiddenPhysicalLookup.has(physicalIndex)) {
                            physicalColumnIndexes.push(physicalIndex);
                        }
                    });
                }
            // When all columns are hidden and the context menu is triggered using top-left corner.
            } else if (renderableStartColumn === null) {
                (0, _array.arrayEach)(notTrimmedColumnIndexes.slice(0, this.countCols()), (physicalIndex)=>{
                    physicalColumnIndexes.push(physicalIndex);
                });
            } else if (visualStartColumn !== null) {
                (0, _hiddenIndexes.collectAdjacentHiddenPhysicalIndexes)(visualStartColumn, this.countCols(), notTrimmedColumnIndexes, hiddenPhysicalLookup, physicalColumnIndexes);
            }
            (0, _array.arrayEach)(physicalColumnIndexes, (physicalColumnIndex)=>{
                columns.push(this.toVisualColumn(physicalColumnIndex));
            });
            return columns.length === 0;
        }
    };
}
