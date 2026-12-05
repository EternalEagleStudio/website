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
    get PLUGIN_KEY () {
        return _rowSelection.PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return _rowSelection.PLUGIN_PRIORITY;
    },
    get RowSelection () {
        return _rowSelection.RowSelection;
    }
});
const _rowSelection = require("./rowSelection");
