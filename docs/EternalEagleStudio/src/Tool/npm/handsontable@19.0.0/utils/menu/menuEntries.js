"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "registerMenuEntries", {
    enumerable: true,
    get: function() {
        return registerMenuEntries;
    }
});
const _array = require("../../helpers/array");
const _object = require("../../helpers/object");
const _predefinedItems = require("./predefinedItems");
/**
 * Returns the hook through which the given menu collects its plugin entries.
 *
 * @param {string} menuName The menu name, `contextMenu` or `dropdownMenu`.
 * @returns {string}
 */ function getDefaultOptionsHookName(menuName) {
    return menuName === 'contextMenu' ? 'afterContextMenuDefaultOptions' : 'afterDropdownMenuDefaultOptions';
}
/**
 * Returns the item keys a menu option lists, read the way `ItemsFactory#getItems()` reads the option:
 * the `items` of an object, then an array of keys or item objects, or an object keyed by item key,
 * where a string value names an item key too.
 * The `true` option, and any value that falls back to the default list, lists nothing.
 *
 * @param {*} setting The value of the `contextMenu` or `dropdownMenu` option.
 * @returns {Set<string>}
 */ function getListedKeys(setting) {
    const keys = new Set();
    const pattern = typeof setting === 'object' && setting !== null && 'items' in setting && setting.items ? setting.items : setting;
    if (Array.isArray(pattern)) {
        (0, _array.arrayEach)(pattern, (entry)=>{
            if (typeof entry === 'string') {
                keys.add(entry);
            } else if (typeof entry === 'object' && entry !== null && 'key' in entry && typeof entry.key === 'string') {
                keys.add(entry.key);
            }
        });
    } else if (typeof pattern === 'object' && pattern !== null && pattern !== setting) {
        (0, _object.objectEach)(pattern, (value, key)=>{
            keys.add(key);
            if (typeof value === 'string') {
                keys.add(value);
            }
        });
    }
    return keys;
}
function registerMenuEntries(plugin, createEntries, targets) {
    (0, _array.arrayEach)([
        'contextMenu',
        'dropdownMenu'
    ], (menuName)=>{
        const placement = targets[menuName];
        if (!placement) {
            return;
        }
        const { inDefaults = true, orderIndex } = placement;
        const onDefaultOptions = (options)=>{
            if (inDefaults) {
                const entries = createEntries();
                if (entries.length > 0) {
                    options.items.push({
                        name: _predefinedItems.SEPARATOR
                    }, ...entries);
                }
                return;
            }
            const listedKeys = getListedKeys(plugin.hot.getSettings()[menuName]);
            if (listedKeys.size === 0) {
                return;
            }
            (0, _array.arrayEach)(createEntries(), (entry)=>{
                if (listedKeys.has(entry.key)) {
                    options.items.push(entry);
                }
            });
        };
        plugin.addHook(getDefaultOptionsHookName(menuName), onDefaultOptions, orderIndex);
    });
}
