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
    get FreezeBar () {
        return _freezeBar.FreezeBar;
    },
    get PLUGIN_KEY () {
        return _freezeBar.PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return _freezeBar.PLUGIN_PRIORITY;
    }
});
const _freezeBar = require("./freezeBar");
