/**
 * The plugins other plugins need running, keyed by plugin key, each with the objects that require it.
 * A required plugin's `isEnabled()` answers `true` while its own option is off. One grid holds one
 * registry, so it dies with the instance and nothing needs cleaning on destroy.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "PluginRequirements", {
    enumerable: true,
    get: function() {
        return PluginRequirements;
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
   * The objects that require each plugin, keyed by plugin key.
   *
   * @type {Map<string, Set<object>>}
   */ _requirers = /*#__PURE__*/ new WeakMap();
class PluginRequirements {
    /**
   * Marks a plugin as needed by another object, usually another plugin. Requiring a plugin twice by the
   * same object changes nothing. The caller still enables the required plugin itself when it is not
   * running.
   *
   * @param {string} pluginKey The key of the required plugin, as in its `PLUGIN_KEY`.
   * @param {object} requirer The object that needs the plugin running.
   */ require(pluginKey, requirer) {
        let requirers = _class_private_field_get(this, _requirers).get(pluginKey);
        if (!requirers) {
            requirers = new Set();
            _class_private_field_get(this, _requirers).set(pluginKey, requirers);
        }
        requirers.add(requirer);
    }
    /**
   * Drops the requirement `require()` recorded for a plugin. Releasing a requirement that was not
   * recorded changes nothing. The plugin stays required while another object still requires it.
   *
   * @param {string} pluginKey The key of the required plugin, as in its `PLUGIN_KEY`.
   * @param {object} requirer The object that no longer needs the plugin running.
   */ release(pluginKey, requirer) {
        const requirers = _class_private_field_get(this, _requirers).get(pluginKey);
        if (!requirers) {
            return;
        }
        requirers.delete(requirer);
        if (requirers.size === 0) {
            _class_private_field_get(this, _requirers).delete(pluginKey);
        }
    }
    /**
   * Checks whether any object requires the plugin through `require()`.
   *
   * @param {string} pluginKey The key of the plugin, as in its `PLUGIN_KEY`.
   * @returns {boolean}
   */ isRequired(pluginKey) {
        return _class_private_field_get(this, _requirers).has(pluginKey);
    }
    constructor(){
        _class_private_field_init(this, _requirers, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _requirers, new Map());
    }
}
