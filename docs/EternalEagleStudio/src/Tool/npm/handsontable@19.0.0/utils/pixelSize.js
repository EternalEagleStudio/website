"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "parsePixelSize", {
    enumerable: true,
    get: function() {
        return parsePixelSize;
    }
});
/**
 * Matches a size written as a bare number (`'100'`, `'12.5'`) or with a `px` unit (`'100px'`),
 * ignoring surrounding whitespace and the unit's letter case.
 */ const PIXEL_SIZE_PATTERN = /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/i;
function parsePixelSize(value) {
    if (typeof value === 'number') {
        return value;
    }
    if (typeof value !== 'string') {
        return null;
    }
    const match = PIXEL_SIZE_PATTERN.exec(value);
    return match === null ? null : parseFloat(match[1]);
}
