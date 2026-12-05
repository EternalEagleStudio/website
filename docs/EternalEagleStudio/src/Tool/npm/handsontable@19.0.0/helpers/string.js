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
    get decodeHtmlEntities () {
        return decodeHtmlEntities;
    },
    get equalsIgnoreCase () {
        return equalsIgnoreCase;
    },
    get escapeHtml () {
        return escapeHtml;
    },
    get getCharacterLength () {
        return getCharacterLength;
    },
    get htmlToPlainText () {
        return htmlToPlainText;
    },
    get isJSON () {
        return isJSON;
    },
    get isPercentValue () {
        return isPercentValue;
    },
    get localeLowerCase () {
        return localeLowerCase;
    },
    get randomString () {
        return randomString;
    },
    get removeCharactersBefore () {
        return removeCharactersBefore;
    },
    get splitIntoCharacters () {
        return splitIntoCharacters;
    },
    get stripTags () {
        return stripTags;
    },
    get substitute () {
        return _templateString.substitute;
    },
    get toHyphen () {
        return toHyphen;
    },
    get toUpperCaseFirst () {
        return toUpperCaseFirst;
    }
});
const _mixed = require("./mixed");
const _templateString = require("./templateString");
function toUpperCaseFirst(string) {
    return string[0].toUpperCase() + string.substr(1);
}
function equalsIgnoreCase(...strings) {
    const unique = [];
    let length = strings.length;
    while(length){
        length -= 1;
        const string = (0, _mixed.stringify)(strings[length]).toLowerCase();
        if (unique.indexOf(string) === -1) {
            unique.push(string);
        }
    }
    return unique.length === 1;
}
function randomString() {
    const buf = new Uint16Array(4);
    globalThis.crypto.getRandomValues(buf);
    return Array.from(buf, (v)=>v.toString(16).padStart(4, '0')).join('');
}
function isJSON(string) {
    if (typeof string !== 'string') {
        return false;
    }
    try {
        const parsed = JSON.parse(string);
        return typeof parsed === 'object' && parsed !== null;
    } catch  {
        return false;
    }
}
function isPercentValue(value) {
    return /^(?:\d\d?%|100%)$/.test(value);
}
/**
 * The named character references a message string may carry, plus numeric ones handled below.
 */ const NAMED_ENTITIES = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: '\'',
    nbsp: '\xA0',
    // Punctuation and symbols that turn up in authored UI copy. Without these, a title written as
    // `Loading&hellip;` displayed the reference itself once these surfaces stopped being parsed.
    ndash: '\u2013',
    mdash: '\u2014',
    hellip: '\u2026',
    lsquo: '\u2018',
    rsquo: '\u2019',
    ldquo: '\u201C',
    rdquo: '\u201D',
    laquo: '\xAB',
    raquo: '\xBB',
    bull: '\u2022',
    middot: '\xB7',
    dagger: '\u2020',
    copy: '\xA9',
    reg: '\xAE',
    trade: '\u2122',
    deg: '\xB0',
    plusmn: '\xB1',
    times: '\xD7',
    divide: '\xF7',
    euro: '\u20AC',
    pound: '\xA3',
    yen: '\xA5',
    cent: '\xA2',
    sect: '\xA7',
    para: '\xB6',
    shy: '\xAD',
    ensp: '\u2002',
    emsp: '\u2003',
    thinsp: '\u2009'
};
function decodeHtmlEntities(string) {
    // One pass, so a decoded `&` cannot start a second reference - `&amp;lt;` decodes to `&lt;`,
    // which is what the parser produced, not to `<`.
    return String(string).replace(/&(#[0-9]+|#[xX][0-9a-fA-F]+|[a-zA-Z]+);/g, (match, reference)=>{
        if (reference[0] === '#') {
            const codePoint = reference[1] === 'x' || reference[1] === 'X' ? parseInt(reference.slice(2), 16) : parseInt(reference.slice(1), 10);
            if (!Number.isFinite(codePoint) || codePoint < 0 || codePoint > 0x10FFFF) {
                return match;
            }
            // The parser replaces NUL and lone surrogates with U+FFFD rather than passing them through,
            // and `Number.isFinite` cannot catch either, because `parseInt` succeeds on both. Passing a
            // lone surrogate on would put invalid UTF-16 into cell data, which a later JSON or CSV write
            // then has to deal with.
            if (codePoint === 0 || codePoint >= 0xD800 && codePoint <= 0xDFFF) {
                return '\uFFFD';
            }
            return String.fromCodePoint(codePoint);
        }
        // `Object.hasOwn`, not a bare lookup: `NAMED_ENTITIES` is an object literal, so a bare read
        // walks the prototype chain and `&constructor;` resolves to `Object`, stringified into the
        // output. The same went for `&toString;`, `&valueOf;`, `&hasOwnProperty;`, `&isPrototypeOf;`
        // and `&propertyIsEnumerable;`. The parser leaves all of those literal, and so must this.
        return Object.hasOwn(NAMED_ENTITIES, reference) ? NAMED_ENTITIES[reference] : match;
    });
}
function htmlToPlainText(string) {
    return decodeHtmlEntities(stripTags(string));
}
function stripTags(string) {
    const str = String(string);
    let result = '';
    let depth = 0;
    let inQuote = false;
    let quoteChar = '';
    for(let i = 0; i < str.length; i++){
        const ch = str[i];
        if (depth > 0 && !inQuote && (ch === '"' || ch === '\'')) {
            inQuote = true;
            quoteChar = ch;
        } else if (inQuote && ch === quoteChar) {
            inQuote = false;
        } else if (!inQuote && ch === '<') {
            depth += 1;
        } else if (!inQuote && ch === '>' && depth > 0) {
            depth -= 1;
        } else if (depth === 0) {
            result += ch;
        }
    }
    return result;
}
const HTML_ESCAPE_CHARS = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    '\'': '&#39;'
};
function escapeHtml(string) {
    return String(string).replace(/[&<>"']/g, (char)=>HTML_ESCAPE_CHARS[char]);
}
function toHyphen(str) {
    if (typeof str !== 'string') {
        return str;
    }
    return str.replace(/([A-Z])/g, '-$1').replaceAll('_', '-').toLowerCase();
}
/**
 * Most languages use the same uppercase-to-lowercase rules as plain English — for
 * example, `'A'` always becomes `'a'`, `'Ö'` always becomes `'ö'`. Only three locales
 * diverge: Turkish and Azeri treat dotted `'İ'` and dotless `'I'` as separate letters
 * (so `'I'` lowercases to `'ı'`, not `'i'`), and Lithuanian inserts an extra dot when
 * lowercasing `'Ì'`, `'Í'`, and `'Ĩ'`. These five characters are therefore the only
 * ones in Unicode where locale matters for lowercasing, which makes them a reliable
 * probe: if a locale changes how they lowercase, it needs special handling; every other
 * locale can use the much faster `toLowerCase()`.
 */ const LOCALE_LOWERCASE_PROBE = 'IİÌÍĨ';
const LOCALE_LOWERCASE_PROBE_DEFAULT = LOCALE_LOWERCASE_PROBE.toLowerCase();
const localeLowerCaseTailoringCache = new Map();
/**
 * Returns `true` when the given locale changes how letters are lowercased compared
 * with the standard rules. This is only true for Turkish, Azeri, and Lithuanian.
 *
 * The result is cached the first time a locale is seen because the answer never
 * changes — it is a fixed property of the JavaScript engine, not of the data. Calling
 * `updateSettings({ locale: 'tr-TR' })` does not invalidate the cache; it simply means
 * the next call passes `'tr-TR'` as the locale string, which is already cached.
 *
 * An invalid or empty locale tag (e.g. `''` or `'en_US'` with an underscore) is treated
 * as "does not change lowercasing" so the function never throws.
 *
 * @param {string} [locale] A BCP 47 locale tag such as `'tr-TR'`, or `undefined` to use
 *   the host default.
 * @returns {boolean} `true` for Turkish (`tr`), Azeri (`az`), and Lithuanian (`lt`);
 *   `false` for everything else.
 */ function localeAffectsLowerCase(locale) {
    const cached = localeLowerCaseTailoringCache.get(locale);
    if (cached !== undefined) {
        return cached;
    }
    let affects;
    try {
        // eslint-disable-next-line no-restricted-syntax
        affects = LOCALE_LOWERCASE_PROBE.toLocaleLowerCase(locale) !== LOCALE_LOWERCASE_PROBE_DEFAULT;
    } catch  {
        affects = false;
    }
    localeLowerCaseTailoringCache.set(locale, affects);
    return affects;
}
function localeLowerCase(value, locale) {
    // eslint-disable-next-line no-restricted-syntax
    return localeAffectsLowerCase(locale) ? value.toLocaleLowerCase(locale) : value.toLowerCase();
}
/**
 * The shared grapheme segmenter, built on first use. The constructor is one of the pricier `Intl`
 * ones and the instance keeps no state between calls, while the callers run on every keystroke.
 */ let characterSegmenter = null;
/**
 * Matches a string in which every UTF-16 code unit is a character of its own. That holds for all the
 * code units below U+0300, which has no combining mark, joiner, or surrogate, except the carriage return,
 * because `\r\n` is one character. Such a string is by far the most common one, and it can skip the
 * segmenter, which costs about 6 µs for a short string, against 0.1 µs for this test.
 */ // The range is deliberate: it names every code unit that may join a neighbor, and so keeps it out of the fast path.
// eslint-disable-next-line no-misleading-character-class
const SINGLE_UNIT_CHARACTERS = /^[^\r\u0300-\uFFFF]*$/;
function splitIntoCharacters(text) {
    if (SINGLE_UNIT_CHARACTERS.test(text)) {
        return text.split('');
    }
    characterSegmenter ??= new Intl.Segmenter();
    return Array.from(characterSegmenter.segment(text), (segment)=>segment.segment);
}
function getCharacterLength(value) {
    if (SINGLE_UNIT_CHARACTERS.test(value)) {
        return value.length;
    }
    characterSegmenter ??= new Intl.Segmenter();
    let length = 0;
    for (const segment of characterSegmenter.segment(value)){
        length += 1;
    }
    return length;
}
function removeCharactersBefore(value, index, count) {
    const characters = splitIntoCharacters(value.slice(0, index));
    const kept = characters.slice(0, Math.max(characters.length - count, 0)).join('');
    return {
        value: kept + value.slice(index),
        index: kept.length
    };
}
