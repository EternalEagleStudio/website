"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "normalizeRanges", {
    enumerable: true,
    get: function() {
        return normalizeRanges;
    }
});
const _array = require("../helpers/array");
const _number = require("../helpers/number");
function normalizeRanges(ranges) {
    const rows = [];
    const columns = [];
    const seenRows = new Set();
    const seenColumns = new Set();
    (0, _array.arrayEach)(ranges, (range)=>{
        const r = range;
        const minRow = Math.min(r.startRow, r.endRow);
        const maxRow = Math.max(r.startRow, r.endRow);
        (0, _number.rangeEach)(minRow, maxRow, (row)=>{
            if (!seenRows.has(row)) {
                seenRows.add(row);
                rows.push(row);
            }
        });
        const minColumn = Math.min(r.startCol, r.endCol);
        const maxColumn = Math.max(r.startCol, r.endCol);
        (0, _number.rangeEach)(minColumn, maxColumn, (column)=>{
            if (!seenColumns.has(column)) {
                seenColumns.add(column);
                columns.push(column);
            }
        });
    });
    return {
        rows,
        columns
    };
}
