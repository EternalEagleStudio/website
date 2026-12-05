/**
 * The worksheet-name rules the XLSX format enforces, declared once for both sides of the xlsx
 * boundary: `exportFile` sanitizes a grid's sheet name against them before a snapshot exists, and
 * the built-in engine's writer refuses a snapshot that breaks them. Re-declaring any of them in a
 * plugin or an adapter lets the two drift.
 */ /**
 * The longest worksheet name the XLSX format accepts. A longer one is truncated by Excel itself,
 * and by the ExcelJS engine with a console warning.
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
    get CONTROL_SHEET_NAME_CHARS () {
        return CONTROL_SHEET_NAME_CHARS;
    },
    get ILLEGAL_SHEET_NAME_CHARS () {
        return ILLEGAL_SHEET_NAME_CHARS;
    },
    get SHEET_NAME_MAX_LENGTH () {
        return SHEET_NAME_MAX_LENGTH;
    },
    get isReservedSheetName () {
        return isReservedSheetName;
    },
    get stripIllegalSheetNameChars () {
        return stripIllegalSheetNameChars;
    }
});
const SHEET_NAME_MAX_LENGTH = 31;
const ILLEGAL_SHEET_NAME_CHARS = /[*?:/\\[\]]/;
const CONTROL_SHEET_NAME_CHARS = /[\u0000-\u001F\u007F\uFFFE\uFFFF]/;
/**
 * The name the XLSX format reserves for a workbook's change history.
 */ const RESERVED_SHEET_NAME = 'History';
/**
 * The same character class with the `g` flag, for the replace path only. Built from the pattern
 * above so the class itself is written once.
 */ const ILLEGAL_SHEET_NAME_CHARS_ALL = new RegExp(ILLEGAL_SHEET_NAME_CHARS.source, 'g');
/**
 * `CONTROL_SHEET_NAME_CHARS` with the `g` flag, for the replace path only.
 */ const CONTROL_SHEET_NAME_CHARS_ALL = new RegExp(CONTROL_SHEET_NAME_CHARS.source, 'g');
function stripIllegalSheetNameChars(name) {
    return name.replace(ILLEGAL_SHEET_NAME_CHARS_ALL, '').replace(CONTROL_SHEET_NAME_CHARS_ALL, '');
}
function isReservedSheetName(name) {
    return name.toLowerCase() === RESERVED_SHEET_NAME.toLowerCase();
}
