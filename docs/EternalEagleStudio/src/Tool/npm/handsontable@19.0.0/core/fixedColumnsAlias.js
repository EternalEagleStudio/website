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
    get FIXED_COLUMNS_LEFT_RTL_ERROR () {
        return FIXED_COLUMNS_LEFT_RTL_ERROR;
    },
    get FIXED_COLUMNS_TOGETHER_ERROR () {
        return FIXED_COLUMNS_TOGETHER_ERROR;
    },
    get normalizeFixedColumnsAlias () {
        return normalizeFixedColumnsAlias;
    },
    get renameFixedColumnsLeft () {
        return renameFixedColumnsLeft;
    },
    get withCallerFixedColumnsName () {
        return withCallerFixedColumnsName;
    }
});
const _errors = require("../helpers/errors");
const _object = require("../helpers/object");
const FIXED_COLUMNS_TOGETHER_ERROR = 'The `fixedColumnsLeft` and `fixedColumnsStart` should not be used ' + 'together. Please use only the option `fixedColumnsStart`.';
const FIXED_COLUMNS_LEFT_RTL_ERROR = 'The `fixedColumnsLeft` is not supported for RTL. ' + 'Please use option `fixedColumnsStart`.';
function normalizeFixedColumnsAlias(settings, isRtl) {
    if (!(0, _object.hasOwnProperty)(settings, 'fixedColumnsLeft')) {
        return settings;
    }
    if ((0, _object.hasOwnProperty)(settings, 'fixedColumnsStart')) {
        (0, _errors.throwWithCause)(FIXED_COLUMNS_TOGETHER_ERROR);
    }
    if (isRtl) {
        (0, _errors.throwWithCause)(FIXED_COLUMNS_LEFT_RTL_ERROR);
    }
    return renameFixedColumnsLeft(settings);
}
function renameFixedColumnsLeft(settings) {
    if (!(0, _object.hasOwnProperty)(settings, 'fixedColumnsLeft')) {
        return settings;
    }
    const { fixedColumnsLeft, ...rest } = settings;
    return {
        ...rest,
        fixedColumnsStart: (0, _object.hasOwnProperty)(rest, 'fixedColumnsStart') ? rest.fixedColumnsStart : fixedColumnsLeft
    };
}
function withCallerFixedColumnsName(applied, passed) {
    if (!(0, _object.hasOwnProperty)(passed, 'fixedColumnsLeft') || !(0, _object.hasOwnProperty)(applied, 'fixedColumnsStart')) {
        return applied;
    }
    const { fixedColumnsStart, ...rest } = applied;
    return {
        ...rest,
        fixedColumnsLeft: fixedColumnsStart
    };
}
