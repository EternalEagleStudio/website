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
    get parseFiniteDoubleAttr () {
        return parseFiniteDoubleAttr;
    },
    get parseUnsignedIntAttr () {
        return parseUnsignedIntAttr;
    }
});
/**
 * Numeric attribute readers for the native adapter's parts. `Number()` is the wrong parser for a
 * file's attribute text: it accepts `''` (as 0), `'0x10'` (as 16), surrounding whitespace,
 * `'Infinity'` and any fraction or exponent, and a reader that takes its answer as a row index or a
 * span length then indexes `rows[1.5]` or walks to `Infinity`. These follow the XML Schema lexical
 * forms the OOXML schema declares instead.
 */ // `xsd:unsignedInt`: decimal digits, an optional leading `+`, no minus sign, point or exponent.
const UNSIGNED_INT = /^\+?\d{1,15}$/;
// `xsd:double` without `INF`/`NaN` (no attribute this adapter reads may be non-finite): an
// optional sign, digits with an optional point (or a point and digits), an optional exponent.
// The fraction hangs off the point (`\d+(?:\.\d*)?`), never `\d+\.?\d*`: with the point optional,
// a dot-less run of digits followed by a stray character splits between the two `\d` runs every
// possible way before failing, so the time grows with the square of an attribute the file controls.
const FINITE_DOUBLE = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
function parseUnsignedIntAttr(text) {
    if (text === undefined || !UNSIGNED_INT.test(text)) {
        return null;
    }
    return Number(text);
}
function parseFiniteDoubleAttr(text) {
    if (text === undefined || !FINITE_DOUBLE.test(text)) {
        return null;
    }
    const value = Number(text);
    return Number.isFinite(value) ? value : null;
}
