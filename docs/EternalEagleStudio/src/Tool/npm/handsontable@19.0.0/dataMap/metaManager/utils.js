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
    get TYPE_EDITOR_REQUESTED_KEY () {
        return TYPE_EDITOR_REQUESTED_KEY;
    },
    get applyRequestedTypeEditor () {
        return applyRequestedTypeEditor;
    },
    get assert () {
        return assert;
    },
    get columnFactory () {
        return columnFactory;
    },
    get extendByMetaType () {
        return extendByMetaType;
    },
    get isNullish () {
        return isNullish;
    },
    get normalizeEditorSetting () {
        return normalizeEditorSetting;
    }
});
const _object = require("../../helpers/object");
const _errors = require("../../helpers/errors");
const _registry = require("../../cellTypes/registry");
/**
 * Checks if the given property can be overwritten.
 *
 * @param {string} propertyName The property name to check.
 * @param {object} metaObject The current object meta settings.
 * @returns {boolean}
 */ function canBeOverwritten(propertyName, metaObject) {
    if (propertyName === 'CELL_TYPE') {
        return false;
    }
    return metaObject._automaticallyAssignedMetaProps?.has(propertyName) || !(0, _object.hasOwnProperty)(metaObject, propertyName);
}
/**
 * The `editor` value a `type` expansion wrote onto a meta object. It complements
 * `_automaticallyAssignedMetaProps`, which the global layer does not keep: the global meta is compared
 * against the incoming settings rather than against itself, so it never gets that set, yet a grid-level
 * `type` still writes its `editor` onto it. The VALUE is kept, not just the fact: `updateSettings()`
 * writes options onto the global meta directly, without passing through `extendByMetaType()`, so a later
 * user value is recognized by no longer matching what the type wrote.
 */ const TYPE_ASSIGNED_EDITOR = new WeakMap();
const TYPE_EDITOR_REQUESTED_KEY = '_typeEditorRequested';
/**
 * Finds the object in the prototype chain of the meta object that owns the given property.
 *
 * @param {object} metaObject The meta object to start from.
 * @param {string} propertyName The property name.
 * @returns {object|null}
 */ function findPropertyOwner(metaObject, propertyName) {
    let owner = metaObject;
    while(owner && !(0, _object.hasOwnProperty)(owner, propertyName)){
        owner = Object.getPrototypeOf(owner);
    }
    return owner;
}
/**
 * Checks whether editing was switched off for the meta object, at its own level or at any level it
 * inherits from.
 *
 * An `editor` of `false` names no editor - it disables editing - so it is a policy the user set,
 * never a default a cell type supplied: no built-in type declares one. A `type` expansion therefore
 * has no competing default to apply here, and supplying the type's editor would silently re-enable
 * editing that was turned off one level up. `canBeOverwritten()` alone cannot see that, because a
 * grid-level setting reaches a column through the PROTOTYPE CHAIN rather than as an own property,
 * and `hasOwnProperty()` reports it as absent.
 *
 * A custom cell type MAY declare `editor: false`. Such a value is the type's default rather than the
 * user's policy, so it stays overwritable by the next type. That is judged on the layer that OWNS the
 * value, not on the meta object being expanded: a grid-level custom type writes its `editor: false`
 * onto the global meta, and a typed column below it must still receive its own type's editor.
 *
 * Only `TYPE_ASSIGNED_EDITOR` answers whether a type wrote the value, never
 * `_automaticallyAssignedMetaProps`. A cell meta keeps no set of its own and reaches its column's set
 * through the prototype, so a cell whose type supplied its editor adds `'editor'` to the COLUMN's set,
 * and the column's own `editor: false` would then read as a type default for every other cell of it.
 *
 * @param {object} metaObject The meta object the type is being expanded into.
 * @returns {boolean}
 */ function isEditingDisabled(metaObject) {
    if (metaObject.editor !== false) {
        return false;
    }
    const owner = findPropertyOwner(metaObject, 'editor');
    if (owner === null) {
        return false;
    }
    return !(TYPE_ASSIGNED_EDITOR.has(owner) && TYPE_ASSIGNED_EDITOR.get(owner) === owner.editor);
}
function extendByMetaType(metaObject, settings, settingsToCompareWith = metaObject, typeEditorRequested = false, assigned) {
    const validType = typeof settings.type === 'string' ? (0, _registry.getCellType)(settings.type) : settings.type;
    if (metaObject._automaticallyAssignedMetaProps) {
        (0, _object.objectEach)(settings, (_value, key)=>{
            metaObject._automaticallyAssignedMetaProps.delete(key);
        });
    }
    if ((0, _object.hasOwnProperty)(settings, 'editor')) {
        TYPE_ASSIGNED_EDITOR.delete(metaObject);
    }
    if (!(0, _object.isObject)(validType)) {
        return;
    }
    if (settingsToCompareWith === metaObject && !metaObject._automaticallyAssignedMetaProps) {
        metaObject._automaticallyAssignedMetaProps = new Set();
    }
    const expandedType = {};
    // An `editor: true` in the same payload asks for the type's editor explicitly, so it opts the meta
    // object back in. `normalizeEditorSetting()` has already dropped that `true` from `settings`, which
    // is why the caller passes it on separately.
    const isTypeEditorRequested = typeEditorRequested || (0, _object.hasOwnProperty)(metaObject, TYPE_EDITOR_REQUESTED_KEY) && metaObject[TYPE_EDITOR_REQUESTED_KEY] === true;
    const keepEditingDisabled = !isTypeEditorRequested && isEditingDisabled(metaObject);
    (0, _object.objectEach)(validType, (value, property)=>{
        if (property === 'editor' && keepEditingDisabled) {
            return;
        }
        if (canBeOverwritten(property, settingsToCompareWith)) {
            expandedType[property] = value;
            metaObject._automaticallyAssignedMetaProps?.add(property);
            assigned?.set(property, value);
            if (property === 'editor') {
                TYPE_ASSIGNED_EDITOR.set(metaObject, value);
            }
        }
    });
    (0, _object.extend)(metaObject, expandedType);
}
/**
 * Narrows a resolved `type` value to a cell type definition object.
 *
 * @param {*} value The resolved `type` value.
 * @returns {boolean}
 */ function isTypeDefinition(value) {
    return (0, _object.isObject)(value);
}
function applyRequestedTypeEditor(metaObject) {
    if (metaObject[TYPE_EDITOR_REQUESTED_KEY] !== true || !(0, _object.hasOwnProperty)(metaObject, TYPE_EDITOR_REQUESTED_KEY) || (0, _object.hasOwnProperty)(metaObject, 'type') || (0, _object.hasOwnProperty)(metaObject, 'editor') || // Only an inherited `false` stands between the cell and its type's editor. A named editor (a column's
    // `editor: 'password'`, or the `'autocomplete'` a column sets next to `type: 'dropdown'`) is kept.
    metaObject.editor !== false) {
        return false;
    }
    const validType = typeof metaObject.type === 'string' ? (0, _registry.getCellType)(metaObject.type) : metaObject.type;
    if (!isTypeDefinition(validType) || !(0, _object.hasOwnProperty)(validType, 'editor')) {
        return false;
    }
    const editor = validType.editor;
    metaObject.editor = editor;
    TYPE_ASSIGNED_EDITOR.set(metaObject, editor);
    return true;
}
function columnFactory(TableMeta, conflictList = []) {
    // Do not use ES6 "class extends" syntax here. It seems that the babel produces code
    // which drastically decreases the performance of the ColumnMeta class creation.
    /**
   * Base "class" for column meta.
   */ function ColumnMeta() {}
    (0, _object.inherit)(ColumnMeta, TableMeta);
    // Clear conflict settings
    for(let i = 0; i < conflictList.length; i++){
        ColumnMeta.prototype[conflictList[i]] = undefined;
    }
    return ColumnMeta;
}
function assert(condition, errorMessage) {
    if (!condition()) {
        (0, _errors.throwWithCause)(`Assertion failed: ${errorMessage}`);
    }
}
function isNullish(variable) {
    return variable === null || variable === undefined;
}
function normalizeEditorSetting(settings) {
    if (settings.editor !== true) {
        return settings;
    }
    const normalizedSettings = {
        ...settings
    };
    delete normalizedSettings.editor;
    return normalizedSettings;
}
