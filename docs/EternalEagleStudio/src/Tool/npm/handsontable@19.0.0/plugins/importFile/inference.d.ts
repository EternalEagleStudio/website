import type { CellSnapshot, CellValidationSnapshot, CellValue, SheetSnapshot, WorkbookSnapshot } from '../../utils/xlsxEngine/model';
/**
 * A cell type derived from a cell's number format and value. A `numeric` cell carries
 * `numericFormat` only when its Excel number format could be inverted into `Intl.NumberFormat`
 * options, and `unsupportedNumFmt` (the raw pattern) when it could not, or when its negative or zero
 * section shows differently from what the grid draws. A `time` or `intl-datetime` cell carries
 * `unsupportedNumFmt` when its format shows fractions of a second, which the grid's whole-second
 * value cannot hold.
 */
export type InferredType = {
    type: 'numeric';
    numericFormat?: Intl.NumberFormatOptions;
    unsupportedNumFmt?: string;
} | {
    type: 'date';
    dateFormat: Intl.DateTimeFormatOptions;
} | {
    type: 'intl-datetime';
    dateTimeFormat: Intl.DateTimeFormatOptions;
    unsupportedNumFmt?: string;
} | {
    type: 'time';
    timeFormat: Intl.DateTimeFormatOptions;
    unsupportedNumFmt?: string;
} | {
    type: 'checkbox';
} | {
    type: 'text';
};
/**
 * Turns an Excel date or time number format into the `Intl.DateTimeFormatOptions` Handsontable's
 * `date` and `time` cell types take. Handsontable 18 types `dateFormat` and `timeFormat` as
 * `Intl.DateTimeFormatOptions`; a string is rejected by both renderers with a console warning and
 * the raw value is shown instead, so a pattern-shaped string must never be emitted here.
 *
 * `hour12` is written only when the format carries an hour, so a date-only or minute-and-second
 * format does not pin a clock it says nothing about.
 */
export declare function excelDateFmtToIntlOptions(numFmt: string): Intl.DateTimeFormatOptions;
/**
 * Inverts `intlNumFormatToExcelNumFmt`: turns an Excel number format back into the
 * `Intl.NumberFormat` options Handsontable's numeric cell type takes. Returns `null` when the
 * pattern carries codes with no `Intl` equivalent (scientific notation, fractions, text literals
 * that change the reading, a trailing comma that scales the number by a thousand, sections split
 * by a condition such as `[>=1000]`), or pins more than the 100 fraction digits or the 21 integer
 * digits `Intl` accepts, so the caller can report it as dropped. Two or more `0`s before the
 * decimal point become `minimumIntegerDigits`. After the decimal point, a `0` is a digit the format
 * always shows and a `#` one it shows only when the value has it, so `0.0##` becomes
 * `minimumFractionDigits: 1` with `maximumFractionDigits: 3`.
 */
export declare function excelNumFmtToIntlOptions(numFmt: string): Intl.NumberFormatOptions | null;
/**
 * Whether a value under an elapsed-time format is a duration the grid cannot show as a time: one
 * past the capacity of the format's leading section (`[h]:mm` at 25:30, `[mm]:ss` at 90 minutes),
 * or a negative one. Such a cell would lose its whole days or hours from the data, not only from
 * the display, because the grid value is a `HH:mm:ss` string - so it stays a number instead.
 * Rounded to a second, the precision `serialToTimeString` keeps.
 */
export declare function exceedsElapsedFormat(numFmt: string | null, value: CellValue): boolean;
/**
 * Whether a value is one its number format cannot carry into the grid, so the cell keeps the number
 * and the format is reported: a duration past its elapsed format (`exceedsElapsedFormat`), or a
 * serial outside the range of Excel dates under a date or date-time format. `inferCellType`'s answer
 * depends on it, so it is part of the import's inference cache key.
 */
export declare function isValueOutsideFormat(numFmt: string | null, value: CellValue): boolean;
/**
 * Derives a cell type from a cell's number format and value. Returns `null` when the cell is empty
 * and carries no format, so the caller can leave the column untyped.
 */
export declare function inferCellType(cell: CellSnapshot): InferredType | null;
/**
 * Converts an Excel date serial to an ISO calendar date, dropping any fractional day.
 */
export declare function serialToIsoDate(serial: number): string;
/**
 * Converts the fractional part of a serial to `HH:mm:ss`.
 */
export declare function serialToTimeString(serial: number): string;
/**
 * Converts a serial with a fractional day to `YYYY-MM-DD HH:mm:ss`, the shape a date-time cell
 * exports to.
 */
export declare function serialToIsoDateTime(serial: number): string;
/**
 * Converts an Excel column width to CSS pixels, rounded to a whole pixel.
 */
export declare function excelWidthToPx(width: number): number;
/**
 * Converts a row height in points to CSS pixels, rounded to a whole pixel.
 */
export declare function pointsToPx(points: number): number;
/**
 * The value a cell shows: a formula cell keeps its display text in `formula.result` with `value`
 * left `null`, every other cell in `value`.
 */
export declare function cellDisplayValue(cell: CellSnapshot): CellValue;
/**
 * Converts one cell to the grid value, using the inferred type to turn serials into strings.
 */
export declare function toGridValue(cell: CellSnapshot, inferred: InferredType | null): unknown;
/**
 * Reads a cell as the text a header label or a dropdown option carries: `null` for an empty cell,
 * otherwise the grid value as a string. Reading `cell.value` directly is wrong for exactly the
 * cells `toGridValue` exists for - a formula cell's `value` is `null` and a date cell's is a serial.
 */
export declare function toDisplayText(cell: CellSnapshot): string | null;
/**
 * Turns a list validation into a dropdown source: an inline `"a,b,c"` list is split, a range
 * reference is read column-first from the sheet it names - or from `sheet`, the one the validation
 * sits on, when it names none. Excel stores a list whose source range is on the same sheet as a
 * bare `$A$1:$A$10`; only a range on another sheet, such as the export's own `_HotValidation`
 * helper, carries a `Sheet!` qualifier. Anything else returns `null`.
 */
export declare function resolveListSource(validation: CellValidationSnapshot, workbook: WorkbookSnapshot, sheet: SheetSnapshot): string[] | null;
