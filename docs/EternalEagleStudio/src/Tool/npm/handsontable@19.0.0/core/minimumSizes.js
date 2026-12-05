/**
 * The four options that make the grid add empty rows and columns at its end.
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
    get countSurplusTrailingItems () {
        return countSurplusTrailingItems;
    },
    get countTrailingItems () {
        return countTrailingItems;
    },
    get isSizeLowered () {
        return isSizeLowered;
    }
});
/**
 * Normalizes a minimum size option to a count. The value is coerced the way the grid applies it - it compares
 * and subtracts the raw option, so a numeric string such as `'5'` really does size the grid - and anything that
 * does not resolve to a positive number adds nothing.
 *
 * `Infinity` is a positive number here too, and stays one: paired with `maxRows`/`maxCols` it is a working
 * value that fills the grid up to the cap, so it has to compare as larger than any finite size.
 *
 * @param {*} value The option value.
 * @returns {number}
 */ function toSize(value) {
    const size = Number(value);
    return size > 0 ? size : 0;
}
function isSizeLowered(previous, current) {
    return toSize(previous) > toSize(current);
}
function countSurplusTrailingItems({ count, trailingEmpty, minimum, spare }) {
    const filled = count - trailingEmpty;
    const required = Math.max(toSize(minimum), filled + toSize(spare));
    return Math.max(0, count - required);
}
function countTrailingItems(count, limit, isIncluded) {
    let included = 0;
    while(included < limit && included < count && isIncluded(count - 1 - included)){
        included += 1;
    }
    return included;
}
