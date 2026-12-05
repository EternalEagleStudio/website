/**
 * What decides the columns of a grid whose `columns` option is not set: how many there are, and the property each
 * one reads.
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
    get isColumnLayoutAppend () {
        return isColumnLayoutAppend;
    },
    get isColumnLayoutKept () {
        return isColumnLayoutKept;
    },
    get isColumnLayoutTruncation () {
        return isColumnLayoutTruncation;
    },
    get isSameColumnLayout () {
        return isSameColumnLayout;
    }
});
/**
 * Checks whether two layouts name the same property at every index below `length`. The properties are compared by
 * index and by identity, so a hole matches only a hole. An `every()` call would skip the holes and read a column
 * that gained a property as unchanged.
 *
 * @param {ColumnLayout} before The layout before a settings update.
 * @param {ColumnLayout} after The layout after it.
 * @param {number} length The number of indexes to compare.
 * @param {boolean} [functionsMatch] `true` when two accessor functions at one index count as the same property.
 * @returns {boolean}
 */ function hasSameProps(before, after, length, functionsMatch = false) {
    for(let index = 0; index < length; index += 1){
        const prop = before.props[index];
        const nextProp = after.props[index];
        if (prop !== nextProp && !(functionsMatch && typeof prop === 'function' && typeof nextProp === 'function')) {
            return false;
        }
    }
    return true;
}
function isSameColumnLayout(before, after) {
    return before.count === after.count && before.props.length === after.props.length && hasSameProps(before, after, before.props.length);
}
function isColumnLayoutAppend(before, after) {
    return after.count >= before.count && hasSameProps(before, after, Math.max(before.count, before.props.length), true);
}
function isColumnLayoutTruncation(before, after) {
    return after.count <= before.count && hasSameProps(before, after, after.count, true);
}
function isColumnLayoutKept(before, after) {
    return isColumnLayoutAppend(before, after) || isColumnLayoutTruncation(before, after);
}
