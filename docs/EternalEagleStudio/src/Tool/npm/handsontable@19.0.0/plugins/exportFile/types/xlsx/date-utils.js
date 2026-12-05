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
    get getDateNumFmt () {
        return getDateNumFmt;
    },
    get getDateTimeNumFmt () {
        return getDateTimeNumFmt;
    },
    get getTimeNumFmt () {
        return getTimeNumFmt;
    },
    get intlDateFmtToExcelNumFmt () {
        return intlDateFmtToExcelNumFmt;
    },
    get intlDateTimeFmtToExcelNumFmt () {
        return intlDateTimeFmtToExcelNumFmt;
    },
    get intlTimeFmtToExcelNumFmt () {
        return intlTimeFmtToExcelNumFmt;
    },
    get parseIsoDateTimeStringToSerial () {
        return parseIsoDateTimeStringToSerial;
    },
    get parseIsoStringToSerial () {
        return parseIsoStringToSerial;
    },
    get parseTimeStringToSerial () {
        return parseTimeStringToSerial;
    },
    get toExcelDateSerial () {
        return toExcelDateSerial;
    }
});
const _dates = require("../../../../utils/xlsxEngine/dates");
function toExcelDateSerial(date) {
    const localDateUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    return Math.round((localDateUtc - _dates.EXCEL_EPOCH_UTC) / _dates.MS_PER_DAY);
}
/**
 * The first year Excel's 1900 date system holds. A year before it has no serial: written as a
 * negative number, readers disagree about it (SheetJS shows nothing, ClosedXML a day off).
 */ const EXCEL_FIRST_YEAR = 1900;
/**
 * Builds the local date for parsed ISO parts, or `null` when Excel cannot hold it. `new Date(y, m, d)`
 * reads a year from 0 to 99 as 1900 plus that year, so `setFullYear` builds it instead; and a date
 * that does not exist (`2023-02-29`, `2023-13-01`) rolls over into another one, so the built date
 * must still carry the parsed year, month and day. Either case returns `null`, and the export then
 * writes the cell's text instead of a wrong serial.
 */ function toCalendarDate(year, month, day) {
    if (year < EXCEL_FIRST_YEAR) {
        return null;
    }
    const date = new Date(0);
    date.setFullYear(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return null;
    }
    return date;
}
function parseIsoStringToSerial(value) {
    if (!value) {
        return null;
    }
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
        return null;
    }
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const day = parseInt(match[3], 10);
    const date = toCalendarDate(year, month, day);
    if (date === null) {
        return null;
    }
    return toExcelDateSerial(date);
}
function parseTimeStringToSerial(value) {
    if (!value) {
        return null;
    }
    const str = String(value).trim();
    const match24 = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (match24) {
        const hours = parseInt(match24[1], 10);
        const minutes = parseInt(match24[2], 10);
        const seconds = match24[3] ? parseInt(match24[3], 10) : 0;
        if (hours > 23 || minutes > 59 || seconds > 59) {
            return null;
        }
        return (hours * 3600 + minutes * 60 + seconds) / 86400;
    }
    const match12 = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (match12) {
        let hours = parseInt(match12[1], 10);
        const minutes = parseInt(match12[2], 10);
        const seconds = match12[3] ? parseInt(match12[3], 10) : 0;
        const period = match12[4].toUpperCase();
        if (hours > 12 || minutes > 59 || seconds > 59) {
            return null;
        }
        if (period === 'AM' && hours === 12) {
            hours = 0;
        } else if (period === 'PM' && hours !== 12) {
            hours += 12;
        }
        return (hours * 3600 + minutes * 60 + seconds) / 86400;
    }
    return null;
}
function getDateNumFmt() {
    return 'mm-dd-yy';
}
function getTimeNumFmt() {
    return 'h:mm:ss';
}
function parseIsoDateTimeStringToSerial(value) {
    if (!value) {
        return null;
    }
    // Mirrors ISO_DATETIME_REGEX in helpers/dateTime.ts, but captures the year for local parsing.
    const match = String(value).match(/^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])(?:[T ]([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d{1,3})?)?)?$/);
    if (!match) {
        return null;
    }
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const day = parseInt(match[3], 10);
    const hours = match[4] ? parseInt(match[4], 10) : 0;
    const minutes = match[5] ? parseInt(match[5], 10) : 0;
    const seconds = match[6] ? parseInt(match[6], 10) : 0;
    const date = toCalendarDate(year, month, day);
    if (date === null) {
        return null;
    }
    const timeSerial = (hours * 3600 + minutes * 60 + seconds) / 86400;
    return toExcelDateSerial(date) + timeSerial;
}
function getDateTimeNumFmt() {
    return 'mm-dd-yy h:mm:ss';
}
/**
 * Excel month tokens keyed by the `Intl.DateTimeFormatOptions#month` value they stand for. `narrow`
 * has no Excel equivalent and is deliberately absent, so it drops out of the pattern.
 *
 * @private
 */ const MONTH_TOKENS = {
    numeric: 'm',
    '2-digit': 'mm',
    short: 'mmm',
    long: 'mmmm'
};
/**
 * Excel day-of-month tokens keyed by the `Intl.DateTimeFormatOptions#day` value they stand for.
 *
 * @private
 */ const DAY_TOKENS = {
    numeric: 'd',
    '2-digit': 'dd'
};
/**
 * Excel year tokens keyed by the `Intl.DateTimeFormatOptions#year` value they stand for.
 *
 * @private
 */ const YEAR_TOKENS = {
    numeric: 'yyyy',
    '2-digit': 'yy'
};
/**
 * Excel weekday-name tokens keyed by the `Intl.DateTimeFormatOptions#weekday` value they stand for.
 *
 * @private
 */ const WEEKDAY_TOKENS = {
    short: 'ddd',
    long: 'dddd'
};
/**
 * Excel hour tokens keyed by the `Intl.DateTimeFormatOptions#hour` value they stand for.
 *
 * @private
 */ const HOUR_TOKENS = {
    numeric: 'h',
    '2-digit': 'hh'
};
/**
 * Excel second tokens keyed by the `Intl.DateTimeFormatOptions#second` value they stand for.
 *
 * @private
 */ const SECOND_TOKENS = {
    numeric: 's',
    '2-digit': 'ss'
};
/**
 * Builds the date half of an Excel number format from `Intl.DateTimeFormatOptions`, in Excel's US
 * `m-d-y` order, so that the import's `excelDateFmtToIntlOptions` reads the same options back.
 * Omitted components are omitted from the pattern. A month NAME switches the separator to a space
 * (`mmmm yyyy`), because `mmmm-yyyy` is not a shape Excel writes.
 *
 * A weekday name is expressible on its own (`dddd`), which the import reads back as `weekday`, so
 * options naming only a weekday build a pattern rather than falling back and dropping it.
 *
 * Returns `null` when the options are missing, are a legacy pattern string, or name no date
 * component at all — the caller then falls back to the fixed format the export has always written.
 *
 * @private
 * @param {object|undefined} options The cell's Intl date options.
 * @returns {string|null}
 */ function buildDatePattern(options, locale) {
    if (!options || typeof options !== 'object') {
        return null;
    }
    const month = MONTH_TOKENS[options.month ?? ''];
    const day = DAY_TOKENS[options.day ?? ''];
    const year = YEAR_TOKENS[options.year ?? ''];
    const weekday = WEEKDAY_TOKENS[options.weekday ?? ''];
    const parts = [
        month,
        day,
        year
    ].filter((part)=>part !== undefined);
    if (parts.length === 0) {
        return weekday ?? null;
    }
    const localized = locale === undefined ? null : buildLocalizedDatePattern(options, locale, {
        month,
        day,
        year,
        weekday
    });
    if (localized !== null) {
        return localized;
    }
    const body = parts.join(month === 'mmm' || month === 'mmmm' ? ' ' : '-');
    return weekday === undefined ? body : `${weekday}, ${body}`;
}
/**
 * The literal characters a localized date pattern may carry between its components. Anything else
 * (a locale's era word, a right-to-left mark) makes the pattern fall back to the US order.
 */ const DATE_LITERAL_REGEX = /^[-./, ]+$/;
/**
 * Orders the date components and picks their separators the way the cell's locale renders them,
 * through `Intl.DateTimeFormat#formatToParts` — the same call the grid's date renderer makes. A
 * `de-DE` cell showing `15.01.2024` therefore exports `dd.mm.yyyy`, not `mm-dd-yyyy`, and Excel
 * shows what the grid showed. Returns `null` when the locale is malformed or a part cannot be
 * expressed, and the caller keeps the US order.
 */ function buildLocalizedDatePattern(options, locale, tokens) {
    let parts;
    try {
        parts = new Intl.DateTimeFormat(locale, {
            year: options.year,
            month: options.month,
            day: options.day,
            weekday: options.weekday
        }).formatToParts(new Date(Date.UTC(2024, 0, 15)));
    } catch  {
        return null;
    }
    const pattern = [];
    for (const part of parts){
        if (part.type === 'literal') {
            if (!DATE_LITERAL_REGEX.test(part.value)) {
                return null;
            }
            pattern.push(part.value);
        } else if (part.type === 'month' || part.type === 'day' || part.type === 'year' || part.type === 'weekday') {
            const token = tokens[part.type];
            if (token === undefined) {
                return null;
            }
            pattern.push(token);
        } else {
            return null;
        }
    }
    return pattern.join('').trim();
}
/**
 * Answers whether an hour-carrying format renders on a 12-hour clock. An explicit `hour12` decides
 * it; an unspecified one is resolved from the locale the way `Intl` does, because that is what the
 * grid rendered — the time renderer formats with `getDateTimeFormat(locale, timeFormat)`, an
 * `Intl.DateTimeFormat` built from the same `locale` cell property, so
 * `{ hour: '2-digit', minute: '2-digit' }` under `en-US` shows `09:30 AM`. Assuming 24-hour there
 * wrote `hh:mm`, which the import reads back as `hour12: false`, and the target grid then rendered
 * `09:30`.
 *
 * A malformed locale tag makes `Intl.DateTimeFormat` throw, which is treated as a 24-hour clock —
 * the shape the export has always written.
 *
 * @private
 * @param {object} options The cell's Intl time options, known to carry an hour.
 * @param {string|undefined} locale BCP 47 locale tag from the `locale` cell property.
 * @returns {boolean}
 */ function resolveHour12(options, locale) {
    if (options.hour12 !== undefined) {
        return options.hour12 === true;
    }
    try {
        return new Intl.DateTimeFormat(locale, options).resolvedOptions().hour12 === true;
    } catch  {
        return false;
    }
}
/**
 * Builds the time half of an Excel number format from `Intl.DateTimeFormatOptions`, in Excel's
 * `h:mm:ss` order. A minute is always written as `mm`: Excel reads an `m` run as a minute only when
 * an hour precedes it or a second follows it, and as a month everywhere else, so a minute with
 * neither neighbour cannot be expressed and returns `null` instead of an `mm` the import would read
 * back as a month.
 *
 * Returns `null` when the options are missing, are a legacy pattern string, or name no time
 * component at all.
 *
 * @private
 * @param {object|undefined} options The cell's Intl time options.
 * @param {string|undefined} locale BCP 47 locale tag from the `locale` cell property.
 * @returns {string|null}
 */ function buildTimePattern(options, locale) {
    if (!options || typeof options !== 'object') {
        return null;
    }
    const hour = HOUR_TOKENS[options.hour ?? ''];
    const minute = options.minute === undefined ? undefined : 'mm';
    const second = SECOND_TOKENS[options.second ?? ''];
    const parts = [
        hour,
        minute,
        second
    ].filter((part)=>part !== undefined);
    if (parts.length === 0 || minute !== undefined && hour === undefined && second === undefined) {
        return null;
    }
    const body = parts.join(':');
    return hour !== undefined && resolveHour12(options, locale) ? `${body} AM/PM` : body;
}
function intlDateFmtToExcelNumFmt(options, locale) {
    return buildDatePattern(options, locale) ?? getDateNumFmt();
}
function intlTimeFmtToExcelNumFmt(options, locale) {
    return buildTimePattern(options, locale) ?? getTimeNumFmt();
}
function intlDateTimeFmtToExcelNumFmt(options, locale) {
    const datePattern = buildDatePattern(options, locale);
    const timePattern = buildTimePattern(options, locale);
    if (datePattern === null || timePattern === null) {
        return getDateTimeNumFmt();
    }
    return `${datePattern} ${timePattern}`;
}
