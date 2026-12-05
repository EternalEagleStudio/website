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
    get cellDisplayValue () {
        return cellDisplayValue;
    },
    get exceedsElapsedFormat () {
        return exceedsElapsedFormat;
    },
    get excelDateFmtToIntlOptions () {
        return excelDateFmtToIntlOptions;
    },
    get excelNumFmtToIntlOptions () {
        return excelNumFmtToIntlOptions;
    },
    get excelWidthToPx () {
        return excelWidthToPx;
    },
    get inferCellType () {
        return inferCellType;
    },
    get isValueOutsideFormat () {
        return isValueOutsideFormat;
    },
    get pointsToPx () {
        return pointsToPx;
    },
    get resolveListSource () {
        return resolveListSource;
    },
    get serialToIsoDate () {
        return serialToIsoDate;
    },
    get serialToIsoDateTime () {
        return serialToIsoDateTime;
    },
    get serialToTimeString () {
        return serialToTimeString;
    },
    get toDisplayText () {
        return toDisplayText;
    },
    get toGridValue () {
        return toGridValue;
    }
});
const _cellRef = require("../../utils/xlsxEngine/cellRef");
const _dates = require("../../utils/xlsxEngine/dates");
const _units = require("../../utils/xlsxEngine/units");
const _numFmtCode = require("../../utils/xlsxEngine/numFmtCode");
/**
 * The format codes a number pattern may be composed of once its currency token and percent sign are
 * captured: digit placeholders, the grouping comma, the decimal point and spacing.
 */ const PLAIN_NUMBER_PATTERN_REGEX = /^[#0,.\s]+$/;
/**
 * Splits a decoration-stripped, lower-cased number format into elapsed-time sections (`[h]`,
 * `[mm]`, `[ss]`), runs of one repeated format letter, the `AM/PM` marker in either of its two
 * spellings, and the single characters between them. An `m` run has to be read next to its
 * neighbours, so a run is the smallest useful token.
 */ const FORMAT_TOKEN_REGEX = /\[(?:h+|m+|s+)\]|am\/pm|a\/p|y+|m+|d+|h+|s+|./g;
/**
 * The format letter a token is a run of (an elapsed-time section counts as its letter), or an empty
 * string for a separator or the `AM/PM` marker.
 */ function tokenCode(token) {
    const match = /^\[?([ymdhs])/.exec(token);
    return match ? match[1] : '';
}
/**
 * Writes the option an elapsed-time section stands for. `[m]` and `[s]` are always a minute and a
 * second, whatever surrounds them. `[h]` writes an `hour`: leaving the hour out showed `13:30` as
 * `30` and every whole hour as `0`. `Intl.DateTimeFormat` has no elapsed components, so these
 * options fit only a duration under the leading section's capacity (a day for `[h]`, an hour for
 * `[m]`, a minute for `[s]`); `inferCellType` keeps a longer one a number (`exceedsElapsedFormat`).
 */ function applyElapsedToken(options, token) {
    const length = token.length - 2;
    if (token[1] === 'h') {
        options.hour = length >= 2 ? '2-digit' : 'numeric';
    } else if (token[1] === 'm') {
        options.minute = length >= 2 ? '2-digit' : 'numeric';
    } else if (token[1] === 's') {
        options.second = length >= 2 ? '2-digit' : 'numeric';
    }
}
/**
 * Reads the format letter of the nearest run in one direction, skipping separators. Returns an
 * empty string when there is none.
 */ function neighborCode(tokens, index, step) {
    for(let i = index + step; i >= 0 && i < tokens.length; i += step){
        const code = tokenCode(tokens[i]);
        if (code !== '') {
            return code;
        }
    }
    return '';
}
/**
 * Writes the option an `m` run stands for. Excel reads `m` as a minute when an hour run precedes it
 * or a second run follows it, and as a month everywhere else; `mmm` and `mmmm` are month names.
 */ function applyMonthOrMinute(options, tokens, index) {
    const length = tokens[index].length;
    if (neighborCode(tokens, index, -1) === 'h' || neighborCode(tokens, index, 1) === 's') {
        options.minute = length >= 2 ? '2-digit' : 'numeric';
        return;
    }
    if (length >= 3) {
        options.month = length >= 4 ? 'long' : 'short';
        return;
    }
    options.month = length === 2 ? '2-digit' : 'numeric';
}
/**
 * Writes the option a `d` run stands for. Excel reads one or two `d`s as the day of the month and
 * three or more as the weekday NAME, which is a different `Intl.DateTimeFormatOptions` key — so
 * `ddd`/`dddd` must not be read as a zero-padded day.
 */ function applyDayOrWeekday(options, tokens, index) {
    const length = tokens[index].length;
    if (length >= 3) {
        options.weekday = length >= 4 ? 'long' : 'short';
        return;
    }
    options.day = length === 2 ? '2-digit' : 'numeric';
}
/**
 * Writes the option one token stands for. A doubled run is a zero-padded component, a single one
 * is not, which is exactly the `'2-digit'` / `'numeric'` split.
 */ function applyFormatToken(options, tokens, index) {
    const length = tokens[index].length;
    if (tokens[index].startsWith('[')) {
        applyElapsedToken(options, tokens[index]);
        return;
    }
    switch(tokenCode(tokens[index])){
        case 'y':
            options.year = length >= 3 ? 'numeric' : '2-digit';
            break;
        case 'd':
            applyDayOrWeekday(options, tokens, index);
            break;
        case 'h':
            options.hour = length >= 2 ? '2-digit' : 'numeric';
            break;
        case 's':
            options.second = length >= 2 ? '2-digit' : 'numeric';
            break;
        case 'm':
            applyMonthOrMinute(options, tokens, index);
            break;
        default:
            break;
    }
}
function excelDateFmtToIntlOptions(numFmt) {
    // Every literal leaves a space behind, so `dddd\,\ d` stays a weekday run and a day run.
    const tokens = (0, _numFmtCode.stripFormatDecorations)(numFmt, {
        keepElapsed: true,
        separateLiterals: true
    }).toLowerCase().match(FORMAT_TOKEN_REGEX) ?? [];
    const options = {};
    tokens.forEach((token, index)=>applyFormatToken(options, tokens, index));
    if (options.hour !== undefined) {
        options.hour12 = tokens.some((token)=>token === 'am/pm' || token === 'a/p');
    }
    return options;
}
/**
 * The most fraction digits `Intl.NumberFormat` accepts. ECMA-402 caps `minimumFractionDigits` and
 * `maximumFractionDigits` at 100, and the constructor throws a `RangeError` above it — inside the
 * grid's numeric renderer, which builds its formatter from whatever the column carries, so it would
 * throw on every draw. Excel's own number formats never reach past 30 fraction digits, so a pattern
 * above this is malformed rather than merely exotic, and is reported as unsupported.
 */ const MAX_INTL_FRACTION_DIGITS = 100;
/**
 * The most integer digits `Intl.NumberFormat` accepts in `minimumIntegerDigits`; the constructor
 * throws a `RangeError` above it, inside the grid's numeric renderer.
 */ const MAX_INTL_INTEGER_DIGITS = 21;
/**
 * Counts the zeros before the decimal point, which is how many integer digits the format pins
 * (`00000` shows 2134 as `02134`). A `#` never makes a zero optional: `#00` shows 7 as `07`.
 */ function countIntegerDigits(pattern) {
    const separator = pattern.indexOf('.');
    return (separator === -1 ? pattern : pattern.slice(0, separator)).split('').filter((char)=>char === '0').length;
}
/**
 * Counts the fraction digits a format shows: `minimum` is how many it always shows (every
 * placeholder up to the last `0` after the decimal point), `maximum` how many it rounds to (every
 * placeholder, the optional `#` ones included). `0.00` gives 2 and 2, `0.0##` gives 1 and 3, and
 * `0.###` gives 0 and 3.
 */ function countFractionDigits(pattern) {
    const separator = pattern.indexOf('.');
    if (separator === -1) {
        return {
            minimum: 0,
            maximum: 0
        };
    }
    const placeholders = pattern.slice(separator + 1).split('').filter((char)=>char === '0' || char === '#');
    return {
        minimum: placeholders.lastIndexOf('0') + 1,
        maximum: placeholders.length
    };
}
function excelNumFmtToIntlOptions(numFmt) {
    // A first section that applies only where its condition holds cannot stand for every value.
    if ((0, _numFmtCode.hasConditionalSection)(numFmt)) {
        return null;
    }
    // `Intl` renders a negative number with its own minus sign, so the positive section is the whole
    // format as far as it can be expressed.
    const { currency, rest } = (0, _numFmtCode.captureCurrency)((0, _numFmtCode.positiveFormatSection)(numFmt).trim());
    const stripped = (0, _numFmtCode.stripFormatDecorations)(rest).trim();
    const isPercent = stripped.endsWith('%');
    const bare = (isPercent ? stripped.slice(0, -1) : stripped).trim();
    // A comma after the last digit placeholder divides the shown number by 1000 (`#,##0,` is "in
    // thousands"), which `Intl` cannot express; read as a grouping flag, the scale was lost.
    // So does a comma right before the decimal point (`#,##0,.0`).
    if (!PLAIN_NUMBER_PATTERN_REGEX.test(bare) || !/[#0]/.test(bare) || bare.endsWith(',') || bare.includes(',.')) {
        return null;
    }
    const fractionDigits = countFractionDigits(bare);
    const integerDigits = countIntegerDigits(bare);
    if (fractionDigits.maximum > MAX_INTL_FRACTION_DIGITS || integerDigits > MAX_INTL_INTEGER_DIGITS) {
        return null;
    }
    const options = {};
    if (currency) {
        options.style = 'currency';
        options.currency = currency;
    } else if (isPercent) {
        options.style = 'percent';
    }
    // A zero-padded integer part (ZIP codes, employee IDs) keeps its zeros. One zero is the default.
    if (integerDigits > 1) {
        options.minimumIntegerDigits = integerDigits;
    }
    options.minimumFractionDigits = fractionDigits.minimum;
    options.maximumFractionDigits = fractionDigits.maximum;
    // Any comma left in the integer part groups thousands (`#,##0`, and the zero-padded `00,000`).
    options.useGrouping = bare.split('.')[0].includes(',');
    return options;
}
/**
 * Turns a non-temporal number format into a numeric inferred type: with `numericFormat` when the
 * format inverts, and with the raw pattern under `unsupportedNumFmt` when it does not. A format
 * whose positive section inverts but whose negative or zero section the grid cannot show
 * (`(#,##0)`, `#,##0;-#,##0;"-"`) carries both: the column keeps the positive section, and the code
 * is still reported.
 */ function toNumericType(numFmt) {
    const numericFormat = excelNumFmtToIntlOptions(numFmt);
    if (!numericFormat) {
        return {
            type: 'numeric',
            unsupportedNumFmt: numFmt
        };
    }
    return (0, _numFmtCode.isNegativeSectionShowable)(numFmt) && (0, _numFmtCode.isZeroSectionShowable)(numFmt) ? {
        type: 'numeric',
        numericFormat
    } : {
        type: 'numeric',
        numericFormat,
        unsupportedNumFmt: numFmt
    };
}
/**
 * A seconds code followed by a decimal point and zeros (`ss.000`, built-in id 47's `mm:ss.0`): the
 * format shows fractions of a second. Read on a decoration-stripped code, so a quoted `".0"` is text.
 */ const FRACTIONAL_SECONDS_REGEX = /s\]?\.0/i;
/**
 * Adds the raw pattern to a time or date-time type whose format shows fractions of a second. The grid
 * value is a whole-second `HH:mm:ss` string, so the fraction is lost (and the second rounded), and the
 * code is reported rather than dropped silently. Keeping the fraction is a follow-up.
 */ function withFractionalSecondsReport(inferred, numFmt) {
    return FRACTIONAL_SECONDS_REGEX.test((0, _numFmtCode.stripFormatDecorations)(numFmt, {
        keepElapsed: true
    })) ? {
        ...inferred,
        unsupportedNumFmt: numFmt
    } : inferred;
}
/**
 * Derives a cell type from a non-empty number format alone. Returns `null` for `General` (in any
 * case), which says nothing about the type, so the caller falls back to the cell's value.
 */ function inferFromNumberFormat(numFmt) {
    if (numFmt === '@') {
        return {
            type: 'text'
        };
    }
    // Excel caps a format code at 255 characters, so a longer one is malformed: it is reported as an
    // unsupported format instead of being parsed, which also bounds every regex below.
    if (numFmt.length > _numFmtCode.MAX_NUMBER_FORMAT_LENGTH) {
        return {
            type: 'numeric',
            unsupportedNumFmt: numFmt
        };
    }
    // The same classification both readers' `date1904` handling asks, so a serial shifted into the
    // 1900 system is always one this types as a date or a date-time (a time is never shifted). It
    // takes the currency off first and reads an elapsed-time section (`[h]:mm`) as a time.
    const temporal = (0, _numFmtCode.classifyTemporalFormat)(numFmt);
    if (temporal === 'time') {
        return withFractionalSecondsReport({
            type: 'time',
            timeFormat: excelDateFmtToIntlOptions(numFmt)
        }, numFmt);
    }
    // A date-time pattern is an `intl-datetime` cell, the type the export writes one from: a `date`
    // cell accepts a date-only ISO value, so a date-time value rendered `#bad-value#` there.
    if (temporal === 'datetime') {
        return withFractionalSecondsReport({
            type: 'intl-datetime',
            dateTimeFormat: excelDateFmtToIntlOptions(numFmt)
        }, numFmt);
    }
    if (temporal === 'date') {
        return {
            type: 'date',
            dateFormat: excelDateFmtToIntlOptions(numFmt)
        };
    }
    return (0, _numFmtCode.isGeneralFormatCode)(numFmt) ? null : toNumericType(numFmt);
}
/**
 * The first elapsed-time section of a format (`[h]`, `[mm]`, `[ss]`), read on the format's own
 * letters. Bounded by `MAX_NUMBER_FORMAT_LENGTH`, which every caller checks first.
 */ const LEADING_ELAPSED_SECTION_REGEX = /\[(h+|m+|s+)\]/i;
/**
 * The serial (in days) at which an elapsed section stops fitting the clock component it renders
 * through: `Intl.DateTimeFormat` has no elapsed hours, minutes or seconds, so `[h]` shows the hour
 * of the day, `[m]` the minute of the hour and `[s]` the second of the minute.
 */ const ELAPSED_SECTION_CAPACITY = {
    h: 1,
    m: 1 / 24,
    s: 1 / 1440
};
function exceedsElapsedFormat(numFmt, value) {
    if (typeof value !== 'number' || !numFmt || numFmt.length > _numFmtCode.MAX_NUMBER_FORMAT_LENGTH) {
        return false;
    }
    const section = LEADING_ELAPSED_SECTION_REGEX.exec((0, _numFmtCode.stripFormatDecorations)(numFmt, {
        keepElapsed: true
    }));
    if (!section) {
        return false;
    }
    const seconds = Math.round(value * 86400);
    const capacity = Math.round(ELAPSED_SECTION_CAPACITY[section[1][0].toLowerCase()] * 86400);
    return seconds < 0 || seconds >= capacity;
}
/**
 * The largest serial that is an Excel date: 2958465 is 9999-12-31. A serial past it, a negative one,
 * or a non-finite one names no date, and converting it anyway wrote `0NaN-NaN-NaN`, `10000-01-01` or
 * `1899-12-25` in place of the number.
 */ const MAX_EXCEL_DATE_SERIAL = 2958465;
/**
 * Whether a number under a date or date-time format lies outside the range of Excel dates. Such a
 * cell stays a number, and its format is reported.
 */ function isSerialOutsideDateRange(numFmt, value) {
    if (Number.isFinite(value) && value >= 0 && value < MAX_EXCEL_DATE_SERIAL + 1) {
        return false;
    }
    const temporal = (0, _numFmtCode.classifyTemporalFormat)(numFmt);
    return temporal === 'date' || temporal === 'datetime';
}
function isValueOutsideFormat(numFmt, value) {
    if (typeof value !== 'number' || !numFmt || numFmt.length > _numFmtCode.MAX_NUMBER_FORMAT_LENGTH) {
        return false;
    }
    return exceedsElapsedFormat(numFmt, value) || isSerialOutsideDateRange(numFmt, value);
}
/**
 * The BOOLEAN number format both Excel and LibreOffice write: `"TRUE";"TRUE";"FALSE"`, a quoted TRUE
 * for the positive and negative sections and a quoted FALSE for zero. Matched case-insensitively.
 */ const BOOLEAN_FORMAT_CODE_REGEX = /^"true";"true";"false"$/i;
/**
 * Tells whether a number format is the BOOLEAN format, under which a number shows as TRUE or FALSE.
 */ function isBooleanFormatCode(numFmt) {
    return typeof numFmt === 'string' && BOOLEAN_FORMAT_CODE_REGEX.test(numFmt.trim());
}
function inferCellType(cell) {
    const { numFmt } = cell;
    // A boolean is a checkbox whatever its format says. LibreOffice writes its BOOLEAN format
    // `"TRUE";"TRUE";"FALSE"` on every `t="b"` cell; read first, that format made the column
    // `numeric` and reported a number format the import never needed.
    if (typeof cellDisplayValue(cell) === 'boolean') {
        return {
            type: 'checkbox'
        };
    }
    // Excel stores a cell formatted as BOOLEAN as a NUMBER under the same code, and shows TRUE for any
    // non-zero value; `toGridValue` turns the number into that boolean.
    if (typeof cellDisplayValue(cell) === 'number' && isBooleanFormatCode(numFmt)) {
        return {
            type: 'checkbox'
        };
    }
    const fromFormat = numFmt ? inferFromNumberFormat(numFmt) : null;
    const isTemporal = fromFormat?.type === 'time' || fromFormat?.type === 'date' || fromFormat?.type === 'intl-datetime';
    if (isTemporal && isValueOutsideFormat(numFmt, cellDisplayValue(cell))) {
        return {
            type: 'numeric',
            unsupportedNumFmt: numFmt
        };
    }
    if (fromFormat) {
        return fromFormat;
    }
    const value = cellDisplayValue(cell);
    if (typeof value === 'number') {
        return {
            type: 'numeric'
        };
    }
    if (typeof value === 'string') {
        return {
            type: 'text'
        };
    }
    return null;
}
/**
 * Two-digit zero padding.
 */ function pad(value) {
    return String(value).padStart(2, '0');
}
function serialToIsoDate(serial) {
    const date = new Date(_dates.EXCEL_EPOCH_UTC + Math.floor(serial) * _dates.MS_PER_DAY);
    // Padded to four digits: `1-01-01` is no ISO date, and the date cell rendered `#bad-value#`.
    return `${String(date.getUTCFullYear()).padStart(4, '0')}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}
function serialToTimeString(serial) {
    const totalSeconds = Math.round((serial - Math.floor(serial)) * 86400) % 86400;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds % 3600 / 60);
    const seconds = totalSeconds % 60;
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
function serialToIsoDateTime(serial) {
    // Round the whole serial to a second ONCE, then split: rounding the fraction on its own wrapped
    // `23:59:59.7` to `00:00:00` while the date half kept the original day, a full day off.
    const totalSeconds = Math.round(serial * 86400);
    const days = Math.floor(totalSeconds / 86400);
    return `${serialToIsoDate(days)} ${serialToTimeString((totalSeconds - days * 86400) / 86400)}`;
}
function excelWidthToPx(width) {
    return Math.round(width * _units.PIXELS_PER_EXCEL_COLUMN_WIDTH_UNIT);
}
function pointsToPx(points) {
    return Math.round(points / _units.POINTS_PER_PIXEL);
}
/**
 * Finds a sheet by name, tolerating the single quotes Excel wraps around names.
 */ function findSheet(workbook, quotedName) {
    const name = quotedName.replace(/^'(.*)'$/, '$1').replaceAll('\'\'', '\'');
    return workbook.sheets.find((sheet)=>sheet.name === name);
}
function cellDisplayValue(cell) {
    return cell.formula ? cell.formula.result ?? null : cell.value;
}
function toGridValue(cell, inferred) {
    const value = cellDisplayValue(cell);
    if (typeof value !== 'number' || !inferred) {
        return value;
    }
    if (inferred.type === 'checkbox') {
        return value !== 0;
    }
    if (inferred.type === 'date') {
        return serialToIsoDate(value);
    }
    // `YYYY-MM-DD HH:mm:ss`, which the `intl-datetime` renderer, validator and editor all accept.
    if (inferred.type === 'intl-datetime') {
        return serialToIsoDateTime(value);
    }
    if (inferred.type === 'time') {
        return serialToTimeString(value);
    }
    return value;
}
function toDisplayText(cell) {
    const value = toGridValue(cell, inferCellType(cell));
    return value === null || value === undefined ? null : String(value);
}
/**
 * Reads a resolved range from a sheet, column-first, skipping empty cells. The range is clamped to
 * the sheet's real extent first: a reference comes verbatim from the file and may span the whole
 * sheet (`A:A`, or a hand-written `$A$1:$A$1048576`), and walking the declared rectangle instead of
 * the held one is a main-thread hang the file's author controls.
 */ function readRangeValues(sheet, range) {
    const source = [];
    const lastRow = Math.min(range.endRow, sheet.rows.length);
    const lastCol = Math.min(range.endCol, sheet.rows.reduce((width, row)=>Math.max(width, row.length), 0));
    for(let col = range.startCol; col <= lastCol; col++){
        for(let row = range.startRow; row <= lastRow; row++){
            const cell = sheet.rows[row - 1]?.[col - 1];
            const text = cell ? toDisplayText(cell) : null;
            if (text !== null) {
                source.push(text);
            }
        }
    }
    return source;
}
function resolveListSource(validation, workbook, sheet) {
    const [formula] = validation.formulae;
    if (typeof formula !== 'string' || formula === '') {
        return null;
    }
    const inline = formula.match(/^"(.*)"$/);
    if (inline) {
        return inline[1].split(',').map((item)=>item.trim());
    }
    const separator = formula.lastIndexOf('!');
    const source = separator === -1 ? sheet : findSheet(workbook, formula.slice(0, separator));
    const range = (0, _cellRef.parseRangeRef)(formula.slice(separator + 1));
    if (!source || !range) {
        return null;
    }
    return readRangeValues(source, range);
}
