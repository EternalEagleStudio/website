/**
 * The functions Excel 365 evaluates as dynamic arrays, so a cell that calls one is written with
 * the dynamic-array flag. Upper case, without the `_xlfn.` prefix.
 */
export declare const EXCEL_DYNAMIC_ARRAY_FUNCTIONS: ReadonlySet<string>;
/**
 * Whether a formula calls a function of {@link EXCEL_DYNAMIC_ARRAY_FUNCTIONS}: a name token in the
 * set, with or without the `_xlfn.` prefix, directly followed by `(`. Quoted runs (string literals
 * and sheet names) are skipped.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @returns {boolean}
 */
export declare function callsDynamicArrayFunction(formula: string): boolean;
/**
 * The functions that can return an array, so Excel 365 saves a formula that is one whole call to
 * one of them as a one-cell dynamic array (`cm="1"`), whatever size the result has. Upper case,
 * without the `_xlfn.` and `_xlws.` prefixes. Taken from files Excel Online saved: `SEQUENCE(1)`,
 * `INDIRECT("A1")` and `LET(x,1,x)` are flagged, `INDEX(A1:A3,2)`, `OFFSET(A1,1,0)` and
 * `SUM(SEQUENCE(3))` are not.
 */
export declare const ARRAY_RETURNING_FUNCTIONS: ReadonlySet<string>;
/**
 * Whether a formula is, apart from surrounding whitespace and grouping parentheses, one whole call
 * to a function of {@link ARRAY_RETURNING_FUNCTIONS}, with or without the `_xlfn.` and `_xlws.`
 * prefixes (`SEQUENCE(1)`, `((_xlfn.SEQUENCE(1)))`). A call nested in another function
 * (`SUM(SEQUENCE(3))`) or used as an operand (`SEQUENCE(1)+1`) does not count. Excel 365 saves a
 * formula this finds as a one-cell dynamic array; written plain, Excel opens it with the
 * implicit-intersection `@` (`=@SEQUENCE(1)`). Quoted runs are skipped.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @returns {boolean}
 */
export declare function isWholeArrayFunctionCall(formula: string): boolean;
/**
 * Whether a formula applies an operator to a multi-cell range: a range (`A1:A3`, `A:A`, `1:1`,
 * sheet-qualified or not, with two different corners) with an operator of {@link OPERATOR_CHARS}
 * right before or right after it, or a postfix `%` after it, at any parenthesis depth
 * (`SUM(A1:A3*B1:B3)`, `-A1:A3`, `SUM(A1:A3%)`). Grouping parentheses around the range are
 * stepped over (`SUM((A1:A3)*2)`); the parentheses of a function call are not. Under
 * HyperFormula's `useArrayArithmetic` such a formula computes over every cell of the range, while
 * Excel 365 opens a plain formula with an implicit-intersection `@` in front of the range, so the
 * cell is written as a one-cell dynamic array, as Excel saves it.
 *
 * Only the operator next to a range counts. A function that takes a range where it expects one
 * value (`SUM(ABS(A1:A3))`) has the same problem, and is not found: that needs per-function
 * knowledge. A defined name counts as a range only when `isRangeName` says it is one
 * (`SUM(Sales*2)` with `Sales` over `Data!$A$1:$A$6`): the formula alone does not tell its size.
 * String literals are skipped.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @param {Function} [isRangeName] Whether a word of the formula is a defined name over a multi-cell
 *   range.
 * @returns {boolean}
 */
export declare function appliesOperatorToRange(formula: string, isRangeName?: (word: string) => boolean): boolean;
/**
 * Whether a defined name's definition is one multi-cell range (`=Data!$A$1:$A$6`, `=Data!$B:$B`,
 * sheet-qualified or not): the shape {@link appliesOperatorToRange} counts as a range when the name is
 * an operand. Anything else (a constant, a single cell, a union, a formula) is not.
 *
 * @param {string} definition The definition, with or without the leading `=`.
 * @returns {boolean}
 */
export declare function isMultiCellRangeDefinition(definition: string): boolean;
/**
 * Strips every `ARRAYFORMULA(…)` call from a formula, nested ones and ones inside other calls
 * included, since Excel has no such function and opens a call left in the text as `#NAME?`. The
 * call's parentheses go too where the call is a whole expression (the whole formula or a whole
 * function argument, `SUM(ARRAYFORMULA(x))` gives `SUM(x)`), and stay where it is an operand
 * (`ARRAYFORMULA(x)*2` gives `(x)*2`), so the precedence holds. Quoted runs (string literals and
 * sheet names) are skipped. An empty or unclosed call is left as it is. A formula with no call is
 * returned unchanged, so a changed result means the formula held one.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @returns {string}
 */
export declare function stripArrayFormulaCalls(formula: string): string;
/**
 * Whether a formula holds an `ARRAYFORMULA(…)` call that is an operand (`ARRAYFORMULA(x)*2`,
 * `-ARRAYFORMULA(x)`), not a whole expression: the whole formula or a whole function argument, as
 * `stripArrayFormulaCalls` tells them apart. A call inside another `ARRAYFORMULA` call does not
 * count: the outer call evaluates it as an array.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @returns {boolean}
 */
export declare function callsArrayFormulaAsOperand(formula: string): boolean;
/**
 * Unwraps a formula that is one `ARRAYFORMULA(…)` call as a whole: `ARRAYFORMULA(x)` gives `x`.
 * Returns `null` when the formula is anything else, including `ARRAYFORMULA(a)+ARRAYFORMULA(b)`
 * and an empty `ARRAYFORMULA()`, which has no formula to write as an array.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @returns {string|null}
 */
export declare function unwrapArrayFormula(formula: string): string | null;
