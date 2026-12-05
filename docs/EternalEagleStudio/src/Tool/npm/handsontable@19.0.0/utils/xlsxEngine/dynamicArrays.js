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
    get ARRAY_RETURNING_FUNCTIONS () {
        return ARRAY_RETURNING_FUNCTIONS;
    },
    get EXCEL_DYNAMIC_ARRAY_FUNCTIONS () {
        return EXCEL_DYNAMIC_ARRAY_FUNCTIONS;
    },
    get appliesOperatorToRange () {
        return appliesOperatorToRange;
    },
    get callsArrayFormulaAsOperand () {
        return callsArrayFormulaAsOperand;
    },
    get callsDynamicArrayFunction () {
        return callsDynamicArrayFunction;
    },
    get isMultiCellRangeDefinition () {
        return isMultiCellRangeDefinition;
    },
    get isWholeArrayFunctionCall () {
        return isWholeArrayFunctionCall;
    },
    get stripArrayFormulaCalls () {
        return stripArrayFormulaCalls;
    },
    get unwrapArrayFormula () {
        return unwrapArrayFormula;
    }
});
const _cellRef = require("./cellRef");
const _definedNames = require("./definedNames");
const _formulaRefs = require("./formulaRefs");
const _functionPrefixes = require("./functionPrefixes");
const EXCEL_DYNAMIC_ARRAY_FUNCTIONS = new Set([
    'IFS',
    'SWITCH'
]);
const XLFN_PREFIX = '_xlfn.';
function callsDynamicArrayFunction(formula) {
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
            let name = formula.slice(index, end).toUpperCase();
            if (name.startsWith(XLFN_PREFIX.toUpperCase())) {
                name = name.slice(XLFN_PREFIX.length);
            }
            if (formula[end] === '(' && EXCEL_DYNAMIC_ARRAY_FUNCTIONS.has(name)) {
                return true;
            }
            index = end;
        } else {
            index += 1;
        }
    }
    return false;
}
const ARRAY_RETURNING_FUNCTIONS = new Set([
    'SEQUENCE',
    'FILTER',
    'TRANSPOSE',
    'MMULT',
    'ARRAY_CONSTRAIN',
    'SORT',
    'SORTBY',
    'UNIQUE',
    'RANDARRAY',
    'INDIRECT',
    'LET',
    'LAMBDA'
]);
/**
 * The `_xlfn.` and `_xlws.` prefixes in front of a function name, any number of them.
 */ const FUNCTION_PREFIXES = /^(?:_xl(?:fn|ws)\.)+/i;
function isWholeArrayFunctionCall(formula) {
    // Every `(` is matched in one pass, and the grouping layers are peeled by index: rescanning and
    // slicing the text once per layer made `=((((…SEQUENCE(1)…))))` quadratic in its depth.
    const closing = matchParentheses(formula);
    let first = skipWhitespace(formula, 0, 1);
    let last = skipWhitespace(formula, formula.length - 1, -1);
    while(first < last && formula[first] === '(' && closing[first] === last){
        first = skipWhitespace(formula, first + 1, 1);
        last = skipWhitespace(formula, last - 1, -1);
    }
    let end = first;
    while(end <= last && (0, _functionPrefixes.isNameChar)(formula[end])){
        end += 1;
    }
    if (end === first || formula[end] !== '(') {
        return false;
    }
    const name = formula.slice(first, end).replace(FUNCTION_PREFIXES, '').toUpperCase();
    return ARRAY_RETURNING_FUNCTIONS.has(name) && closing[end] === last;
}
/**
 * The position of the `)` that closes each `(` of a formula, by the position of the `(` (`-1` for
 * one the formula never closes, and for every other character), in one pass that skips quoted runs.
 *
 * @param {string} formula The formula.
 * @returns {Int32Array}
 */ function matchParentheses(formula) {
    const closing = new Int32Array(formula.length).fill(-1);
    const open = [];
    let index = 0;
    while(index < formula.length){
        const char = formula[index];
        if (char === '"' || char === '\'') {
            index = (0, _functionPrefixes.skipQuoted)(formula, index);
        } else {
            if (char === '(') {
                open.push(index);
            } else if (char === ')') {
                const opening = open.pop();
                if (opening !== undefined) {
                    closing[opening] = index;
                }
            }
            index += 1;
        }
    }
    return closing;
}
/**
 * The characters an operator Excel applies element by element is made of: `+ - * / ^ & = < >`
 * (`<>`, `<=` and `>=` included, and a unary `-`).
 */ const OPERATOR_CHARS = '+-*/^&=<>';
/**
 * Whether a character is whitespace the engine's lexer skips between tokens. HyperFormula reads
 * space, tab, line feed and carriage return by default, and any `\s` character under
 * `ignoreWhiteSpace: 'any'`, so every `\s` character is skipped.
 *
 * @param {string|undefined} char The character.
 * @returns {boolean}
 */ function isWhitespace(char) {
    return char !== undefined && /\s/.test(char);
}
/**
 * The position of the first non-whitespace character from a position, in the given direction.
 *
 * @param {string} formula The formula.
 * @param {number} index The position to start from.
 * @param {number} step `-1` to look left, `1` to look right.
 * @returns {number}
 */ function skipWhitespace(formula, index, step) {
    let position = index;
    while(isWhitespace(formula[position])){
        position += step;
    }
    return position;
}
/**
 * Whether an operator applies to the operand that spans `start` to `end` (exclusive). The next
 * non-whitespace character on the left must be one of {@link OPERATOR_CHARS}, or the one on the
 * right must be one of them or a postfix `%`. While the operand is wrapped in grouping
 * parentheses, `(A1:A3)`, the test steps out over each pair: a `(` counts as grouping when no name
 * character comes before it, as a `(` after a name opens a function call (`SUM(A1:A3)`), and a `)`
 * is skipped only together with a grouping `(` on the left.
 *
 * @param {string} formula The formula.
 * @param {number} start The position of the operand's first character.
 * @param {number} end The position after the operand's last character.
 * @returns {boolean}
 */ function isOperandOfOperator(formula, start, end) {
    let left = skipWhitespace(formula, start - 1, -1);
    let right = skipWhitespace(formula, end, 1);
    while(left >= -1){
        const leftChar = formula[left];
        const rightChar = formula[right];
        if (leftChar !== undefined && OPERATOR_CHARS.includes(leftChar) || rightChar !== undefined && (OPERATOR_CHARS.includes(rightChar) || rightChar === '%')) {
            return true;
        }
        const beforeLeft = formula[skipWhitespace(formula, left - 1, -1)];
        if (leftChar !== '(' || rightChar !== ')' || beforeLeft !== undefined && (0, _functionPrefixes.isNameChar)(beforeLeft)) {
            return false;
        }
        left = skipWhitespace(formula, left - 1, -1);
        right = skipWhitespace(formula, right + 1, 1);
    }
    return false;
}
/**
 * Whether a reference spans more than one cell: a range with two different corners (`A1:A3`), a
 * whole column (`A:A`) or a whole row (`1:1`), qualified or not. `A1:A1` is one cell.
 *
 * @param {string} reference The reference, without its sheet qualifier.
 * @returns {boolean}
 */ function isMultiCellRange(reference) {
    const range = reference.includes(':') ? (0, _cellRef.parseRangeRef)(reference) : null;
    return range !== null && (range.startRow !== range.endRow || range.startCol !== range.endCol);
}
/**
 * {@link REFERENCE_REGEX}'s own copy for `appliesOperatorToRange`, which resets its `lastIndex`
 * before each walk: the export calls it once per formula cell, and compiling a new copy each time
 * cost more than the walk itself.
 */ const OPERAND_REFERENCE_REGEX = new RegExp(_formulaRefs.REFERENCE_REGEX.source, _formulaRefs.REFERENCE_REGEX.flags);
function appliesOperatorToRange(formula, isRangeName) {
    const regex = OPERAND_REFERENCE_REGEX;
    regex.lastIndex = 0;
    let previous = null;
    let match = regex.exec(formula);
    while(match !== null){
        const groups = match.groups ?? {};
        const end = match.index + match[0].length;
        let start = match.index;
        let reference = null;
        if (groups.qualified !== undefined) {
            reference = groups.qualified;
        } else if (groups.colLetters !== undefined) {
            // An unqualified `A1:A3` matches as two cells joined by `:`.
            if (previous !== null && previous.end + 1 === start && formula[previous.end] === ':') {
                reference = `${previous.cell}:${match[0]}`;
                start = previous.end - previous.cell.length;
            }
        } else if (groups.literal === undefined) {
            reference = match[0];
        }
        if (reference !== null && isMultiCellRange(reference) && isOperandOfOperator(formula, start, end)) {
            return true;
        }
        previous = groups.colLetters !== undefined && reference === null ? {
            end,
            cell: match[0]
        } : null;
        match = regex.exec(formula);
    }
    return isRangeName !== undefined && (0, _definedNames.forEachNameUse)(formula, (word, start, end)=>isRangeName(word) && isOperandOfOperator(formula, start, end));
}
function isMultiCellRangeDefinition(definition) {
    const text = definition.trim().replace(/^=/, '').trim();
    let reference = text;
    if (text[0] === '\'') {
        // A quoted sheet name may hold a comma or a `!` of its own (`'Q1, 2024'!$A$1:$A$6`).
        const end = (0, _functionPrefixes.skipQuoted)(text, 0);
        if (text[end] !== '!') {
            return false;
        }
        reference = text.slice(end + 1);
    } else if (text.includes('!')) {
        reference = text.slice(text.indexOf('!') + 1);
    }
    // A comma after the qualifier joins the areas of a union, whose size the last area alone does not
    // tell.
    return !reference.includes(',') && isMultiCellRange(reference);
}
const ARRAYFORMULA_NAME = 'ARRAYFORMULA';
/**
 * The position of the `)` that closes the `(` at `open`, skipping quoted runs, or `-1` when the
 * formula ends first.
 *
 * @param {string} formula The formula.
 * @param {number} open The position of the `(`.
 * @returns {number}
 */ function findClosingParenthesis(formula, open) {
    let depth = 0;
    let index = open;
    while(index < formula.length){
        const char = formula[index];
        if (char === '"' || char === '\'') {
            index = (0, _functionPrefixes.skipQuoted)(formula, index);
        } else {
            if (char === '(') {
                depth += 1;
            } else if (char === ')') {
                depth -= 1;
                if (depth === 0) {
                    return index;
                }
            }
            index += 1;
        }
    }
    return -1;
}
function stripArrayFormulaCalls(formula) {
    return stripCalls(formula).text;
}
function callsArrayFormulaAsOperand(formula) {
    return stripCalls(formula).operand;
}
/**
 * The walk behind `stripArrayFormulaCalls` and `callsArrayFormulaAsOperand`.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @returns {{ text: string, operand: boolean }}
 */ function stripCalls(formula) {
    let output = '';
    let operand = false;
    let index = 0;
    while(index < formula.length){
        const char = formula[index];
        if (char === '"' || char === '\'') {
            const end = (0, _functionPrefixes.skipQuoted)(formula, index);
            output += formula.slice(index, end);
            index = end;
        } else if ((0, _functionPrefixes.isNameChar)(char)) {
            let end = index + 1;
            while(end < formula.length && (0, _functionPrefixes.isNameChar)(formula[end])){
                end += 1;
            }
            const isCall = formula[end] === '(' && formula.slice(index, end).toUpperCase() === ARRAYFORMULA_NAME;
            const close = isCall ? findClosingParenthesis(formula, end) : -1;
            const inner = close === -1 ? '' : formula.slice(end + 1, close);
            if (inner.trim() === '') {
                output += formula.slice(index, end);
                index = end;
            } else {
                const trimmedOutput = output.trimEnd();
                const before = trimmedOutput[trimmedOutput.length - 1];
                const after = formula.slice(close + 1).trimStart()[0];
                const isWholeExpression = (before === undefined || before === '(' || before === ',') && (after === undefined || after === ')' || after === ',');
                const stripped = stripCalls(inner);
                // A call inside another call is evaluated as an array anyway, operand or not.
                operand = operand || !isWholeExpression;
                output += isWholeExpression ? stripped.text : `(${stripped.text})`;
                index = close + 1;
            }
        } else {
            output += char;
            index += 1;
        }
    }
    return {
        text: output,
        operand
    };
}
const ARRAYFORMULA_OPENING = 'ARRAYFORMULA(';
function unwrapArrayFormula(formula) {
    if (formula.slice(0, ARRAYFORMULA_OPENING.length).toUpperCase() !== ARRAYFORMULA_OPENING) {
        return null;
    }
    let depth = 1;
    let index = ARRAYFORMULA_OPENING.length;
    while(index < formula.length){
        const char = formula[index];
        if (char === '"' || char === '\'') {
            index = (0, _functionPrefixes.skipQuoted)(formula, index);
        } else {
            if (char === '(') {
                depth += 1;
            } else if (char === ')') {
                depth -= 1;
                if (depth === 0) {
                    const inner = formula.slice(ARRAYFORMULA_OPENING.length, index);
                    return index === formula.length - 1 && inner.trim() !== '' ? inner : null;
                }
            }
            index += 1;
        }
    }
    return null;
}
