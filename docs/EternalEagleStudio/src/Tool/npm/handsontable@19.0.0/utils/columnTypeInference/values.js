"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get MAX_FRACTION_DIGITS () {
        return MAX_FRACTION_DIGITS;
    },
    get compileDateFormat () {
        return compileDateFormat;
    },
    get countFractionDigits () {
        return countFractionDigits;
    },
    get countNumberFractionDigits () {
        return countNumberFractionDigits;
    },
    get createBooleanReader () {
        return createBooleanReader;
    },
    get hasLeadingZero () {
        return hasLeadingZero;
    },
    get isBlank () {
        return isBlank;
    },
    get isGroupedBody () {
        return isGroupedBody;
    },
    get isNumberBody () {
        return isNumberBody;
    },
    get readBoolean () {
        return readBoolean;
    },
    get readDate () {
        return readDate;
    },
    get readDateTime () {
        return readDateTime;
    },
    get readNumber () {
        return readNumber;
    },
    get readSplitDateTime () {
        return readSplitDateTime;
    },
    get readSplitNumber () {
        return readSplitNumber;
    },
    get readTime () {
        return readTime;
    },
    get splitDateTime () {
        return splitDateTime;
    },
    get splitNumberParts () {
        return splitNumberParts;
    },
    get splitYearLastDate () {
        return splitYearLastDate;
    }
});
const _dateTime = require("../../helpers/dateTime");
const _currencySymbols = require("../currencySymbols");
/**
 * An ungrouped number body with a dot decimal (`1234`, `0.5`, `.5`).
 */ const DOT_PLAIN_REGEX = /^(?:\d+(?:\.\d+)?|\.\d+)$/;
/**
 * A grouped number body with a dot decimal (`1,234.56`, `1 234.56`, `1'234.56`). One grouping
 * character is used throughout a value (the backreference), and a grouped value never starts with
 * `0`, so `0.123` reads as a dot decimal only.
 */ const DOT_GROUPED_REGEX = /^[1-9]\d{0,2}([,\u0020\u00a0\u202f'\u2019])\d{3}(?:\1\d{3})*(?:\.\d+)?$/;
/**
 * An ungrouped number body with a comma decimal (`1234`, `0,5`, `,5`).
 */ const COMMA_PLAIN_REGEX = /^(?:\d+(?:,\d+)?|,\d+)$/;
/**
 * A grouped number body with a comma decimal (`1.234,56`, `1 234,56`), under the same rules as
 * `DOT_GROUPED_REGEX`.
 */ const COMMA_GROUPED_REGEX = /^[1-9]\d{0,2}([.\u0020\u00a0\u202f])\d{3}(?:\1\d{3})*(?:,\d+)?$/;
/**
 * An integer grouped by plain spaces (`601 234 567`). The spaces locales write in a number are
 * U+00A0 and U+202F, so plain ones are how a phone number is typed.
 */ const PLAIN_SPACE_GROUPED_REGEX = /^\d{1,3}(?: \d{3}){2,}$/;
/**
 * The characters a number body may hold: digits, the two decimal separators, and the grouping
 * characters locales write (a space, a no-break space, a narrow no-break space, and an apostrophe).
 */ const NUMBER_BODY_CHARS_REGEX = /^[\d.,\u0020\u00a0\u202f'\u2019]+$/;
/**
 * The most significant digits a value may carry and still be stored as a number without change.
 * A double holds 15 of them exactly, which is also the limit Excel applies; a longer value (a card
 * number, a long order ID) stays text instead of being rounded.
 */ const MAX_SIGNIFICANT_DIGITS = 15;
const MAX_FRACTION_DIGITS = 20;
/**
 * A zero followed by another digit: a ZIP code or an ID such as `00123`, whose zeros a number
 * would drop.
 */ const LEADING_ZERO_REGEX = /^0\d/;
/**
 * A date in the ISO form: `2026-03-12`. It is what a value is read as when no listed format matches.
 * The groups follow `YEAR_FIRST_DATE_REGEX` (year, separator, month, day), so one reader takes both.
 */ const ISO_DATE_REGEX = /^(\d{4})(-)(\d{2})\2(\d{2})$/;
/**
 * A date with a four-digit year first (`2026-03-12`, `2026/3/12`, `2026.03.12`).
 */ const YEAR_FIRST_DATE_REGEX = /^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})$/;
/**
 * A date with a four-digit year last (`12/03/2026`, `1.4.2026`), whose day and month order is
 * resolved per column.
 */ const YEAR_LAST_DATE_REGEX = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4})$/;
/**
 * A time with an optional seconds part and an optional `AM`/`PM` marker (`9:05`, `14:30:00`,
 * `9:05 PM`, `12:00am`).
 */ const TIME_VALUE_REGEX = /^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([ap])m)?$/i;
/**
 * A fraction of a second that is all zeros after the seconds (`.000`, `.000000`), which MySQL, SQL
 * Server, and Postgres write. It carries no information, so it is dropped; a nonzero one is not.
 */ const ZERO_FRACTION_REGEX = /(:\d{2})\.0+$/;
/**
 * A date followed by a time (`2026-03-12T14:30`, `12/03/2026 9:05 PM`, `3/12/2026, 2:30 PM`): the date
 * part, then a `T`, whitespace, or a comma and whitespace (what `Intl` writes under `en-US`), then the
 * rest, which has to read as a time.
 */ const DATE_TIME_VALUE_REGEX = /^([\d/.-]+)(?:T|,?\s+)(\S.*)$/;
function isBlank(value) {
    return value === null || value === undefined || typeof value === 'string' && value.trim() === '';
}
/**
 * Removes an ISO 4217 code (`USD 12`, `12.00 USD`) from either end of a value. The code is its own
 * symbol, so `$` and `USD` are different symbols to the column even though they are one currency.
 */ function takeCurrencyCode(text) {
    const head = text.slice(0, 3);
    const tail = text.slice(-3);
    // A space between the code and the digits: `PLN1` and `TOP10` are not amounts.
    if (text.length > 4 && /\s/.test(text[3]) && (0, _currencySymbols.isCurrencyCode)(head)) {
        return {
            currencySymbol: head,
            rest: text.slice(3).trim()
        };
    }
    if (text.length > 4 && /\s/.test(text[text.length - 4]) && (0, _currencySymbols.isCurrencyCode)(tail)) {
        return {
            currencySymbol: tail,
            rest: text.slice(0, -3).trim()
        };
    }
    return null;
}
/**
 * Splits an exponent off a number body (`1.23E+15` gives `1.23` and `15`). A body without a
 * well-formed exponent comes back whole, with `0`.
 */ function takeExponent(body) {
    const index = body.search(/e/i);
    const tail = index > 0 ? body.slice(index + 1) : '';
    return /^[+-]?\d{1,3}$/.test(tail) ? {
        body: body.slice(0, index),
        exponent: Number(tail)
    } : {
        body,
        exponent: 0
    };
}
/**
 * Removes a currency symbol from either end of a value and returns it, or `null` when there is none.
 */ function takeCurrency(text) {
    const code = takeCurrencyCode(text);
    if (code) {
        return code;
    }
    for (const symbol of _currencySymbols.CURRENCY_SYMBOLS){
        if (text.startsWith(symbol)) {
            return {
                currencySymbol: symbol,
                rest: text.slice(symbol.length).trim()
            };
        }
        if (text.endsWith(symbol)) {
            return {
                currencySymbol: symbol,
                rest: text.slice(0, -symbol.length).trim()
            };
        }
    }
    return {
        currencySymbol: null,
        rest: text
    };
}
function splitNumberParts(text) {
    // `Intl` writes U+2212 MINUS SIGN for negative numbers under some locales (`sv-SE`, `fi-FI`).
    let rest = text.trim().replaceAll('\u2212', '-');
    const percent = rest.endsWith('%');
    if (percent) {
        rest = rest.slice(0, -1).trim();
    }
    // Accounting writes a negative amount in parentheses: `(1,234.00)`.
    const accounting = rest.startsWith('(') && rest.endsWith(')');
    if (accounting) {
        rest = rest.slice(1, -1).trim();
    }
    const signed = rest.startsWith('+') || rest.startsWith('-');
    let negative = accounting || signed && rest[0] === '-';
    if (signed) {
        rest = rest.slice(1).trim();
    }
    const { currencySymbol, rest: afterCurrency } = takeCurrency(rest);
    let body = afterCurrency;
    let exponent = 0;
    // `$-3.25` carries its sign after the symbol; a value that already had a sign cannot have two.
    if (!signed && currencySymbol !== null && body.startsWith('-')) {
        negative = true;
        body = body.slice(1).trim();
    }
    ({ body, exponent } = takeExponent(body));
    // A `+` in front of digits grouped by spaces is a phone number (`+48 601 234 567`), not a quantity.
    // A decimal part (`+1 234,5`) says it is a quantity.
    if (signed && !negative && /\s/.test(body) && !/[.,]/.test(body)) {
        return null;
    }
    // Nine digits or more grouped by plain spaces, with no currency and no percent sign, read as a phone
    // number (`601 234 567`). A currency (`1 234 567 890 \u20ac`) or a no-break space (what `Intl` writes
    // for fr-FR and pl-PL) says it is a quantity.
    const phoneLike = PLAIN_SPACE_GROUPED_REGEX.test(body) && body.replaceAll(' ', '').length >= 9;
    if (currencySymbol === null && !percent && phoneLike) {
        return null;
    }
    return NUMBER_BODY_CHARS_REGEX.test(body) ? {
        body,
        negative,
        exponent,
        currencySymbol,
        percent
    } : null;
}
/**
 * Counts the significant digits of a number body: every digit after the leading zeros, without the
 * trailing zeros of the fraction, which change nothing in the stored number.
 */ function countSignificantDigits(body, decimalSeparator) {
    const separator = body.indexOf(decimalSeparator);
    const integerPart = separator === -1 ? body : body.slice(0, separator);
    let fraction = separator === -1 ? '' : body.slice(separator + 1);
    // A loop, not `replace(/0+$/, '')`: that pattern backtracks quadratically on a long run of zeros.
    let end = fraction.length;
    while(end > 0 && fraction[end - 1] === '0'){
        end -= 1;
    }
    fraction = fraction.slice(0, end);
    return `${integerPart.replace(/\D/g, '')}${fraction}`.replace(/^0+/, '').length;
}
function hasLeadingZero(body) {
    return LEADING_ZERO_REGEX.test(body);
}
function isNumberBody(body, decimalSeparator) {
    if (hasLeadingZero(body) || countSignificantDigits(body, decimalSeparator) > MAX_SIGNIFICANT_DIGITS) {
        return false;
    }
    return decimalSeparator === '.' ? DOT_PLAIN_REGEX.test(body) || DOT_GROUPED_REGEX.test(body) : COMMA_PLAIN_REGEX.test(body) || COMMA_GROUPED_REGEX.test(body);
}
function isGroupedBody(body, decimalSeparator) {
    for(let index = 0; index < body.length; index++){
        const code = body.charCodeAt(index);
        if ((code < 48 || code > 57) && body[index] !== decimalSeparator) {
            return true;
        }
    }
    return false;
}
function countFractionDigits(body, decimalSeparator) {
    const index = body.indexOf(decimalSeparator);
    return index === -1 ? 0 : body.length - index - 1;
}
function countNumberFractionDigits(value) {
    const printed = String(Number(value.toPrecision(MAX_SIGNIFICANT_DIGITS)));
    const match = /^-?\d+(?:\.(\d+))?(?:e([+-]\d+))?$/i.exec(printed);
    return match ? Math.max(0, (match[1]?.length ?? 0) - Number(match[2] ?? 0)) : 0;
}
function readNumber(value, mode) {
    return readSplitNumber(value, typeof value === 'string' ? splitNumberParts(value) : null, mode);
}
function readSplitNumber(value, parts, mode) {
    if (typeof value === 'number') {
        return Number.isFinite(value) && !mode.percent ? value : null;
    }
    if (parts === null) {
        return null;
    }
    const otherCurrency = parts.currencySymbol !== null && parts.currencySymbol !== mode.currencySymbol;
    if (parts.percent !== mode.percent || otherCurrency || !isNumberBody(parts.body, mode.decimalSeparator)) {
        return null;
    }
    // A loop and not a spread: this runs per cell, and an array per cell shows in a profile.
    let plain = '';
    for(let index = 0; index < parts.body.length; index++){
        const char = parts.body[index];
        const code = parts.body.charCodeAt(index);
        if (code >= 48 && code <= 57) {
            plain += char;
        } else if (char === mode.decimalSeparator) {
            plain += '.';
        }
    }
    const exponent = parts.exponent - (mode.percent ? 2 : 0);
    const number = Number(`${parts.negative ? '-' : ''}${plain}${exponent === 0 ? '' : `e${exponent}`}`);
    // `1.5E-400` underflows to zero. A nonzero value that reads as zero is data loss, so it is unread.
    const underflowed = number === 0 && /[1-9]/.test(plain);
    return Number.isFinite(number) && !underflowed ? number : null;
}
function readBoolean(value) {
    if (typeof value === 'boolean') {
        return value;
    }
    if (typeof value === 'string') {
        const text = value.trim().toLowerCase();
        if (text === 'true' || text === 'false') {
            return text === 'true';
        }
    }
    return null;
}
/**
 * Folds a word for comparison: trimmed, lower case, and with the Turkish and Azeri dotted and dotless
 * `i` made one letter. `'HAYIR'.toLowerCase()` is `hayir` and never matches a listed Turkish
 * `hay\u0131r`, and a lowered dotted capital I carries a combining dot (U+0307). The fold takes no
 * locale on purpose: the converter has none, and the locale of a CSV is rarely the grid's.
 */ function foldWord(text) {
    return text.trim().toLowerCase().normalize('NFD').replace(/\u0307/g, '').replace(/\u0131/g, 'i');
}
function createBooleanReader(words) {
    const lookup = new Map([
        [
            'true',
            true
        ],
        [
            'false',
            false
        ]
    ]);
    const conflicts = new Set();
    const add = (word, meaning)=>{
        const key = foldWord(word);
        if (lookup.has(key) && lookup.get(key) !== meaning) {
            conflicts.add(key);
        }
        lookup.set(key, meaning);
    };
    words.true.forEach((word)=>add(word, true));
    words.false.forEach((word)=>add(word, false));
    conflicts.forEach((key)=>lookup.delete(key));
    return (value)=>{
        if (typeof value === 'boolean') {
            return value;
        }
        // A listed `1` or `0` reads a number cell too: API data often carries them as numbers.
        const text = typeof value === 'number' && Number.isFinite(value) ? String(value) : value;
        return typeof text === 'string' ? lookup.get(foldWord(text)) ?? null : null;
    };
}
/**
 * Builds an ISO date from its parts, or returns `null` for a date the calendar does not have.
 */ function toIsoDate(year, month, day) {
    const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    return (0, _dateTime.isValidISODate)(iso) ? iso : null;
}
function splitYearLastDate(value) {
    const match = typeof value === 'string' ? YEAR_LAST_DATE_REGEX.exec(value.trim()) : null;
    return match ? [
        Number(match[1]),
        Number(match[3]),
        match[2]
    ] : null;
}
/**
 * The tokens a date format may hold, the part of the date each one names, and what it matches.
 */ const DATE_FORMAT_TOKENS = {
    YYYY: {
        field: 'year',
        source: '(\\d{4})'
    },
    MM: {
        field: 'month',
        source: '(\\d{2})'
    },
    M: {
        field: 'month',
        source: '(\\d{1,2})'
    },
    DD: {
        field: 'day',
        source: '(\\d{2})'
    },
    D: {
        field: 'day',
        source: '(\\d{1,2})'
    }
};
/**
 * Splits a date format into runs of one repeated letter (`YYYY`, `MM`) and runs of anything else.
 */ const DATE_FORMAT_PART_REGEX = /([A-Za-z])\1*|[^A-Za-z]+/g;
function compileDateFormat(pattern) {
    if (typeof pattern !== 'string') {
        return null;
    }
    const groups = {};
    let source = '';
    let group = 0;
    let previous = '';
    let literals = '';
    let width = 0;
    // Values are read trimmed, so a format is too: `'DD/MM/YYYY '` would otherwise never match.
    for (const [part] of pattern.trim().matchAll(DATE_FORMAT_PART_REGEX)){
        const isLetters = /^[A-Za-z]/.test(part);
        const token = isLetters ? DATE_FORMAT_TOKENS[part] : undefined;
        // `YYYYMD` cannot tell `2026111` as 1 November from 11 January, so a one-or-two-digit token
        // needs a literal on the side where it meets another token.
        const ambiguous = token !== undefined && previous in DATE_FORMAT_TOKENS && (part.length === 1 || previous.length === 1);
        if (isLetters && (token === undefined || groups[token.field] !== undefined || ambiguous)) {
            return null;
        }
        previous = part;
        if (token) {
            group += 1;
            groups[token.field] = group;
            source += token.source;
            width = width !== null && part.length > 1 ? width + part.length : null;
        } else {
            literals += part;
            source += part.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
        }
    }
    const { year, month, day } = groups;
    if (year === undefined || month === undefined || day === undefined) {
        return null;
    }
    return {
        pattern,
        regex: new RegExp(`^${source}$`),
        groups: {
            year,
            month,
            day
        },
        width: literals === '' ? width : null,
        numberLike: literals === '' || literals === '.' || literals === ','
    };
}
/**
 * Splits a trimmed value into its date parts. With a listed format, the value is read with it, and
 * otherwise only as an ISO date (`2026-03-12`): the looser year-first form takes `/` and `.` too, and
 * would read `2026/12/3` as December in a column of `YYYY/DD/MM`. Without a format, a year-first date
 * is read as year, month, day, and a year-last one in `order`.
 */ function splitDate(text, order, format) {
    const match = format ? format.regex.exec(text) : null;
    if (format && match) {
        return {
            year: match[format.groups.year],
            month: match[format.groups.month],
            day: match[format.groups.day]
        };
    }
    const yearFirst = (format ? ISO_DATE_REGEX : YEAR_FIRST_DATE_REGEX).exec(text);
    if (yearFirst) {
        return {
            year: yearFirst[1],
            month: yearFirst[3],
            day: yearFirst[4]
        };
    }
    const yearLast = format ? null : YEAR_LAST_DATE_REGEX.exec(text);
    if (!yearLast) {
        return null;
    }
    const [first, second] = [
        yearLast[1],
        yearLast[3]
    ];
    return order === 'MDY' ? {
        year: yearLast[4],
        month: first,
        day: second
    } : {
        year: yearLast[4],
        month: second,
        day: first
    };
}
/**
 * Writes a whole number as the digits a format reads. The leading zeros a number lost come back for a
 * fixed-width format, so `1032026` is `01032026` for `DDMMYYYY`.
 */ function toDigits(value, format) {
    return value < 0 ? String(value) : String(value).padStart(format.width ?? 0, '0');
}
/**
 * The lowest year a whole number is read as. A number such as `101` or `1010001` is a quantity or an
 * ID far more often than the year 1 that padding would make of it.
 */ const MIN_NUMBER_YEAR = 1000;
function readDate(value, order, format = null) {
    const text = format && Number.isInteger(value) ? toDigits(value, format) : value;
    if (typeof text !== 'string') {
        return null;
    }
    const parts = splitDate(text.trim(), order, format);
    if (parts && typeof value === 'number' && Number(parts.year) < MIN_NUMBER_YEAR) {
        return null;
    }
    const iso = parts ? toIsoDate(parts.year, parts.month, parts.day) : null;
    return parts && iso ? {
        iso,
        paddedMonth: parts.month.length === 2,
        paddedDay: parts.day.length === 2
    } : null;
}
/**
 * The first instant a `Date` may hold to be read: one day past the start of year 1000 in UTC, so its
 * local year is at least 1000 in every time zone, as `isValidISODateTime` requires four digits.
 */ const MIN_DATE_TIME = Date.UTC(1000, 0, 2);
/**
 * The last instant a `Date` may hold to be read: the start of the last day of year 9999 in UTC, so its
 * local year is at most 9999 in every time zone.
 */ const MAX_DATE_TIME = Date.UTC(9999, 11, 31);
function splitDateTime(value) {
    if (typeof value !== 'string') {
        return null;
    }
    const text = value.trim();
    const match = DATE_TIME_VALUE_REGEX.exec(text);
    return match ? {
        date: match[1],
        time: match[2].replace(ZERO_FRACTION_REGEX, '$1')
    } : {
        date: text,
        time: null
    };
}
/**
 * Pads a part of a date or a time to two digits.
 */ function padTwo(part) {
    return String(part).padStart(2, '0');
}
/**
 * Reads a `Date` by its local wall clock, which is how the grid reads an `intl-datetime` value. The
 * milliseconds are dropped, since the stored shape has none. Returns `null` for an invalid `Date`, and
 * for one whose year cannot be written with four digits. That bound is checked on the instant, not on
 * the local year, so whether a `Date` is read never depends on the host's time zone.
 */ function readDateObject(value) {
    const time = value.getTime();
    if (Number.isNaN(time) || time < MIN_DATE_TIME || time > MAX_DATE_TIME) {
        return null;
    }
    const date = `${value.getFullYear()}-${padTwo(value.getMonth() + 1)}-${padTwo(value.getDate())}`;
    const clock = `${padTwo(value.getHours())}:${padTwo(value.getMinutes())}:${padTwo(value.getSeconds())}`;
    return {
        iso: `${date}T${clock}`,
        hasTime: true,
        hasDateSeconds: value.getUTCSeconds() !== 0,
        written: null
    };
}
function readDateTime(value, order, format = null) {
    return readSplitDateTime(value, splitDateTime(value), order, format);
}
function readSplitDateTime(value, parts, order, format = null) {
    if (value instanceof Date) {
        return readDateObject(value);
    }
    if (parts === null) {
        return null;
    }
    const date = readDate(parts.date, order, format);
    const time = parts.time === null ? null : readTime(parts.time);
    if (date === null || parts.time !== null && time === null) {
        return null;
    }
    return {
        iso: `${date.iso}T${time?.value ?? '00:00:00'}`,
        hasTime: time !== null,
        hasDateSeconds: false,
        written: {
            paddedMonth: date.paddedMonth,
            paddedDay: date.paddedDay,
            hasSeconds: time?.hasSeconds ?? false,
            hour12: time?.hour12 ?? false
        }
    };
}
/**
 * Converts a 12-hour clock hour to a 24-hour one, or returns `null` when it is out of range.
 */ function toTwentyFourHour(hour, meridiem) {
    if (meridiem === undefined) {
        return hour <= 23 ? hour : null;
    }
    if (hour < 1 || hour > 12) {
        return null;
    }
    return hour % 12 + (meridiem.toLowerCase() === 'p' ? 12 : 0);
}
function readTime(value) {
    const match = typeof value === 'string' ? TIME_VALUE_REGEX.exec(value.trim()) : null;
    if (!match) {
        return null;
    }
    const hour = toTwentyFourHour(Number(match[1]), match[4]);
    const minute = Number(match[2]);
    const second = Number(match[3] ?? 0);
    if (hour === null || minute > 59 || second > 59) {
        return null;
    }
    return {
        value: `${padTwo(hour)}:${padTwo(minute)}:${padTwo(second)}`,
        hasSeconds: match[3] !== undefined,
        hour12: match[4] !== undefined
    };
}
