import { colIndexToLetter, colLetterToIndex } from '../../../../utils/xlsxEngine/cellRef';
/**
 * The column-letter converters, re-exported from the shared xlsx engine layer so the export's own
 * formula helpers stay one import for callers: `colIndexToLetter` turns a 1-based column index into
 * an Excel column letter string (1 → `'A'`, 27 → `'AA'`), `colLetterToIndex` inverts it.
 */
export { colIndexToLetter, colLetterToIndex };
/**
 * Returns `true` when `value` is a string that starts with `=` (a formula).
 *
 * @private
 * @param {*} value Source data cell value.
 * @returns {boolean}
 */
export declare function isFormulaValue(value: unknown): value is string;
/**
 * Builds a formula value object, in an ExcelJS-compatible shape, for a ColumnSummary destination
 * cell.
 *
 * Maps Handsontable summary types to their Excel equivalents:
 * `sum` → `SUM`, `min` → `MIN`, `max` → `MAX`, `count` → `COUNT`,
 * `average` → `AVERAGE`. Returns `null` for `custom` and any unrecognized
 * type so the caller can fall back to the pre-calculated static value. It returns `null` for a
 * summary with `includeSummaryResults` too: the source ranges leave every summary destination out,
 * so the formula would not count the results the summary includes.
 *
 * @private
 * @param {object} summary Summary descriptor from {@link ExportDataProvider#getColumnSummaries}.
 * @param {number} dataRowOffset 1-based Excel row where data row 0 starts.
 * @param {number} dataColOffset 1-based Excel column where data column 0 starts.
 * @returns {{ formula: string }|null}
 */
export declare function buildSummaryFormula(summary: {
    type: string;
    sourceCol: number;
    sourceRanges: [number, number][];
    includesSummaryResults?: boolean;
}, dataRowOffset: number, dataColOffset: number): {
    formula: string;
} | null;
/**
 * Replaces all occurrences of `from` with `to` in `str`, skipping characters
 * inside single-quoted or double-quoted string literals and inside an array literal
 * (`{1,2;3,4}`): its `;` separates rows in OOXML as it does in HyperFormula, so swapping a `;`
 * argument separator there turned `INDEX({1,2;3,4};2;1)` into `INDEX({1,2,3,4},2,1)`.
 *
 * @private
 * @param {string} str Input string.
 * @param {string} from Substring to replace.
 * @param {string} to Replacement substring.
 * @returns {string}
 */
export declare function replaceSeparatorOutsideStrings(str: string, from: string, to: string): string;
/**
 * Writes the decimal separator of HyperFormula's number literals as the `.` OOXML always uses.
 *
 * A number literal is what HyperFormula's lexer reads as one: digits with an optional decimal
 * separator and digits, or a decimal separator and digits, then an optional exponent (`1,5`, `,5`,
 * `5,`, `1,5e3`). Only a literal that starts a token is one: a digit or separator right after a
 * name character or `$` belongs to a reference or a name (`A1`, `A$1`, `Sheet1`). String literals
 * and quoted sheet names are copied as they are. It runs before the references are mapped, so the
 * exponent of `1,e3` stays part of its number instead of reading as the reference `E3`.
 *
 * @private
 * @param {string} formula The formula, without the leading `=`.
 * @param {string} decimalSeparator HyperFormula's `decimalSeparator` (`'.'` or `','`).
 * @returns {string}
 */
export declare function toDotDecimalSeparator(formula: string, decimalSeparator: string): string;
/**
 * Normalizes a HyperFormula formula string for use in an Excel OOXML file.
 *
 * Performs three transformations:
 * 1. Strips the leading `=` character.
 * 2. Translates A1-style cell references so that each reference points to the
 *    correct Excel cell after header rows/columns are prepended and any excluded
 *    hidden rows/columns are removed. The base offset (`rowOffset` / `colOffset`)
 *    accounts for the prepended headers; the optional `excludedHiddenRows` and
 *    `excludedHiddenCols` sets fine-tune per-reference when hidden items have been
 *    dropped from the exported data matrix.
 * 3. Replaces `separator` with `,` outside string literals (OOXML always uses `,`).
 *
 * Before all that, the decimal separator of every number literal becomes `.`
 * (`toDotDecimalSeparator`): under `decimalSeparator: ','` HyperFormula reads `1,5` as one and a
 * half, and Excel would read `SUM(A1,1,5)` as three arguments.
 *
 * @private
 * @param {string} formulaStr Raw formula string (starts with `=`).
 * @param {string} separator HyperFormula's `functionArgSeparator` (e.g. `','` or `';'`).
 * @param {number} rowOffset Base number to add to every row number in a cell reference.
 * @param {number} colOffset Base number to add to every column number in a cell reference.
 * @param {Set<number>} [excludedHiddenRows] The rows left out of the exported data matrix, as the
 *   row indexes the formula's references use (`ExportDataProvider#getExcludedHiddenRows`): with the
 *   Formulas plugin on, the engine rows that are trimmed, filtered out, or hidden and excluded;
 *   without it, the physical rows that are hidden and excluded. When provided, each row reference
 *   is further reduced by the number of excluded rows that precede it.
 * @param {Set<number>} [excludedHiddenCols] The columns left out of the exported data matrix, as
 *   the column indexes the formula's references use (`ExportDataProvider#getExcludedHiddenColumns`):
 *   with the Formulas plugin on, engine columns; without it, physical columns. When provided, each
 *   column reference is further reduced by the number of excluded columns that precede it.
 * @param {string} [decimalSeparator='.'] HyperFormula's `decimalSeparator` (`'.'` or `','`).
 * @returns {string}
 */
export declare function normalizeFormula(formulaStr: string, separator: string, rowOffset: number, colOffset: number, excludedHiddenRows?: Set<number>, excludedHiddenCols?: Set<number>, decimalSeparator?: string): string;
/**
 * Where the export put one engine sheet: the name the file gives it and the arithmetic that moves
 * a reference to it, as `normalizeFormula` applies it to that sheet's cell formulas.
 */
export interface ExportedEngineSheet {
    /**
     * The name the export gives the sheet.
     */
    exportedName: string;
    /**
     * Base number added to every row number of a reference (the column-header band).
     */
    rowOffset: number;
    /**
     * Base number added to every column number of a reference (the row-header band).
     */
    colOffset: number;
    /**
     * The rows left out of the export, as engine row indexes (`ExportDataProvider#getExcludedHiddenRows`).
     */
    excludedRows?: Set<number>;
    /**
     * The columns left out of the export (`ExportDataProvider#getExcludedHiddenColumns`).
     */
    excludedCols?: Set<number>;
}
/**
 * Normalizes the definition of a HyperFormula named expression for an Excel defined name.
 *
 * A named expression qualifies every reference (`=Sheet1!$A$1:$A$3`), and one engine may serve
 * several grids of the export, so each reference is moved by the sheet it names: `sheets` maps
 * every engine sheet the export writes (its name lower-cased, as the engine compares names) to
 * the name the file gives it and the header band and left-out rows and columns of its grid. The
 * reference is shifted the way that grid's cell formulas are, `$` components included, and
 * qualified with the exported name. The definition cannot be expressed, and `null` is returned,
 * when a reference names a sheet the export does not write (the file has no such sheet), has no
 * sheet at all, or ends on a left-out row or column. A left-out row or column INSIDE a range
 * only shrinks it, the way a cell formula's range shrinks. The argument separator becomes `,` and
 * the decimal separator of a number literal `.`, and every `ARRAYFORMULA(…)` call is stripped, as in
 * a cell formula (Excel has no such function). A definition HyperFormula could not parse is stored
 * as `=#ERROR!`, which is no OOXML error code: it cannot be expressed either.
 *
 * @private
 * @param {string} formula The definition (with or without its leading `=`).
 * @param {string} separator HyperFormula's `functionArgSeparator`.
 * @param {Map<string, object>} sheets The exported engine sheets, by lower-cased engine sheet name.
 * @param {string} [decimalSeparator='.'] HyperFormula's `decimalSeparator`.
 * @returns {string|null} The definition without its `=`, or `null` when it cannot be expressed.
 */
export declare function normalizeNamedExpression(formula: string, separator: string, sheets: Map<string, ExportedEngineSheet>, decimalSeparator?: string): string | null;
/**
 * Returns the OOXML error code of a HyperFormula cell value that is an error (a
 * `DetailedCellError`, recognized by shape because HyperFormula is an optional dependency), or
 * `null` for any other value and for an error type with no OOXML code.
 *
 * The code comes from the error's `type`, never from its `value`: `value` is translated by the
 * engine's language (`#DZIEL/0!` under `plPL`), and a formula may answer the text `#N/A`.
 */
export declare function toOoxmlErrorCode(cellValue: unknown): string | null;
/**
 * Spells the constant value of a HyperFormula named expression (one defined with a value rather
 * than a formula) as an Excel formula literal: a finite number as it is, a string double-quoted
 * with every `"` doubled, a boolean as `TRUE()` or `FALSE()` (the function form, which every
 * reader parses as a boolean), and an error with an OOXML code as that code. Answers `null` for
 * anything else (an empty value, an error with no code, a string longer than the 255 characters
 * Excel accepts in a literal, a string with a character the file cannot hold or a carriage return), which no
 * definition can spell.
 *
 * @private
 * @param {*} value The value `getNamedExpressionValue()` answers.
 * @returns {string|null}
 */
export declare function toFormulaLiteral(value: unknown): string | null;
/**
 * A 1-based, inclusive cell range of a sheet.
 */
export interface SheetRange {
    top: number;
    left: number;
    bottom: number;
    right: number;
}
/**
 * The ranges a sheet's array formulas claimed. Two overlapping refs are invalid OOXML (Excel
 * repairs the file), and the size of an array can be an over-counting estimate
 * (`ExportDataProvider#getEngineCellFacts`), so an array whose range overlaps an earlier one is
 * written without its flag.
 *
 * The export claims master by master in row-major order (row by row, left to right), and every
 * range starts at its master. So a range overlaps an earlier claim exactly when an earlier claim
 * covers a cell of the range's FIRST row: the earlier range starts on that row or above it. A
 * one-cell claim never covers a cell a later master's first row reaches (that master starts right
 * of it or below it), so only the cells of multi-cell claims are kept, and a one-cell claim costs
 * O(1) - an `IFS` column of 100,000 rows used to cost a comparison with every earlier claim. The
 * kept cells never exceed the sheet's exported cells, because the claims do not overlap.
 *
 * A claim is refused over a merged cell too: Excel shows a dynamic array that spills into a merge as
 * `#SPILL!`, and does not take a CSE array in a merged cell at all. A one-cell dynamic array (`IFS`,
 * range arithmetic) is only a formula to Excel, so it may sit on a merge's first cell.
 *
 * @private
 */
export declare class ArrayRangeClaims {
    #private;
    /**
     * @param {SheetRange[]} [merges] The sheet's merged ranges, 1-based like the claims.
     */
    constructor(merges?: SheetRange[]);
    /**
     * Claims the range of an array formula, or answers `false` when it overlaps a range claimed
     * earlier or a merged cell. Ranges must be claimed in row-major order of their top-left corner.
     *
     * @param {object} range The range to claim.
     * @param {boolean} [dynamic=true] Whether the array is a dynamic one, which may sit on a merged
     *   cell when it is one cell.
     * @returns {boolean}
     */
    claim(range: SheetRange, dynamic?: boolean): boolean;
}
