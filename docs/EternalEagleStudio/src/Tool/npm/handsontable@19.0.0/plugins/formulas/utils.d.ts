/**
 * Checks if provided formula expression is escaped.
 *
 * @param {*} expression Expression to check.
 * @returns {boolean}
 */
export declare function isEscapedFormulaExpression(expression: unknown): boolean;
/**
 * Replaces escaped formula expression into valid non-unescaped string.
 *
 * @param {string} expression Expression to process.
 * @returns {string}
 */
export declare function unescapeFormulaExpression(expression: unknown): unknown;
/**
 * Checks whether string looks like formula or not. Corresponds to {@link https://handsontable.com/docs/hyperformula/api/globals.html#isformula|HyperFormula's implementation}.
 *
 * @param {string} value Checked value.
 * @returns {boolean}
 */
export declare function isFormula(value: unknown): boolean;
/**
 * Checks if provided value is a date according to cell meta.
 *
 * @param {*} value Checked value.
 * @param {string} cellType Type of a cell.
 * @returns {boolean}
 */
export declare function isDate(value: unknown, cellType: unknown): value is string;
/**
 * Checks if provided date is a valid ISO 8601 date string.
 *
 * @param {*} date Checked date.
 * @returns {boolean}
 */
export declare function isDateValid(date: string): boolean;
/**
 * Returns date formatted for HyperFormula (ISO 8601 passthrough).
 *
 * @param {string} date Date string in ISO 8601 format.
 * @returns {string}
 */
export declare function getDateInHfFormat(date: string): string;
/**
 * Returns date formatted for Handsontable (ISO 8601 passthrough).
 *
 * @param {string} date Date string in ISO 8601 format.
 * @returns {string}
 */
export declare function getDateInHotFormat(date: string): string;
/**
 * Converts an HF day-fraction representation of a time value into a string formatted as HH:mm:ss.
 * HyperFormula represents date-time values as a single number, where the integer part
 * encodes the date (days since the HF epoch) and the fractional part encodes the time. This helper
 * ignores the integer part and formats the fractional part as a time string.
 *
 * @param {number} numericTime A number whose fractional part represents the time as a fraction of a day.
 * @returns {string}
 */
export declare function getTimeFromHfTimeFraction(numericTime: number): string;
/**
 * Converts Excel-like dates into ISO 8601 date strings.
 *
 * @param {unknown} numericDate An integer representing numbers of days from the HF epoch (1899-12-30).
 * @returns {string}
 */
export declare function getDateFromExcelDate(numericDate: unknown): string;
/**
 * Coalesces a list of indexes into an ascending list of contiguous `[startIndex, amount]` spans.
 * For example, `[5, 1, 2, 3, 9]` becomes `[[1, 3], [5, 1], [9, 1]]`. The input order does not
 * matter and duplicate indexes are counted once.
 *
 * @param {number[]} indexes List of indexes to coalesce.
 * @returns {Array<Array<number>>} Ascending list of `[startIndex, amount]` spans.
 */
export declare function coalesceIndexesToSpans(indexes: number[]): [number, number][];
/**
 * Converts a Handsontable cell value to a value accepted by HyperFormula.
 * HyperFormula doesn't accept arrays as direct cell values, so they are converted to a
 * comma-separated string.
 *
 * @param {*} value Value to normalize.
 * @returns {*} Value normalized for HyperFormula.
 */
export declare function normalizeValueForFormulaEngine(value: unknown): unknown;
/**
 * Checks if the provided value is a text-cell value that should be preserved – passed to the
 * engine as a string, protected from being coerced to a number – according to the cell meta
 * (`type: 'text'` combined with `preserveTextValue: true`). Formulas are never preserved, and
 * neither are escaped formula expressions (values starting with `'=`), which already use the
 * engine's escape mechanism. Empty strings are never preserved either, so clearing a cell keeps
 * producing an empty cell in the engine.
 *
 * @param {*} value Checked value.
 * @param {object} cellMeta Cell meta object with the `type` and `preserveTextValue` properties.
 * @returns {boolean}
 */
export declare function isPreservedText(value: unknown, cellMeta: {
    type?: string;
    preserveTextValue?: boolean;
}): value is string;
/**
 * Escapes the value from the engine's value parsing using the "'" sign (HyperFormula feature).
 *
 * @param {string} value Value to escape.
 * @returns {string}
 */
export declare function escapeTextValue(value: string): string;
/**
 * Tells whether a value read out of the engine carries the engine's string-escape apostrophe at all.
 * {@link unescapeEngineBoundValue} returns everything else unchanged, so this is the cheap pre-check
 * that lets a caller skip the cell meta read the unescaping would otherwise need – that read runs the
 * user-provided `cells` function, which is the expensive part of a per-cell scan.
 *
 * @param {*} value Value read from the engine.
 * @returns {boolean}
 */
export declare function isEngineEscapedValue(value: unknown): value is string;
/**
 * Reverses {@link escapeTextValue} on values read back out of the engine. The engine's serialized
 * getters (`getCellSerialized`, `getSheetSerialized`, `getFillRangeData`) return the stored content
 * verbatim – the leading "'" included – so a value that goes straight back into the grid has to be
 * unescaped first, or the apostrophe becomes part of the grid's data.
 *
 * Exactly one apostrophe is removed, because the engine round-trips the escape one-for-one: a
 * preserved text value that legitimately starts with an apostrophe is stored doubled and reads back
 * doubled. The strip is then confirmed against the cell meta – it applies only where the escape
 * could have been added in the first place, that is to a `date`-typed cell or to a preserved text
 * cell. Escaped formula expressions ("'=…") keep their apostrophe: it is the user's own escape,
 * carrying different semantics, and `isPreservedText` excludes them for that reason.
 *
 * @param {*} value Value read from the engine.
 * @param {object} cellMeta Cell meta object with the `type` and `preserveTextValue` properties.
 * @returns {*} The unescaped value, or the original value when no unescaping applies.
 */
export declare function unescapeEngineBoundValue(value: unknown, cellMeta: {
    type?: string;
    preserveTextValue?: boolean;
}): unknown;
/**
 * Drops the trailing empty (`null` or `undefined`) cells of each row, the way the engine's
 * `getSheetSerialized()` writes a sheet. Returns the same array when no row ends in one.
 *
 * @param {Array<Array<*>>} rows Sheet content.
 * @returns {Array<Array<*>>} The trimmed content.
 */
export declare function trimTrailingEmptyCells(rows: unknown[][]): unknown[][];
/**
 * Pads every row of a sheet array with `null` up to the length of its longest row.
 *
 * The engine's `getSheetSerialized()` trims the trailing empty cells of each row on its own, so
 * a sheet whose first row ends in an empty cell comes back jagged. The core takes the column count
 * of an array-of-arrays dataset from its FIRST row, which makes a jagged array load as a grid
 * narrower than the sheet it was read from. Returns the same array when it is already rectangular.
 *
 * @param {Array<Array<*>>} rows Sheet content read out of the engine.
 * @returns {Array<Array<*>>} The rectangular content.
 */
export declare function padRowsToWidestRow(rows: unknown[][]): unknown[][];
/**
 * Returns the length of the longest row of a sheet array, `0` for no rows.
 *
 * @param {Array<Array<*>>} rows Sheet content.
 * @returns {number}
 */
export declare function widestRowLength(rows: unknown[][]): number;
/**
 * Tells whether any index from `from` (inclusive) to `to` (exclusive) holds content, as `hasContent` answers.
 * Stops at the first one that does.
 *
 * @param {number} from The first index.
 * @param {number} to The index past the last one.
 * @param {Function} hasContent Tells whether an index holds content.
 * @returns {boolean}
 */
export declare function hasContentPast(from: number, to: number, hasContent: (index: number) => boolean): boolean;
/**
 * Tells whether two sheet arrays hold the same cells, compared with `===`.
 *
 * @param {Array<Array<*>>} left One sheet.
 * @param {Array<Array<*>>} right The other sheet.
 * @returns {boolean}
 */
export declare function areSheetContentsEqual(left: unknown[][], right: unknown[][]): boolean;
/**
 * Sets one cell of a sheet array kept in the shape `getSheetSerialized()` returns, and keeps that shape: the rows
 * and cells it lacks are added (`[]` for a row, `null` for a cell), and the trailing empty cells of the row and the
 * trailing empty rows of the sheet, which `getSheetSerialized()` leaves out, are dropped. Changes `rows` in place.
 *
 * @param {Array<Array<*>>} rows The sheet array.
 * @param {number} row The row index.
 * @param {number} column The column index.
 * @param {*} value The cell's serialized content, `null` or `undefined` for an empty cell.
 */
export declare function setSheetSnapshotCell(rows: unknown[][], row: number, column: number, value: unknown): void;
/**
 * Inserts `amount` empty rows into `rows` at `index`, in place. A loop rather than a spread into `splice()`:
 * a spread passes every row as an argument, and an insert of some hundred thousand rows overflows the stack.
 *
 * @param {Array<Array<*>>} rows The rows.
 * @param {number} index Where the first new row goes.
 * @param {number} amount How many rows to insert.
 */
export declare function insertEmptyRows(rows: unknown[][], index: number, amount: number): void;
