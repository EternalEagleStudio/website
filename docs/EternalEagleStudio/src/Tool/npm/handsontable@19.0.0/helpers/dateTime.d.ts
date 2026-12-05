/**
 * ISO 8601 date pattern.
 */
export declare const ISO_DATE_REGEX: RegExp;
/**
 * Get normalized Date object for the ISO formatted date strings.
 */
export declare function getNormalizedDate(dateString: string): Date;
/**
 * Converts a date string to a Date object.
 */
export declare function parseToLocalDate(value: unknown): Date | null;
/**
 * Checks if a string is a valid ISO 8601 date.
 */
export declare function isValidISODate(value: unknown): value is string;
/**
 * Time pattern: HH:mm, HH:mm:ss, or HH:mm:ss.SSS (24-hour).
 */
export declare const TIME_REGEX: RegExp;
/**
 * Parses a time string to a Date with that time on the Unix epoch.
 */
export declare function parseToLocalTime(value: unknown): Date | null;
/**
 * Checks if a string is a valid time in HH:mm, HH:mm:ss, or HH:mm:ss.SSS format.
 */
export declare function isValidTime(value: unknown): value is string;
/**
 * ISO 8601 date-time pattern. The date part is required; the time part is optional and may use a
 * `T` or space separator, with optional seconds and fractional seconds (`YYYY-MM-DD`,
 * `YYYY-MM-DDTHH:mm`, `YYYY-MM-DDTHH:mm:ss`, `YYYY-MM-DD HH:mm:ss.SSS`).
 */
export declare const ISO_DATETIME_REGEX: RegExp;
/**
 * Parses an ISO 8601 date-time string to a local Date. Date-only values become local midnight.
 */
export declare function parseToLocalDateTime(value: unknown): Date | null;
/**
 * Checks if a string is a valid ISO 8601 date-time, enforcing the day-of-month calendar bound.
 */
export declare function isValidISODateTime(value: unknown): value is string;
/**
 * Returns a Date at local midnight for today.
 *
 * @returns {Date} A Date object representing today at local midnight.
 */
export declare function getTodayLocalDate(): Date;
/**
 * Returns a Date at local midnight offset by the given number of days from today.
 *
 * @param {number} days Number of days to offset from today. Positive values are in the future, negative in the past.
 * @returns {Date} A Date object at local midnight offset by the given days.
 */
export declare function getRelativeLocalDate(days: number): Date;
/**
 * Returns true if both Date objects fall on the same local calendar day.
 *
 * @param {Date} a The first date to compare.
 * @param {Date} b The second date to compare.
 * @returns {boolean} `true` if both dates are on the same local calendar day.
 */
export declare function isSameLocalDay(a: Date, b: Date): boolean;
/**
 * Returns an `Intl.DateTimeFormat` for the locale and options, built once and reused. Building one
 * is far slower than formatting with it, and a renderer's formatter runs for every cell value,
 * including every row AutoColumnSize samples.
 *
 * A string locale is a key of its own, so a value `Intl` rejects (`''`) keeps throwing whatever was
 * formatted before it. Any other locale (an array, an `Intl.Locale`) is keyed by its string form,
 * so a `cells` callback that returns a new array on every call reuses one formatter. The options
 * are keyed by value, so an options object changed in place gets a formatter of its own (only their
 * own enumerable properties are read, so pass a plain object).
 *
 * The local time zone is part of the key too, read as the UTC offsets of two dates: a formatter
 * without a `timeZone` option keeps the zone it was built in, while the renderers parse values to
 * the current local time, so after a time zone change made while the page is open it can render a
 * date one day off and a time some hours off. Two zones with the same offsets on both dates but
 * other daylight saving dates still share a formatter until the page reloads.
 *
 * @param {string|string[]|undefined} locale The locale or locales, `undefined` for the default locale.
 * @param {Intl.DateTimeFormatOptions} options The format options.
 * @returns {Intl.DateTimeFormat}
 */
export declare function getDateTimeFormat(locale: string | readonly string[] | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat;
/**
 * Formats a local date with a cached `Intl.DateTimeFormat`, and shows the era of a year before 1.
 *
 * `Intl` counts years within their era, so year 0 (1 BC in ISO 8601) prints as `1`, the same as year 1.
 * The two values still sort apart. For such a date the era is added when the format prints a year in
 * the Gregorian calendar and sets no `era` of its own. Whether it prints a year is read from the
 * formatter, so a format that sets no date field (`{}`, `{ timeZone: 'UTC' }`) counts, as it falls back
 * to a numeric year. A format with `dateStyle` or `timeStyle` prints no year field and is left as it is,
 * because `Intl` throws when those are combined with `era`.
 *
 * @param {string|string[]|undefined} locale The locale or locales, `undefined` for the default locale.
 * @param {Intl.DateTimeFormatOptions} options The format options.
 * @param {Date} date The date to format.
 * @returns {string}
 */
export declare function formatLocalDate(locale: string | readonly string[] | undefined, options: Intl.DateTimeFormatOptions, date: Date): string;
