/**
 * Approximate number of CSS pixels occupied by one Excel column-width unit (the character width of
 * the "Normal" style font at the default font size). The export divides a Handsontable pixel width
 * by it; the import multiplies an Excel width by it.
 */ "use strict";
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
    get MAX_COLUMN_WIDTH_UNITS () {
        return MAX_COLUMN_WIDTH_UNITS;
    },
    get MAX_ROW_HEIGHT_POINTS () {
        return MAX_ROW_HEIGHT_POINTS;
    },
    get PIXELS_PER_EXCEL_COLUMN_WIDTH_UNIT () {
        return PIXELS_PER_EXCEL_COLUMN_WIDTH_UNIT;
    },
    get POINTS_PER_PIXEL () {
        return POINTS_PER_PIXEL;
    }
});
const PIXELS_PER_EXCEL_COLUMN_WIDTH_UNIT = 7;
const POINTS_PER_PIXEL = 0.75;
const MAX_COLUMN_WIDTH_UNITS = 260;
const MAX_ROW_HEIGHT_POINTS = 409.5;
