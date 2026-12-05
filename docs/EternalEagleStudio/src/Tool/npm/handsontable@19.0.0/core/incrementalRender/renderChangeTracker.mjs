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
/**
 * The `renderMode` value under which a cell is painted on every draw (today's behavior).
 */ export const RENDER_MODE_ALWAYS = 'always';
/**
 * The `renderMode` value under which a cell is painted only when what it shows may have changed.
 */ export const RENDER_MODE_ON_CHANGE = 'onChange';
/**
 * The name of the cell meta property that counts the writes made to the cell's meta object. It is a
 * plain own property, so reading it off a meta object the caller already holds costs nothing on the
 * `LazyFactoryMap` read path. It is written on every `setMeta`/`removeMeta`/`updateMeta` of the
 * cell, on the validation writes, and by `Core#markCellChanged`. A meta object rebuilt after
 * eviction starts over from `undefined`, which the paint decision reads as "changed" – the safe
 * direction.
 */ export const CELL_RENDER_VERSION_PROPERTY = '_renderVersion';
/**
 * Returns the cell's render version: how many times its meta was written since it was created.
 *
 * @param {object} cellProperties The cell meta object.
 * @returns {number}
 */ export function getCellRenderVersion(cellProperties) {
    return cellProperties[CELL_RENDER_VERSION_PROPERTY] ?? 0;
}
/**
 * Marks the cell as changed by advancing its render version.
 *
 * @param {object} cellProperties The cell meta object.
 */ export function markCellMetaChanged(cellProperties) {
    cellProperties[CELL_RENDER_VERSION_PROPERTY] = getCellRenderVersion(cellProperties) + 1;
}
var /**
   * The render epoch.
   */ _epoch = /*#__PURE__*/ new WeakMap();
/**
 * Tracks the grid-wide state the incremental render compares against: the render epoch. The epoch
 * advances on every change that can move a cell to another element or alter what any cell shows
 * without a write to that cell's own meta – an index remap (sort, move, hide, trim, insert, remove),
 * a data reload, a settings update, and an explicit `Core#markAllCellsChanged()`.
 *
 * The per-cell half of the state lives on the cell meta objects themselves (see
 * {@link CELL_RENDER_VERSION_PROPERTY}); this class owns only the shared counter.
 */ export class RenderChangeTracker {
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
