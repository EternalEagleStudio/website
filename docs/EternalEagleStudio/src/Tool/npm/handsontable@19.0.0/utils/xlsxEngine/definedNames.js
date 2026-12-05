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
    get forEachNameUse () {
        return forEachNameUse;
    },
    get isReferenceWord () {
        return isReferenceWord;
    },
    get namesUsedIn () {
        return namesUsedIn;
    },
    get selectWritableDefinedNames () {
        return selectWritableDefinedNames;
    }
});
const _string = require("../../helpers/string");
const _cellRef = require("./cellRef");
const _functionPrefixes = require("./functionPrefixes");
/**
 * A name Excel accepts: a letter, underscore or backslash first, then letters, digits, dots,
 * underscores or backslashes. A letter is any Unicode letter (a German umlaut, a CJK character), as
 * in Excel; an ASCII-only class refused those names and left the cells over them as `#NAME?` in
 * Excel. HyperFormula accepts a narrower, Latin-only range of letters, a subset of this class. This
 * file stays 7-bit ASCII, so the class is written with `\p{L}`.
 */ const DEFINED_NAME_PATTERN = /^[\p{L}_\\][\p{L}\p{N}_.\\]{0,254}$/u;
/**
 * The R1C1 spellings Excel reads as references (`R`, `C`, `RC`, `R2C`, `RC3`, `R1C1`), which it
 * refuses as names.
 */ const R1C1_NAME_PATTERN = /^(?:[RC]|R\d*C\d*)$/i;
/**
 * Names a reader does not keep as written: `TRUE` and `FALSE` (LibreOffice renames them to `_TRUE`
 * and `_FALSE` on load) and the `_xlnm.` built-ins (`_xlnm.Print_Area`), which LibreOffice renames
 * when they are workbook-scoped and both readers of this layer skip on import.
 */ const RESERVED_NAME_PATTERN = /^(?:TRUE|FALSE|_xlnm\..*)$/i;
function selectWritableDefinedNames(definedNames, sheetNames) {
    const lowerSheetNames = sheetNames.map((sheetName)=>(0, _string.localeLowerCase)(sheetName));
    const entries = [];
    const seen = new Set();
    let skipped = false;
    definedNames.forEach(({ name, formula, sheetName, unsupported })=>{
        if (unsupported) {
            skipped = true;
            return;
        }
        const localSheetId = sheetName === null ? undefined : lowerSheetNames.indexOf((0, _string.localeLowerCase)(sheetName));
        const key = `${localSheetId ?? ''}\u0000${(0, _string.localeLowerCase)(name)}`;
        if (!DEFINED_NAME_PATTERN.test(name) || (0, _cellRef.parseCellRef)(name) !== null || R1C1_NAME_PATTERN.test(name) || RESERVED_NAME_PATTERN.test(name) || localSheetId === -1 || formula.trim() === '' || seen.has(key)) {
            skipped = true;
        } else {
            seen.add(key);
            entries.push({
                name,
                formula,
                sheetName,
                localSheetId
            });
        }
    });
    return {
        entries,
        skipped
    };
}
/**
 * One to three column letters, the column part of a reference.
 */ const COLUMN_LETTERS_PATTERN = /^[A-Za-z]{1,3}$/;
/**
 * Whether the column letters read from `start`, one character at a time in `step` direction, form a
 * whole word: one to three letters with no name character past them. A `$` marking the column
 * absolute is skipped in both directions: the one at `start` reading forward (`A:$B`), and the one past
 * the letters reading backward (`$A:B`).
 *
 * @param {string} formula The formula.
 * @param {number} start The first character to read.
 * @param {number} step `1` to read forward, `-1` to read backward.
 * @returns {boolean}
 */ function isColumnLettersAt(formula, start, step) {
    let index = formula[start] === '$' ? start + step : start;
    let count = 0;
    while(count < 4 && index >= 0 && index < formula.length && /[A-Za-z]/.test(formula[index])){
        index += step;
        count += 1;
    }
    if (count === 0 || count > 3) {
        return false;
    }
    if (step === -1) {
        // Read backward, a `$` before the letters makes the column absolute (`$A:B`); the word ends past it.
        const past = formula[index] === '$' ? formula[index - 1] : formula[index];
        return past === undefined || !(0, _functionPrefixes.isNameChar)(past);
    }
    const past = formula[index];
    return past === undefined || !(0, _functionPrefixes.isNameChar)(past) && past !== '(';
}
function isReferenceWord(formula, start, end) {
    if (formula[start - 1] === '$' || formula[end] === '$') {
        return true;
    }
    if (!COLUMN_LETTERS_PATTERN.test(formula.slice(start, end))) {
        return false;
    }
    return formula[end] === ':' && isColumnLettersAt(formula, end + 1, 1) || formula[start - 1] === ':' && isColumnLettersAt(formula, start - 2, -1);
}
function namesUsedIn(formula) {
    const names = new Set();
    forEachNameUse(formula, (word)=>{
        names.add((0, _string.localeLowerCase)(word));
    });
    return names;
}
function forEachNameUse(formula, visit) {
    let index = 0;
    while(index < formula.length){
        const char = formula[index];
        if (char === '"' || char === '\'') {
            index = (0, _functionPrefixes.skipQuoted)(formula, index);
        } else if (char === '[') {
            let depth = 0;
            do {
                if (formula[index] === '[') {
                    depth += 1;
                } else if (formula[index] === ']') {
                    depth -= 1;
                }
                index += 1;
            }while (depth > 0 && index < formula.length)
        } else if ((0, _functionPrefixes.isNameChar)(char)) {
            let end = index + 1;
            while(end < formula.length && (0, _functionPrefixes.isNameChar)(formula[end])){
                end += 1;
            }
            if (formula[end] !== '(' && formula[end] !== '!' && !isReferenceWord(formula, index, end) && visit(formula.slice(index, end), index, end) === true) {
                return true;
            }
            index = end;
        } else {
            index += 1;
        }
    }
    return false;
}
