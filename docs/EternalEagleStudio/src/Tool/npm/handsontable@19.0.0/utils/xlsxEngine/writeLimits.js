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
    get MAX_CELL_TEXT_LENGTH () {
        return MAX_CELL_TEXT_LENGTH;
    },
    get MAX_EXCELJS_DEFINED_NAME_CELLS () {
        return MAX_EXCELJS_DEFINED_NAME_CELLS;
    },
    get clampCellText () {
        return clampCellText;
    },
    get clampColumnWidth () {
        return clampColumnWidth;
    },
    get clampRowHeight () {
        return clampRowHeight;
    }
});
const _capabilities = require("./capabilities");
const _units = require("./units");
const MAX_CELL_TEXT_LENGTH = 32767;
const MAX_EXCELJS_DEFINED_NAME_CELLS = 100000;
function clampCellText(text, dropped) {
    if (text.length <= MAX_CELL_TEXT_LENGTH) {
        return text;
    }
    dropped.record(_capabilities.DROPPED_FEATURES.cellTextTruncated);
    const lastKept = text.charCodeAt(MAX_CELL_TEXT_LENGTH - 1);
    const end = lastKept >= 0xD800 && lastKept <= 0xDBFF ? MAX_CELL_TEXT_LENGTH - 1 : MAX_CELL_TEXT_LENGTH;
    return text.slice(0, end);
}
function clampColumnWidth(width, dropped) {
    if (width <= _units.MAX_COLUMN_WIDTH_UNITS) {
        return width;
    }
    dropped.record(_capabilities.DROPPED_FEATURES.columnWidthClamped);
    return _units.MAX_COLUMN_WIDTH_UNITS;
}
function clampRowHeight(height, dropped) {
    if (height <= _units.MAX_ROW_HEIGHT_POINTS) {
        return height;
    }
    dropped.record(_capabilities.DROPPED_FEATURES.rowHeightClamped);
    return _units.MAX_ROW_HEIGHT_POINTS;
}
