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
    get getChangeKey () {
        return getChangeKey;
    },
    get isArrayLike () {
        return isArrayLike;
    },
    get isProp () {
        return isProp;
    },
    get toErrorMessage () {
        return toErrorMessage;
    }
});
function toErrorMessage(error) {
    if (error instanceof Error) {
        return error.message;
    }
    if (typeof error === 'object' && error !== null) {
        const { message } = error;
        return typeof message === 'string' ? message : '';
    }
    return error === undefined || error === null ? '' : String(error);
}
function isProp(prop) {
    return typeof prop === 'string' || typeof prop === 'number';
}
function getChangeKey(row, prop) {
    return `${row}:${prop}`;
}
function isArrayLike(value) {
    if (Array.isArray(value)) {
        return true;
    }
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const { length } = value;
    return Number.isInteger(length) && length >= 0;
}
