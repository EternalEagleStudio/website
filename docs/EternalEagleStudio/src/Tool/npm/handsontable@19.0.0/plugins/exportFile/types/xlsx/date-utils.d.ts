/**
 * Converts a JavaScript `Date` to an Excel date serial number.
 *
 * @private
 * @param {Date} date The date to convert.
 * @returns {number}
 */
export declare function toExcelDateSerial(date: Date): number;
/**
 * Parses an ISO 8601 date string (`'YYYY-MM-DD'`) to an Excel date serial number. A date Excel
 * cannot hold - a year before 1900, or a day that does not exist - returns `null`.
 *
 * @private
 * @param {*} value Cell value — expected to be an ISO 8601 string.
 * @returns {number|null}
 */
export declare function parseIsoStringToSerial(value: unknown): number | null;
/**
 * Parses a time string to an Excel time serial number (fractional day: 0.0–1.0).
 *
 * Supports 24-hour formats (`'HH:mm'`, `'HH:mm:ss'`) and 12-hour formats
 * (`'h:mm AM/PM'`, `'h:mm:ss AM/PM'`).
 *
 * @private
 * @param {*} value Cell value — expected to be a time string.
 * @returns {number|null}
 */
export declare function parseTimeStringToSerial(value: unknown): number | null;
/**
 * Returns the Excel `numFmt` string for a date cell (OOXML built-in format ID 14).
 *
 * @private
 * @returns {string}
 */
export declare function getDateNumFmt(): string;
/**
 * Returns the Excel `numFmt` string for a time cell.
 *
 * @private
 * @returns {string}
 */
export declare function getTimeNumFmt(): string;
/**
 * Parses an ISO 8601 date-time string to an Excel date serial number with a fractional-day time part.
 * A date Excel cannot hold - a year before 1900, or a day that does not exist - returns `null`.
 *
 * @private
 * @param {*} value Cell value — expected to be an ISO 8601 date-time string.
 * @returns {number|null}
 */
export declare function parseIsoDateTimeStringToSerial(value: unknown): number | null;
/**
 * Returns the Excel `numFmt` string for a date-time cell.
 *
 * @private
 * @returns {string}
 */
export declare function getDateTimeNumFmt(): string;
/**
 * Derives the Excel `numFmt` string for a date cell from its `dateFormat` Intl options, so an export
 * followed by an import recovers the options the source grid rendered with. Falls back to
 * {@link getDateNumFmt} for a cell that carries no usable options.
 *
 * @private
 * @param {object|undefined} options The cell's `dateFormat` option.
 * @param {string|undefined} [locale] The cell's `locale` option, which orders the components and picks
 *   their separators the way the grid renders them.
 * @returns {string}
 */
export declare function intlDateFmtToExcelNumFmt(options: Intl.DateTimeFormatOptions | undefined, locale?: string | undefined): string;
/**
 * Derives the Excel `numFmt` string for a time cell from its `timeFormat` Intl options. Falls back
 * to {@link getTimeNumFmt} for a cell that carries no usable options.
 *
 * @private
 * @param {object|undefined} options The cell's `timeFormat` option.
 * @param {string|undefined} locale The cell's `locale` option, which decides the clock when the
 *   options name no `hour12`.
 * @returns {string}
 */
export declare function intlTimeFmtToExcelNumFmt(options: Intl.DateTimeFormatOptions | undefined, locale?: string | undefined): string;
/**
 * Derives the Excel `numFmt` string for a date-time cell from its `dateTimeFormat` Intl options,
 * which carry both halves in one object. Falls back to {@link getDateTimeNumFmt} unless BOTH halves
 * are expressible, so a half-derived pattern never reaches the file.
 *
 * @private
 * @param {object|undefined} options The cell's `dateTimeFormat` option.
 * @param {string|undefined} locale The cell's `locale` option, which decides the clock when the
 *   options name no `hour12`.
 * @returns {string}
 */
export declare function intlDateTimeFmtToExcelNumFmt(options: Intl.DateTimeFormatOptions | undefined, locale?: string | undefined): string;
