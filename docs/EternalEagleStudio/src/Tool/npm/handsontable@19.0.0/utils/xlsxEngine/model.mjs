/**
 * A primitive cell value shared by every engine.
 */ /**
 * The error values a cell can hold in OOXML (`ST_CellType` `e`, ECMA-376 18.18.11). A cached
 * formula result is written as an error only when it is one of these: anything else in a `t="e"`
 * cell is a file Excel repairs, and readers such as Apache POI refuse the code.
 */ export const OOXML_ERROR_CODES = new Set([
    '#NULL!',
    '#DIV/0!',
    '#VALUE!',
    '#REF!',
    '#NAME?',
    '#NUM!',
    '#N/A'
]);
/**
 * Whether a value is one of the {@link OOXML_ERROR_CODES}.
 */ export function isOoxmlErrorCode(value) {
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
/**
 * Whether an attribute name a file carries is one of the permissions the model declares. This is
 * the allow-list both readers filter `<sheetProtection>` through.
 */ export function isProtectionOptionName(name) {
    return PROTECTION_OPTION_NAME_SET.has(name);
}
/**
 * Creates an empty workbook snapshot.
 */ export function createWorkbookSnapshot() {
    return {
        sheets: [],
        compression: false
    };
}
/**
 * Creates an empty, visible sheet snapshot.
 */ export function createSheetSnapshot(name) {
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
/**
 * Creates an empty cell snapshot.
 */ export function createCellSnapshot() {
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
/**
 * The snapshot of a cell a merge COVERS: its own style and lock, and nothing else. Both readers
 * build it through here so they agree. The value belongs to the merge's master; the number format
 * formats no value, and kept it would sway the column's type inference. The lock is the reason
 * this exists: a covered cell read as `null` imported read-only under sheet protection whatever its
 * own `locked="0"` said, which showed once the user unmerged. Returns `null` when the cell carries
 * neither, which is what a covered cell with no formatting reads as.
 *
 * @param {CellStyleSnapshot|null} style The covered cell's own style.
 * @param {boolean|null} locked The covered cell's own lock.
 * @returns {CellSnapshot|null}
 */ export function createCoveredCellSnapshot(style, locked) {
    if (style === null && locked === null) {
        return null;
    }
    const cell = createCellSnapshot();
    cell.style = style;
    cell.locked = locked;
    return cell;
}
