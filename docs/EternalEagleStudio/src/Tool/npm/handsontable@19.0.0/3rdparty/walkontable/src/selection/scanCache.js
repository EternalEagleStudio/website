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
    get SelectionScanCache () {
        return SelectionScanCache;
    },
    get buildBandKey () {
        return buildBandKey;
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
var /**
   * The cached scan per layer and overlay, together with the key it is valid for.
   */ _entries = /*#__PURE__*/ new WeakMap();
class SelectionScanCache {
    /**
   * Returns the cached scan when it is still valid for the key.
   *
   * @param {Selection} selection The selection layer.
   * @param {Walkontable} wot The overlay instance the scan was made for.
   * @param {string} key The validity key (corners, band, epoch).
   * @returns {CellScanResult|undefined}
   */ get(selection, wot, key) {
        const entry = _class_private_field_get(this, _entries).get(selection)?.get(wot);
        return entry !== undefined && entry.key === key ? entry.result : undefined;
    }
    /**
   * Stores a scan under its validity key.
   *
   * @param {Selection} selection The selection layer.
   * @param {Walkontable} wot The overlay instance the scan was made for.
   * @param {string} key The validity key (corners, band, epoch).
   * @param {CellScanResult} result The scan to store.
   */ set(selection, wot, key, result) {
        let perOverlay = _class_private_field_get(this, _entries).get(selection);
        if (perOverlay === undefined) {
            perOverlay = new WeakMap();
            _class_private_field_get(this, _entries).set(selection, perOverlay);
        }
        perOverlay.set(wot, {
            key,
            result
        });
    }
    /**
   * Drops every overlay's cached scan of a layer. A draw that skips the layer (it is empty, or an
   * off-screen custom selection) does not validate its cached elements, and the band's nodes can be
   * replaced before the layer is scanned again under the same key - so the entry must not outlive
   * such a draw.
   *
   * @param {Selection} selection The selection layer.
   */ delete(selection) {
        _class_private_field_get(this, _entries).delete(selection);
    }
    constructor(){
        _class_private_field_init(this, _entries, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _entries, new WeakMap());
    }
}
function buildBandKey(wot, renderEpoch) {
    const { wtTable } = wot;
    return [
        wtTable.rowFilter?.offset ?? 0,
        wtTable.getRenderedRowsCount(),
        wtTable.columnFilter?.offset ?? 0,
        wtTable.getRenderedColumnsCount(),
        wtTable.getRowHeadersCount(),
        wtTable.getColumnHeadersCount(),
        renderEpoch
    ].join(',');
}
