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
    get AutoLink () {
        return _autoLink.AutoLink;
    },
    get PLUGIN_KEY () {
        return _autoLink.PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return _autoLink.PLUGIN_PRIORITY;
    }
});
const _autoLink = require("./autoLink");
