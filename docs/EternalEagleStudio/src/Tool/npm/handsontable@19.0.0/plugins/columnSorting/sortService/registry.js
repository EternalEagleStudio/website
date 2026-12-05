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
    get getBuiltInPositionComparator () {
        return getBuiltInPositionComparator;
    },
    get getCompareFunctionFactory () {
        return getCompareFunctionFactory;
    },
    get getRootComparator () {
        return getRootComparator;
    },
    get markBuiltInRootComparator () {
        return markBuiltInRootComparator;
    },
    get registerRootComparator () {
        return registerRootComparator;
    }
});
const _default = require("../sortFunction/default");
const _numeric = require("../sortFunction/numeric");
const _checkbox = require("../sortFunction/checkbox");
const _date = require("../sortFunction/date");
const _intlDate = require("../sortFunction/intlDate");
const _time = require("../sortFunction/time");
const _intlTime = require("../sortFunction/intlTime");
const _intlDatetime = require("../sortFunction/intlDatetime");
const _staticRegister = require("../../../utils/staticRegister");
const { register: registerCompareFunctionFactory, getItem: getGloballyCompareFunctionFactory, hasItem: hasGloballyCompareFunctionFactory } = (0, _staticRegister.staticRegister)('sorting.compareFunctionFactory');
const { register: registerRootComparator, getItem: getRootComparator } = (0, _staticRegister.staticRegister)('sorting.mainSortComparator');
/**
 * The built-in root comparators, keyed by the comparator function itself, each mapped to the
 * equivalent comparator over parallel value arrays.
 *
 * The key is the function, never the plugin id: `staticRegister.register()` replaces silently, so
 * `registerRootComparator('columnSorting', myComparator)` overwrites the built-in under the very
 * key the plugin sorts with. A key whitelist would take the parallel-array path and never call
 * that comparator - a lookup through the registry can only match when the function registered
 * right now is one of ours.
 */ const builtInRootComparators = new Map();
function getCompareFunctionFactory(type) {
    if (hasGloballyCompareFunctionFactory(type)) {
        return getGloballyCompareFunctionFactory(type);
    }
    return getGloballyCompareFunctionFactory(_default.COLUMN_DATA_TYPE);
}
registerCompareFunctionFactory(_checkbox.COLUMN_DATA_TYPE, _checkbox.compareFunctionFactory);
registerCompareFunctionFactory(_date.COLUMN_DATA_TYPE, _date.compareFunctionFactory);
registerCompareFunctionFactory(_intlDate.COLUMN_DATA_TYPE, _intlDate.compareFunctionFactory);
registerCompareFunctionFactory(_default.COLUMN_DATA_TYPE, _default.compareFunctionFactory);
registerCompareFunctionFactory(_numeric.COLUMN_DATA_TYPE, _numeric.compareFunctionFactory);
registerCompareFunctionFactory(_time.COLUMN_DATA_TYPE, _time.compareFunctionFactory);
registerCompareFunctionFactory(_intlTime.COLUMN_DATA_TYPE, _intlTime.compareFunctionFactory);
registerCompareFunctionFactory(_intlDatetime.COLUMN_DATA_TYPE, _intlDatetime.compareFunctionFactory);
/**
 * Declares a root comparator as built-in and pairs it with the comparator factory that compares
 * two positions against parallel value arrays instead of two `[rowIndex, ...values]` tuples.
 *
 * @param {Function} rootComparator The built-in root comparator function.
 * @param {Function} positionComparatorFactory The equivalent factory working on parallel value arrays.
 */ function markBuiltInRootComparator(rootComparator, positionComparatorFactory) {
    builtInRootComparators.set(rootComparator, positionComparatorFactory);
}
/**
 * Gets the parallel-value-arrays comparator factory equivalent to the root comparator registered
 * under the given id, or `undefined` when that comparator is not a built-in one.
 *
 * Call it on every sort run - the registry is global and mutable, so the answer can change between
 * two sorts of the same table.
 *
 * @param {string} rootComparatorId The comparator logic to look up.
 * @returns {Function|undefined}
 */ function getBuiltInPositionComparator(rootComparatorId) {
    return builtInRootComparators.get(getRootComparator(rootComparatorId));
}
