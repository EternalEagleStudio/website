// Generated from `feature.json` by `npm run generate:feature-manifest`. Do not edit it by hand.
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
    get LICENSE () {
        return LICENSE;
    },
    get PLUGIN_DEPS () {
        return PLUGIN_DEPS;
    }
});
const PLUGIN_DEPS = [
    'cell-type:checkbox'
];
const LICENSE = Object.freeze({
    capability: 'feat:checkbox_header',
    name: 'Checkbox header',
    gate: 'call',
    tiers: Object.freeze([
        'professional'
    ])
});
