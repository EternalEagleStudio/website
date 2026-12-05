/**
 * Whether a character can continue a name token (a function name, a defined name, a reference).
 *
 * @param {string} char The character.
 * @returns {boolean}
 */
export declare function isNameChar(char: string): boolean;
/**
 * Returns the index just past a quoted run that starts at `start` - a double-quoted string or a
 * single-quoted sheet name, where a doubled quote escapes one inside. An unterminated run ends the
 * formula.
 *
 * @param {string} formula The formula.
 * @param {number} start The index of the opening quote.
 * @returns {number}
 */
export declare function skipQuoted(formula: string, start: number): number;
/**
 * Removes the `_xlfn.`, `_xlws.` and `_xlpm.` prefixes Excel stores in a formula, so the formula
 * reads the way the formula bar shows it (`_xlfn.STDEV.S(A1:A3)` becomes `STDEV.S(A1:A3)`). Text
 * inside a string literal or a quoted sheet name is left alone.
 *
 * @param {string} formula The stored formula, without the leading `=`.
 * @returns {string}
 */
export declare function stripFunctionPrefixes(formula: string): string;
/**
 * Adds the prefix Excel expects in a stored formula in front of every function added after
 * Excel 2007 (`IFS(` becomes `_xlfn.IFS(`, `SORT(` becomes `_xlfn._xlws.SORT(`), and in front of
 * every parameter name of a `LET` or `LAMBDA` call (`_xlpm.x`). A name is prefixed as a function
 * only when a `(` follows it, so a defined name that happens to match is left alone, and a name that
 * already carries a prefix is kept as it is.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @returns {string}
 */
export declare function addFunctionPrefixes(formula: string): string;
