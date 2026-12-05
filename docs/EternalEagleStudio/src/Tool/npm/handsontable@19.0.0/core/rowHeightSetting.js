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
    get isAutoRowSizeOn () {
        return isAutoRowSizeOn;
    },
    get isExactRowHeight () {
        return isExactRowHeight;
    },
    get resolveRowHeightSetting () {
        return resolveRowHeightSetting;
    }
});
const _object = require("../helpers/object");
function resolveRowHeightSetting(setting, row) {
    if (setting === undefined || setting === null) {
        return setting;
    }
    let height = setting;
    if (typeof setting === 'function') {
        height = setting(row);
    } else if (typeof setting === 'object') {
        height = Reflect.get(setting, row);
    }
    if (typeof height === 'string') {
        return Number.parseInt(height, 10);
    }
    return typeof height === 'number' || height === null ? height : undefined;
}
function isExactRowHeight(height) {
    return typeof height === 'number' && height > 0;
}
function isAutoRowSizeOn(autoRowSize) {
    return autoRowSize === true || (0, _object.isObject)(autoRowSize);
}
