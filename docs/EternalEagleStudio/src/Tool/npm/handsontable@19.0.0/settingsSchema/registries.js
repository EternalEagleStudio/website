/**
 * The only place `handsontable/settingsSchema` reads what is registered on the page. It re-exports the core
 * registries, so the npm entry sees the instance it was imported next to.
 *
 * The CDN file (`handsontable.settings-schema.js`) swaps this module for `registries.umd.ts` at build time,
 * because a bundle that inlined the core registries would read its own empty copy. Read a registry through this
 * module and never import one directly, or the CDN file reports every cell type and plugin as unregistered.
 */ "use strict";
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
    get getHooks () {
        return getHooks;
    },
    get getPlugin () {
        return _registry4.getPlugin;
    },
    get getPluginsNames () {
        return _registry4.getPluginsNames;
    },
    get hasCellType () {
        return _registry.hasCellType;
    },
    get hasEditor () {
        return _registry1.hasEditor;
    },
    get hasPlugin () {
        return _registry4.hasPlugin;
    },
    get hasRenderer () {
        return _registry2.hasRenderer;
    },
    get hasValidator () {
        return _registry3.hasValidator;
    }
});
const _hooks = require("../core/hooks");
const _registry = require("../cellTypes/registry");
const _registry1 = require("../editors/registry");
const _registry2 = require("../renderers/registry");
const _registry3 = require("../validators/registry");
const _registry4 = require("../plugins/registry");
function getHooks() {
    return _hooks.Hooks.getSingleton();
}
