"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ItemsFactory", {
    enumerable: true,
    get: function() {
        return ItemsFactory;
    }
});
const _object = require("../../helpers/object");
const _array = require("../../helpers/array");
const _console = require("../../helpers/console");
const _predefinedItems = require("./predefinedItems");
function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
var /**
   * Whether `setPredefinedItems()` has already run. Until it has, the registry holds only the
   * built-in items, so a key contributed by a plugin is legitimately still unresolvable.
   *
   * @type {boolean}
   */ _predefinedItemsSet = /*#__PURE__*/ new WeakMap(), /**
   * Which menu this factory builds, used to make an unresolved-key warning name its own menu.
   * Both menus share one grid element, so without it the first to warn silences the other.
   *
   * @type {string}
   */ _menuName = /*#__PURE__*/ new WeakMap(), /**
   * Reports a menu item key that names nothing, once per grid instance per key.
   *
   * @param {string} name The unresolved menu item key.
   */ _warnUnresolvedKey = /*#__PURE__*/ new WeakSet();
class ItemsFactory {
    /**
   * Set predefined items.
   *
   * @param {Array} predefinedItemsCollection Array of predefined items.
   */ setPredefinedItems(predefinedItemsCollection) {
        const items = {};
        this.defaultOrderPattern.length = 0;
        (0, _object.objectEach)(predefinedItemsCollection, (val, key)=>{
            const value = val;
            let menuItemKey = '';
            if (value.name === _predefinedItems.SEPARATOR) {
                items[_predefinedItems.SEPARATOR] = value;
                menuItemKey = _predefinedItems.SEPARATOR;
            // Menu item added as a property to array
            } else if (isNaN(parseInt(key, 10))) {
                value.key = value.key === undefined ? key : value.key;
                items[key] = value;
                menuItemKey = String(value.key ?? '');
            } else {
                // Object-form `contextMenu.items` keys that name a plugin-provided
                // entry (e.g. `add_child` from nestedRows) are unknown to the registry
                // on the first `getItems` pass, so a bare placeholder is emitted.
                // Plugins later splice their rich entries into the same array via
                // `afterContextMenuDefaultOptions`. Merging preserves both contributions
                // regardless of iteration order: rich properties (callback, submenu,
                // disabled, renderer, name function, etc.) survive when the other side
                // does not define them, and user overrides still take effect via the
                // final `getItems` pass that extends the user pattern onto the predefined
                // entry. See issue #9894.
                const itemKey = String(value.key ?? '');
                if (items[itemKey]) {
                    (0, _object.extend)(items[itemKey], value);
                    return;
                }
                items[itemKey] = value;
                menuItemKey = itemKey;
            }
            this.defaultOrderPattern.push(menuItemKey);
        });
        this.predefinedItems = items;
        _class_private_field_set(this, _predefinedItemsSet, true);
    }
    /**
   * Get all menu items based on pattern.
   *
   * @param {Array|object|boolean} pattern Pattern which you can define by displaying menu items order. If `true` default
   *                                       pattern will be used.
   * @param {boolean} [reportUnresolvedKeys=true] Whether a key that names nothing is reported. A caller that builds
   *                                              the list before every plugin has enabled passes `false`: the key
   *                                              is still skipped, but a later build decides if it is a mistake.
   * @returns {Array}
   */ getItems(pattern = null, reportUnresolvedKeys = true) {
        let reportUnresolvedKey = null;
        if (_class_private_field_get(this, _predefinedItemsSet)) {
            // A no-op rather than `null` for the quiet pass: `null` marks the first pass, which emits a
            // placeholder for an unknown key instead of skipping it.
            reportUnresolvedKey = reportUnresolvedKeys ? (name)=>_class_private_method_get(this, _warnUnresolvedKey, warnUnresolvedKey).call(this, name) : ()=>{};
        }
        return getItems(pattern, this.defaultOrderPattern, this.predefinedItems, reportUnresolvedKey);
    }
    /**
   * Initializes the items factory with a Handsontable instance, an optional default ordering
   * pattern for menu items, and the name of the menu it builds.
   */ constructor(hotInstance, orderPattern = null, menuName = 'menu'){
        _class_private_method_init(this, _warnUnresolvedKey);
        _class_private_field_init(this, _predefinedItemsSet, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _menuName, {
            writable: true,
            value: void 0
        });
        /**
   * @type {object}
   */ this.predefinedItems = (0, _predefinedItems.predefinedItems)();
        _class_private_field_set(this, _predefinedItemsSet, false);
        _class_private_field_set(this, _menuName, 'menu');
        this.hot = hotInstance;
        this.defaultOrderPattern = orderPattern || [];
        _class_private_field_set(this, _menuName, menuName);
    }
}
function warnUnresolvedKey(name) {
    (0, _console.warnOnce)(this.hot.rootElement, `menu-unresolved-item-key:${_class_private_field_get(this, _menuName)}:${name}`, `Handsontable: the "${_class_private_field_get(this, _menuName)}" item key "${name}" does not match any available ` + 'menu item, so it was skipped. Check the key for typos, and make sure the plugin that ' + 'provides it is enabled and contributes items to this menu.');
}
/**
 * @param {object[]} itemsPattern The user defined menu items collection.
 * @param {object[]} defaultPattern The menu default items collection.
 * @param {object} items Additional options.
 * @param {Function|null} reportUnresolvedKey When given, a string key that names no available item
 *                                            is skipped and passed to this callback instead of
 *                                            being turned into a placeholder item.
 * @returns {object[]} Returns parsed and merged menu items collection ready to render.
 */ function getItems(itemsPattern = null, defaultPattern = [], items = {}, reportUnresolvedKey = null) {
    const result = [];
    let pattern = itemsPattern;
    if (pattern && pattern.items) {
        pattern = pattern.items;
    } else if (!Array.isArray(pattern)) {
        pattern = defaultPattern;
    }
    if ((0, _object.isObject)(pattern)) {
        (0, _object.objectEach)(pattern, (value, key)=>{
            let item = items[typeof value === 'string' ? value : key];
            if (!item) {
                // Start from a fresh object, and let the merge below copy the user's properties into it.
                // The placeholder is later overwritten by the plugin's rich entry (see `setPredefinedItems`),
                // which would otherwise replace the user's own callbacks. The prototype is kept, so an item
                // passed as a class instance still finds the callbacks it defines on its prototype.
                item = (0, _object.isObject)(value) ? Object.create(Object.getPrototypeOf(value)) : value;
            }
            if ((0, _object.isObject)(value)) {
                (0, _object.extend)(item, value);
            } else if (typeof item === 'string') {
                item = {
                    name: item
                };
            }
            if (item.key === undefined) {
                item.key = key;
            }
            result.push(item);
        });
    } else {
        (0, _array.arrayEach)(pattern, (name, key)=>{
            let item = items[name];
            // An array entry may be a full item definition object instead of a key. It is merged in
            // below, so it must never be treated as an unresolved key.
            if (!item && !(0, _object.isObject)(name)) {
                // A predefined item name with no entry in the items map. The `allowInsert*`/`allowRemove*`
                // options do not reach here – they hide their items at render time via `hidden()`.
                if (_predefinedItems.ITEMS.indexOf(name) >= 0) {
                    return;
                }
                // The key names nothing available. Before the default-options hook has run that is
                // expected – plugin entries are still missing and need a placeholder to merge into (see
                // `setPredefinedItems` and issue #9894) – so only the post-hook pass skips them. Emitting
                // a placeholder there is what rendered the raw key string as a dead menu row (issue #5429).
                if (reportUnresolvedKey) {
                    reportUnresolvedKey(name);
                    return;
                }
            }
            if (!item) {
                item = {
                    name,
                    key: `${key}`
                };
            }
            if ((0, _object.isObject)(name)) {
                (0, _object.extend)(item, name);
            }
            if (item.key === undefined) {
                item.key = key;
            }
            result.push(item);
        });
    }
    return result;
}
