/**
 * Returns `true` if the value is an empty cell – `null`, `undefined`, or a string that is empty or holds only
 * whitespace. A non-numeric string such as `'abc'` is not blank.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */ "use strict";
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
    get holdsNoNumber () {
        return holdsNoNumber;
    },
    get isBlank () {
        return isBlank;
    },
    get roundFloat () {
        return roundFloat;
    }
});
function isBlank(value) {
    // `isNaN()` coerces with `Number()` first, and `Number('')` is `0`. Without the string test an empty cell
    // reads as a real zero: `min` over 10/20/30 returns 0, and `count` counts the blank.
    return value === null || value === undefined || typeof value === 'string' && value.trim() === '';
}
function holdsNoNumber(value) {
    return isBlank(value) || isNaN(value);
}
function roundFloat(value, option) {
    if (typeof value !== 'number') {
        return value;
    }
    const stringifyValue = (number)=>number.toString();
    switch(typeof option){
        case 'number':
            return value.toFixed(Math.min(Math.max(0, option), 100));
        case 'boolean':
            return option ? stringifyValue(Math.round(value)) : value;
        case 'string':
            if (option === 'auto') {
                const integerDigits = Math.round(value).toString().length;
                // Make the entire number fit into 8 digits
                return value.toFixed(8 - integerDigits);
            }
            return value;
        default:
            return value;
    }
}
