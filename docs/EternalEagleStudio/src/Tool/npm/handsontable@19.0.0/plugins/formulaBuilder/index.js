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
    get FormulaBuilder () {
        return _formulaBuilder.FormulaBuilder;
    },
    get PLUGIN_KEY () {
        return _formulaBuilder.PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return _formulaBuilder.PLUGIN_PRIORITY;
    }
});
const _formulaBuilder = require("./formulaBuilder");
