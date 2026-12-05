/**
 * A sheet name a formula names in a cell or range reference (`Prices!A1`, `'Q1 Data'!A1:B2`).
 */
export interface SheetReference {
    /**
     * The sheet name, unquoted, with a doubled `'` read as one.
     */
    name: string;
    /**
     * Whether the formula writes the name in quotes.
     */
    quoted: boolean;
}
/**
 * Rewrites the sheet names a formula references. `rewrite` gets each sheet name that stands in front of a
 * `!` outside a string literal and outside an error literal, and returns the text to put in its place (quotes included), or `null` to
 * keep it. Everything else is kept as written, so a formula with nothing to rewrite comes back as the same
 * string.
 *
 * @param {string} formula The formula text, starting with `=`.
 * @param {Function} rewrite Maps a sheet reference to its new text, or to `null`.
 * @returns {string}
 */
export declare function rewriteSheetReferences(formula: string, rewrite: (reference: SheetReference) => string | null): string;
/**
 * Tells whether a sheet name is made only of the characters a name written without quotes can hold, so a
 * formula reads it as one name. A name such as `Sales-EU` is not: `=Sales-EU!A1` is the subtraction of
 * `Sales` and `EU!A1`, which an engine parses without complaint, so asking the engine alone whether it reads
 * the name unquoted answers yes for the wrong reason.
 *
 * @param {string} name The sheet name.
 * @returns {boolean}
 */
export declare function isUnquotedSheetName(name: string): boolean;
/**
 * Tells whether a formula engine reads a sheet name written without quotes. The engine is asked only
 * about a name made of name characters (`isUnquotedSheetName()`): it parses `=Sales-EU!A1` as a
 * subtraction, so it would answer yes for a name that needs quotes. With no engine, the name is
 * taken as readable.
 *
 * @param {object} engine The formula engine, which may be missing.
 * @param {string} name The sheet name.
 * @returns {boolean}
 */
export declare function canReadSheetNameUnquoted(engine: {
    validateFormula?(formula: string): boolean;
} | null | undefined, name: string): boolean;
/**
 * Writes a sheet name as a formula references it: as it is, or in quotes with every `'` doubled.
 *
 * @param {string} name The sheet name.
 * @param {boolean} quoted Whether to quote it.
 * @returns {string}
 */
export declare function formatSheetName(name: string, quoted: boolean): string;
/**
 * Quotes every sheet name a formula references without quotes that the formula engine cannot read
 * without them. HyperFormula writes such a name (one that starts with a digit, as `2026` or `1Q`) without
 * quotes when it hands out formula text, and then fails to parse that text, so the text is checked before
 * it reaches a cell, an editor, the host's data, or the engine again. A formula with no sheet reference
 * comes back as the same string without being scanned.
 *
 * @param {string} formula The formula text, starting with `=`.
 * @param {Function} canReadUnquoted Tells whether the engine reads a sheet name without quotes.
 * @returns {string}
 */
export declare function quoteUnreadableSheetNames(formula: string, canReadUnquoted: (name: string) => boolean): string;
