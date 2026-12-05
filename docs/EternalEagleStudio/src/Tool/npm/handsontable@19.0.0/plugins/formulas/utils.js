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
    get areSheetContentsEqual () {
        return areSheetContentsEqual;
    },
    get coalesceIndexesToSpans () {
        return coalesceIndexesToSpans;
    },
    get escapeTextValue () {
        return escapeTextValue;
    },
    get getDateFromExcelDate () {
        return getDateFromExcelDate;
    },
    get getDateInHfFormat () {
        return getDateInHfFormat;
    },
    get getDateInHotFormat () {
        return getDateInHotFormat;
    },
    get getTimeFromHfTimeFraction () {
        return getTimeFromHfTimeFraction;
    },
    get hasContentPast () {
        return hasContentPast;
    },
    get insertEmptyRows () {
        return insertEmptyRows;
    },
    get isDate () {
        return isDate;
    },
    get isDateValid () {
        return isDateValid;
    },
    get isEngineEscapedValue () {
        return isEngineEscapedValue;
    },
    get isEscapedFormulaExpression () {
        return isEscapedFormulaExpression;
    },
    get isFormula () {
        return isFormula;
    },
    get isPreservedText () {
        return isPreservedText;
    },
    get normalizeValueForFormulaEngine () {
        return normalizeValueForFormulaEngine;
    },
    get padRowsToWidestRow () {
        return padRowsToWidestRow;
    },
    get setSheetSnapshotCell () {
        return setSheetSnapshotCell;
    },
    get trimTrailingEmptyCells () {
        return trimTrailingEmptyCells;
    },
    get unescapeEngineBoundValue () {
        return unescapeEngineBoundValue;
    },
    get unescapeFormulaExpression () {
        return unescapeFormulaExpression;
    },
    get widestRowLength () {
        return widestRowLength;
    }
});
const _dateTime = require("../../helpers/dateTime");
const _dates = require("../../utils/xlsxEngine/dates");
const _valueGetter = require("../../cellTypes/multiSelectType/accessors/valueGetter");
function isEscapedFormulaExpression(expression) {
    return typeof expression === 'string' && expression.charAt(0) === '\'' && expression.charAt(1) === '=';
}
function unescapeFormulaExpression(expression) {
    return typeof expression === 'string' && isEscapedFormulaExpression(expression) ? expression.substr(1) : expression;
}
function isFormula(value) {
    return typeof value === 'string' && value.startsWith('=');
}
function isDate(value, cellType) {
    return typeof value === 'string' && cellType === 'date';
}
function isDateValid(date) {
    return (0, _dateTime.isValidISODate)(date);
}
function getDateInHfFormat(date) {
    return date;
}
function getDateInHotFormat(date) {
    return date;
}
function getTimeFromHfTimeFraction(numericTime) {
    const SECONDS_IN_DAY = 86400;
    const dayFraction = numericTime - Math.floor(numericTime);
    const totalSeconds = Math.round(dayFraction * SECONDS_IN_DAY);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds % 3600 / 60);
    const seconds = totalSeconds % 60;
    const hhmm = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    return seconds > 0 ? `${hhmm}:${String(seconds).padStart(2, '0')}` : hhmm;
}
function getDateFromExcelDate(numericDate) {
    // The HyperFormula epoch is 1899-12-30 (UTC), the same day zero the xlsx engine counts from.
    const dateMs = _dates.EXCEL_EPOCH_UTC + numericDate * _dates.MS_PER_DAY;
    const d = new Date(dateMs);
    const year = d.getUTCFullYear();
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
function coalesceIndexesToSpans(indexes) {
    const sortedIndexes = [
        ...indexes
    ].sort((a, b)=>a - b);
    const spans = [];
    sortedIndexes.forEach((index)=>{
        const lastSpan = spans[spans.length - 1];
        if (lastSpan === undefined || index > lastSpan[0] + lastSpan[1]) {
            spans.push([
                index,
                1
            ]);
        } else if (index === lastSpan[0] + lastSpan[1]) {
            lastSpan[1] += 1;
        }
    });
    return spans;
}
function normalizeValueForFormulaEngine(value) {
    if (Array.isArray(value)) {
        return (0, _valueGetter.valueGetter)(value);
    }
    return value;
}
function isPreservedText(value, cellMeta) {
    return typeof value === 'string' && value !== '' && cellMeta.type === 'text' && cellMeta.preserveTextValue === true && !isFormula(value) && !isEscapedFormulaExpression(value);
}
function escapeTextValue(value) {
    return `'${value}`;
}
function isEngineEscapedValue(value) {
    return typeof value === 'string' && value.startsWith('\'');
}
function unescapeEngineBoundValue(value, cellMeta) {
    if (!isEngineEscapedValue(value)) {
        return value;
    }
    const unescaped = value.slice(1);
    if (isDate(unescaped, cellMeta.type) || isPreservedText(unescaped, cellMeta)) {
        return unescaped;
    }
    return value;
}
function trimTrailingEmptyCells(rows) {
    const trimRow = (row)=>{
        let length = row.length;
        while(length > 0 && (row[length - 1] === null || row[length - 1] === undefined)){
            length -= 1;
        }
        return length === row.length ? row : row.slice(0, length);
    };
    return rows.some((row)=>row.length > 0 && trimRow(row) !== row) ? rows.map(trimRow) : rows;
}
function padRowsToWidestRow(rows) {
    let width = 0;
    let isJagged = false;
    for(let i = 0; i < rows.length; i++){
        if (i > 0 && rows[i].length !== rows[i - 1].length) {
            isJagged = true;
        }
        width = Math.max(width, rows[i].length);
    }
    if (!isJagged) {
        return rows;
    }
    // Rows that already have the full width are passed through, not copied.
    return rows.map((row)=>{
        if (row.length === width) {
            return row;
        }
        const padded = row.slice();
        while(padded.length < width){
            padded.push(null);
        }
        return padded;
    });
}
function widestRowLength(rows) {
    return rows.reduce((widest, row)=>Math.max(widest, row.length), 0);
}
function hasContentPast(from, to, hasContent) {
    for(let index = from; index < to; index += 1){
        if (hasContent(index)) {
            return true;
        }
    }
    return false;
}
function areSheetContentsEqual(left, right) {
    return left.length === right.length && left.every((row, rowIndex)=>{
        const other = right[rowIndex];
        return row.length === other.length && row.every((value, column)=>value === other[column]);
    });
}
function setSheetSnapshotCell(rows, row, column, value) {
    const isEmpty = (cell)=>cell === null || cell === undefined;
    if (isEmpty(value) && (row >= rows.length || column >= rows[row].length)) {
        return;
    }
    while(rows.length <= row){
        rows.push([]);
    }
    const cells = rows[row];
    while(cells.length <= column){
        cells.push(null);
    }
    cells[column] = isEmpty(value) ? null : value;
    while(cells.length > 0 && isEmpty(cells[cells.length - 1])){
        cells.pop();
    }
    while(rows.length > 0 && rows[rows.length - 1].length === 0){
        rows.pop();
    }
}
function insertEmptyRows(rows, index, amount) {
    const tail = rows.splice(index);
    for(let row = 0; row < amount; row += 1){
        rows.push([]);
    }
    tail.forEach((row)=>{
        rows.push(row);
    });
}
