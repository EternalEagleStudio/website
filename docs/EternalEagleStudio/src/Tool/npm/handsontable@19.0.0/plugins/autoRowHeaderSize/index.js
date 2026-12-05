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
    get AutoRowHeaderSize () {
        return _autoRowHeaderSize.AutoRowHeaderSize;
    },
    get PLUGIN_KEY () {
        return _autoRowHeaderSize.PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return _autoRowHeaderSize.PLUGIN_PRIORITY;
    }
});
const _autoRowHeaderSize = require("./autoRowHeaderSize");
