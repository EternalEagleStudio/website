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
    get ArrayRangeClaims () {
        return ArrayRangeClaims;
    },
    get buildSummaryFormula () {
        return buildSummaryFormula;
    },
    get colIndexToLetter () {
        return _cellRef.colIndexToLetter;
    },
    get colLetterToIndex () {
        return _cellRef.colLetterToIndex;
    },
    get isFormulaValue () {
        return isFormulaValue;
    },
    get normalizeFormula () {
        return normalizeFormula;
    },
    get normalizeNamedExpression () {
        return normalizeNamedExpression;
    },
    get replaceSeparatorOutsideStrings () {
        return replaceSeparatorOutsideStrings;
    },
    get toDotDecimalSeparator () {
        return toDotDecimalSeparator;
    },
    get toFormulaLiteral () {
        return toFormulaLiteral;
    },
    get toOoxmlErrorCode () {
        return toOoxmlErrorCode;
    }
});
const _cellRef = require("../../../../utils/xlsxEngine/cellRef");
const _formulaRefs = require("../../../../utils/xlsxEngine/formulaRefs");
const _functionPrefixes = require("../../../../utils/xlsxEngine/functionPrefixes");
const _escapes = require("../../../../utils/xlsxEngine/adapters/native/xml/escapes");
const _dynamicArrays = require("../../../../utils/xlsxEngine/dynamicArrays");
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
/**
 * Maps ColumnSummary type names to their Excel function equivalents.
 *
 * `custom` is intentionally omitted: a `customFunction` is arbitrary JavaScript
 * and has no generic Excel formula equivalent.  When `exportFormulas` is `true`,
 * cells with a `custom` summary type fall back to their pre-calculated static value.
 */ const SUMMARY_TYPE_TO_EXCEL_FN = {
    sum: 'SUM',
    min: 'MIN',
    max: 'MAX',
    count: 'COUNT',
    average: 'AVERAGE'
};
function isFormulaValue(value) {
    return typeof value === 'string' && value.startsWith('=');
}
function buildSummaryFormula(summary, dataRowOffset, dataColOffset) {
    const excelFn = SUMMARY_TYPE_TO_EXCEL_FN[summary.type];
    if (!excelFn || summary.includesSummaryResults === true) {
        return null;
    }
    const colLetter = (0, _cellRef.colIndexToLetter)(summary.sourceCol + dataColOffset);
    const rangeRefs = summary.sourceRanges.map(([start, end])=>{
        const startExcelRow = start + dataRowOffset;
        const endExcelRow = end + dataRowOffset;
        return startExcelRow === endExcelRow ? `${colLetter}${startExcelRow}` : `${colLetter}${startExcelRow}:${colLetter}${endExcelRow}`;
    });
    return {
        formula: `${excelFn}(${rangeRefs.join(',')})`
    };
}
function replaceSeparatorOutsideStrings(str, from, to) {
    let result = '';
    let inString = false;
    let stringChar = '';
    let arrayDepth = 0;
    for(let i = 0; i < str.length; i++){
        const ch = str[i];
        if (inString) {
            result += ch;
            if (ch === stringChar) {
                if (str[i + 1] === stringChar) {
                    // Escaped quote (e.g. "" inside a double-quoted string) — consume
                    // both characters and remain in string mode.
                    result += str[i + 1];
                    i += 1;
                } else {
                    inString = false;
                }
            }
        } else if (ch === '"' || ch === '\'') {
            inString = true;
            stringChar = ch;
            result += ch;
        } else if (ch === '{' || ch === '}' && arrayDepth > 0) {
            arrayDepth += ch === '{' ? 1 : -1;
            result += ch;
        } else if (arrayDepth === 0 && str.startsWith(from, i)) {
            result += to;
            i += from.length - 1;
        } else {
            result += ch;
        }
    }
    return result;
}
/**
 * Whether a character is an ASCII digit.
 *
 * @param {string|undefined} char The character.
 * @returns {boolean}
 */ function isDigit(char) {
    return char !== undefined && char >= '0' && char <= '9';
}
function toDotDecimalSeparator(formula, decimalSeparator) {
    if (!decimalSeparator || decimalSeparator === '.' || !formula.includes(decimalSeparator)) {
        return formula;
    }
    let result = '';
    let index = 0;
    while(index < formula.length){
        const char = formula[index];
        const previous = formula[index - 1];
        const startsToken = previous === undefined || previous !== '$' && !(0, _functionPrefixes.isNameChar)(previous);
        if (char === '"' || char === '\'') {
            const end = (0, _functionPrefixes.skipQuoted)(formula, index);
            result += formula.slice(index, end);
            index = end;
        } else if (startsToken && (isDigit(char) || char === decimalSeparator && isDigit(formula[index + 1]))) {
            let end = index;
            while(isDigit(formula[end])){
                end += 1;
            }
            result += formula.slice(index, end);
            if (formula[end] === decimalSeparator) {
                result += '.';
                end += 1;
            }
            index = end;
        } else if ((0, _functionPrefixes.isNameChar)(char)) {
            let end = index + 1;
            while(end < formula.length && (0, _functionPrefixes.isNameChar)(formula[end])){
                end += 1;
            }
            result += formula.slice(index, end);
            index = end;
        } else {
            result += char;
            index += 1;
        }
    }
    return result;
}
/**
 * The values of each `Set` `countBelow` was asked about, sorted, with the set's size when they were
 * read: a set changed since is read again.
 */ const sortedSets = new WeakMap();
/**
 * Counts how many values in a `Set` are strictly less than `threshold`. The set is sorted once and
 * then searched, so each call costs O(log n): with a `range` the set holds every engine row outside
 * it, and walking it for every reference corner of every name was quadratic on a large grid.
 *
 * @private
 * @param {Set<number>} set Set of numbers.
 * @param {number} threshold Upper bound (exclusive).
 * @returns {number}
 */ function countBelow(set, threshold) {
    let sorted = sortedSets.get(set);
    if (sorted === undefined || sorted.size !== set.size) {
        sorted = {
            size: set.size,
            values: Array.from(set).sort((a, b)=>a - b)
        };
        sortedSets.set(set, sorted);
    }
    const { values } = sorted;
    let low = 0;
    let high = values.length;
    while(low < high){
        const middle = Math.floor((low + high) / 2);
        if (values[middle] < threshold) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    return low;
}
function normalizeFormula(formulaStr, separator, rowOffset, colOffset, excludedHiddenRows, excludedHiddenCols, decimalSeparator = '.') {
    let formula = toDotDecimalSeparator(formulaStr.startsWith('=') ? formulaStr.slice(1) : formulaStr, decimalSeparator);
    const hasRowExclusions = (excludedHiddenRows?.size ?? 0) > 0;
    const hasColExclusions = (excludedHiddenCols?.size ?? 0) > 0;
    if (rowOffset !== 0 || colOffset !== 0 || hasRowExclusions || hasColExclusions) {
        // `mapFormulaReferences` owns the walk (string literals and qualified references are copied
        // through untouched - the header band is prepended to this sheet only); this mapper owns the
        // arithmetic. Unlike the import
        // direction, the offset applies to ABSOLUTE components too: the whole data block moves to a new
        // origin in the sheet, which is a translation of the coordinate space rather than a copy, so a
        // `$A$1` pinned to a grid cell has to follow it. The mapper never rejects a reference, so the
        // result is never `null`.
        formula = (0, _formulaRefs.mapFormulaReferences)(formula, ({ row, col })=>{
            // An open axis (`null`, from a whole-column or whole-row span) stays open.
            const hiddenColsBefore = col !== null && hasColExclusions && excludedHiddenCols ? countBelow(excludedHiddenCols, col - 1) : 0;
            const hiddenRowsBefore = row !== null && hasRowExclusions && excludedHiddenRows ? countBelow(excludedHiddenRows, row - 1) : 0;
            return {
                row: row === null ? null : row + rowOffset - hiddenRowsBefore,
                col: col === null ? null : col + colOffset - hiddenColsBefore
            };
        }) ?? formula;
    }
    if (separator && separator !== ',') {
        formula = replaceSeparatorOutsideStrings(formula, separator, ',');
    }
    return formula;
}
/**
 * Builds the reference map of one exported engine sheet: the shift `normalizeFormula` applies to
 * its cell formulas, refusing a reference that names a left-out row or column itself.
 */ function exportedSheetMap(sheet) {
    const { rowOffset, colOffset, excludedRows, excludedCols } = sheet;
    return ({ row, col })=>{
        if (row !== null && excludedRows?.has(row - 1) || col !== null && excludedCols?.has(col - 1)) {
            return null;
        }
        return {
            row: row === null ? null : row + rowOffset - (excludedRows ? countBelow(excludedRows, row - 1) : 0),
            col: col === null ? null : col + colOffset - (excludedCols ? countBelow(excludedCols, col - 1) : 0)
        };
    };
}
function normalizeNamedExpression(formula, separator, sheets, decimalSeparator = '.') {
    const text = formula.startsWith('=') ? formula.slice(1) : formula;
    if (/#ERROR!/i.test(text.replace(/"(?:[^"]|"")*"/g, '""'))) {
        return null;
    }
    const definition = toDotDecimalSeparator((0, _dynamicArrays.stripArrayFormulaCalls)(text), decimalSeparator);
    let unknownSheet = false;
    const mapped = (0, _formulaRefs.mapFormulaReferences)(definition, ()=>null, {
        requalify: (sheetName)=>{
            const sheet = sheets.get(sheetName.toLowerCase());
            if (!sheet) {
                unknownSheet = true;
                return null;
            }
            return {
                sheetName: sheet.exportedName,
                map: exportedSheetMap(sheet)
            };
        }
    });
    if (mapped === null || unknownSheet) {
        return null;
    }
    return separator && separator !== ',' ? replaceSeparatorOutsideStrings(mapped, separator, ',') : mapped;
}
/**
 * HyperFormula's error types (`DetailedCellError#type`) that have an OOXML error code. The rest have
 * none: `CYCLE` (Excel reports a circular reference as a warning and shows `0`), `ERROR` (a formula
 * HyperFormula could not parse) and `LIC`. `SPILL` is left out too: `#SPILL!` is not one of the
 * seven codes ECMA-376 lists, and Apache POI's `FormulaError` refuses it in a `t="e"` cell. Those
 * results keep being cached as the text the grid shows.
 */ const HF_ERROR_TYPE_TO_OOXML_CODE = new Map([
    [
        'DIV_BY_ZERO',
        '#DIV/0!'
    ],
    [
        'NA',
        '#N/A'
    ],
    [
        'NAME',
        '#NAME?'
    ],
    [
        'NUM',
        '#NUM!'
    ],
    [
        'REF',
        '#REF!'
    ],
    [
        'VALUE',
        '#VALUE!'
    ]
]);
function toOoxmlErrorCode(cellValue) {
    if (typeof cellValue !== 'object' || cellValue === null) {
        return null;
    }
    const { type } = cellValue;
    return typeof type === 'string' ? HF_ERROR_TYPE_TO_OOXML_CODE.get(type) ?? null : null;
}
/**
 * The longest string literal Excel accepts in a formula, in characters.
 */ const MAX_FORMULA_STRING_LITERAL_LENGTH = 255;
/**
 * Whether a string literal would change on its way through the file. The writer drops every
 * character an XML 1.0 file cannot hold (`ILLEGAL_XML_CHAR`, the native writer's own set), and a
 * carriage return is written raw, so the reader's end-of-line handling turns it into a line feed
 * (`"a\rb"` read back as `"a\nb"`). A tab and a line feed survive. A lone surrogate is not a
 * character at all: `TextEncoder` writes U+FFFD in its place.
 */ function changesInFile(text) {
    return text.includes('\r') || _escapes.ILLEGAL_XML_CHAR.test(text) || !text.isWellFormed();
}
function toFormulaLiteral(value) {
    if (typeof value === 'number') {
        return Number.isFinite(value) ? String(value) : null;
    }
    if (typeof value === 'string') {
        // Excel refuses a string literal longer than 255 characters in a formula.
        if (value.length > MAX_FORMULA_STRING_LITERAL_LENGTH || changesInFile(value)) {
            return null;
        }
        return `"${value.replaceAll('"', '""')}"`;
    }
    if (typeof value === 'boolean') {
        return value ? 'TRUE()' : 'FALSE()';
    }
    return toOoxmlErrorCode(value);
}
/**
 * The widest column index plus one, so `row * CLAIM_ROW_STRIDE + col` keys a cell uniquely.
 */ const CLAIM_ROW_STRIDE = 16385;
var /**
   * The cells the multi-cell claims cover, keyed `row * CLAIM_ROW_STRIDE + col`.
   */ _cells = /*#__PURE__*/ new WeakMap(), /**
   * The cells the sheet's merges cover, keyed like `#cells`.
   */ _merged = /*#__PURE__*/ new WeakMap();
class ArrayRangeClaims {
    /**
   * Claims the range of an array formula, or answers `false` when it overlaps a range claimed
   * earlier or a merged cell. Ranges must be claimed in row-major order of their top-left corner.
   *
   * @param {object} range The range to claim.
   * @param {boolean} [dynamic=true] Whether the array is a dynamic one, which may sit on a merged
   *   cell when it is one cell.
   * @returns {boolean}
   */ claim(range, dynamic = true) {
        const { top, left, bottom, right } = range;
        const firstRow = top * CLAIM_ROW_STRIDE;
        for(let col = left; col <= right; col++){
            if (_class_private_field_get(this, _cells).has(firstRow + col)) {
                return false;
            }
        }
        if (top === bottom && left === right) {
            return dynamic || !_class_private_field_get(this, _merged).has(firstRow + left);
        }
        const keys = [];
        for(let row = top; row <= bottom; row++){
            for(let col = left; col <= right; col++){
                const key = row * CLAIM_ROW_STRIDE + col;
                if (_class_private_field_get(this, _merged).has(key)) {
                    return false;
                }
                keys.push(key);
            }
        }
        keys.forEach((key)=>_class_private_field_get(this, _cells).add(key));
        return true;
    }
    /**
   * @param {SheetRange[]} [merges] The sheet's merged ranges, 1-based like the claims.
   */ constructor(merges = []){
        _class_private_field_init(this, _cells, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _merged, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _cells, new Set());
        _class_private_field_set(this, _merged, new Set());
        merges.forEach(({ top, left, bottom, right })=>{
            for(let row = top; row <= bottom; row++){
                for(let col = left; col <= right; col++){
                    _class_private_field_get(this, _merged).add(row * CLAIM_ROW_STRIDE + col);
                }
            }
        });
    }
}
