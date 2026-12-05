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
    get colIndexToLetter () {
        return colIndexToLetter;
    },
    get colLetterToIndex () {
        return colLetterToIndex;
    },
    get parseCellRef () {
        return parseCellRef;
    },
    get parseMultiRangeRef () {
        return parseMultiRangeRef;
    },
    get parseRangeRef () {
        return parseRangeRef;
    },
    get toRangeRef () {
        return toRangeRef;
    }
});
const _limits = require("./limits");
function colIndexToLetter(colIndex) {
    let index = colIndex;
    let letters = '';
    while(index > 0){
        const remainder = (index - 1) % 26;
        letters = String.fromCharCode(65 + remainder) + letters;
        index = Math.floor((index - 1) / 26);
    }
    return letters;
}
function colLetterToIndex(letters) {
    let index = 0;
    for (const char of letters.toUpperCase()){
        index = index * 26 + (char.charCodeAt(0) - 64);
    }
    return index;
}
// A single cell reference: an optional `$` before each part, one to three column letters then up
// to seven row digits (`A1`, `$A$1`, `aa12`). Case-insensitive; anything else is not a cell
// reference. The runs are bounded on purpose: a reference comes verbatim from the file, and an
// unbounded `\d+` let `$A$1:$A$99999999999` parse into a range a reader then walked.
const CELL_REF_REGEX = /^\$?([A-Z]{1,3})\$?(\d{1,7})$/i;
// The open forms: a whole-column span (`A:A`, `$A:$C`) and a whole-row span (`1:1`, `$2:$3`).
const COLUMN_SPAN_REGEX = /^\$?([A-Z]{1,3}):\$?([A-Z]{1,3})$/i;
const ROW_SPAN_REGEX = /^\$?(\d{1,7}):\$?(\d{1,7})$/;
function parseCellRef(ref) {
    const match = CELL_REF_REGEX.exec(ref);
    if (!match) {
        return null;
    }
    return {
        row: parseInt(match[2], 10),
        col: colLetterToIndex(match[1].toUpperCase())
    };
}
/**
 * Orders a range's corners and refuses one that reaches past the sheet limits.
 */ function toRange(rowA, colA, rowB, colB) {
    const startRow = Math.min(rowA, rowB);
    const endRow = Math.max(rowA, rowB);
    const startCol = Math.min(colA, colB);
    const endCol = Math.max(colA, colB);
    if (startRow < 1 || startCol < 1 || endRow > _limits.MAX_SHEET_ROWS || endCol > _limits.MAX_SHEET_COLUMNS) {
        return null;
    }
    return {
        startRow,
        startCol,
        endRow,
        endCol
    };
}
function parseRangeRef(ref) {
    const withoutSheet = ref.includes('!') ? ref.slice(ref.lastIndexOf('!') + 1) : ref;
    const columnSpan = withoutSheet.match(COLUMN_SPAN_REGEX);
    if (columnSpan) {
        return toRange(1, colLetterToIndex(columnSpan[1]), _limits.MAX_SHEET_ROWS, colLetterToIndex(columnSpan[2]));
    }
    const rowSpan = withoutSheet.match(ROW_SPAN_REGEX);
    if (rowSpan) {
        return toRange(parseInt(rowSpan[1], 10), 1, parseInt(rowSpan[2], 10), _limits.MAX_SHEET_COLUMNS);
    }
    const [start, end = start] = withoutSheet.split(':');
    const startCell = parseCellRef(start);
    const endCell = parseCellRef(end);
    if (!startCell || !endCell) {
        return null;
    }
    return toRange(startCell.row, startCell.col, endCell.row, endCell.col);
}
function parseMultiRangeRef(ref) {
    return ref.split(/\s+/).filter((part)=>part !== '').map((part)=>parseRangeRef(part)).filter((range)=>range !== null);
}
function toRangeRef(startRow, startCol, endRow, endCol) {
    return `${colIndexToLetter(startCol)}${startRow}:${colIndexToLetter(endCol)}${endRow}`;
}
