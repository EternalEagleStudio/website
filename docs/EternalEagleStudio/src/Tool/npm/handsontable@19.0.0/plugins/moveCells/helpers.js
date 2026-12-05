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
    get clampMoveTarget () {
        return clampMoveTarget;
    },
    get clampToDrawnBands () {
        return clampToDrawnBands;
    }
});
function clampMoveTarget({ pointerRow, pointerCol, grabRowOffset, grabColOffset, rangeHeight, rangeWidth, totalRows, totalCols }) {
    const rawRow = pointerRow - grabRowOffset;
    const rawCol = pointerCol - grabColOffset;
    const maxRow = Math.max(0, totalRows - rangeHeight);
    const maxCol = Math.max(0, totalCols - rangeWidth);
    return {
        row: Math.min(Math.max(0, rawRow), maxRow),
        col: Math.min(Math.max(0, rawCol), maxCol)
    };
}
function clampToDrawnBands(from, to, bands) {
    let first = null;
    let last = null;
    bands.forEach(([bandFirst, bandLast])=>{
        const start = Math.max(from, bandFirst);
        const end = Math.min(to, bandLast);
        if (start <= end) {
            first = first === null ? start : Math.min(first, start);
            last = last === null ? end : Math.max(last, end);
        }
    });
    return first === null || last === null ? null : {
        first,
        last
    };
}
