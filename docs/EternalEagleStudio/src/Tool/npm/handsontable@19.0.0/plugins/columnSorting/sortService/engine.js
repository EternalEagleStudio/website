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
    get DO_NOT_SWAP () {
        return DO_NOT_SWAP;
    },
    get FIRST_AFTER_SECOND () {
        return FIRST_AFTER_SECOND;
    },
    get FIRST_BEFORE_SECOND () {
        return FIRST_BEFORE_SECOND;
    },
    get sort () {
        return sort;
    }
});
const _registry = require("./registry");
const _preparedComparator = require("./preparedComparator");
const DO_NOT_SWAP = 0;
const FIRST_BEFORE_SECOND = -1;
const FIRST_AFTER_SECOND = 1;
function sort(indexesWithData, rootComparatorId, ...argsForRootComparator) {
    const rootComparator = (0, _registry.getRootComparator)(rootComparatorId);
    const comparator = rootComparator(...argsForRootComparator);
    if ((0, _preparedComparator.isPreparingRootCompareFn)(comparator)) {
        const keyComparator = comparator.prepare(indexesWithData);
        if (keyComparator !== null) {
            indexesWithData.sort(keyComparator);
            comparator.cleanup(indexesWithData);
            return;
        }
    }
    // Anything else is handed to `Array.prototype.sort` exactly as the registered comparator factory
    // returned it, including nothing at all - a factory that returns `undefined` still sorts in the
    // default order rather than throwing.
    indexesWithData.sort(comparator);
}
