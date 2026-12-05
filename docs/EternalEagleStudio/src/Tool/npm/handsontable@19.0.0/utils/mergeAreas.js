"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "toMergeAreaRange", {
    enumerable: true,
    get: function() {
        return toMergeAreaRange;
    }
});
function toMergeAreaRange(hotInstance, { row, col, rowspan, colspan }) {
    const from = hotInstance._createCellCoords(row, col);
    const to = hotInstance._createCellCoords(row + rowspan - 1, col + colspan - 1);
    return hotInstance._createCellRange(from, from, to);
}
