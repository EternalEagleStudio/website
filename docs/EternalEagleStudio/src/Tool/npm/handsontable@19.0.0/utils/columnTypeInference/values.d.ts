/**
 * The most fraction digits a numeric format asks for. `Intl.NumberFormat` throws above 100, and a
 * column of measured values never needs more than this.
 */
export declare const MAX_FRACTION_DIGITS = 20;
/**
 * A number value split into the parts the column-level reading needs.
 */
export interface NumberParts {
    /**
     * The digits and separators, with the sign, currency, and percent sign removed.
     */
    body: string;
    /**
     * Whether the value was negative: a minus sign, or accounting parentheses.
     */
    negative: boolean;
    /**
     * The power of ten the value carried in exponent notation (`1.23E+15` is `15`), or `0`.
     */
    exponent: number;
    /**
     * The currency symbol the value carried, or `null`.
     */
    currencySymbol: string | null;
    /**
     * Whether the value ended with a percent sign.
     */
    percent: boolean;
}
/**
 * How a numeric column reads its values: the decimal separator, the currency, and whether the
 * values are percentages.
 */
export interface NumberMode {
    /**
     * The decimal separator. The other of `.` and `,` is the grouping separator.
     */
    decimalSeparator: '.' | ',';
    /**
     * The column's currency symbol. A value with another symbol does not belong to the column.
     */
    currencySymbol: string | null;
    /**
     * Whether the column holds percentages. A value without a percent sign does not belong to it.
     */
    percent: boolean;
}
/**
 * A date value read into its ISO form, plus whether it was written zero-padded.
 */
export interface DateReading {
    /**
     * The date as `YYYY-MM-DD`.
     */
    iso: string;
    /**
     * Whether the month was written with two digits.
     */
    paddedMonth: boolean;
    /**
     * Whether the day was written with two digits.
     */
    paddedDay: boolean;
}
/**
 * A date format from the `dateFormats` option, compiled once into the regular expression that reads
 * it.
 */
export interface CompiledDateFormat {
    /**
     * The format as it was given (`DD/MM/YYYY`).
     */
    pattern: string;
    /**
     * Matches a whole trimmed value written in the format.
     */
    regex: RegExp;
    /**
     * The capture group of the year, the month, and the day.
     */
    groups: {
        year: number;
        month: number;
        day: number;
    };
    /**
     * The digits a value has when the format is only fixed-width tokens (`DDMMYYYY` is `8`), or `null`
     * when it has a literal or a one-or-two-digit token. A whole number lost its leading zeros, so it
     * is padded back to this width before it is read.
     */
    width: number | null;
    /**
     * Whether a value in this format can also be read as a number: no literal, or a single `.` or `,`.
     * Only then does a column of such values tie with `numeric`.
     */
    numberLike: boolean;
}
/**
 * The words a checkbox column reads as `true` and as `false`, besides `true` and `false` themselves.
 */
export interface BooleanValues {
    /**
     * The words read as `true`.
     */
    true: string[];
    /**
     * The words read as `false`.
     */
    false: string[];
}
/**
 * A time value read into the `HH:mm:ss` form, plus the parts the column's format follows.
 */
export interface TimeReading {
    /**
     * The time as `HH:mm:ss`.
     */
    value: string;
    /**
     * Whether the value carried seconds.
     */
    hasSeconds: boolean;
    /**
     * Whether the value carried an `AM`/`PM` marker.
     */
    hour12: boolean;
}
/**
 * A date-time value read into the `YYYY-MM-DDTHH:mm:ss` form, plus the parts the column's format
 * follows. A date without a time reads as midnight.
 */
export interface DateTimeReading {
    /**
     * The date and time as `YYYY-MM-DDTHH:mm:ss`.
     */
    iso: string;
    /**
     * Whether the value carried a time. A `Date` always does.
     */
    hasTime: boolean;
    /**
     * Whether a `Date` has a nonzero second, read in UTC so it does not depend on the host's time zone.
     * Always `false` for a string, whose seconds are in `written`.
     */
    hasDateSeconds: boolean;
    /**
     * The written form of a string value, which the column's format follows, or `null` for a `Date`,
     * whose text says nothing about how the column is written.
     */
    written: {
        /**
         * Whether the month was written with two digits.
         */
        paddedMonth: boolean;
        /**
         * Whether the day was written with two digits.
         */
        paddedDay: boolean;
        /**
         * Whether the time carried seconds.
         */
        hasSeconds: boolean;
        /**
         * Whether the time carried an `AM`/`PM` marker.
         */
        hour12: boolean;
    } | null;
}
/**
 * Whether a value is blank: `null`, `undefined`, or a string of whitespace only.
 */
export declare function isBlank(value: unknown): boolean;
/**
 * Splits a number-shaped string into its sign, currency symbol, percent sign, and body. Returns
 * `null` for anything that is not one. The body is checked against a separator grammar later, per
 * column.
 */
export declare function splitNumberParts(text: string): NumberParts | null;
/**
 * Whether a number body is an integer part that starts with a zero followed by another digit
 * (`00123`, `02134`), which marks a code such as a ZIP or an ID rather than a quantity.
 */
export declare function hasLeadingZero(body: string): boolean;
/**
 * Whether a number body is valid under the given decimal separator. A leading zero followed by a
 * digit is rejected under both, since it marks a code rather than a quantity, and so is a value
 * with more significant digits than a number holds.
 */
export declare function isNumberBody(body: string, decimalSeparator: '.' | ','): boolean;
/**
 * Whether a number body is grouped: it holds a character other than a digit and the decimal
 * separator.
 */
export declare function isGroupedBody(body: string, decimalSeparator: '.' | ','): boolean;
/**
 * Counts the digits after the decimal separator.
 */
export declare function countFractionDigits(body: string, decimalSeparator: '.' | ','): number;
/**
 * Counts the fraction digits of a number as it prints at 15 significant digits, which drops the
 * noise of binary arithmetic (`0.30000000000000004` counts 1). A number printed in exponent form
 * counts the digits it has after the decimal point once written out (`1.5e-7` counts 8).
 */
export declare function countNumberFractionDigits(value: number): number;
/**
 * Reads a value as a number under the column's mode, or returns `null` when it does not belong to
 * the column. A percentage is divided by 100 by moving the exponent, which keeps `7.25%` exactly
 * `0.0725` instead of the nearest result of a floating-point division.
 */
export declare function readNumber(value: unknown, mode: NumberMode): number | null;
/**
 * `readNumber()` for a value whose string form was already split, so a detector that reads every
 * value several ways splits each one once.
 */
export declare function readSplitNumber(value: unknown, parts: NumberParts | null, mode: NumberMode): number | null;
/**
 * Reads a value as a boolean: a boolean, or `true`/`false` in any case.
 */
export declare function readBoolean(value: unknown): boolean | null;
/**
 * Builds a boolean reader that also reads the given words, compared trimmed and in any case (see
 * `foldWord`). A word listed on both sides, `true` and `false` included, reads as neither.
 */
export declare function createBooleanReader(words: BooleanValues): (value: unknown) => boolean | null;
/**
 * Splits a year-last date into its first part, its second part, and its separator, or returns `null`
 * for another shape.
 */
export declare function splitYearLastDate(value: unknown): [number, number, string] | null;
/**
 * Compiles a date format such as `DD/MM/YYYY` or `YYYYMMDD`. The tokens are `YYYY`, `MM` and `DD`
 * (two digits), and `M` and `D` (one or two); every other character is matched as it is. Returns
 * `null` for a format that does not hold exactly one year, one month and one day token, or that
 * holds another letter.
 */
export declare function compileDateFormat(pattern: unknown): CompiledDateFormat | null;
/**
 * Reads a value as a date. With `format`, a value the format matches is read with it, and any other
 * value only as a year-first date. Without one, a year-first date is read as year, month, day, and a
 * year-last one follows `order`. A whole number is read only with a format (`20260312` with
 * `YYYYMMDD`). Returns `null` for anything else, including a day the month does not have.
 */
export declare function readDate(value: unknown, order: 'DMY' | 'MDY', format?: CompiledDateFormat | null): DateReading | null;
/**
 * A string value split into its date part and its time part.
 */
export interface DateTimeParts {
    /**
     * The date part, or the whole trimmed value when it has no time part.
     */
    date: string;
    /**
     * The time part, or `null` when there is none.
     */
    time: string | null;
}
/**
 * Splits a date-time string into its date part and its time part. A value with no time part comes
 * back whole as the date part, with a `null` time.
 */
export declare function splitDateTime(value: unknown): DateTimeParts | null;
/**
 * Reads a value as a date-time: a date as `readDate()` reads it (with `format` when one is listed), optionally followed by a time as
 * `readTime()` reads it, or a valid `Date`. Returns `null` for anything else. A time zone or an offset
 * (`Z`, `+02:00`) is unread, because the grid reads local time. A nonzero fraction of a second is unread
 * too: the value is converted to `YYYY-MM-DDTHH:mm:ss`, and a written value keeps its text rather than
 * lose a part. An all-zero fraction (`14:30:00.000`) loses nothing and is read.
 */
export declare function readDateTime(value: unknown, order: 'DMY' | 'MDY', format?: CompiledDateFormat | null): DateTimeReading | null;
/**
 * `readDateTime()` for a value whose string form was already split, so a detector that reads every
 * value splits each one once.
 */
export declare function readSplitDateTime(value: unknown, parts: DateTimeParts | null, order: 'DMY' | 'MDY', format?: CompiledDateFormat | null): DateTimeReading | null;
/**
 * Reads a value as a time in the `HH:mm:ss` form. Returns `null` for anything else, including an
 * hour, minute, or second out of range.
 */
export declare function readTime(value: unknown): TimeReading | null;
