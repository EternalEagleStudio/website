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
import { extend, hasOwnProperty, isObject } from '../../../helpers/object.mjs';
import { getCellType, hasCellType } from '../../../cellTypes/registry.mjs';
import { extendByMetaType, normalizeEditorSetting } from '../utils.mjs';
import metaSchemaFactory from '../metaSchema.mjs';
/**
 * @typedef {Options} TableMeta
 */ /**
 * @returns {TableMeta} Returns an empty object. The holder for global meta object.
 */ function createTableMetaEmptyClass() {
    return class TableMeta {
    };
}
/**
 * Tells whether two cell type objects carry the same members. A framework wrapper that writes a `type` object
 * inline sends a new object with the same members on every commit, which is not a change of the type.
 *
 * @param {object} first The first cell type object.
 * @param {object} second The second cell type object.
 * @returns {boolean}
 */ function hasSameTypeMembers(first, second) {
    const firstKeys = Object.keys(first);
    return firstKeys.length === Object.keys(second).length && firstKeys.every((key)=>hasOwnProperty(second, key) && first[key] === second[key]);
}
var _userSetKeys = /*#__PURE__*/ new WeakMap(), _typeAssigned = /*#__PURE__*/ new WeakMap(), /**
   * The cell type object the global meta was last expanded with.
   */ _expandedType = /*#__PURE__*/ new WeakMap(), /**
   * The last `type` setting that named a registered cell type. `updateSettings()` writes a type name onto the
   * meta before it is checked, so a name no cell type is registered under is replaced with this one.
   */ _typeSetting = /*#__PURE__*/ new WeakMap(), _undefinedAtCreation = /*#__PURE__*/ new WeakMap(), /**
   * Records which keys of an `updateSettings()` payload the user set, and which it unset.
   *
   * @param {object} settings The `updateSettings()` payload.
   * @param {boolean} namesType Whether the payload names a `type`.
   */ _recordUserSetKeys = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a value in an `updateSettings()` payload unsets the option. `undefined` does, except for a key
   * the grid was created with an explicit `undefined` for: that stays set, as at creation.
   *
   * @param {string} key The option name.
   * @param {*} value The value in the payload.
   * @returns {boolean}
   */ _unsets = /*#__PURE__*/ new WeakSet(), /**
   * Resolves a `type` value to its cell type object.
   *
   * @param {*} type The `type` setting: a registered name or a cell type object.
   * @returns {object|null} The cell type object, or `null` when the value names none.
   */ _resolveType = /*#__PURE__*/ new WeakSet(), /**
   * Puts back the default of every option the previous type wrote, unless the user has replaced it since.
   */ _restoreTypeValues = /*#__PURE__*/ new WeakSet();
class GlobalMeta {
    /**
   * Gets constructor of the global meta object. Necessary for inheritance for creating the next meta layers.
   *
   * @returns {Function}
   */ getMetaConstructor() {
        return this.metaCtor;
    }
    /**
   * Gets settings object for this layer.
   *
   * @returns {object}
   */ getMeta() {
        return this.meta;
    }
    /**
   * Updates global settings object by merging settings with the current state.
   *
   * @param {object} settings An object to merge with.
   */ updateMeta(settings) {
        const normalizedSettings = normalizeEditorSetting(settings);
        extend(this.meta, normalizedSettings);
        Object.keys(normalizedSettings).forEach((key)=>{
            _class_private_field_get(this, _userSetKeys).add(key);
            if (normalizedSettings[key] === undefined) {
                _class_private_field_get(this, _undefinedAtCreation).add(key);
            }
        });
        const type = normalizedSettings.type ?? this.meta.type;
        _class_private_field_set(this, _expandedType, _class_private_method_get(this, _resolveType, resolveType).call(this, type) ?? _class_private_field_get(this, _expandedType));
        _class_private_field_set(this, _typeSetting, _class_private_field_get(this, _expandedType) === null ? _class_private_field_get(this, _typeSetting) : type);
        extendByMetaType(this.meta, {
            ...normalizedSettings,
            type
        }, normalizedSettings, settings.editor === true, _class_private_field_get(this, _typeAssigned));
    }
    /**
   * Keeps the grid-level `type` in step with an `updateSettings()` payload whose options are already written
   * onto the meta. The payload's keys are recorded as set by the user, and the `type` is expanded again when the
   * payload names one, or when it unsets an option the current type supplies (`undefined`, unless the grid was created with an explicit `undefined` for that key).
   *
   * A key the user set, in this payload or an earlier one, keeps its value. The keys of the previous type are
   * restored to their defaults first, so the grid ends up as one created with the new type. A type name that
   * no cell type is registered under is ignored, as it was before the type was expanded on update.
   *
   * @param {object} settings The `updateSettings()` payload.
   * @returns {boolean} `true` when the expanded type is a different one than before. A type object with the same
   * members as the one in force is not a different one. The cell meta objects already stored keep what the
   * previous type's renderer wrote onto them, so the caller resets them.
   */ updateTypeFromSettings(settings) {
        const expandedBefore = _class_private_field_get(this, _expandedType);
        const clearsTypeOption = expandedBefore !== null && Object.keys(settings).some((key)=>_class_private_method_get(this, _unsets, unsets).call(this, key, settings[key]) && hasOwnProperty(expandedBefore, key));
        const namesType = (typeof settings.type === 'string' || isObject(settings.type)) && _class_private_method_get(this, _resolveType, resolveType).call(this, settings.type) !== null;
        // A name no cell type is registered under is ignored: the meta gets the type already in force back, and the
        // unset options fall back to it too.
        if (hasOwnProperty(settings, 'type') && !namesType && typeof settings.type === 'string') {
            this.meta.type = _class_private_field_get(this, _typeSetting);
        }
        let resolvedType = null;
        if (namesType) {
            resolvedType = _class_private_method_get(this, _resolveType, resolveType).call(this, settings.type);
        } else if (clearsTypeOption) {
            resolvedType = _class_private_method_get(this, _resolveType, resolveType).call(this, this.meta.type) ?? expandedBefore;
        }
        _class_private_method_get(this, _recordUserSetKeys, recordUserSetKeys).call(this, settings, namesType);
        if (resolvedType === null) {
            return false;
        }
        const typeChanged = resolvedType !== expandedBefore;
        if (typeChanged) {
            _class_private_method_get(this, _restoreTypeValues, restoreTypeValues).call(this);
        }
        const userSet = {};
        _class_private_field_get(this, _userSetKeys).forEach((key)=>{
            userSet[key] = true;
        });
        _class_private_field_set(this, _expandedType, resolvedType);
        _class_private_field_set(this, _typeSetting, namesType ? settings.type : _class_private_field_get(this, _typeSetting));
        extendByMetaType(this.meta, {
            type: resolvedType
        }, userSet, settings.editor === true, _class_private_field_get(this, _typeAssigned));
        return typeChanged && !(expandedBefore !== null && hasSameTypeMembers(resolvedType, expandedBefore));
    }
    /**
   * Initializes the global meta layer, populates the meta prototype with schema defaults, and attaches the Handsontable instance reference.
   */ constructor(hot){
        _class_private_method_init(this, _recordUserSetKeys);
        _class_private_method_init(this, _unsets);
        _class_private_method_init(this, _resolveType);
        _class_private_method_init(this, _restoreTypeValues);
        /**
   * The options the user wrote at grid level (the creation settings and every `updateSettings()` payload).
   * A type never overwrites one of them.
   */ _class_private_field_init(this, _userSetKeys, {
            writable: true,
            value: void 0
        });
        /**
   * The options the last grid-level `type` expansion wrote, with the value it wrote.
   */ _class_private_field_init(this, _typeAssigned, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _expandedType, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _typeSetting, {
            writable: true,
            value: void 0
        });
        /**
   * The keys the grid was created with an explicit `undefined` for. Creation reads that as "set", so no type
   * value reaches the key, and an update that restates `undefined` keeps it that way instead of unsetting it.
   */ _class_private_field_init(this, _undefinedAtCreation, {
            writable: true,
            value: void 0
        });
        /**
   * An alias for the constructor. Necessary for inheritance for creating new layers.
   *
   * @type {TableMeta}
   */ this.metaCtor = createTableMetaEmptyClass();
        _class_private_field_set(this, _userSetKeys, new Set());
        _class_private_field_set(this, _typeAssigned, new Map());
        _class_private_field_set(this, _expandedType, null);
        _class_private_field_set(this, _undefinedAtCreation, new Set());
        this.meta = this.metaCtor.prototype;
        extend(this.meta, metaSchemaFactory());
        this.meta.instance = hot;
    }
}
function recordUserSetKeys(settings, namesType) {
    Object.keys(settings).forEach((key)=>{
        if (key === 'editor' && settings[key] === true) {
            // An `editor` of `true` names no editor, so it reads as "not passed" and records nothing. Next to a
            // `type` it is an explicit request for the type's editor, which replaces an editor set earlier.
            if (namesType) {
                _class_private_field_get(this, _userSetKeys).delete(key);
            }
        } else if (_class_private_method_get(this, _unsets, unsets).call(this, key, settings[key])) {
            _class_private_field_get(this, _userSetKeys).delete(key);
        } else {
            _class_private_field_get(this, _userSetKeys).add(key);
        }
    });
}
function unsets(key, value) {
    return value === undefined && !_class_private_field_get(this, _undefinedAtCreation).has(key);
}
function resolveType(type) {
    if (typeof type === 'string' && !hasCellType(type)) {
        return null;
    }
    const resolved = typeof type === 'string' ? getCellType(type) : type;
    return isObject(resolved) ? resolved : null;
}
function restoreTypeValues() {
    const defaults = metaSchemaFactory();
    _class_private_field_get(this, _typeAssigned).forEach((value, key)=>{
        // A key the payload just unset holds `undefined` now, and goes back to its default as well.
        if (_class_private_field_get(this, _userSetKeys).has(key) || this.meta[key] !== value && this.meta[key] !== undefined) {
            return;
        }
        if (hasOwnProperty(defaults, key)) {
            this.meta[key] = defaults[key];
        } else {
            Reflect.deleteProperty(this.meta, key);
        }
    });
    _class_private_field_get(this, _typeAssigned).clear();
}
/**
 * The global meta object is a root of all default settings, which are recognizable by Handsontable.
 * Other layers are inherited from this object. Adding, removing, or changing property in that
 * object has a direct reflection to all layers such as: TableMeta, ColumnMeta, or CellMeta layers.
 *
 * +-------------+.
 * │ GlobalMeta  │
 * │ (prototype) │
 * +-------------+\
 *       │         \
 *       │          \
 *      \│/         _\|
 * +-------------+    +-------------+.
 * │ TableMeta   │    │ ColumnMeta  │
 * │ (instance)  │    │ (prototype) │
 * +-------------+    +-------------+.
 *                         │
 *                         │
 *                        \│/
 *                    +-------------+.
 *                    │  CellMeta   │
 *                    │ (instance)  │
 *                    +-------------+.
 */ export { GlobalMeta as default };
