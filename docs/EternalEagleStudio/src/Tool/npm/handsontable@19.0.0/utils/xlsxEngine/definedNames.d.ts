import type { DefinedNameSnapshot } from './model';
/**
 * A defined name a writer will write, with the 0-based index of the sheet it is scoped to
 * (`undefined` for a workbook-scoped name).
 */
export interface WritableDefinedName {
    name: string;
    formula: string;
    sheetName: string | null;
    localSheetId: number | undefined;
}
/**
 * Picks the defined names both writers can write, so the two engines accept the same set. A name is
 * left out when a reader flagged it `unsupported`, is not a valid name, spells a cell reference or an R1C1 reference,
 * is `TRUE`, `FALSE` or an `_xlnm.` built-in, is scoped to a
 * sheet `sheetNames` does not hold, has an empty definition, or repeats an earlier name of the same
 * scope (names compare case-insensitively).
 *
 * @param {DefinedNameSnapshot[]} definedNames The names the snapshot holds.
 * @param {string[]} sheetNames The sheet names of the workbook being written.
 * @returns {{ entries: WritableDefinedName[], skipped: boolean }} The names to write, and whether any was left out.
 */
export declare function selectWritableDefinedNames(definedNames: DefinedNameSnapshot[], sheetNames: string[]): {
    entries: WritableDefinedName[];
    skipped: boolean;
};
/**
 * Whether the word `formula.slice(start, end)` is part of a cell reference rather than a name: it
 * touches a `$` (`$A$1`, `A$1`, `$A1`; a name never does), or it is column letters on one side of a `:`
 * whose other side is column letters too (`A:A`, `$B:$C`), a whole-column span. A word scan that misses
 * this reads the `A` of `$A$1` as a name, so a one-letter name claims every formula with such a
 * reference.
 *
 * @param {string} formula The formula.
 * @param {number} start The index of the word's first character.
 * @param {number} end The index right past the word.
 * @returns {boolean}
 */
export declare function isReferenceWord(formula: string, start: number, end: number): boolean;
/**
 * The words of a formula that can only be defined names, lower-cased: every run of name characters
 * outside quotes (string literals and quoted sheet names) and brackets (a structured reference's
 * column, an external workbook index) that is not followed by `(` (a function call) or `!` (a sheet
 * qualifier), nor part of a reference (`isReferenceWord`: the `A` of `$A$1` or of `A:A`). Relative cell
 * references and numbers come back too; the caller compares the words with the names it knows.
 *
 * The scan is lexical, so it errs one way only: a `LET` or `LAMBDA` parameter spelled like a defined
 * name is listed as that name. The cost is a formula exported as its value when the name does not
 * reach the file, never a formula left live over a missing name.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @returns {Set<string>}
 */
export declare function namesUsedIn(formula: string): Set<string>;
/**
 * Walks the words {@link namesUsedIn} lists, as they are spelled, with where each starts and ends
 * (exclusive). The walk stops at the first word `visit` answers `true` for.
 *
 * @param {string} formula The formula, without the leading `=`.
 * @param {Function} visit Called with the word, its start and its end; `true` stops the walk.
 * @returns {boolean} Whether `visit` stopped the walk.
 */
export declare function forEachNameUse(formula: string, visit: (word: string, start: number, end: number) => boolean | void): boolean;
