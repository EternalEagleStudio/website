/**
 * The `numericFormat` options the export reads.
 */
type NumericFormatOptions = {
    style?: string;
    currency?: string;
    minimumIntegerDigits?: number;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    useGrouping?: boolean;
};
/**
 * Converts a `numericFormat` cell meta option to an Excel `numFmt` string.
 *
 * Handles the `Intl.NumberFormat` options form introduced in Handsontable 17.
 *
 * A format whose fraction digits are all optional (`#,##0.###`) is written with no decimal part for
 * a `value` that shows no fraction digit: Excel keeps the decimal point of such a format, so 1234
 * showed as `1,234.` where the grid shows `1,234`. Pass no `value` for a cell whose number can
 * change in the file, such as a formula cell, to get the format with the decimal part.
 *
 * @private
 * @param {object|null|undefined} numericFormat The `numericFormat` cell meta value.
 * @param {string|undefined} locale BCP 47 locale tag from the `locale` cell property.
 * @param {*} [value] The number the cell holds.
 * @returns {string|null}
 */
export declare function intlNumFormatToExcelNumFmt(numericFormat: NumericFormatOptions | null | undefined, locale?: string | undefined, value?: unknown): string | null;
export {};
