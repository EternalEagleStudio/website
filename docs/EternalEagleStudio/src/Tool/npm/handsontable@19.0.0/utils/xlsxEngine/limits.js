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
    get MAX_DEFINED_NAME_CELLS () {
        return MAX_DEFINED_NAME_CELLS;
    },
    get MAX_DEFINED_NAME_CHARS () {
        return MAX_DEFINED_NAME_CHARS;
    },
    get MAX_DEFINED_NAME_LENGTH () {
        return MAX_DEFINED_NAME_LENGTH;
    },
    get MAX_DEFINED_NAME_TOTAL_CELLS () {
        return MAX_DEFINED_NAME_TOTAL_CELLS;
    },
    get MAX_FORMULA_LENGTH () {
        return MAX_FORMULA_LENGTH;
    },
    get MAX_INFLATED_ENTRY_BYTES () {
        return MAX_INFLATED_ENTRY_BYTES;
    },
    get MAX_INFLATED_TOTAL_BYTES () {
        return MAX_INFLATED_TOTAL_BYTES;
    },
    get MAX_INPUT_BYTES () {
        return MAX_INPUT_BYTES;
    },
    get MAX_NUM_FMT_CODE_LENGTH () {
        return MAX_NUM_FMT_CODE_LENGTH;
    },
    get MAX_SHEET_CELLS () {
        return MAX_SHEET_CELLS;
    },
    get MAX_SHEET_COLUMNS () {
        return MAX_SHEET_COLUMNS;
    },
    get MAX_SHEET_ROWS () {
        return MAX_SHEET_ROWS;
    },
    get MAX_TRANSLATED_FORMULA_CHARS () {
        return MAX_TRANSLATED_FORMULA_CHARS;
    },
    get MAX_WORKBOOK_CELLS () {
        return MAX_WORKBOOK_CELLS;
    },
    get MAX_WORKBOOK_SHEETS () {
        return MAX_WORKBOOK_SHEETS;
    },
    get MAX_XML_NESTING_DEPTH () {
        return MAX_XML_NESTING_DEPTH;
    },
    get MIN_CELL_META_BUDGET () {
        return MIN_CELL_META_BUDGET;
    },
    get isLimitError () {
        return isLimitError;
    },
    get throwCellLimit () {
        return throwCellLimit;
    },
    get throwColumnLimit () {
        return throwColumnLimit;
    },
    get throwLimitExceeded () {
        return throwLimitExceeded;
    },
    get throwRowLimit () {
        return throwRowLimit;
    }
});
const _errors = require("../../helpers/errors");
const MAX_SHEET_ROWS = 1048576;
const MAX_SHEET_COLUMNS = 16384;
const MAX_SHEET_CELLS = 5000000;
const MAX_WORKBOOK_CELLS = 10000000;
const MAX_INPUT_BYTES = 128 * 1024 * 1024;
const MAX_INFLATED_ENTRY_BYTES = 4 * MAX_INPUT_BYTES;
const MAX_WORKBOOK_SHEETS = 2048;
const MAX_INFLATED_TOTAL_BYTES = 2 * MAX_INPUT_BYTES;
const MAX_FORMULA_LENGTH = 32768;
const MAX_TRANSLATED_FORMULA_CHARS = 32 * 1024 * 1024;
const MAX_DEFINED_NAME_LENGTH = 8192;
const MAX_DEFINED_NAME_CHARS = 256 * 1024;
const MAX_DEFINED_NAME_CELLS = 100000;
const MAX_DEFINED_NAME_TOTAL_CELLS = 10 * MAX_DEFINED_NAME_CELLS;
const MAX_NUM_FMT_CODE_LENGTH = 255;
const MIN_CELL_META_BUDGET = 1000000;
const MAX_XML_NESTING_DEPTH = 256;
function throwLimitExceeded(message) {
    try {
        (0, _errors.throwWithCause)(message);
    } catch (error) {
        const cause = error.cause;
        if (cause) {
            cause.limit = true;
        }
        throw error;
    }
}
function throwRowLimit(name, rows) {
    return throwLimitExceeded(`The sheet "${name}" declares ${rows} rows, ` + `above the ${MAX_SHEET_ROWS}-row limit this reader accepts.`);
}
function throwColumnLimit(name, columns) {
    return throwLimitExceeded(`The sheet "${name}" declares ${columns} columns, ` + `above the ${MAX_SHEET_COLUMNS}-column limit this reader accepts.`);
}
function throwCellLimit(name, rows, columns) {
    return throwLimitExceeded(`The sheet "${name}" declares ${rows} \u00D7 ${columns} cells, ` + `above the ${MAX_SHEET_CELLS}-cell limit this reader accepts.`);
}
function isLimitError(error) {
    return typeof error === 'object' && error !== null && error.cause?.handsontable === true && error.cause?.limit === true;
}
