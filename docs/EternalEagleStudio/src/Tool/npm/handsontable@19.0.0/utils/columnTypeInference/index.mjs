import { warnOnce } from '../../helpers/console.mjs';
import { isObject } from '../../helpers/object.mjs';
import { getDetectors } from './detectors.mjs';
import { getLocaleDateOrder, getLocaleDecimalSeparator, getLocaleRegion, resolveLocale } from './locale.mjs';
import { compileDateFormat, createBooleanReader, isBlank, readBoolean, readDate, readDateTime, readNumber, readTime } from './values.mjs';
/**
 * How many rows are read when `sampleSize` is not given.
 */ const DEFAULT_SAMPLE_SIZE = 1000;
/**
 * The confidence floor when `minConfidence` is not given.
 */ const DEFAULT_MIN_CONFIDENCE = 0.9;
/**
 * The types whose values have an order worth reporting as `min` and `max`.
 */ const RANGE_TYPES = new Set([
    'numeric',
    'date',
    'intl-datetime',
    'time'
]);
/**
 * How many example values `stats` keeps when `stats: true` does not say.
 */ const DEFAULT_STATS_EXAMPLES = 5;
/**
 * The most distinct values a dropdown column may have when `dropdown.maxOptions` is not given.
 */ const DEFAULT_MAX_DROPDOWN_OPTIONS = 10;
/**
 * Reads a positive integer option, `Infinity` included, or returns the fallback for anything else.
 */ function toPositiveInteger(value, fallback) {
    return typeof value === 'number' && value >= 1 ? Math.floor(value) : fallback;
}
/**
 * Reads the confidence floor, clamped to `0` through `1`, or returns the default for a non-number.
 */ function toConfidence(value) {
    return typeof value === 'number' && !Number.isNaN(value) ? Math.min(Math.max(value, 0), 1) : DEFAULT_MIN_CONFIDENCE;
}
/**
 * Reads the most distinct values a dropdown column may have. `dropdown: false` and
 * `maxOptions: 0` turn dropdowns off.
 */ function toMaxDropdownOptions(dropdown) {
    const maxOptions = typeof dropdown === 'object' && dropdown !== null ? dropdown.maxOptions : undefined;
    if (dropdown === false || maxOptions === 0) {
        return 0;
    }
    return toPositiveInteger(maxOptions, DEFAULT_MAX_DROPDOWN_OPTIONS);
}
/**
 * The scope the "warn once" state of an ignored date format is bound to: this module has no grid.
 */ const WARNING_SCOPE = {};
/**
 * The format a converter falls back to when a result records a date format that does not compile.
 */ const ISO_DATE_FORMAT = compileDateFormat('YYYY-MM-DD');
/**
 * Compiles the date format a result recorded, or returns `null` when it recorded none. A recorded format
 * that does not compile (a hand-edited result) reads strict ISO dates only, never the built-in year-last
 * order, which would guess month first for day-first data.
 */ function toRecordedDateFormat(pattern) {
    return pattern === undefined ? null : compileDateFormat(pattern) ?? ISO_DATE_FORMAT;
}
/**
 * Reads the `dateFormats` option into the formats that compile, in the order given.
 */ function toDateFormats(dateFormats) {
    if (!Array.isArray(dateFormats)) {
        if (dateFormats !== undefined && dateFormats !== null) {
            warnOnce(WARNING_SCOPE, 'dateFormats:not-an-array', 'The dateFormats option is ignored: it takes an array of formats.');
        }
        return [];
    }
    return dateFormats.flatMap((pattern)=>{
        const format = compileDateFormat(pattern);
        if (format === null) {
            // A spelling such as `dd/MM/yyyy` would otherwise turn the option into a silent no-op.
            warnOnce(WARNING_SCOPE, `dateFormats:${String(pattern)}`, `The date format ${JSON.stringify(pattern)} is ignored. Use the tokens YYYY, MM, M, DD, and D ` + '(upper case), once each, and no other letters.');
        }
        return format === null ? [] : [
            format
        ];
    });
}
/**
 * Reads one side of the `booleanValues` option into its non-blank words.
 */ function toWords(words, side) {
    if (!Array.isArray(words)) {
        if (words !== undefined && words !== null) {
            warnOnce(WARNING_SCOPE, `booleanValues:${side}`, `The booleanValues.${side} option is ignored: it takes an array of words.`);
        }
        return [];
    }
    return words.filter((word)=>typeof word === 'string' && word.trim() !== '');
}
/**
 * Reads the `booleanValues` option, or returns `null` when it lists no word.
 */ function toBooleanValues(booleanValues) {
    const words = {
        true: toWords(booleanValues?.true, 'true'),
        false: toWords(booleanValues?.false, 'false')
    };
    return words.true.length > 0 || words.false.length > 0 ? words : null;
}
/**
 * Picks the data rows to read from `rows`, starting at `start`: the first `limit` rows, or with
 * `sampling: 'spread'` rows spaced evenly from the first to the last. Integer arithmetic only, and
 * the rows keep their order, so the sample and everything ordered by first appearance (dropdown
 * options, examples) are deterministic.
 */ function pickSampleRows(rows, start, limit, sampling) {
    const count = rows.length - start;
    if (sampling !== 'spread' || limit >= count) {
        return rows.slice(start, start + limit);
    }
    if (limit === 1) {
        return rows.slice(start, start + 1);
    }
    return Array.from({
        length: limit
    }, (_, index)=>rows[start + Math.floor(index * (count - 1) / (limit - 1))]);
}
/**
 * Lists the columns of the data: one index per position for arrays, sized by the widest sampled
 * row, or for objects every key the sampled rows carry, in the order the keys first appear. A row
 * from an API often omits a property that is empty, so the first row alone can miss a column.
 */ function listColumnKeys(rows) {
    const firstRow = rows.find((row)=>row !== null && row !== undefined);
    if (Array.isArray(firstRow)) {
        const width = rows.reduce((max, row)=>Array.isArray(row) ? Math.max(max, row.length) : max, 0);
        return Array.from({
            length: width
        }, (_, index)=>index);
    }
    const keys = new Set();
    rows.forEach((row)=>{
        if (isObject(row)) {
            Object.keys(row).forEach((key)=>keys.add(key));
        }
    });
    return Array.from(keys);
}
/**
 * Reads one cell of a row by column index or property.
 */ function readCell(row, key) {
    if (Array.isArray(row) && typeof key === 'number') {
        return row[key];
    }
    return isObject(row) && typeof key === 'string' ? row[key] : undefined;
}
/**
 * Runs the detectors in order. Among the typed detectors the one that reads the largest share wins
 * once that share reaches the floor, and an earlier one keeps a tie. A fallback detector (`dropdown`)
 * reads every string, so it is tried on its own: it wins only when no typed detector reaches the floor.
 * With `collectRivals`, or when the winner reads less than every value, the rest still run: a later
 * one may read more.
 */ function runDetectors(nonBlank, context, minConfidence, collectRivals) {
    let winner = null;
    const rivals = [];
    for (const detect of getDetectors(context)){
        const detection = detect(nonBlank, context);
        const share = detection ? detection.matched / nonBlank.length : 0;
        if (detection === null || detection.matched === 0) {
            continue;
        }
        const outranks = winner === null || share > winner.share && !detection.fallback;
        if (share >= minConfidence && outranks) {
            if (winner !== null) {
                rivals.push({
                    type: winner.column.settings.type,
                    share: winner.share
                });
            }
            winner = {
                column: detection.column,
                confidence: share * detection.certainty,
                share
            };
            // Nothing after a detector that reads every value can read more.
            if (share === 1 && !collectRivals) {
                break;
            }
        } else {
            rivals.push({
                type: detection.column.settings.type,
                share
            });
        }
    }
    return {
        winner,
        rivals
    };
}
/**
 * Picks a column's type: the typed detector with the largest share of read values that reaches the
 * floor (an earlier one wins a tie), then `dropdown`, then `text`. The floor is checked against the
 * share alone; the detector's certainty only scales the reported confidence, so a fully read date
 * column whose order came from the locale still wins. With `wantRunnerUp` every detector runs, and the
 * best other type is reported.
 */ function inferColumn(nonBlank, context, minConfidence, wantRunnerUp) {
    if (nonBlank.length === 0) {
        return {
            column: {
                settings: {
                    type: 'text'
                }
            },
            confidence: 0
        };
    }
    const { winner, rivals } = runDetectors(nonBlank, context, minConfidence, wantRunnerUp);
    // `toSorted` is stable, so equal shares keep the order of `getDetectors()`.
    const [rival] = rivals.toSorted((a, b)=>b.share - a.share);
    const runnerUpType = rival?.type ?? (winner ? 'text' : undefined);
    return winner ? {
        column: winner.column,
        confidence: winner.confidence,
        runnerUpType
    } : {
        column: {
            settings: {
                type: 'text'
            }
        },
        confidence: 1,
        runnerUpType
    };
}
/**
 * Builds the reader for one column once, so converting a large dataset does not rebuild the
 * column's reading mode for every cell.
 */ function createReader(column) {
    const { inputFormat = {} } = column;
    switch(column.settings.type){
        case 'numeric':
            {
                const mode = {
                    decimalSeparator: inputFormat.decimalSeparator ?? '.',
                    currencySymbol: inputFormat.currencySymbol ?? null,
                    percent: inputFormat.percent === true
                };
                return (value)=>readNumber(value, mode);
            }
        case 'date':
            {
                const order = inputFormat.dateOrder ?? 'MDY';
                const format = toRecordedDateFormat(inputFormat.dateFormat);
                return (value)=>readDate(value, order, format)?.iso ?? null;
            }
        case 'intl-datetime':
            {
                const order = inputFormat.dateOrder ?? 'MDY';
                const format = toRecordedDateFormat(inputFormat.dateFormat);
                return (value)=>readDateTime(value, order, format)?.iso ?? null;
            }
        case 'time':
            return (value)=>readTime(value)?.value ?? null;
        case 'checkbox':
            {
                const words = toBooleanValues(inputFormat.booleanValues);
                return words ? createBooleanReader(words) : readBoolean;
            }
        case 'dropdown':
            // The detector compares trimmed values, so the converter writes the trimmed one: `source` lists
            // `Open` once, and the strict dropdown validator would reject `Open `.
            return (value)=>typeof value === 'string' ? value.trim() : null;
        default:
            return null;
    }
}
/**
 * Turns a value into text for counting and listing, trimmed. A `Date` becomes its ISO string, since
 * its own text follows the host's time zone.
 */ function toText(value) {
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
    }
    return String(value).trim();
}
/**
 * Describes the sampled values of one column. `min` and `max` are taken over the values the
 * inferred type reads, after conversion, so they compare as numbers or as ISO text. `Date` objects are
 * left out of them.
 */ function describeColumn(values, column, runnerUpType, exampleLimit) {
    const nonBlank = values.filter((value)=>!isBlank(value));
    const distinct = Array.from(new Set(nonBlank.map(toText)));
    const reader = RANGE_TYPES.has(column.settings.type) ? createReader(column) : null;
    // A `Date` converts to its local wall clock, which follows the host's time zone, and the stats must not.
    const converted = reader ? nonBlank.filter((value)=>!(value instanceof Date)).map(reader).filter((value)=>value !== null) : [];
    const stats = {
        count: nonBlank.length,
        emptyCount: values.length - nonBlank.length,
        distinctCount: distinct.length,
        examples: distinct.slice(0, exampleLimit)
    };
    if (converted.length > 0) {
        // Numbers and ISO strings both order correctly under `<`; a column holds only one of the two.
        // A loop, since spreading into `Math.min` overflows the stack on a large sample.
        let [least] = converted;
        let most = least;
        for (const value of converted){
            if (value < least) {
                least = value;
            }
            if (value > most) {
                most = value;
            }
        }
        stats.min = least;
        stats.max = most;
    }
    if (runnerUpType !== undefined) {
        stats.runnerUpType = runnerUpType;
    }
    return stats;
}
/**
 * Reads the `stats` option into the number of examples to keep, or `null` when stats are off.
 */ function toExampleLimit(stats) {
    if (stats === undefined || stats === null || stats === false) {
        return null;
    }
    const requested = typeof stats === 'object' && stats !== null ? stats.examples : undefined;
    return typeof requested === 'number' && requested >= 0 ? Math.floor(requested) : DEFAULT_STATS_EXAMPLES;
}
/**
 * Reads the header text of a header row cell.
 */ function toTitle(cell) {
    return isBlank(cell) ? '' : toText(cell);
}
/**
 * Infers every column of `rows`, which hold no header row.
 */ function inferColumns(rows, header, context, minConfidence, exampleLimit) {
    return listColumnKeys(header ? [
        header,
        ...rows
    ] : rows).map((key)=>{
        const values = rows.map((row)=>readCell(row, key));
        const verdict = inferColumn(values.filter((value)=>!isBlank(value)), context, minConfidence, exampleLimit !== null);
        const column = {
            settings: typeof key === 'string' ? {
                data: key,
                ...verdict.column.settings
            } : verdict.column.settings,
            confidence: verdict.confidence
        };
        if (verdict.column.inputFormat) {
            column.inputFormat = verdict.column.inputFormat;
        }
        if (typeof key === 'string') {
            column.title = key;
        } else if (header) {
            column.title = toTitle(header[key]);
        }
        if (exampleLimit !== null) {
            column.stats = describeColumn(values, column, verdict.runnerUpType, exampleLimit);
        }
        return column;
    });
}
/**
 * Words a CSV or an API writes for a missing value. A first row that holds one is a record with a
 * gap, not a header.
 */ const MISSING_VALUE_WORDS = new Set([
    '-',
    '--',
    '?',
    'n/a',
    'na',
    '#n/a',
    'null',
    'none',
    'nan',
    'unknown',
    'tbd'
]);
/**
 * The types that can tell a header cell from a data cell: they read some strings and not others.
 */ const HEADER_EVIDENCE_TYPES = new Set([
    'numeric',
    'date',
    'intl-datetime',
    'time',
    'checkbox'
]);
/**
 * Whether the first row reads as a header: array data, every cell a non-blank string across the
 * full width and none of them a missing-value word, and at least one typed column below it, with
 * every typed column rejecting its cell. A column of text has no type for a header to differ from, so
 * a table of text reads as data. One typed column that reads its cell (`2026-01-01`) is enough to
 * say the row holds data.
 */ function looksLikeHeader(first, columns) {
    if (!Array.isArray(first) || first.length < columns.length || columns.length === 0) {
        return false;
    }
    const row = first;
    const cellsAreNames = row.every((cell)=>typeof cell === 'string' && !isBlank(cell) && !MISSING_VALUE_WORDS.has(cell.trim().toLowerCase()));
    if (!cellsAreNames) {
        return false;
    }
    const typed = columns.flatMap((column, index)=>{
        // A dropdown reads any string, header text included, so it is no evidence either way.
        const reader = HEADER_EVIDENCE_TYPES.has(column.settings.type) ? createReader(column) : null;
        return reader ? [
            {
                reader,
                cell: row[index]
            }
        ] : [];
    });
    return typed.length > 0 && typed.every(({ reader, cell })=>reader(cell) === null);
}
/**
 * Builds what every detector shares from the options.
 */ function createDetectionContext(options) {
    const locale = resolveLocale(options.locale);
    const booleanValues = toBooleanValues(options.booleanValues);
    return {
        localeDecimalSeparator: getLocaleDecimalSeparator(locale),
        localeDateOrder: getLocaleDateOrder(locale),
        region: getLocaleRegion(locale),
        maxDropdownOptions: toMaxDropdownOptions(options.dropdown),
        dateFormats: toDateFormats(options.dateFormats),
        booleanValues,
        readBoolean: booleanValues ? createBooleanReader(booleanValues) : readBoolean
    };
}
/**
 * Infers a cell type and format for every column of raw, untyped data: rows parsed from a CSV
 * file, pasted text split into cells, or values from an API. The function is pure and
 * deterministic. It reads `sampleSize` rows (the first ones, or with `sampling: 'spread'` rows
 * spaced evenly across the data), never the host's locale, and returns the same result for the
 * same input.
 *
 * Each column comes back as `{ settings, confidence, inputFormat, title, stats }`. `settings` uses
 * the names of the grid's column options (`type`, `numericFormat`, `dateFormat`, `dateTimeFormat`,
 * `timeFormat`, `source`, and `data` for object rows), so it can be passed to `columns` as it is; the rest
 * describes the inference. Pass the data through `convertToInferredTypes()` before loading it, so
 * the values match what each cell type stores.
 */ export function inferColumnTypes(data, options = {}) {
    if (!Array.isArray(data)) {
        return {
            columns: [],
            headerRow: false
        };
    }
    const { sampleSize, sampling, minConfidence: minConfidenceOption, headerRow, stats } = options ?? {};
    const limit = toPositiveInteger(sampleSize, DEFAULT_SAMPLE_SIZE);
    const minConfidence = toConfidence(minConfidenceOption);
    const exampleLimit = toExampleLimit(stats);
    const context = createDetectionContext(options ?? {});
    const rows = data;
    const first = rows[0];
    if (Array.isArray(first) && (headerRow === true || headerRow === 'auto')) {
        const header = first;
        const sample = pickSampleRows(rows, 1, limit, sampling);
        const columns = inferColumns(sample, header, context, minConfidence, exampleLimit);
        if (headerRow === true || looksLikeHeader(header, columns)) {
            return {
                columns,
                headerRow: true
            };
        }
    }
    const sample = pickSampleRows(rows, 0, limit, sampling);
    return {
        columns: inferColumns(sample, null, context, minConfidence, exampleLimit),
        headerRow: false
    };
}
/**
 * Converts one value with its column's reader, or returns it unchanged when the column has no
 * reader or cannot read it (a blank, a `Total` row, an `n/a`).
 */ function convertValue(value, reader) {
    if (!reader || isBlank(value)) {
        return value;
    }
    const converted = reader(value);
    return converted === null ? value : converted;
}
/**
 * Converts one row: an array by column position, an object by each column's `data` property.
 * Anything else is returned as it is.
 */ function convertRow(row, columns, readers) {
    if (Array.isArray(row)) {
        return row.map((value, index)=>convertValue(value, readers[index]));
    }
    if (!isObject(row)) {
        return row;
    }
    const copy = {
        ...row
    };
    columns.forEach((column, index)=>{
        const { data } = column.settings;
        if (data !== undefined && Object.hasOwn(copy, data)) {
            copy[data] = convertValue(copy[data], readers[index]);
        }
    });
    return copy;
}
/**
 * Returns a copy of the data with every value converted to what the column's inferred cell type
 * stores: a number for `numeric`, `YYYY-MM-DD` for `date`, `YYYY-MM-DDTHH:mm:ss` for
 * `intl-datetime`, `HH:mm:ss` for `time`, and a boolean for `checkbox`. A `Date` converts to its
 * local date and time, which is how the grid reads an `intl-datetime` value. Every row is converted,
 * not only the sampled ones. A value the column cannot read is kept as it is, so the cell type's
 * validator marks it. The input is never changed. The cells of the result are no longer the input's
 * type, which is why it is typed `unknown`.
 *
 * When the result says the first row is a header (`headerRow`), that row is left out: its cells are
 * the columns' `title`s.
 */ export function convertToInferredTypes(data, result) {
    if (!Array.isArray(data)) {
        return data;
    }
    const { columns, headerRow } = result;
    const readers = columns.map(createReader);
    const rows = headerRow && Array.isArray(data[0]) ? data.slice(1) : data;
    return rows.map((row)=>convertRow(row, columns, readers));
}
