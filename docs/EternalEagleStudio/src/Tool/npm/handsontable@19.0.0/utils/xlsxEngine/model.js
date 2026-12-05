/**
 * A primitive cell value shared by every engine.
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
    get OOXML_ERROR_CODES () {
        return OOXML_ERROR_CODES;
    },
    get createCellSnapshot () {
        return createCellSnapshot;
    },
    get createCoveredCellSnapshot () {
        return createCoveredCellSnapshot;
    },
    get createSheetSnapshot () {
        return createSheetSnapshot;
    },
    get createWorkbookSnapshot () {
        return createWorkbookSnapshot;
    },
    get isOoxmlErrorCode () {
        return isOoxmlErrorCode;
    },
    get isProtectionOptionName () {
        return isProtectionOptionName;
    }
});
const OOXML_ERROR_CODES = new Set([
    '#NULL!',
    '#DIV/0!',
    '#VALUE!',
    '#REF!',
    '#NAME?',
    '#NUM!',
    '#N/A'
]);
function isOoxmlErrorCode(value) {
    return typeof value === 'string' && OOXML_ERROR_CODES.has(value);
}
/**
 * The permissions a protected sheet may grant, every one of them optional and absent by default.
 * `true` means the action stays ALLOWED on a protected sheet, which is the sense ExcelJS's
 * `worksheet.protect()` uses — OOXML stores most of them inverted, and each adapter's writer and
 * reader is what flips them.
 *
 * The set is closed on purpose: a reader takes these names out of a file and nothing else, so an
 * unknown or hostile `<sheetProtection>` attribute cannot ride along in the snapshot.
 */ const SHEET_PROTECTION_OPTION_NAMES = [
    'sheet',
    'objects',
    'scenarios',
    'selectLockedCells',
    'selectUnlockedCells',
    'formatCells',
    'formatColumns',
    'formatRows',
    'insertColumns',
    'insertRows',
    'insertHyperlinks',
    'deleteColumns',
    'deleteRows',
    'sort',
    'autoFilter',
    'pivotTables'
];
/**
 * The names above as a set, for the membership test below.
 */ const PROTECTION_OPTION_NAME_SET = new Set(SHEET_PROTECTION_OPTION_NAMES);
function isProtectionOptionName(name) {
    return PROTECTION_OPTION_NAME_SET.has(name);
}
function createWorkbookSnapshot() {
    return {
        sheets: [],
        compression: false
    };
}
function createSheetSnapshot(name) {
    return {
        name,
        state: 'visible',
        rtl: false,
        rows: [],
        colWidths: [],
        rowHeights: [],
        hiddenCols: [],
        hiddenRows: [],
        merges: [],
        freeze: null,
        protection: null,
        conditionalFormatting: []
    };
}
function createCellSnapshot() {
    return {
        value: null,
        formula: null,
        numFmt: null,
        style: null,
        validation: null,
        locked: null,
        comment: null
    };
}
function createCoveredCellSnapshot(style, locked) {
    if (style === null && locked === null) {
        return null;
    }
    const cell = createCellSnapshot();
    cell.style = style;
    cell.locked = locked;
    return cell;
}
