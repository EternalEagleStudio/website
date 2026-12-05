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
    get assertSheetFits () {
        return assertSheetFits;
    },
    get parseWorksheet () {
        return parseWorksheet;
    }
});
const _errors = require("../../../../../helpers/errors");
const _capabilities = require("../../../capabilities");
const _cellRef = require("../../../cellRef");
const _dates = require("../../../dates");
const _formulaRefs = require("../../../formulaRefs");
const _functionPrefixes = require("../../../functionPrefixes");
const _numFmtCode = require("../../../numFmtCode");
const _limits = require("../../../limits");
const _model = require("../../../model");
const _units = require("../../../units");
const _escapes = require("../xml/escapes");
const _numbers = require("../xml/numbers");
const _richText = require("../xml/richText");
const _tokenizer = require("../xml/tokenizer");
const _conditionalFormatting = require("./conditionalFormatting");
const _protection = require("./protection");
function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
/**
 * Serial-number offset between the 1904 and 1900 date systems (4 years and 1 day).
 */ const DATE_1904_OFFSET = 1462;
/**
 * Refuses a sheet whose declared rectangle cannot be materialized. Same messages as the ExcelJS
 * adapter; `cellColCount` is the width the cell matrix needs, `layoutColCount` includes columns
 * that only carry a width or a hidden flag.
 */ function assertSheetRectangle(name, rowCount, cellColCount, layoutColCount) {
    if (rowCount > _limits.MAX_SHEET_ROWS) {
        (0, _limits.throwRowLimit)(name, rowCount);
    }
    if (layoutColCount > _limits.MAX_SHEET_COLUMNS) {
        (0, _limits.throwColumnLimit)(name, layoutColCount);
    }
    if (rowCount * cellColCount > _limits.MAX_SHEET_CELLS) {
        (0, _limits.throwCellLimit)(name, rowCount, cellColCount);
    }
}
function assertSheetFits(name, rowCount, cellColCount, layoutColCount, budget) {
    assertSheetRectangle(name, rowCount, cellColCount, layoutColCount);
    budget.declaredCells += sheetBudgetUnits(rowCount, cellColCount, layoutColCount);
    assertWorkbookBudget(budget.declaredCells);
}
/**
 * What one sheet costs the workbook budget. A zero-cell row still costs one array, the column layout
 * is added on top, and a sheet always costs at least one unit, whatever it declares: a sheet with no
 * `<row>` and no `<col>` charged `0 * 1 + 0 = 0`, so a workbook of empty sheets never advanced the
 * budget at all while each of those sheets still cost a full inflate and tokenize of its part.
 */ function sheetBudgetUnits(rowCount, cellColCount, layoutColCount) {
    return Math.max(rowCount * Math.max(cellColCount, 1) + layoutColCount, 1);
}
/**
 * Refuses the workbook once its running cell total crosses `MAX_WORKBOOK_CELLS`.
 */ function assertWorkbookBudget(declaredCells) {
    if (declaredCells > _limits.MAX_WORKBOOK_CELLS) {
        (0, _limits.throwLimitExceeded)(`The workbook declares ${declaredCells} cells across its sheets, ` + `above the ${_limits.MAX_WORKBOOK_CELLS}-cell limit this reader accepts.`);
    }
}
/**
 * Splits an A1 address into 0-based row and column.
 *
 * A1 notation is 1-based on both axes, so `A0` is not an address — but it matches the shape of one,
 * and subtracting 1 from it used to hand the reader a row of `-1`, which reached `rows[-1]` and
 * surfaced as an internal `TypeError` rather than as a refusal. A reference that does not match at
 * all (`1A`, an empty `r`) is still ignored, as before: only a well-shaped one that names row or
 * column zero is refused.
 */ function decodeAddress(ref) {
    const parsed = (0, _cellRef.parseCellRef)(ref);
    if (!parsed) {
        return null;
    }
    if (parsed.row < 1 || parsed.col < 1) {
        (0, _errors.throwWithCause)(`The cell reference "${ref}" is not a valid A1 address; rows and columns start at 1.`);
    }
    return {
        row: parsed.row - 1,
        col: parsed.col - 1
    };
}
/**
 * Parses a `<dimension ref>` (`A1:D5`, or a bare `A1`) into 1-based last row and column, without
 * the bounds `parseRangeRef` applies – a dimension past the caps has to be *seen* so it can be
 * refused with the right message rather than silently ignored.
 */ function parseDimension(ref) {
    const parts = ref.split(':');
    const end = decodeAddress(parts[parts.length - 1]);
    return end === null ? null : {
        endRow: end.row + 1,
        endCol: end.col + 1
    };
}
/**
 * Parses a numeric `<v>`.
 */ function toNumber(text) {
    const value = Number(text);
    return Number.isFinite(value) ? value : null;
}
/**
 * The elements the cell state machine owns.
 */ const CELL_ELEMENTS = new Set([
    'c',
    'f',
    'v'
]);
/**
 * The elements of an inline string, forwarded to the same rich-text collector the shared-string
 * table is read with — so a `<rPh>` phonetic run is skipped and an `<r>` run is reported on both
 * paths. Only matched while the open `<c>` is typed `inlineStr`.
 */ const INLINE_STRING_ELEMENTS = new Set([
    'is',
    'r',
    'rPh',
    't'
]);
/**
 * A zone designator at the end of an ISO 8601 date-time: `Z`, or an offset such as `+02:00`.
 */ const ZONED_DATE_TIME = /(?:Z|[+-]\d{2}:?\d{2})$/i;
/**
 * The spellings a `t="d"` value may take: an ISO 8601 date (`2024-01-15`) or date-time with a `T`
 * (`2024-01-15T09:30:45`, optional fraction and zone). `Date.parse` reads anything else, such as
 * `2024-01-15 09:30:45` or `2024/01/15`, in the browser's time zone, so one file imported a
 * different value per zone; such a value is refused instead (`DROPPED_FEATURES.cellValueDate`).
 */ const ISO_DATE_VALUE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:[Zz]|[+-]\d{2}:?\d{2})?)?$/;
/**
 * Reads a `vm` attribute: a positive whole number (`xsd:unsignedInt`, value metadata is 1-based), or
 * `null`.
 *
 * @param {string|undefined} value The attribute value.
 * @returns {number|null}
 */ function positiveIndexOf(value) {
    const index = (0, _numbers.parseUnsignedIntAttr)(value);
    return index !== null && index > 0 ? index : null;
}
/**
 * The `_xlfn.` prefix Excel writes on `IMAGE`, upper case.
 */ const XLFN_PREFIX = '_XLFN.';
/**
 * Whether a formula calls `IMAGE` (any case, with or without the `_xlfn.` prefix), outside quoted
 * text. Such a cell holds a picture, as a "Place in Cell" picture does.
 *
 * @param {string} formula The formula text.
 * @returns {boolean}
 */ function callsImageFunction(formula) {
    let index = 0;
    while(index < formula.length){
        const char = formula[index];
        if (char === '"' || char === '\'') {
            index = (0, _functionPrefixes.skipQuoted)(formula, index);
        } else if ((0, _functionPrefixes.isNameChar)(char)) {
            let end = index + 1;
            while(end < formula.length && (0, _functionPrefixes.isNameChar)(formula[end])){
                end += 1;
            }
            const name = formula.slice(index, end).toUpperCase();
            if (formula[end] === '(' && (name === 'IMAGE' || name === `${XLFN_PREFIX}IMAGE`)) {
                return true;
            }
            index = end;
        } else {
            index += 1;
        }
    }
    return false;
}
/**
 * The elements the conditional-formatting state machine owns.
 */ const CF_ELEMENTS = new Set([
    'conditionalFormatting',
    'cfRule',
    'formula'
]);
/**
 * The elements the data-validation state machine owns.
 */ const VALIDATION_ELEMENTS = new Set([
    'dataValidation',
    'formula1',
    'formula2'
]);
/**
 * The local names of the Excel 2010 extension elements a list validation is stored in when its
 * source sits on another sheet: `<x14:dataValidation>`, its `<xm:f>` formulae and its `<xm:sqref>`.
 * They are matched only inside an `<extLst>`, by the name after their prefix, which the file
 * chooses.
 */ const EXT_VALIDATION_ELEMENTS = new Set([
    'dataValidation',
    'f',
    'sqref'
]);
/**
 * The part of an element name after its namespace prefix.
 */ function afterPrefix(name) {
    return name.slice(name.indexOf(':') + 1);
}
/**
 * Elements whose mere presence means a feature the model cannot carry, by the name it is recorded
 * under. Nothing else about them is read.
 */ const DROPPED_ON_OPEN = new Map([
    [
        'autoFilter',
        _capabilities.DROPPED_FEATURES.autoFilter
    ],
    [
        'hyperlink',
        _capabilities.DROPPED_FEATURES.hyperlink
    ],
    [
        'tablePart',
        _capabilities.DROPPED_FEATURES.tables
    ]
]);
/**
 * A `<pane>` split as a whole count of frozen rows or columns: a finite `xsd:double` rounded down,
 * or 0 when the text is not one or the count is negative or above `max`.
 */ function paneSplit(text, max) {
    const value = (0, _numbers.parseFiniteDoubleAttr)(text);
    if (value === null) {
        return 0;
    }
    const count = Math.floor(value);
    return count >= 0 && count <= max ? count : 0;
}
/**
 * Tells whether the `YYYY-MM-DD` part of an ISO value names a day that exists. `Date.parse` rolls
 * `2024-02-30` over to March 1 in Chromium and Firefox and refuses it in WebKit, so the same file
 * imported a different value per browser.
 */ function namesRealDay(text) {
    const year = Number(text.slice(0, 4));
    const month = Number(text.slice(5, 7));
    const day = Number(text.slice(8, 10));
    const date = new Date(Date.UTC(2000, month - 1, day));
    date.setUTCFullYear(year);
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
/**
 * Reads an ISO date cell (`t="d"`) as a 1900-system serial number, or `null` for a value that is
 * not an ISO 8601 date or date-time with a `T` (`ISO_DATE_VALUE`).
 *
 * A date-time with no zone designator is read as UTC. `Date.parse` reads such a value as LOCAL
 * time (a date-only value it already reads as UTC), so the serial moved with the machine's zone:
 * `2024-01-15T12:00:00` read as 45306.458 in New York and 45306.5 in London. A serial has no zone
 * and OOXML writes the value without one, so `Z` is what the file means.
 */ function dateSerial(rawText) {
    const text = rawText.trim();
    if (!ISO_DATE_VALUE.test(text) || !namesRealDay(text)) {
        return null;
    }
    const iso = text.includes('T') && !ZONED_DATE_TIME.test(text) ? `${text}Z` : text;
    const ms = Date.parse(iso);
    return Number.isNaN(ms) ? null : ms / _dates.MS_PER_DAY + _dates.EXCEL_EPOCH_OFFSET;
}
var /**
   * Everything the reader needs besides the part itself.
   */ _ctx = /*#__PURE__*/ new WeakMap(), /**
   * The snapshot being filled.
   */ _sheet = /*#__PURE__*/ new WeakMap(), /**
   * The snapshot's OWN row array, aliased rather than copied: the rows the parser fills are what the
   * reader returns. `<dimension>` pre-allocates none of them; the count follows the last `<row>`.
   */ _rows = /*#__PURE__*/ new WeakMap(), /**
   * Shared-formula masters seen so far, by their `si`.
   */ _shared = /*#__PURE__*/ new WeakMap(), /**
   * Validations waiting for the sheet's used extent.
   */ _pendingValidations = /*#__PURE__*/ new WeakMap(), /**
   * The width the cell matrix needs, grown by every cell and every merge.
   */ _width = /*#__PURE__*/ new WeakMap(), /**
   * The last column any `<col>` element declares, which may be past the last cell.
   */ _layoutColCount = /*#__PURE__*/ new WeakMap(), /**
   * The row count `<dimension>` declares, or 0 without one. It is the producer's claim, not a bound:
   * the only thing it decides is where an empty, unformatted trailing `<row>` stops counting
   * (`#isTrailingEmptyRow`).
   */ _declaredRows = /*#__PURE__*/ new WeakMap(), /**
   * Every range an `<f t="array" ref>` formula read so far covers, rows 0-based and columns 1-based.
   * A bare `<c>` inside one is a covered cell of the array and still widens its row, unlike any
   * other bare cell. Kept as ranges, not indexed by row: a row index added one entry per COVERED
   * row, so four `A1:A1048576` arrays cost four million entries per sheet, and a workbook naming the
   * same part under many `<sheet>` entries paid that per entry (review round 12).
   */ _arrayRanges = /*#__PURE__*/ new WeakMap(), /**
   * The ranges noted since the last row a bare cell was looked up on, not yet in `#arrayActive`.
   */ _arrayNoted = /*#__PURE__*/ new WeakMap(), /**
   * The ranges that still reach the row last looked up or a later one: a forward sweep, so each
   * range joins and leaves it once while the rows ascend, as every writer orders them. A row that
   * goes back rebuilds it from `#arrayRanges`. Scanning every range per bare cell cost ranges x bare
   * cells (20,000 formulas x 400,000 bare cells took 9.8 s); scanning every range per ROW still
   * cost ranges x rows on a sheet of one-cell legacy array formulas on formatted rows.
   */ _arrayActive = /*#__PURE__*/ new WeakMap(), /**
   * The row last looked up, or `-1` when a range was noted since.
   */ _arrayRow = /*#__PURE__*/ new WeakMap(), /**
   * The ranges of `#arrayActive` that cover `#arrayRow`.
   */ _arrayRowSpans = /*#__PURE__*/ new WeakMap(), /**
   * How many `<sheetView>` elements have opened. A `<pane>` is read only inside the first one.
   */ _sheetViewCount = /*#__PURE__*/ new WeakMap(), /**
   * Whether the first `<sheetView>` is open, the only place a `<pane>` describes the sheet's own
   * frozen panes. Excel's legacy Custom Views keep a `<pane>` of their own in
   * `<customSheetViews><customSheetView>`, which must not freeze the sheet.
   */ _inFirstSheetView = /*#__PURE__*/ new WeakMap(), /**
   * Cells covered so far by declared column, merge and validation ranges. A `sqref` may repeat the
   * same range any number of times and a `<col>` span may cover the whole sheet, so the expansion
   * work is budgeted as a whole and each range is MEASURED before it is walked — a 2.6 kB file
   * repeating one whole-column range 200 times otherwise costs seconds of synchronous CPU.
   */ _spanCells = /*#__PURE__*/ new WeakMap(), /**
   * Hidden columns, as a set: a repeated `<col hidden>` declaration must not push duplicates.
   * Under the `#chargeSpan` ceiling a wide `<col hidden min="1" max="16384"/>` repeated many times
   * still builds a multi-million-element array that then gets sorted.
   */ _hiddenColSet = /*#__PURE__*/ new WeakMap(), /**
   * Hidden rows, as a set, for the same reason.
   */ _hiddenRowSet = /*#__PURE__*/ new WeakMap(), /**
   * The `<c>` being read.
   */ _cell = /*#__PURE__*/ new WeakMap(), /**
   * Whether the text arriving belongs to a `<v>`.
   */ _inValue = /*#__PURE__*/ new WeakMap(), /**
   * Whether the text arriving belongs to an `<f>`.
   */ _inFormula = /*#__PURE__*/ new WeakMap(), /**
   * The 0-based index of the `<row>` being read, or `null` outside one — before the first row and
   * after every `</row>`. A `<c>` with no `r` lands in this row, so one outside any row is ignored.
   */ _currentRow = /*#__PURE__*/ new WeakMap(), /**
   * The 0-based index of the last `<row>` opened, or `null` before the first one. A `<row>` with
   * no `r` is the row after this one. Kept apart from `#currentRow`, which `</row>` clears.
   */ _lastRow = /*#__PURE__*/ new WeakMap(), /**
   * The 0-based column a `<c>` with no `r` lands in: the one after the previous cell of the row,
   * column A at the start of a row. ECMA-376 makes `r` optional on both elements, and a reader
   * that dropped such a cell lost its value silently.
   */ _nextCol = /*#__PURE__*/ new WeakMap(), /**
   * The rich-text collector an inline string's elements are forwarded to. One per parser, because
   * one `<is>` is open at a time; the names it receives are already normalized, so its own
   * normalizer strips nothing.
   */ _inlineRuns = /*#__PURE__*/ new WeakMap(), /**
   * The `<dataValidation>` being read.
   */ _validation = /*#__PURE__*/ new WeakMap(), /**
   * The text chunks of the `<formula1>`/`<formula2>` being read.
   */ _validationFormula = /*#__PURE__*/ new WeakMap(), /**
   * How many `<extLst>` elements are open. Inside one, only the extension validation elements are
   * read; nothing else in an extension list belongs to the main schema.
   */ _extDepth = /*#__PURE__*/ new WeakMap(), /**
   * The `<x14:dataValidation>` being read inside an `<extLst>`.
   */ _extValidation = /*#__PURE__*/ new WeakMap(), /**
   * The text chunks of the `<xm:f>` or `<xm:sqref>` being read inside an extension validation.
   */ _extText = /*#__PURE__*/ new WeakMap(), /**
   * The cells a list validation materialized in slots that held nothing, one object per
   * `<dataValidation>` shared by every such slot it covers. A whole-column range over rows that hold
   * no cells otherwise allocated a cell snapshot per covered slot. Kept apart so a later validation
   * replaces such a cell in its slot instead of rewriting the object the earlier one shares.
   */ _validationOnlyCells = /*#__PURE__*/ new WeakMap(), /**
   * How many units this sheet has charged the workbook budget so far: nothing during the walk (which
   * `#reserveSlot` checks against `#workbookRoom` instead), the real extent once it is done.
   */ _chargedCells = /*#__PURE__*/ new WeakMap(), /**
   * How many cells the workbook budget still allowed when this sheet started, which the cell walk
   * checks its own extent against as it grows, so the budget refuses before the cells exist rather
   * than after.
   */ _workbookRoom = /*#__PURE__*/ new WeakMap(), /**
   * The `<conditionalFormatting>` block being read.
   */ _cf = /*#__PURE__*/ new WeakMap(), /**
   * The `<cfRule>` being read.
   */ _cfRule = /*#__PURE__*/ new WeakMap(), /**
   * The text chunks of the `<formula>` being read inside a `<cfRule>`.
   */ _cfFormula = /*#__PURE__*/ new WeakMap(), /**
   * Strips the prefix this part's root element carries. Element names are matched with the ROOT
   * element's namespace prefix stripped: a generator may bind the main namespace to a prefix
   * (`<x:worksheet xmlns:x="…"><x:c>`), and the whole sheet would otherwise read as empty.
   * Attribute names keep their prefix, and so does an `<extLst>` extension element, whose local
   * names collide with this schema's.
   */ _localName = /*#__PURE__*/ new WeakMap(), /**
   * Charges a declared span against the expansion budget, refusing the sheet when it runs out.
   */ _chargeSpan = /*#__PURE__*/ new WeakSet(), /**
   * Makes sure `rows` reaches `rowIndex`, refusing a row past the cap.
   */ _ensureRow = /*#__PURE__*/ new WeakSet(), /**
   * Returns the row holding the slot at 0-based coordinates, growing the row and the sheet's width
   * to reach it and refusing a slot past the caps. The slot itself is left as it is.
   */ _reserveSlot = /*#__PURE__*/ new WeakSet(), /**
   * Returns the cell at 0-based coordinates, creating it and growing the row on the way.
   */ _cellAt = /*#__PURE__*/ new WeakSet(), /**
   * Settles this sheet's charge against the workbook budget at `units`, refusing the workbook when
   * the total crosses the cap. A later call replaces an earlier one rather than adding to it.
   */ _settleWorkbookCharge = /*#__PURE__*/ new WeakSet(), /**
   * Handles an element's open event, routing it to the state machine that owns it.
   */ _open = /*#__PURE__*/ new WeakSet(), /**
   * Handles an open element that describes the sheet itself rather than one of its state machines.
   */ _openSheetElement = /*#__PURE__*/ new WeakSet(), /**
   * Reads `<drawing>`, recording `images` when the drawing part it names places anything on the
   * sheet. The relationship id is read from `r:id`, or from any other prefix's `id` when the file
   * binds the relationships namespace to another one.
   */ _openDrawing = /*#__PURE__*/ new WeakSet(), /**
   * Opens a `<sheetView>`. Only the first one is the sheet's own view (`#inFirstSheetView`), which
   * gives the pane and the direction; a self-closing one holds no `<pane>`, so nothing is left open
   * for it.
   */ _openSheetView = /*#__PURE__*/ new WeakSet(), /**
   * Reads `<dimension>`, the sheet's declared rectangle.
   */ _openDimension = /*#__PURE__*/ new WeakSet(), /**
   * Reads `<pane>`, the frozen rows and columns. ECMA-376 types both splits as `xsd:double`, and
   * Google Sheets writes `xSplit="3.0"`, so a split is read as a finite double and rounded down. One
   * that is negative, non-finite or past the sheet's own limit on its axis reads as no split there.
   */ _openPane = /*#__PURE__*/ new WeakSet(), /**
   * Reads one `<col>`, which declares a width and a hidden flag for a whole span of columns. A
   * `min` or `max` that is not a positive whole number, or a `min` past the `max`, makes the whole
   * element ignored; a `width` outside (0, `MAX_COLUMN_WIDTH_UNITS`] is ignored on its own.
   */ _openCol = /*#__PURE__*/ new WeakSet(), /**
   * Applies one `<col>`'s width and hidden flag to every column of its span.
   */ _applyColumnSpan = /*#__PURE__*/ new WeakSet(), /**
   * The 0-based row a `<row>` declares: from its `r`, or the row after the previous one when the
   * file writes none (the first such row is row 1). An `r` that is not a positive whole number
   * (`0`, `-1`, `2.5`, `1e308`, `0x10`, an empty one) is ignored like an absent one, so the row
   * is placed implicitly.
   */ _resolveRowIndex = /*#__PURE__*/ new WeakSet(), /**
   * Whether a self-closing `<row>` sits past the declared last row and sets nothing a row keeps:
   * no `customHeight`, no `hidden`, no `outlineLevel` and no row format (`customFormat` with `s`).
   * Such a row is not counted. Hancom Office ends a 40-row sheet with `<row r="1048576" ht="16.5"/>`
   * and LibreOffice pads with default-only rows to 1048576, and each one grew the sheet to a million
   * rows. A `ht` without `customHeight` is the height the producer measured, not one a user set. A
   * row inside the dimension still counts, so an export's trailing blank rows survive a round trip,
   * and with no `<dimension>` (Google Sheets) every row counts as before.
   */ _isTrailingEmptyRow = /*#__PURE__*/ new WeakSet(), /**
   * Reads one `<row>`'s own attributes. Its cells arrive as separate elements; a self-closing row
   * has none, so it is closed right here, because no close event will arrive for it.
   */ _openRow = /*#__PURE__*/ new WeakSet(), /**
   * Reads one `<mergeCell>`. The members are materialized after the walk.
   *
   * Each one is charged a unit of the span budget as it is collected. The materializing pass charges
   * only a merge that still reaches the sheet, so a tiny sheet carrying any number of merges far
   * outside it kept them all, uncharged, on the snapshot.
   */ _openMergeCell = /*#__PURE__*/ new WeakSet(), /**
   * Reads `<sheetProtection>` through the model's allow-list.
   */ _openProtection = /*#__PURE__*/ new WeakSet(), /**
   * Handles the open event of a `<c>` or one of its children.
   */ _openCellElement = /*#__PURE__*/ new WeakSet(), /**
   * Remembers the range an `<f t="array" ref>` covers, so the bare covered cells of the array keep
   * widening their rows (`#finishCell`). Storing it costs one unit, whatever its size.
   */ _noteArrayRange = /*#__PURE__*/ new WeakSet(), /**
   * Whether 0-based coordinates fall inside a range an array formula covers. The active ranges are
   * swept once per row and the row's own spans are scanned per cell; both are charged.
   */ _isInArrayRange = /*#__PURE__*/ new WeakSet(), /**
   * Moves the sweep to `row`: drops the active ranges that end above it, adds the ones noted since,
   * and collects the ones that cover it. A row above the last one restarts from every range.
   */ _sweepArrayRanges = /*#__PURE__*/ new WeakSet(), /**
   * Charges array-range bookkeeping to the sheet's span budget and to the workbook's. The workbook
   * charge is what bounds a part that many `<sheet>` entries name: each entry reads the part again
   * with a fresh span budget, so a per-sheet bound alone multiplies by the entry count.
   */ _chargeArrayScan = /*#__PURE__*/ new WeakSet(), /**
   * The 0-based coordinates a `<c>` declares: from its `r`, or the column after the previous cell
   * of the current row when the file writes none or writes one that does not parse (`r="B"`, as in
   * Apache POI's `invalid_cell_reference.xlsx`), the same way a `<row>` with a bad `r` is placed. A
   * well-shaped `A0` is still refused by `decodeAddress`. A `<c>` placed implicitly outside any
   * `<row>` has no row to land in and is ignored.
   */ _resolveCellAddress = /*#__PURE__*/ new WeakSet(), /**
   * Opens a `<c>`. A self-closing one — a styled cell with no content — is finished right here,
   * because no close event will arrive for it.
   */ _openCell = /*#__PURE__*/ new WeakSet(), /**
   * Whether an element belongs to the inline string of the open `<c>`.
   */ _isInlineStringElement = /*#__PURE__*/ new WeakSet(), /**
   * Handles the open event of a `<conditionalFormatting>`, a `<cfRule>` or a rule's `<formula>`.
   */ _openCfElement = /*#__PURE__*/ new WeakSet(), /**
   * Handles the open event of a `<dataValidation>` or one of its formula children.
   */ _openValidationElement = /*#__PURE__*/ new WeakSet(), /**
   * Appends a piece of `<f>` text, dropping the formula as soon as it crosses the cap. The check
   * sits here, where the text is collected, so no regex ever runs over an unbounded formula (the
   * shared-formula translation below and the import's reference shift both would) and the text
   * held stays bounded: once the cap is crossed the collected text is discarded and every later
   * piece of the same `<f>` is ignored. The cell keeps its cached value.
   */ _appendFormulaText = /*#__PURE__*/ new WeakSet(), /**
   * Charges one shared-formula translation against the workbook budget, refusing the workbook
   * once the sum crosses `MAX_TRANSLATED_FORMULA_CHARS`. Charged before the translation runs, so
   * the refusal lands before the work it bounds.
   */ _chargeTranslation = /*#__PURE__*/ new WeakSet(), /**
   * Accumulates character data into whichever element is collecting it.
   */ _text = /*#__PURE__*/ new WeakSet(), /**
   * Handles an element's close event, routing it to the state machine that owns it.
   */ _close = /*#__PURE__*/ new WeakSet(), /**
   * Closes a `<c>` or one of its children.
   */ _closeCellElement = /*#__PURE__*/ new WeakSet(), /**
   * Closes the `<c>` being read.
   */ _closeCell = /*#__PURE__*/ new WeakSet(), /**
   * Closes a `<conditionalFormatting>`, a `<cfRule>` or a rule's `<formula>`.
   */ _closeCfElement = /*#__PURE__*/ new WeakSet(), /**
   * Closes a `<dataValidation>` or one of its formula children.
   */ _closeValidationElement = /*#__PURE__*/ new WeakSet(), /**
   * Files a finished `<dataValidation>`. Only a list validation has a model to go into.
   */ _closeValidation = /*#__PURE__*/ new WeakSet(), /**
   * Queues a finished list validation for the post-walk pass, or records a kind the model has no room
   * for. Both the main `<dataValidation>` and the extension `<x14:dataValidation>` end here.
   */ _fileValidation = /*#__PURE__*/ new WeakSet(), /**
   * Handles an open element inside an `<extLst>` (or the `<extLst>` itself). Excel 2010 and later
   * store a list validation whose source range sits on another sheet ONLY here, as
   * `<x14:dataValidation>` with `<xm:f>` formulae and an `<xm:sqref>`, and leave it out of
   * `<dataValidations>`; ignoring the extension lost the dropdown with nothing recorded.
   */ _openExtElement = /*#__PURE__*/ new WeakSet(), /**
   * Handles a close event inside an `<extLst>`.
   */ _closeExtElement = /*#__PURE__*/ new WeakSet(), /**
   * Finishes the `<cfRule>` being read, appending it to the block that carries it.
   *
   * A rule kind that needs no `<formula>` child is written self-closing — `top10`, `aboveAverage`
   * and `duplicateValues` all are, by both this engine's writer and ExcelJS's — and a self-closing
   * element fires no close event, so this also runs from the open handler. Without that the rule
   * was read as if it were not in the file at all, on both engines' bytes.
   */ _finishCfRule = /*#__PURE__*/ new WeakSet(), /**
   * Finishes the `<conditionalFormatting>` block being read. It too can arrive self-closing, when
   * the writer that produced it recognized none of the block's rules. A block left with no rule (a
   * lone color scale, data bar or icon set, each recorded as dropped) is left out, rather than
   * returned as `{ ref, rules: [] }` as if a rule had arrived.
   */ _finishConditionalFormatting = /*#__PURE__*/ new WeakSet(), /**
   * The shared string at an index, recording rich text as a dropped feature on the way. An index
   * that resolves to nothing (past the table, no table at all, a table cut short) reads as an empty
   * cell and records `DROPPED_FEATURES.cellValueSharedString`, so a lost text column is reported.
   */ _sharedString = /*#__PURE__*/ new WeakSet(), /**
   * A numeric `<v>`, shifted into the 1900 system when the workbook counts from 1904 and the cell's
   * format reads as a date or a date-time. The question is answered by `classifyTemporalFormat`,
   * the import's own classification: a reader-local letter test saw the `h` of `0.0\h` (a literal)
   * and of `CHF`, and shifted serials the import then showed as numbers. A time format is not
   * shifted: a time of day or an elapsed `[h]:mm` value is a fraction of a day or a duration, the
   * same number in either date system, and shifted, a 12:00 duration imported as 1462.5.
   */ _numberValue = /*#__PURE__*/ new WeakSet(), /**
   * An ISO date cell's serial, or `null` with `DROPPED_FEATURES.cellValueDate` recorded when the
   * text is not an ISO 8601 date or date-time (`dateSerial`) or names no real instant.
   */ _dateValue = /*#__PURE__*/ new WeakSet(), /**
   * Decodes a cell's text by the `t` attribute that types it.
   *
   * An empty `<v/>` or `<v></v>` holds no value and reads as an empty cell: `Number('')` is `0`,
   * so it used to read as shared string 0 or as the number 0. The two string kinds are the
   * exception, because an empty string IS their value — `<c t="str"><f>""</f><v></v></c>` is how
   * Excel stores a formula that evaluates to the empty string. An inline string arrives already
   * decoded by the rich-text collector, so it is not decoded a second time (`_x005F_x0041_` would
   * otherwise collapse to `A`).
   */ _decodeValue = /*#__PURE__*/ new WeakSet(), /**
   * The formula text of a cell that carries an `<f>`, or `null` when it resolves to none.
   *
   * A shared formula is translated per slave: the master's text moves by the offset between the
   * two cells, relative components only.
   */ _readFormula = /*#__PURE__*/ new WeakSet(), /**
   * Finishes the `<c>` being read.
   */ _finishCell = /*#__PURE__*/ new WeakSet(), /**
   * Finishes a `<c>` with no value, no formula and no formatting of its own: its row exists, but the
   * cell does not widen the sheet. Excel writes `<c r="IU1"/><c r="IV1"/>` on a formatted row and
   * LibreOffice `<c r="AMJ1" s="0"/>` (its xf 0 carries a font, hence `s="0"` counts as unformatted),
   * and the reader grew the sheet to 256 or 1,024 columns, or refused it by the cell cap, where
   * ExcelJS reads the data width. A later real cell pads the row on its own. The covered cells of an
   * array formula still widen their row, as the array's own extent; a merge's are padded by
   * `#materializeMerges`.
   */ _finishEmptyCell = /*#__PURE__*/ new WeakSet(), /**
   * Merges: the master keeps its content, every covered cell keeps only its own style and lock. A merge member with
   * no `<c>` element of its own is MATERIALIZED here as an explicit `null`, which is what ExcelJS
   * returns for the same file — without it a merge whose covered cells were never written left the
   * row one column short, and `importFile`'s mapper, which takes the sheet width from the widest
   * row, then dropped the merge. The native writer used to emit no `<c>` for an unstyled covered
   * cell; it now writes every covered member and an empty master. The pass stays for files from
   * other producers that still leave covered cells out (Google Sheets, openpyxl, older exports).
   */ _materializeMerges = /*#__PURE__*/ new WeakSet(), /**
   * Pads every row of a merge's row range up to its last column and empties every member but the
   * master down to its own style and lock (`createCoveredCellSnapshot`). The span this walks was
   * already charged by the caller.
   */ _padMergeMembers = /*#__PURE__*/ new WeakSet(), /**
   * Comments: a note on an otherwise empty cell still creates the cell.
   */ _applyComments = /*#__PURE__*/ new WeakSet(), /**
   * Validations: applied within the sheet's used extent only, so a whole-column `A1:A1048576`
   * touches the rows that exist rather than a million of them.
   */ _applyValidations = /*#__PURE__*/ new WeakSet(), /**
   * Applies one list validation to every cell of one clamped range. Both axes clamp to what the
   * sheet USES - its rows and its widest row - never to `<dimension>`: a sparse sheet under a wide
   * dimension otherwise had every slot of the rectangle walked and kept by the mapper, and the
   * ExcelJS adapter reads a validation only on the cells it walks, so neither engine widens a sheet
   * for one.
   */ _applyValidationRange = /*#__PURE__*/ new WeakSet(), /**
   * Puts one validation on one slot. A cell the sheet already holds takes the validation itself; a
   * slot that held nothing - or only another validation's shared cell - takes this validation's
   * shared cell, created on first use.
   */ _validateSlot = /*#__PURE__*/ new WeakSet(), /**
   * The caps once more (the dimension may have lied low) and the workbook budget, now that the real
   * row count, cell width and column layout are all known — then the padding those numbers decide.
   */ _finalize = /*#__PURE__*/ new WeakSet();
/**
 * The state machine behind `parseWorksheet`. One instance reads one worksheet part: the tokenizer
 * is forward-only, so a `<c>`, a `<cfRule>` and a `<dataValidation>` are each assembled across
 * their open event, their children's text and their close event, and the fields below are that
 * half-built state.
 */ class WorksheetParser {
    /**
   * Reads the part and returns the snapshot. The three post-walk passes run in this order because
   * each one depends on the extent the previous one grew.
   */ parse(xml) {
        (0, _tokenizer.tokenizeXml)(xml, {
            open: (rawName, attrs, selfClosing)=>_class_private_method_get(this, _open, open).call(this, rawName, attrs, selfClosing),
            text: (text1)=>_class_private_method_get(this, _text, text).call(this, text1),
            close: (rawName)=>_class_private_method_get(this, _close, close).call(this, rawName)
        });
        _class_private_method_get(this, _materializeMerges, materializeMerges).call(this);
        _class_private_method_get(this, _applyComments, applyComments).call(this);
        _class_private_method_get(this, _applyValidations, applyValidations).call(this);
        _class_private_method_get(this, _finalize, finalize).call(this);
        return _class_private_field_get(this, _sheet);
    }
    /**
   * Starts a reader for one sheet.
   */ constructor(ctx){
        _class_private_method_init(this, _chargeSpan);
        _class_private_method_init(this, _ensureRow);
        _class_private_method_init(this, _reserveSlot);
        _class_private_method_init(this, _cellAt);
        _class_private_method_init(this, _settleWorkbookCharge);
        _class_private_method_init(this, _open);
        _class_private_method_init(this, _openSheetElement);
        _class_private_method_init(this, _openDrawing);
        _class_private_method_init(this, _openSheetView);
        _class_private_method_init(this, _openDimension);
        _class_private_method_init(this, _openPane);
        _class_private_method_init(this, _openCol);
        _class_private_method_init(this, _applyColumnSpan);
        _class_private_method_init(this, _resolveRowIndex);
        _class_private_method_init(this, _isTrailingEmptyRow);
        _class_private_method_init(this, _openRow);
        _class_private_method_init(this, _openMergeCell);
        _class_private_method_init(this, _openProtection);
        _class_private_method_init(this, _openCellElement);
        _class_private_method_init(this, _noteArrayRange);
        _class_private_method_init(this, _isInArrayRange);
        _class_private_method_init(this, _sweepArrayRanges);
        _class_private_method_init(this, _chargeArrayScan);
        _class_private_method_init(this, _resolveCellAddress);
        _class_private_method_init(this, _openCell);
        _class_private_method_init(this, _isInlineStringElement);
        _class_private_method_init(this, _openCfElement);
        _class_private_method_init(this, _openValidationElement);
        _class_private_method_init(this, _appendFormulaText);
        _class_private_method_init(this, _chargeTranslation);
        _class_private_method_init(this, _text);
        _class_private_method_init(this, _close);
        _class_private_method_init(this, _closeCellElement);
        _class_private_method_init(this, _closeCell);
        _class_private_method_init(this, _closeCfElement);
        _class_private_method_init(this, _closeValidationElement);
        _class_private_method_init(this, _closeValidation);
        _class_private_method_init(this, _fileValidation);
        _class_private_method_init(this, _openExtElement);
        _class_private_method_init(this, _closeExtElement);
        _class_private_method_init(this, _finishCfRule);
        _class_private_method_init(this, _finishConditionalFormatting);
        _class_private_method_init(this, _sharedString);
        _class_private_method_init(this, _numberValue);
        _class_private_method_init(this, _dateValue);
        _class_private_method_init(this, _decodeValue);
        _class_private_method_init(this, _readFormula);
        _class_private_method_init(this, _finishCell);
        _class_private_method_init(this, _finishEmptyCell);
        _class_private_method_init(this, _materializeMerges);
        _class_private_method_init(this, _padMergeMembers);
        _class_private_method_init(this, _applyComments);
        _class_private_method_init(this, _applyValidations);
        _class_private_method_init(this, _applyValidationRange);
        _class_private_method_init(this, _validateSlot);
        _class_private_method_init(this, _finalize);
        _class_private_field_init(this, _ctx, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _sheet, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rows, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _shared, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pendingValidations, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _width, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _layoutColCount, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _declaredRows, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _arrayRanges, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _arrayNoted, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _arrayActive, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _arrayRow, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _arrayRowSpans, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _sheetViewCount, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _inFirstSheetView, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _spanCells, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _hiddenColSet, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _hiddenRowSet, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cell, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _inValue, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _inFormula, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _currentRow, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastRow, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _nextCol, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _inlineRuns, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _validation, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _validationFormula, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _extDepth, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _extValidation, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _extText, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _validationOnlyCells, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _chargedCells, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _workbookRoom, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cf, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cfRule, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cfFormula, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _localName, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _shared, new Map());
        _class_private_field_set(this, _pendingValidations, []);
        _class_private_field_set(this, _width, 0);
        _class_private_field_set(this, _layoutColCount, 0);
        _class_private_field_set(this, _declaredRows, 0);
        _class_private_field_set(this, _arrayRanges, []);
        _class_private_field_set(this, _arrayNoted, []);
        _class_private_field_set(this, _arrayActive, []);
        _class_private_field_set(this, _arrayRow, -1);
        _class_private_field_set(this, _arrayRowSpans, []);
        _class_private_field_set(this, _sheetViewCount, 0);
        _class_private_field_set(this, _inFirstSheetView, false);
        _class_private_field_set(this, _spanCells, 0);
        _class_private_field_set(this, _hiddenColSet, new Set());
        _class_private_field_set(this, _hiddenRowSet, new Set());
        _class_private_field_set(this, _cell, null);
        _class_private_field_set(this, _inValue, false);
        _class_private_field_set(this, _inFormula, false);
        _class_private_field_set(this, _currentRow, null);
        _class_private_field_set(this, _lastRow, null);
        _class_private_field_set(this, _nextCol, 0);
        _class_private_field_set(this, _inlineRuns, (0, _richText.collectRichTextRuns)('is', ()=>{}, (text, isRich)=>{
            if (_class_private_field_get(this, _cell) !== null) {
                _class_private_field_get(this, _cell).inlineText = text;
                _class_private_field_get(this, _cell).inlineRich = isRich;
            }
        }));
        _class_private_field_set(this, _validation, null);
        _class_private_field_set(this, _validationFormula, null);
        _class_private_field_set(this, _extDepth, 0);
        _class_private_field_set(this, _extValidation, null);
        _class_private_field_set(this, _extText, null);
        _class_private_field_set(this, _validationOnlyCells, new WeakSet());
        _class_private_field_set(this, _chargedCells, 0);
        _class_private_field_set(this, _cf, null);
        _class_private_field_set(this, _cfRule, null);
        _class_private_field_set(this, _cfFormula, null);
        _class_private_field_set(this, _localName, (0, _tokenizer.createLocalName)());
        _class_private_field_set(this, _ctx, ctx);
        _class_private_field_set(this, _sheet, (0, _model.createSheetSnapshot)(ctx.name));
        _class_private_field_set(this, _rows, _class_private_field_get(this, _sheet).rows);
        _class_private_field_get(this, _sheet).state = ctx.state;
        _class_private_field_set(this, _workbookRoom, _limits.MAX_WORKBOOK_CELLS - ctx.budget.declaredCells);
    }
}
function chargeSpan(cells) {
    _class_private_field_set(this, _spanCells, _class_private_field_get(this, _spanCells) + cells);
    if (_class_private_field_get(this, _spanCells) > _limits.MAX_SHEET_CELLS) {
        (0, _limits.throwLimitExceeded)(`The sheet "${_class_private_field_get(this, _ctx).name}" declares column, validation, merge and array formula ranges ` + `covering more than ${_limits.MAX_SHEET_CELLS} cells, above the limit this reader accepts.`);
    }
}
function ensureRow(rowIndex) {
    // Belt and braces: every caller hands a whole, non-negative index (`#resolveRowIndex`,
    // `decodeAddress` and the dimension range all parse whole numbers from 1 up), so this guard is
    // unreachable from a file. It stays because a negative or fractional index would skip the
    // `while` below and return `undefined` (`rows[-1]`, `rows[1.5]`), and the next cell written
    // into it would raise an internal `TypeError` instead of this refusal.
    if (rowIndex < 0 || !Number.isInteger(rowIndex)) {
        (0, _errors.throwWithCause)(`The sheet "${_class_private_field_get(this, _ctx).name}" declares a row outside the sheet.`);
    }
    if (rowIndex + 1 > _limits.MAX_SHEET_ROWS) {
        (0, _limits.throwRowLimit)(_class_private_field_get(this, _ctx).name, rowIndex + 1);
    }
    while(_class_private_field_get(this, _rows).length <= rowIndex){
        _class_private_field_get(this, _rows).push([]);
    }
    return _class_private_field_get(this, _rows)[rowIndex];
}
function reserveSlot(rowIndex, colIndex) {
    if (colIndex + 1 > _limits.MAX_SHEET_COLUMNS) {
        (0, _limits.throwColumnLimit)(_class_private_field_get(this, _ctx).name, colIndex + 1);
    }
    const row = _class_private_method_get(this, _ensureRow, ensureRow).call(this, rowIndex);
    while(row.length <= colIndex){
        row.push(null);
    }
    _class_private_field_set(this, _width, Math.max(_class_private_field_get(this, _width), colIndex + 1));
    const cells = _class_private_field_get(this, _rows).length * _class_private_field_get(this, _width);
    if (cells > _limits.MAX_SHEET_CELLS) {
        (0, _limits.throwCellLimit)(_class_private_field_get(this, _ctx).name, _class_private_field_get(this, _rows).length, _class_private_field_get(this, _width));
    }
    // The workbook budget is charged for real at the end of the sheet, but by then the cells exist:
    // 2048 sheets of 4000 cells each sat under the cap and cost 1.58 GB first. The extent only ever
    // grows, so refusing here as soon as it outgrows the room left never refuses a sheet the final
    // charge would have accepted.
    if (cells > _class_private_field_get(this, _workbookRoom)) {
        assertWorkbookBudget(_limits.MAX_WORKBOOK_CELLS - _class_private_field_get(this, _workbookRoom) + cells);
    }
    return row;
}
function cellAt(rowIndex, colIndex) {
    const row = _class_private_method_get(this, _reserveSlot, reserveSlot).call(this, rowIndex, colIndex);
    let cell = row[colIndex];
    if (cell === null) {
        cell = (0, _model.createCellSnapshot)();
        row[colIndex] = cell;
    }
    return cell;
}
function settleWorkbookCharge(units) {
    const { budget } = _class_private_field_get(this, _ctx);
    budget.declaredCells += units - _class_private_field_get(this, _chargedCells);
    _class_private_field_set(this, _chargedCells, units);
    assertWorkbookBudget(budget.declaredCells);
}
function open(rawName, attrs, selfClosing) {
    const name = _class_private_field_get(this, _localName).call(this, rawName);
    if (_class_private_field_get(this, _extDepth) > 0 || name === 'extLst') {
        _class_private_method_get(this, _openExtElement, openExtElement).call(this, name, attrs, selfClosing);
        return;
    }
    if (_class_private_method_get(this, _isInlineStringElement, isInlineStringElement).call(this, name)) {
        _class_private_field_get(this, _inlineRuns).open(name, attrs, selfClosing);
        return;
    }
    if (CELL_ELEMENTS.has(name)) {
        _class_private_method_get(this, _openCellElement, openCellElement).call(this, name, attrs, selfClosing);
        return;
    }
    if (CF_ELEMENTS.has(name)) {
        _class_private_method_get(this, _openCfElement, openCfElement).call(this, name, attrs, selfClosing);
        return;
    }
    if (VALIDATION_ELEMENTS.has(name)) {
        _class_private_method_get(this, _openValidationElement, openValidationElement).call(this, name, attrs);
        return;
    }
    const droppedFeature = DROPPED_ON_OPEN.get(name);
    if (droppedFeature !== undefined) {
        _class_private_field_get(this, _ctx).dropped.record(droppedFeature);
        return;
    }
    _class_private_method_get(this, _openSheetElement, openSheetElement).call(this, name, attrs, selfClosing);
}
function openSheetElement(name, attrs, selfClosing) {
    if (name === 'dimension') {
        _class_private_method_get(this, _openDimension, openDimension).call(this, attrs);
    } else if (name === 'sheetView') {
        _class_private_method_get(this, _openSheetView, openSheetView).call(this, attrs, selfClosing);
    } else if (name === 'pane') {
        if (_class_private_field_get(this, _inFirstSheetView)) {
            _class_private_method_get(this, _openPane, openPane).call(this, attrs);
        }
    } else if (name === 'col') {
        _class_private_method_get(this, _openCol, openCol).call(this, attrs);
    } else if (name === 'row') {
        _class_private_method_get(this, _openRow, openRow).call(this, attrs, selfClosing);
    } else if (name === 'mergeCell') {
        _class_private_method_get(this, _openMergeCell, openMergeCell).call(this, attrs);
    } else if (name === 'sheetProtection') {
        _class_private_method_get(this, _openProtection, openProtection).call(this, attrs);
    } else if (name === 'drawing') {
        _class_private_method_get(this, _openDrawing, openDrawing).call(this, attrs);
    }
}
function openDrawing(attrs) {
    const { imageDrawings } = _class_private_field_get(this, _ctx);
    if (imageDrawings === undefined) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.images);
        return;
    }
    const idKey = attrs['r:id'] === undefined ? Object.keys(attrs).find((key)=>key.endsWith(':id')) : 'r:id';
    if (idKey !== undefined && imageDrawings.has(attrs[idKey])) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.images);
    }
}
function openSheetView(attrs, selfClosing) {
    _class_private_field_set(this, _sheetViewCount, _class_private_field_get(this, _sheetViewCount) + 1);
    _class_private_field_set(this, _inFirstSheetView, _class_private_field_get(this, _sheetViewCount) === 1 && !selfClosing);
    // The direction belongs to the sheet's own view too: a second window (`workbookViewId="1"`)
    // used to reset it.
    if (_class_private_field_get(this, _sheetViewCount) === 1) {
        _class_private_field_get(this, _sheet).rtl = attrs.rightToLeft === '1' || attrs.rightToLeft === 'true';
    }
}
function openDimension(attrs) {
    const dimension = attrs.ref === undefined ? null : parseDimension(attrs.ref);
    if (dimension) {
        // A row or column count past Excel's own limits is refused before a row exists. The cell
        // PRODUCT is not, and nothing is charged to the workbook budget here: a hand-edited
        // `A1:XFD1048576` over a 3 x 5 sheet was refused on the declared product, where ExcelJS reads
        // the sheet. `#reserveSlot` refuses as soon as the cells really outgrow the caps or the
        // budget, and `#finalize` charges the real extent.
        if (dimension.endRow > _limits.MAX_SHEET_ROWS) {
            (0, _limits.throwRowLimit)(_class_private_field_get(this, _ctx).name, dimension.endRow);
        }
        if (dimension.endCol > _limits.MAX_SHEET_COLUMNS) {
            (0, _limits.throwColumnLimit)(_class_private_field_get(this, _ctx).name, dimension.endCol);
        }
        // The declaration allocates nothing: the row count follows the last `<row>` or `<c>`, as
        // ExcelJS's does. Pre-allocating the declared rows made three rows under `A1:B5000` a
        // 5000-row sheet, and a million-row declaration with no row at all a million empty arrays
        // that a validation then filled with cells.
        _class_private_field_set(this, _declaredRows, dimension.endRow);
    }
}
function openPane(attrs) {
    if (attrs.state === 'frozen' || attrs.state === 'frozenSplit') {
        const frozenColumns = paneSplit(attrs.xSplit, _limits.MAX_SHEET_COLUMNS);
        const frozenRows = paneSplit(attrs.ySplit, _limits.MAX_SHEET_ROWS);
        _class_private_field_get(this, _sheet).freeze = frozenColumns > 0 || frozenRows > 0 ? {
            rows: frozenRows,
            cols: frozenColumns
        } : null;
    }
}
function openCol(attrs) {
    const min = (0, _numbers.parseUnsignedIntAttr)(attrs.min);
    const max = (0, _numbers.parseUnsignedIntAttr)(attrs.max);
    if (min === null || max === null || min < 1 || max < min) {
        return;
    }
    if (max > _limits.MAX_SHEET_COLUMNS) {
        (0, _limits.throwColumnLimit)(_class_private_field_get(this, _ctx).name, max);
    }
    _class_private_method_get(this, _chargeSpan, chargeSpan).call(this, max - min + 1);
    _class_private_field_set(this, _layoutColCount, Math.max(_class_private_field_get(this, _layoutColCount), max));
    while(_class_private_field_get(this, _sheet).colWidths.length < max){
        _class_private_field_get(this, _sheet).colWidths.push(null);
    }
    const declaredWidth = (0, _numbers.parseFiniteDoubleAttr)(attrs.width);
    const widthValue = declaredWidth !== null && declaredWidth > 0 && declaredWidth <= _units.MAX_COLUMN_WIDTH_UNITS ? declaredWidth : null;
    _class_private_method_get(this, _applyColumnSpan, applyColumnSpan).call(this, min, max, widthValue, attrs.hidden === '1' || attrs.hidden === 'true');
}
function applyColumnSpan(min, max, widthValue, hidden) {
    for(let c = min; c <= max; c++){
        if (widthValue !== null) {
            _class_private_field_get(this, _sheet).colWidths[c - 1] = widthValue;
        }
        if (hidden) {
            _class_private_field_get(this, _hiddenColSet).add(c - 1);
        }
    }
}
function resolveRowIndex(r) {
    const declared = (0, _numbers.parseUnsignedIntAttr)(r);
    if (declared !== null && declared >= 1) {
        return declared - 1;
    }
    return _class_private_field_get(this, _lastRow) === null ? 0 : _class_private_field_get(this, _lastRow) + 1;
}
function isTrailingEmptyRow(rowIndex, attrs, selfClosing) {
    const isSet = (value)=>value === '1' || value === 'true';
    return selfClosing && _class_private_field_get(this, _declaredRows) > 0 && rowIndex >= _class_private_field_get(this, _declaredRows) && !isSet(attrs.customHeight) && !isSet(attrs.hidden) && ((0, _numbers.parseUnsignedIntAttr)(attrs.outlineLevel) ?? 0) === 0 && !(isSet(attrs.customFormat) && attrs.s !== undefined);
}
function openRow(attrs, selfClosing) {
    const rowIndex = _class_private_method_get(this, _resolveRowIndex, resolveRowIndex).call(this, attrs.r);
    _class_private_field_set(this, _lastRow, rowIndex);
    _class_private_field_set(this, _currentRow, selfClosing ? null : rowIndex);
    _class_private_field_set(this, _nextCol, 0);
    if (_class_private_method_get(this, _isTrailingEmptyRow, isTrailingEmptyRow).call(this, rowIndex, attrs, selfClosing)) {
        return;
    }
    _class_private_method_get(this, _ensureRow, ensureRow).call(this, rowIndex);
    const height = (0, _numbers.parseFiniteDoubleAttr)(attrs.ht);
    if (height !== null && height >= 0 && height <= _units.MAX_ROW_HEIGHT_POINTS) {
        while(_class_private_field_get(this, _sheet).rowHeights.length <= rowIndex){
            _class_private_field_get(this, _sheet).rowHeights.push(null);
        }
        _class_private_field_get(this, _sheet).rowHeights[rowIndex] = height;
    }
    if (attrs.hidden === '1' || attrs.hidden === 'true') {
        _class_private_field_get(this, _hiddenRowSet).add(rowIndex);
    }
}
function openMergeCell(attrs) {
    const range = attrs.ref === undefined ? null : (0, _cellRef.parseRangeRef)(attrs.ref);
    if (range) {
        _class_private_method_get(this, _chargeSpan, chargeSpan).call(this, 1);
        _class_private_field_get(this, _sheet).merges.push({
            row: range.startRow - 1,
            col: range.startCol - 1,
            rowspan: range.endRow - range.startRow + 1,
            colspan: range.endCol - range.startCol + 1
        });
    }
}
function openProtection(attrs) {
    // The schema defaults `sheet` to false: `<sheetProtection formatCells="0"/>` alone (Apache POI
    // writes it) records permissions for a sheet nobody protected, which Excel opens as an OPEN
    // sheet - and reading it as protected imported every cell read-only. Such an element reads as
    // no protection at all and records nothing, exactly as the ExcelJS adapter reads it.
    if (attrs.sheet !== '1' && attrs.sheet !== 'true') {
        return;
    }
    const options = {};
    // An ALLOW-LIST, not a shape test: the element's attributes come verbatim from the file,
    // and copying every boolean-shaped one kept an unknown attribute in the snapshot for the
    // import's lifetime — including `constructor` and `toString`, which became own properties
    // and made `options.hasOwnProperty(…)` throw for any consumer that called it.
    Object.keys(attrs).forEach((key)=>{
        const raw = attrs[key];
        if (!(0, _model.isProtectionOptionName)(key) || !(raw === '1' || raw === 'true' || raw === '0' || raw === 'false')) {
            return;
        }
        const flag = raw === '1' || raw === 'true';
        // OOXML stores a permission as `1` when the action is LOCKED, while the model (and
        // ExcelJS) say `true` for "allowed": `formatColumns="0"` reads back as `formatColumns: true`.
        options[key] = _protection.PROTECTION_INVERTED_OPTIONS.has(key) ? !flag : flag;
    });
    // The file carries a salted hash (or the legacy 16-bit `password`), never the password
    // itself, so it is reported and not modelled: a re-export cannot pretend to know it.
    if (attrs.hashValue !== undefined || attrs.algorithmName !== undefined || attrs.password !== undefined) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.sheetProtectionPassword);
    }
    _class_private_field_get(this, _sheet).protection = {
        enabled: true,
        password: null,
        options
    };
}
function openCellElement(name, attrs, selfClosing) {
    if (name === 'c') {
        _class_private_method_get(this, _openCell, openCell).call(this, attrs, selfClosing);
        return;
    }
    const cell = _class_private_field_get(this, _cell);
    if (cell === null) {
        return;
    }
    if (name === 'f') {
        cell.formulaAttrs = attrs;
        _class_private_field_set(this, _inFormula, !selfClosing);
        _class_private_method_get(this, _noteArrayRange, noteArrayRange).call(this, attrs);
    } else if (name === 'v') {
        cell.valueText = '';
        _class_private_field_set(this, _inValue, !selfClosing);
    }
}
function noteArrayRange(attrs) {
    const range = attrs.t === 'array' && attrs.ref !== undefined ? (0, _cellRef.parseRangeRef)(attrs.ref) : null;
    if (!range) {
        return;
    }
    const noted = {
        startRow: range.startRow - 1,
        endRow: range.endRow - 1,
        startCol: range.startCol,
        endCol: range.endCol
    };
    _class_private_method_get(this, _chargeArrayScan, chargeArrayScan).call(this, 1);
    _class_private_field_get(this, _arrayRanges).push(noted);
    _class_private_field_get(this, _arrayNoted).push(noted);
    // A range noted on the row being looked up must be seen by its later bare cells.
    _class_private_field_set(this, _arrayRow, -1);
}
function isInArrayRange(row, col) {
    if (_class_private_field_get(this, _arrayRanges).length === 0) {
        return false;
    }
    if (row !== _class_private_field_get(this, _arrayRow)) {
        _class_private_method_get(this, _sweepArrayRanges, sweepArrayRanges).call(this, row);
    }
    if (_class_private_field_get(this, _arrayRowSpans).length === 0) {
        return false;
    }
    _class_private_method_get(this, _chargeArrayScan, chargeArrayScan).call(this, _class_private_field_get(this, _arrayRowSpans).length);
    return _class_private_field_get(this, _arrayRowSpans).some((span)=>col + 1 >= span.startCol && col + 1 <= span.endCol);
}
function sweepArrayRanges(row) {
    const restart = row < _class_private_field_get(this, _arrayRow);
    const candidates = restart ? _class_private_field_get(this, _arrayRanges) : _class_private_field_get(this, _arrayActive).concat(_class_private_field_get(this, _arrayNoted));
    _class_private_method_get(this, _chargeArrayScan, chargeArrayScan).call(this, candidates.length);
    _class_private_field_set(this, _arrayNoted, []);
    _class_private_field_set(this, _arrayActive, candidates.filter((range)=>range.endRow >= row));
    _class_private_field_set(this, _arrayRowSpans, _class_private_field_get(this, _arrayActive).filter((range)=>range.startRow <= row));
    _class_private_field_set(this, _arrayRow, row);
}
function chargeArrayScan(units) {
    _class_private_method_get(this, _chargeSpan, chargeSpan).call(this, units);
    const { budget } = _class_private_field_get(this, _ctx);
    budget.arrayScanUnits = (budget.arrayScanUnits ?? 0) + units;
    if (budget.arrayScanUnits > _limits.MAX_WORKBOOK_CELLS) {
        (0, _limits.throwLimitExceeded)(`The workbook's array formulas cost more than ${_limits.MAX_WORKBOOK_CELLS} lookups, ` + 'above the limit this reader accepts.');
    }
}
function resolveCellAddress(r) {
    const declared = r === undefined ? null : decodeAddress(r);
    if (declared !== null) {
        return declared;
    }
    return _class_private_field_get(this, _currentRow) === null ? null : {
        row: _class_private_field_get(this, _currentRow),
        col: _class_private_field_get(this, _nextCol)
    };
}
function openCell(attrs, selfClosing) {
    const address = _class_private_method_get(this, _resolveCellAddress, resolveCellAddress).call(this, attrs.r);
    if (address === null) {
        return;
    }
    const cell = {
        row: address.row,
        col: address.col,
        type: attrs.t,
        // `xsd:unsignedInt` only: `Number()` read `s="0x1"` and `s="1e0"` as 1.
        styleIndex: (0, _numbers.parseUnsignedIntAttr)(attrs.s) ?? 0,
        formulaAttrs: null,
        formulaText: '',
        valueMetadataError: attrs.t === 'e' && attrs.vm !== undefined,
        valueMetadata: attrs.t === 'e' ? positiveIndexOf(attrs.vm) : null,
        dynamic: attrs.cm !== undefined,
        formulaTooLong: false,
        valueText: null,
        inlineText: null,
        inlineRich: false
    };
    _class_private_field_set(this, _nextCol, address.col + 1);
    _class_private_field_set(this, _cell, cell);
    if (selfClosing) {
        _class_private_method_get(this, _finishCell, finishCell).call(this, cell);
        _class_private_field_set(this, _cell, null);
    }
}
function isInlineStringElement(name) {
    return _class_private_field_get(this, _cell) !== null && _class_private_field_get(this, _cell).type === 'inlineStr' && INLINE_STRING_ELEMENTS.has(name);
}
function openCfElement(name, attrs, selfClosing) {
    if (name === 'conditionalFormatting') {
        _class_private_field_set(this, _cf, {
            ref: attrs.sqref ?? '',
            rules: []
        });
        if (selfClosing) {
            _class_private_method_get(this, _finishConditionalFormatting, finishConditionalFormatting).call(this);
        }
        return;
    }
    if (name === 'formula') {
        if (_class_private_field_get(this, _cfRule)) {
            _class_private_field_set(this, _cfFormula, []);
        }
        return;
    }
    if (_class_private_field_get(this, _cf)) {
        _class_private_field_set(this, _cfRule, {
            attrs,
            formulae: []
        });
        if (selfClosing) {
            _class_private_method_get(this, _finishCfRule, finishCfRule).call(this);
        }
    }
}
function openValidationElement(name, attrs) {
    if (name === 'dataValidation') {
        _class_private_field_set(this, _validation, {
            sqref: attrs.sqref ?? '',
            type: attrs.type ?? 'any',
            allowBlank: attrs.allowBlank === '1' || attrs.allowBlank === 'true',
            formulae: []
        });
        return;
    }
    if (_class_private_field_get(this, _validation)) {
        _class_private_field_set(this, _validationFormula, []);
    }
}
function appendFormulaText(cell, text) {
    if (cell.formulaTooLong) {
        return;
    }
    if (cell.formulaText.length + text.length > _limits.MAX_FORMULA_LENGTH) {
        cell.formulaText = '';
        cell.formulaTooLong = true;
        return;
    }
    cell.formulaText += text;
}
function chargeTranslation(length) {
    const { budget } = _class_private_field_get(this, _ctx);
    budget.translatedFormulaChars = (budget.translatedFormulaChars ?? 0) + length;
    if (budget.translatedFormulaChars > _limits.MAX_TRANSLATED_FORMULA_CHARS) {
        (0, _limits.throwLimitExceeded)('The workbook\'s shared formulas translate to more than ' + `${_limits.MAX_TRANSLATED_FORMULA_CHARS} characters, above the limit this reader accepts.`);
    }
}
function text(text) {
    const cell = _class_private_field_get(this, _cell);
    if (_class_private_field_get(this, _extText) !== null) {
        _class_private_field_get(this, _extText).push(text);
    } else if (cell && _class_private_field_get(this, _inValue)) {
        cell.valueText = (cell.valueText ?? '') + text;
    } else if (cell && _class_private_field_get(this, _inFormula)) {
        _class_private_method_get(this, _appendFormulaText, appendFormulaText).call(this, cell, text);
    } else if (cell && cell.type === 'inlineStr') {
        _class_private_field_get(this, _inlineRuns).text(text);
    } else if (_class_private_field_get(this, _validationFormula)) {
        _class_private_field_get(this, _validationFormula).push(text);
    } else if (_class_private_field_get(this, _cfFormula)) {
        _class_private_field_get(this, _cfFormula).push(text);
    }
}
function close(rawName) {
    const name = _class_private_field_get(this, _localName).call(this, rawName);
    if (_class_private_field_get(this, _extDepth) > 0) {
        _class_private_method_get(this, _closeExtElement, closeExtElement).call(this, name);
    } else if (_class_private_method_get(this, _isInlineStringElement, isInlineStringElement).call(this, name)) {
        _class_private_field_get(this, _inlineRuns).close(name);
    } else if (CELL_ELEMENTS.has(name)) {
        _class_private_method_get(this, _closeCellElement, closeCellElement).call(this, name);
    } else if (CF_ELEMENTS.has(name)) {
        _class_private_method_get(this, _closeCfElement, closeCfElement).call(this, name);
    } else if (VALIDATION_ELEMENTS.has(name)) {
        _class_private_method_get(this, _closeValidationElement, closeValidationElement).call(this, name);
    } else if (name === 'row') {
        // A `<c>` with no `r` after this belongs to no row, like one before the first.
        _class_private_field_set(this, _currentRow, null);
    } else if (name === 'sheetView') {
        _class_private_field_set(this, _inFirstSheetView, false);
    }
}
function closeCellElement(name) {
    if (name === 'v') {
        _class_private_field_set(this, _inValue, false);
    } else if (name === 'f') {
        _class_private_field_set(this, _inFormula, false);
    } else {
        _class_private_method_get(this, _closeCell, closeCell).call(this);
    }
}
function closeCell() {
    const cell = _class_private_field_get(this, _cell);
    if (cell) {
        _class_private_method_get(this, _finishCell, finishCell).call(this, cell);
        _class_private_field_set(this, _cell, null);
    }
}
function closeCfElement(name) {
    if (name === 'cfRule') {
        _class_private_method_get(this, _finishCfRule, finishCfRule).call(this);
        return;
    }
    if (name === 'conditionalFormatting') {
        _class_private_method_get(this, _finishConditionalFormatting, finishConditionalFormatting).call(this);
        return;
    }
    const cfRule = _class_private_field_get(this, _cfRule);
    if (cfRule && _class_private_field_get(this, _cfFormula)) {
        cfRule.formulae.push(_class_private_field_get(this, _cfFormula).join(''));
    }
    _class_private_field_set(this, _cfFormula, null);
}
function closeValidationElement(name) {
    if (name === 'dataValidation') {
        _class_private_method_get(this, _closeValidation, closeValidation).call(this);
        return;
    }
    const validation = _class_private_field_get(this, _validation);
    if (validation && _class_private_field_get(this, _validationFormula)) {
        validation.formulae.push(_class_private_field_get(this, _validationFormula).join(''));
    }
    _class_private_field_set(this, _validationFormula, null);
}
function closeValidation() {
    const validation = _class_private_field_get(this, _validation);
    if (validation !== null) {
        _class_private_method_get(this, _fileValidation, fileValidation).call(this, validation);
        _class_private_field_set(this, _validation, null);
    }
}
function fileValidation(validation) {
    if (validation.type === 'list') {
        _class_private_field_get(this, _pendingValidations).push({
            sqref: validation.sqref,
            formulae: validation.formulae,
            allowBlank: validation.allowBlank
        });
    } else {
        _class_private_field_get(this, _ctx).dropped.recordUnsupported('dataValidation', validation.type);
    }
}
function openExtElement(name, attrs, selfClosing) {
    if (name === 'extLst') {
        _class_private_field_set(this, _extDepth, _class_private_field_get(this, _extDepth) + (selfClosing ? 0 : 1));
        return;
    }
    const local = afterPrefix(name);
    // Excel 2010+ keeps some conditional-formatting rules ONLY here, as `<x14:cfRule>`: the 3
    // Triangles, 3 Stars and 5 Boxes icon sets and a rule whose formula reaches another sheet. None
    // is read, so each is reported by its kind, as a body rule of an unread kind is. A data bar's
    // extension beside its body rule records the same name, which counts once.
    if (local === 'cfRule') {
        _class_private_field_get(this, _ctx).dropped.recordUnsupported('conditionalFormatting', attrs.type ?? 'other');
        return;
    }
    if (!EXT_VALIDATION_ELEMENTS.has(local)) {
        return;
    }
    if (local === 'dataValidation') {
        _class_private_field_set(this, _extValidation, {
            sqref: '',
            type: attrs.type ?? 'any',
            allowBlank: attrs.allowBlank === '1' || attrs.allowBlank === 'true',
            formulae: []
        });
    } else if (_class_private_field_get(this, _extValidation) !== null && !selfClosing) {
        _class_private_field_set(this, _extText, []);
    }
}
function closeExtElement(name) {
    if (name === 'extLst') {
        _class_private_field_set(this, _extDepth, _class_private_field_get(this, _extDepth) - 1);
        return;
    }
    const local = afterPrefix(name);
    const validation = _class_private_field_get(this, _extValidation);
    if (validation === null || !EXT_VALIDATION_ELEMENTS.has(local)) {
        return;
    }
    if (local === 'dataValidation') {
        _class_private_method_get(this, _fileValidation, fileValidation).call(this, validation);
        _class_private_field_set(this, _extValidation, null);
    } else if (_class_private_field_get(this, _extText) !== null) {
        const text = _class_private_field_get(this, _extText).join('');
        if (local === 'f') {
            validation.formulae.push(text);
        } else {
            validation.sqref = text;
        }
    }
    _class_private_field_set(this, _extText, null);
}
function finishCfRule() {
    const cfRule = _class_private_field_get(this, _cfRule);
    if (_class_private_field_get(this, _cf) && cfRule) {
        const rule = (0, _conditionalFormatting.readCfRule)(cfRule.attrs, cfRule.formulae, _class_private_field_get(this, _ctx).styles.dxfs, _class_private_field_get(this, _ctx).dropped);
        if (rule !== null) {
            _class_private_field_get(this, _cf).rules.push(rule);
        }
        _class_private_field_set(this, _cfRule, null);
    }
}
function finishConditionalFormatting() {
    const cf = _class_private_field_get(this, _cf);
    if (cf) {
        if (cf.rules.length > 0) {
            _class_private_field_get(this, _sheet).conditionalFormatting.push(cf);
        }
        _class_private_field_set(this, _cf, null);
    }
}
function sharedString(index) {
    const text = _class_private_field_get(this, _ctx).sharedStrings.strings[index];
    if (text === undefined) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.cellValueSharedString);
        return null;
    }
    if (_class_private_field_get(this, _ctx).sharedStrings.rich[index]) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.richText);
    }
    return text;
}
function numberValue(rawText, numFmt) {
    const value = toNumber(rawText);
    if (_class_private_field_get(this, _ctx).date1904 && typeof value === 'number' && numFmt !== null) {
        const kind = (0, _numFmtCode.classifyTemporalFormat)(numFmt);
        if (kind === 'date' || kind === 'datetime') {
            return value + DATE_1904_OFFSET;
        }
    }
    return value;
}
function dateValue(rawText) {
    const serial = dateSerial(rawText);
    if (serial === null) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.cellValueDate);
    }
    return serial;
}
function decodeValue(state, rawText, numFmt) {
    if (rawText === '' && state.type !== 'str' && state.type !== 'inlineStr') {
        return null;
    }
    switch(state.type){
        case 's':
            return _class_private_method_get(this, _sharedString, sharedString).call(this, Number(rawText));
        case 'str':
            return (0, _escapes.decodeOoxmlEscapes)(rawText);
        case 'inlineStr':
            return rawText;
        case 'b':
            return rawText === '1' || rawText === 'true';
        case 'e':
            return rawText;
        case 'd':
            return _class_private_method_get(this, _dateValue, dateValue).call(this, rawText);
        default:
            return _class_private_method_get(this, _numberValue, numberValue).call(this, rawText, numFmt);
    }
}
function readFormula(state, attrs) {
    if (attrs.t !== 'shared' || attrs.si === undefined) {
        return state.formulaText;
    }
    const master = _class_private_field_get(this, _shared).get(attrs.si);
    if (state.formulaText !== '') {
        _class_private_field_get(this, _shared).set(attrs.si, {
            text: state.formulaText,
            row: state.row,
            col: state.col
        });
        return state.formulaText;
    }
    if (master) {
        _class_private_method_get(this, _chargeTranslation, chargeTranslation).call(this, master.text.length);
        return (0, _formulaRefs.translateSharedFormula)(master.text, state.row - master.row, state.col - master.col);
    }
    return null;
}
function finishCell(state) {
    const { cellXfs } = _class_private_field_get(this, _ctx).styles;
    const xf = cellXfs[state.styleIndex] ?? cellXfs[0];
    const rawText = state.type === 'inlineStr' ? state.inlineText : state.valueText;
    let value = rawText === null ? null : _class_private_method_get(this, _decodeValue, decodeValue).call(this, state, rawText, xf.numFmt);
    let formula = null;
    // A `t="e"` cell with a value: the file says it is an error, whatever the code.
    const isError = state.type === 'e' && typeof value === 'string' && value !== '';
    if (state.inlineRich) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.richText);
    }
    if (state.formulaTooLong) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.formulaTooLong);
    } else if (state.formulaAttrs?.t === 'dataTable') {
        // An Excel what-if data table: `<f t="dataTable" ref r1 .../>` has no text, and the cells keep
        // only their cached values. The definition is lost, so the grid recalculates nothing.
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.formulaDataTable);
    } else if (state.formulaAttrs !== null) {
        const text = _class_private_method_get(this, _readFormula, readFormula).call(this, state, state.formulaAttrs);
        if (text !== null && text !== '') {
            formula = value === null ? {
                text
            } : {
                text,
                result: value
            };
            if (isError) {
                formula.resultIsError = true;
            }
            if (state.formulaAttrs.t === 'array' && state.formulaAttrs.ref !== undefined && (0, _cellRef.parseRangeRef)(state.formulaAttrs.ref)) {
                formula.array = {
                    ref: state.formulaAttrs.ref,
                    dynamic: state.dynamic
                };
            }
            value = null;
        }
    }
    // An Excel 365 "Place in Cell" picture is an error cell carrying value metadata, with the picture
    // in `xl/richData`: the cached `#VALUE!` is kept, the picture is lost, and it has no drawing part
    // to report it through. `vm` alone is not enough (OLAP cube cells carry it too), and neither is
    // `t="e"` with it: Excel Online stores `#SPILL!` and `#CALC!` of a formula the same way, as a rich
    // error. `read.ts` tells them apart through `xl/richData` (`richValueCells`); where it cannot, a
    // cell with no formula, or one whose formula calls `IMAGE`, is taken for a picture. The call is
    // read after a shared formula's follower got its translated text (`<f t="shared" si="0"/>` has
    // none of its own).
    const pictureIfUnresolved = state.valueMetadataError && (state.formulaAttrs === null || callsImageFunction(formula?.text ?? state.formulaText));
    // The `vm` handed to `read.ts`, or `null` when the cell is judged here.
    const deferredVm = _class_private_field_get(this, _ctx).richValueCells !== undefined && isError ? state.valueMetadata : null;
    if (pictureIfUnresolved && deferredVm === null) {
        _class_private_field_get(this, _ctx).dropped.record(_capabilities.DROPPED_FEATURES.images);
    }
    const hasNoFormat = xf.numFmt === null && xf.style === null && xf.locked === null;
    if (value === null && formula === null) {
        // A BARE `<c>` (no `<v>`, no `<is>`, no `<f>`, no formatting of its own) does not widen the
        // sheet. A cell whose value was there but decoded to nothing (an impossible date, an index past
        // the shared strings, a non-finite `<v>`) keeps its slot, as before.
        const isBare = rawText === null && state.formulaAttrs === null && (state.styleIndex === 0 || hasNoFormat);
        if (isBare) {
            _class_private_method_get(this, _finishEmptyCell, finishEmptyCell).call(this, state);
            return;
        }
        if (hasNoFormat) {
            _class_private_method_get(this, _cellAt, cellAt).call(this, state.row, state.col);
            _class_private_field_get(this, _rows)[state.row][state.col] = null;
            return;
        }
    }
    const target = _class_private_method_get(this, _cellAt, cellAt).call(this, state.row, state.col);
    target.value = value;
    target.formula = formula;
    if (isError && formula === null) {
        target.valueIsError = true;
    }
    if (deferredVm !== null) {
        _class_private_field_get(this, _ctx).richValueCells?.push({
            cell: target,
            vm: deferredVm,
            pictureIfUnresolved
        });
    }
    target.numFmt = xf.numFmt;
    target.style = xf.style;
    target.locked = xf.locked;
}
function finishEmptyCell(state) {
    if (_class_private_method_get(this, _isInArrayRange, isInArrayRange).call(this, state.row, state.col)) {
        _class_private_method_get(this, _reserveSlot, reserveSlot).call(this, state.row, state.col);
    } else {
        _class_private_method_get(this, _ensureRow, ensureRow).call(this, state.row);
    }
}
function materializeMerges() {
    // Every merge grows the sheet to its own extent, as ExcelJS does, whatever `<dimension>`
    // declares. The dimension used to clamp it on the premise that every producer includes its
    // merges there, which ClosedXML, Apache POI and LibreOffice files break: a title merged wider
    // than the data, or a merge below the last `<row>` (Google Sheets writes neither a `<row>` for
    // an empty row nor a `<dimension>`), lost its width or its rows with nothing reported. A merge
    // is within the sheet caps by construction (`parseRangeRef` bounds it), and the span charge
    // below plus `#finalize`'s rectangle check bound a hostile one.
    _class_private_field_get(this, _sheet).merges.forEach((merge)=>{
        const lastRow = merge.row + merge.rowspan;
        const lastCol = merge.col + merge.colspan;
        // The third span kind, and the one the budget originally missed. Like the column and
        // validation spans it is measured before it is walked: `<mergeCell ref="A1:XFD1048576"/>` is
        // 32 bytes and would otherwise cost a full sweep of the sheet every time it appears. The
        // padding below walks no further than this charge already paid for.
        _class_private_method_get(this, _chargeSpan, chargeSpan).call(this, (lastRow - merge.row) * (lastCol - merge.col));
        // `#finalize` re-checks the rectangle with the grown width and row count, so a whole-sheet
        // merge is still refused rather than silently growing the sheet.
        _class_private_field_set(this, _width, Math.max(_class_private_field_get(this, _width), lastCol));
        _class_private_method_get(this, _ensureRow, ensureRow).call(this, lastRow - 1);
        _class_private_method_get(this, _padMergeMembers, padMergeMembers).call(this, merge.row, merge.col, lastRow, lastCol);
    });
}
function padMergeMembers(startRow, startCol, lastRow, lastCol) {
    for(let r = startRow; r < lastRow; r++){
        const row = _class_private_field_get(this, _rows)[r];
        while(row.length < lastCol){
            row.push(null);
        }
        for(let c = startCol; c < lastCol; c++){
            const member = row[c];
            if ((r !== startRow || c !== startCol) && member !== null) {
                row[c] = (0, _model.createCoveredCellSnapshot)(member.style, member.locked);
            }
        }
    }
}
function applyComments() {
    _class_private_field_get(this, _ctx).comments.forEach((text, ref)=>{
        const decoded = decodeAddress(ref);
        if (decoded) {
            _class_private_method_get(this, _cellAt, cellAt).call(this, decoded.row, decoded.col).comment = text;
        }
    });
}
function applyValidations() {
    _class_private_field_get(this, _pendingValidations).forEach(({ sqref, formulae, allowBlank })=>{
        // One object per `<dataValidation>`, shared by every cell it covers: nothing downstream
        // mutates a cell's validation, and a whole-column range no longer allocates one per cell.
        const validation = {
            type: 'list',
            formulae,
            allowBlank
        };
        const shared = {
            cell: null
        };
        (0, _cellRef.parseMultiRangeRef)(sqref).forEach((range)=>{
            _class_private_method_get(this, _applyValidationRange, applyValidationRange).call(this, range, validation, shared);
        });
    });
}
function applyValidationRange(range, validation, shared) {
    const lastRow = Math.min(range.endRow, _class_private_field_get(this, _rows).length);
    const lastCol = Math.min(range.endCol, Math.max(_class_private_field_get(this, _width), 1));
    if (lastRow < range.startRow || lastCol < range.startCol) {
        return;
    }
    _class_private_method_get(this, _chargeSpan, chargeSpan).call(this, (lastRow - range.startRow + 1) * (lastCol - range.startCol + 1));
    for(let r = range.startRow; r <= lastRow; r++){
        for(let c = range.startCol; c <= lastCol; c++){
            _class_private_method_get(this, _validateSlot, validateSlot).call(this, r - 1, c - 1, validation, shared);
        }
    }
}
function validateSlot(rowIndex, colIndex, validation, shared) {
    const row = _class_private_method_get(this, _reserveSlot, reserveSlot).call(this, rowIndex, colIndex);
    const existing = row[colIndex];
    if (existing !== null && !_class_private_field_get(this, _validationOnlyCells).has(existing)) {
        existing.validation = validation;
        return;
    }
    if (shared.cell === null) {
        shared.cell = (0, _model.createCellSnapshot)();
        shared.cell.validation = validation;
        _class_private_field_get(this, _validationOnlyCells).add(shared.cell);
    }
    row[colIndex] = shared.cell;
}
function finalize() {
    const sheet = _class_private_field_get(this, _sheet);
    const layoutColCount = Math.max(_class_private_field_get(this, _width), _class_private_field_get(this, _layoutColCount));
    assertSheetRectangle(_class_private_field_get(this, _ctx).name, _class_private_field_get(this, _rows).length, _class_private_field_get(this, _width), layoutColCount);
    _class_private_method_get(this, _settleWorkbookCharge, settleWorkbookCharge).call(this, sheetBudgetUnits(_class_private_field_get(this, _rows).length, _class_private_field_get(this, _width), layoutColCount));
    // Padding: a row that carries a cell is padded to the sheet width; a row that never got one stays [].
    _class_private_field_get(this, _rows).forEach((row)=>{
        if (row.length > 0) {
            while(row.length < _class_private_field_get(this, _width)){
                row.push(null);
            }
        }
    });
    while(sheet.rowHeights.length < _class_private_field_get(this, _rows).length){
        sheet.rowHeights.push(null);
    }
    sheet.rowHeights.length = _class_private_field_get(this, _rows).length;
    const finalLayoutColumns = Math.max(_class_private_field_get(this, _width), _class_private_field_get(this, _layoutColCount));
    while(sheet.colWidths.length < finalLayoutColumns){
        sheet.colWidths.push(null);
    }
    sheet.hiddenRows = Array.from(_class_private_field_get(this, _hiddenRowSet)).sort((a, b)=>a - b);
    sheet.hiddenCols = Array.from(_class_private_field_get(this, _hiddenColSet)).sort((a, b)=>a - b);
}
function parseWorksheet(xml, ctx) {
    return new WorksheetParser(ctx).parse(xml);
}
