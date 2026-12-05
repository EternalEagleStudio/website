/**
 * Reading an Excel number-format code: what is decoration, what currency it carries, and whether it
 * formats a date or a time. Shared by the import's type inference (`plugins/importFile/inference.ts`)
 * and by the native reader's `date1904` shift, which must agree on which formats are temporal - a
 * serial the reader shifts by 1462 days and the import then types as a number shows the shift.
 *
 * This file must stay 7-bit ASCII (see `AGENTS.md`): every non-ASCII currency symbol is written as a
 * `\u` escape.
 */
/**
 * The longest number format code Excel accepts. Anything longer did not come from Excel, and is
 * neither parsed nor classified.
 */
export declare const MAX_NUMBER_FORMAT_LENGTH = 255;
/**
 * The LCID `intlNumFormatToExcelNumFmt` writes into a locale token for a symbol several currencies
 * share (`kr`, `kr.`, the yen sign, and the dollar sign of a currency other than the US dollar), or
 * `null` when the symbol belongs to one currency only (or is the US dollar's `$`) and can be written
 * as it is. Both lookups are own-property checks: the currency code comes from the
 * column's settings.
 *
 * @param {string} symbol The symbol `Intl.NumberFormat` renders for the currency.
 * @param {string} currency The ISO 4217 code.
 * @returns {number|null}
 */
export declare function sharedSymbolLcid(symbol: string, currency: string): number | null;
/**
 * What a number format's currency capture produced: the ISO 4217 code when a known symbol was
 * found, and the pattern with that symbol removed.
 */
export interface CurrencyCapture {
    /**
     * The ISO 4217 code the captured symbol maps to, or `null` when the pattern carries no currency.
     */
    currency: string | null;
    /**
     * The number format with the currency token removed.
     */
    rest: string;
}
/**
 * The first (positive) section of a number format, with its layout-only codes removed (see
 * `splitFormatSections`). A multi-section code (`#,##0;[Red]-#,##0`, Excel's built-in currency and
 * accounting formats) used to reach the plain-number check whole, so every such column imported
 * unformatted. The result still goes through `captureCurrency` and `stripFormatDecorations` like
 * any other code. A section's own color (`[Red]`) is a bracket section those already remove; a
 * code whose sections carry a condition is answered by `hasConditionalSection` first.
 *
 * @param {string} numFmt The number format code.
 * @returns {string}
 */
export declare function positiveFormatSection(numFmt: string): string;
/**
 * Whether a multi-section number format splits its values by a condition
 * (`[>=1000000]0.0,,"M";[>=1000]0.0,"K";0`). Its first section then applies only to the values its
 * condition holds for, so it cannot stand for the whole code. A single-section code with a
 * condition (`[Red][<100]0.0`) applies to every value either way and does not count.
 *
 * @param {string} numFmt The number format code.
 * @returns {boolean}
 */
export declare function hasConditionalSection(numFmt: string): boolean;
/**
 * Whether the grid shows a code's negative values the way its second section asks. `Intl` writes a
 * negative number as its positive form behind a minus sign, so only a second section that is the
 * first one with a leading `-` (or LibreOffice's `\-`), give or take a color and padding, reads the
 * same. A parenthesized `(#,##0)`, or a section without the minus, shows differently, and the caller
 * reports the code. A code with one section has nothing to differ.
 *
 * @param {string} numFmt The number format code.
 * @returns {boolean}
 */
export declare function isNegativeSectionShowable(numFmt: string): boolean;
/**
 * Whether the grid shows a code's zero the way its third section asks. The grid formats zero with the
 * first section, so a zero section that shows digits is close enough, and one that shows text or
 * nothing (`;;`, `"-"`, `"zero"`, finance sheets' hide-zero codes) is not: the caller reports the
 * code. A code with fewer than three sections has no zero section.
 *
 * @param {string} numFmt The number format code.
 * @returns {boolean}
 */
export declare function isZeroSectionShowable(numFmt: string): boolean;
/**
 * Whether a number format is `General`, which Excel reads in any case: LibreOffice 3.3 to 5.1 and
 * Apache POI write `GENERAL`, and a case-sensitive test typed such a text column from its format.
 *
 * @param {string|null} numFmt The number format code, or `null` for a cell without one.
 * @returns {boolean}
 */
export declare function isGeneralFormatCode(numFmt: string | null): boolean;
/**
 * Captures the currency a number format carries: Excel's `[$<symbol>-<LCID>]` / `[$<symbol>]` token
 * first, then a quoted symbol at either end, then a leading or trailing symbol the way
 * `intlNumFormatToExcelNumFmt` writes it, then a bare ISO code or dollar composite (`CHF#,##0`,
 * `HK$#,##0`) the same function writes for a currency with no single-character symbol.
 *
 * The quoted form has to be read here, before `stripFormatDecorations` runs: that strip deletes
 * every quoted literal, so `"$"#,##0.00` used to lose its symbol and render as a plain number.
 *
 * @param {string} numFmt The number format code.
 * @returns {CurrencyCapture}
 */
export declare function captureCurrency(numFmt: string): CurrencyCapture;
/**
 * Options of `stripFormatDecorations`.
 */
export interface StripFormatDecorationsOptions {
    /**
     * Keep an elapsed-time section (`[h]`, `[mm]`, `[ss]`) in place, so a tokenizer can still see
     * which component it stands for. Every other bracket section is dropped either way.
     */
    keepElapsed?: boolean;
    /**
     * Leave a space where each bracket section, quoted literal and escaped character was, instead of
     * nothing, so the codes on either side stay apart for a tokenizer: deleted, the escapes of
     * `dddd\,\ d` fused the weekday and the day into one `ddddd` run.
     */
    separateLiterals?: boolean;
}
/**
 * Strips bracketed sections (`[$-409]`, `[Red]`, `[h]`), quoted literals (`"days"`) and
 * backslash-escaped characters (`\h`, `\%`) from a number format, so a classifier sees only format
 * codes. Run `captureCurrency` first when the currency matters: a quoted or bracketed symbol is
 * decoration here.
 *
 * @param {string} numFmt The number format code.
 * @param {StripFormatDecorationsOptions} [options] Whether to keep elapsed-time sections, and whether
 * to leave a space in place of each literal.
 * @returns {string}
 */
export declare function stripFormatDecorations(numFmt: string, options?: StripFormatDecorationsOptions): string;
/**
 * What a temporal number format formats.
 */
export type TemporalFormatKind = 'date' | 'time' | 'datetime';
/**
 * Detects a date-only, time-only or date-time number format, or answers `null` for any other.
 *
 * Three rules, in order. A format longer than `MAX_NUMBER_FORMAT_LENGTH`, or one whose sections
 * are split by a condition (`hasConditionalSection`), is not classified at all.
 * An elapsed-time section (`[h]:mm`, `[mm]:ss`, `[s]`) is a time: stripped first, `[h]:mm` left
 * `:mm`, a bare month, so Excel's standard duration format typed a timesheet column as 1899 dates.
 * And the currency comes off before the date and time codes are read: `CHF`, `SEK` and `HK$` carry
 * an `h` or an `s` that would otherwise turn a money column into `12:00:00`s.
 *
 * @param {string} numFmt The number format code.
 * @returns {TemporalFormatKind|null}
 */
export declare function classifyTemporalFormat(numFmt: string): TemporalFormatKind | null;
/**
 * Whether a cell's number format formats a date or a time, answered exactly as the import's type
 * inference answers it. The readers' `date1904` shift asks `classifyTemporalFormat` directly,
 * because it shifts a date or a date-time but never a time.
 *
 * @param {string|null} numFmt The number format code, or `null` for a cell without one.
 * @returns {boolean}
 */
export declare function isTemporalFormatCode(numFmt: string | null): boolean;
/**
 * Whether a number shows no fraction digit once it is rounded to `maximumFractionDigits`, the way
 * `Intl.NumberFormat` and Excel both round it for display. A percent is judged on the value times
 * 100, the number both show.
 *
 * The export writes such a value under the format with no decimal part, because Excel keeps the
 * decimal point of a format with only optional digits (`#,##0.###` shows 1234 as `1,234.`). The
 * import uses the same test to read that format back as the column's own.
 *
 * @param {number} value The cell value.
 * @param {number} maximumFractionDigits The fraction digits the format rounds to.
 * @param {boolean} isPercent Whether the format is a percent.
 * @returns {boolean}
 */
export declare function showsAsWholeNumber(value: number, maximumFractionDigits: number, isPercent: boolean): boolean;
