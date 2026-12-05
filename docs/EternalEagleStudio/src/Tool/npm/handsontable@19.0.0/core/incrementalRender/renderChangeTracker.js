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
    get CELL_RENDER_VERSION_PROPERTY () {
        return CELL_RENDER_VERSION_PROPERTY;
    },
    get RENDER_MODE_ALWAYS () {
        return RENDER_MODE_ALWAYS;
    },
    get RENDER_MODE_ON_CHANGE () {
        return RENDER_MODE_ON_CHANGE;
    },
    get RenderChangeTracker () {
        return RenderChangeTracker;
    },
    get getCellRenderVersion () {
        return getCellRenderVersion;
    },
    get markCellMetaChanged () {
        return markCellMetaChanged;
    }
});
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
const RENDER_MODE_ALWAYS = 'always';
const RENDER_MODE_ON_CHANGE = 'onChange';
const CELL_RENDER_VERSION_PROPERTY = '_renderVersion';
function getCellRenderVersion(cellProperties) {
    return cellProperties[CELL_RENDER_VERSION_PROPERTY] ?? 0;
}
function markCellMetaChanged(cellProperties) {
    cellProperties[CELL_RENDER_VERSION_PROPERTY] = getCellRenderVersion(cellProperties) + 1;
}
var /**
   * The render epoch.
   */ _epoch = /*#__PURE__*/ new WeakMap();
class RenderChangeTracker {
    /**
   * Returns the current render epoch.
   *
   * @returns {number}
   */ get epoch() {
        return _class_private_field_get(this, _epoch);
    }
    /**
   * Advances the render epoch, which makes every cell paint on the next draw regardless of its
   * `renderMode`.
   */ markAllChanged() {
        _class_private_field_set(this, _epoch, _class_private_field_get(this, _epoch) + 1);
    }
    constructor(){
        _class_private_field_init(this, _epoch, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _epoch, 0);
    }
}
