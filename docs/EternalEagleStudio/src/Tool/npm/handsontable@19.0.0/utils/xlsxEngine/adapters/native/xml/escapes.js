/**
 * The OOXML text conventions both directions of this adapter need: the five markup characters, the
 * `_xHHHH_` control-character escape, and the `xml:space="preserve"` test. They live here rather
 * than beside the writer because every reader of this adapter decodes what the writer encoded.
 */ /**
 * Matches a character this adapter never writes raw: a C0 control other than tab, newline and
 * carriage return, DEL, or one of the two non-characters U+FFFE and U+FFFF. All are outside XML
 * 1.0's `Char` production, and Excel offers to "repair" a file that carries one raw. Not global, so
 * `test()` keeps no state; the export reads it to refuse a value the writer would change.
 */ // eslint-disable-next-line no-control-regex -- the control characters ARE what this class selects.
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
    get ILLEGAL_XML_CHAR () {
        return ILLEGAL_XML_CHAR;
    },
    get decodeOoxmlEscapes () {
        return decodeOoxmlEscapes;
    },
    get escapeXmlAttr () {
        return escapeXmlAttr;
    },
    get escapeXmlMarkup () {
        return escapeXmlMarkup;
    },
    get escapeXmlText () {
        return escapeXmlText;
    },
    get needsSpacePreserve () {
        return needsSpacePreserve;
    }
});
const ILLEGAL_XML_CHAR = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFE\uFFFF]/;
// `ILLEGAL_XML_CHAR`, global, for the replace passes below.
const ILLEGAL_CHARS = new RegExp(ILLEGAL_XML_CHAR.source, 'g');
// The five markup characters `escapeMarkup` rewrites.
const MARKUP_CHARS = /[&<>"']/;
// What `escapeXmlText` writes as `_xHHHH_`: every illegal character, plus the carriage return.
// A raw CR is legal XML, but a parser's end-of-line handling turns CR LF and a lone CR into LF
// before any reader sees the text, so a CR/LF pair came back as a bare LF. Excel stores the
// carriage return as `_x000D_`, which both readers decode. Tab and line feed survive raw.
// eslint-disable-next-line no-control-regex -- the control characters ARE what this class selects.
const TEXT_ESCAPED_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F\uFFFE\uFFFF]/g;
// Whatever `escapeXmlText` could change: markup, an escaped character, or the underscore that
// starts a `_xHHHH_` lookalike. A string with none of them is returned as it came in, which is the
// case for every number and most cell text, and skips the seven replace passes below.
// eslint-disable-next-line no-control-regex -- the control characters ARE what this class selects.
const NEEDS_TEXT_ESCAPE = /[&<>"'_\u0000-\u0008\u000B-\u001F\u007F\uFFFE\uFFFF]/;
// Whatever `escapeXmlMarkup` could change: markup or an illegal character.
// eslint-disable-next-line no-control-regex -- the control characters ARE what this class selects.
const NEEDS_MARKUP_ESCAPE = /[&<>"'\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFE\uFFFF]/;
// The whitespace an attribute value cannot carry raw: attribute-value normalization (XML 1.0,
// section 3.3.3) turns each of them into a space, and only a character reference survives it.
// eslint-disable-next-line no-control-regex -- the control characters ARE what this class selects.
const ATTR_WHITESPACE = /[\u0009\u000A\u000D]/g;
// Whatever `escapeXmlAttr` could change: what `escapeXmlMarkup` changes, or attribute whitespace.
// eslint-disable-next-line no-control-regex -- the control characters ARE what this class selects.
const NEEDS_ATTR_ESCAPE = /[&<>"'\u0000-\u001F\u007F\uFFFE\uFFFF]/;
// The underscore that starts a literal `_xHHHH_`-shaped run already present in the text, which
// `decodeOoxmlEscapes` would otherwise mistake for one of ITS OWN escapes on the next read. The rest
// of the run is a LOOKAHEAD, so it is not consumed: in `_x0041_x0042_` the trailing underscore of
// the first run is the leading one of the second, and a pattern that consumed it escaped the first
// run only, which then read back as `_x0041B`. Both cases of hex are escaped, because the decoder
// reads both: SheetJS writes its escapes in lower case.
const OOXML_ESCAPE_LOOKALIKE = /_(?=x[0-9A-Fa-f]{4}_)/g;
/**
 * Escapes the five markup characters.
 */ function escapeMarkup(text) {
    if (!MARKUP_CHARS.test(text)) {
        return text;
    }
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
function escapeXmlText(text) {
    if (!NEEDS_TEXT_ESCAPE.test(text)) {
        return text;
    }
    const withoutLookalikes = escapeMarkup(text).replace(OOXML_ESCAPE_LOOKALIKE, '_x005F_');
    return withoutLookalikes.replace(TEXT_ESCAPED_CHARS, (ch)=>{
        const hex = ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0');
        return `_x${hex}_`;
    });
}
function escapeXmlMarkup(text) {
    if (!NEEDS_MARKUP_ESCAPE.test(text)) {
        return text;
    }
    return escapeMarkup(text.replace(ILLEGAL_CHARS, ''));
}
function escapeXmlAttr(text) {
    if (!NEEDS_ATTR_ESCAPE.test(text)) {
        return text;
    }
    return escapeXmlMarkup(text).replace(ATTR_WHITESPACE, (ch)=>`&#x${ch.charCodeAt(0).toString(16).toUpperCase()};`);
}
// The UTF-16 surrogate range, and where its high half ends. A lone escape inside it names no
// character, so it is left as written; a high escape directly followed by a low one is a pair.
const FIRST_SURROGATE = 0xD800;
const LAST_HIGH_SURROGATE = 0xDBFF;
const LAST_SURROGATE = 0xDFFF;
// One `_xHHHH_` escape, optionally followed by a second one in the low-surrogate range, so a
// high + low pair is matched (and decoded) as one unit. The hex is matched in either case: SheetJS
// writes `a_x000d_\nb` for a carriage return, which LibreOffice reads as a line break.
const OOXML_ESCAPE = /_x([0-9A-Fa-f]{4})_(?:_x([Dd][C-Fc-f][0-9A-Fa-f]{2})_)?/g;
/**
 * Decodes one matched escape and the low-surrogate escape that may follow it.
 */ function decodeEscapeMatch(match, hex, lowHex) {
    const code = Number.parseInt(hex, 16);
    if (code < FIRST_SURROGATE || code > LAST_SURROGATE) {
        // A low escape after a plain character is a lone surrogate, which stays literal.
        return String.fromCharCode(code) + (lowHex === undefined ? '' : `_x${lowHex}_`);
    }
    if (code <= LAST_HIGH_SURROGATE && lowHex !== undefined) {
        return String.fromCharCode(code, Number.parseInt(lowHex, 16));
    }
    return match;
}
function decodeOoxmlEscapes(text) {
    if (!text.includes('_x')) {
        return text;
    }
    return text.replace(OOXML_ESCAPE, decodeEscapeMatch);
}
function needsSpacePreserve(text) {
    return /^\s|\s$|\n/.test(text);
}
