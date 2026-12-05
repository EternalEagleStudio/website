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
    'plugin:DropdownMenu',
    'plugin:HiddenRows',
    'cell-type:checkbox'
];
const LICENSE = Object.freeze({
    capability: 'feat:filters',
    name: 'Filters',
    gate: 'enable',
    tiers: Object.freeze([
        'professional'
    ])
});
