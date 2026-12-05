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
    get BindRowsWithHeaders () {
        return BindRowsWithHeaders;
    },
    get PLUGIN_KEY () {
        return PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return PLUGIN_PRIORITY;
    }
});
const _base = require("../base");
const _looseBindsMap = /*#__PURE__*/ _interop_require_default(require("./maps/looseBindsMap"));
const _strictBindsMap = /*#__PURE__*/ _interop_require_default(require("./maps/strictBindsMap"));
const _featuregenerated = require("./feature.generated");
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
const PLUGIN_KEY = 'bindRowsWithHeaders';
const PLUGIN_PRIORITY = 210;
const DEFAULT_BIND = 'loose';
const bindTypeToMapStrategy = new Map([
    [
        'loose',
        _looseBindsMap.default
    ],
    [
        'strict',
        _strictBindsMap.default
    ]
]);
var /**
   * On modify row header listener.
   *
   * @param {number} row Row index.
   * @returns {number}
   */ _onModifyRowHeader = /*#__PURE__*/ new WeakMap();
class BindRowsWithHeaders extends _base.BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return _featuregenerated.LICENSE;
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link BindRowsWithHeaders#enablePlugin} method is called.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        const selfWithGetSetting = this;
        const MapStrategy = bindTypeToMapStrategy.get(selfWithGetSetting.getSetting()) ?? bindTypeToMapStrategy.get(DEFAULT_BIND);
        if (!MapStrategy) {
            return;
        }
        this.headerIndexes = this.hot.rowIndexMapper.registerMap('bindRowsWithHeaders', new MapStrategy());
        this.addHook('modifyRowHeader', _class_private_field_get(this, _onModifyRowHeader));
        super.enablePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        this.hot.rowIndexMapper.unregisterMap('bindRowsWithHeaders');
        super.disablePlugin();
    }
    /**
   * Returns the header number of every physical row while the strict strategy keeps them, or `null`.
   * The loose strategy's numbers always equal the physical indexes, so there is nothing to keep. A data load
   * re-initializes the map to the identity order, so a caller that loads other data and comes back (a
   * SheetsBar switch) keeps them through {@link BindRowsWithHeaders#_exportStrictHeaders} and
   * {@link BindRowsWithHeaders#_importStrictHeaders}.
   *
   * @private
   * @returns {number[]|null}
   */ _exportStrictHeaders() {
        if (!(this.headerIndexes instanceof _strictBindsMap.default)) {
            return null;
        }
        return this.headerIndexes.getValues().slice();
    }
    /**
   * Puts back the header numbers {@link BindRowsWithHeaders#_exportStrictHeaders} returned, one per physical
   * row. Nothing is written while the strategy is not strict, or when the numbers do not cover every row the
   * map holds (the data gained or lost rows since they were exported). Returns whether they were written.
   *
   * @private
   * @param {number[]} headers The header number of every physical row.
   * @returns {boolean}
   */ _importStrictHeaders(headers) {
        if (!(this.headerIndexes instanceof _strictBindsMap.default) || headers.length !== this.headerIndexes.getLength()) {
            return false;
        }
        this.headerIndexes.setValues(headers.slice());
        return true;
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_field_init(this, _onModifyRowHeader, {
            writable: true,
            value: void 0
        }), /**
   * Plugin indexes cache.
   *
   * @private
   * @type {null|IndexMap}
   */ this.headerIndexes = null, _class_private_field_set(this, _onModifyRowHeader, (row)=>{
            return this.headerIndexes.getValueAtIndex(this.hot.toPhysicalRow(row));
        });
    }
}
