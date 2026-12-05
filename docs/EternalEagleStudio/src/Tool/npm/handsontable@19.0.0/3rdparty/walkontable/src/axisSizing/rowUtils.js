"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return RowUtils;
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
   * The table module dependencies.
   *
   * @type {TableDeps}
   */ _deps = /*#__PURE__*/ new WeakMap(), /**
   * The row-height source — supplies the provided (non-oversized) height half.
   *
   * @type {RowSizeSource}
   */ _rowSizeSource = /*#__PURE__*/ new WeakMap();
class RowUtils {
    /**
   * Read-only access to the dependencies, for the renderer, which reads `rowUtils.deps` externally
   * and so cannot reach the private `#deps`.
   *
   * @returns {TableDeps}
   */ get deps() {
        return _class_private_field_get(this, _deps);
    }
    /**
   * Whether ANY row of this table could be exact. `false` when the mode cannot vary per row and is
   * the floor — which is every grid that never sets the mode — so a caller looping over rows can
   * skip the per-row `isExact` probe entirely. Reading it once per draw instead of once per row is
   * what keeps a default grid paying nothing for the mode.
   *
   * @returns {boolean}
   */ mayHaveExactRows() {
        // A uniform mode ignores the index, so any index answers for the whole table.
        return !_class_private_field_get(this, _rowSizeSource).isModeUniform() || _class_private_field_get(this, _rowSizeSource).getMode(0) === 'exact';
    }
    /**
   * Whether one row renders at exactly its provided height, with taller content clipped.
   *
   * @param {number} sourceIndex Row source index.
   * @returns {boolean}
   */ isExact(sourceIndex) {
        // The mode first: in the (default) `min` mode it is a constant read, whereas the size read runs
        // the host's whole row-height funnel (the `modifyRowHeight` hooks in Handsontable). Reading the
        // size only for exact-mode rows keeps this free on every grid that does not use the mode.
        return _class_private_field_get(this, _rowSizeSource).getMode(sourceIndex) === 'exact' && hasProvidedHeight(_class_private_field_get(this, _rowSizeSource).getSize(sourceIndex));
    }
    /**
   * Returns row height based on passed source index.
   *
   * @param {number} sourceIndex Row source index.
   * @returns {number}
   */ getHeight(sourceIndex) {
        let height = _class_private_field_get(this, _rowSizeSource).getSize(sourceIndex);
        if (hasProvidedHeight(height) && _class_private_field_get(this, _rowSizeSource).getMode(sourceIndex) === 'exact') {
            return height;
        }
        const oversizedHeight = _class_private_field_get(this, _deps).getWtViewport().oversizedRows[sourceIndex];
        if (oversizedHeight !== undefined) {
            height = height === undefined ? oversizedHeight : Math.max(height, oversizedHeight);
        }
        return height;
    }
    /**
   * Returns the height of a row that has no height of its own. The host's answer can be `null` before the
   * theme's styles resolve.
   *
   * @returns {number|null}
   */ getDefaultHeight() {
        return _class_private_field_get(this, _rowSizeSource).getDefaultSize();
    }
    /**
   * Returns row height based on passed source index for the specified overlay type.
   *
   * @param {number} sourceIndex Row source index.
   * @param {'inline_start'|'inline_end'|'top'|'top_inline_start_corner'|'top_inline_end_corner'|'bottom'|'bottom_inline_start_corner'|'bottom_inline_end_corner'|'master'} overlayName The overlay name.
   * @param {boolean} [isExact] Whether the row is exact (see `isExact`). A caller that already
   *   resolved it for the row passes it in, so the row-height funnel is not run a second time.
   * @returns {number}
   */ getHeightByOverlayName(sourceIndex, overlayName, isExact = this.isExact(sourceIndex)) {
        let height = _class_private_field_get(this, _rowSizeSource).getSizeForOverlay(sourceIndex, overlayName);
        if (isExact) {
            // Exactness was decided from the row's own height. An overlay listener that answers nothing
            // for this overlay must not drop the row to the floor shape there, while the row-height cache
            // (built from `getHeight`) still carries the exact value: the row's own height applies.
            return hasProvidedHeight(height) ? height : _class_private_field_get(this, _rowSizeSource).getSize(sourceIndex);
        }
        const oversizedHeight = _class_private_field_get(this, _deps).getWtViewport().oversizedRows[sourceIndex];
        if (oversizedHeight !== undefined) {
            height = height === undefined ? oversizedHeight : Math.max(height, oversizedHeight);
        }
        return height;
    }
    /**
   * @param {TableDeps} deps The table module dependencies.
   */ constructor(deps){
        _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rowSizeSource, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _deps, deps);
        _class_private_field_set(this, _rowSizeSource, deps.rowSizeSource);
        this.wtSettings = deps.wtSettings;
    }
}
/**
 * Whether a provided height counts as one. A non-positive or missing height is "no height
 * provided", so it falls through to the default and the floor path, whatever the mode says (a `0`
 * from a hidden row must never become a 0px exact row).
 *
 * @param {number|undefined} providedHeight The provided height of a row.
 * @returns {boolean}
 */ function hasProvidedHeight(providedHeight) {
    return providedHeight !== undefined && providedHeight > 0;
}
