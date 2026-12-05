/**
 * Holds the sheets bar's motion back until the grid has been painted. A switch, a tab entrance,
 * or a marker slide made while the grid loads (a host restoring a saved sheet right after the
 * constructor, or in an animation frame it requested then, or a bar turned on through
 * `updateSettings()`) is instant, the way a switch with no theme transition is.
 *
 * The gate starts closed. `arm()` asks for the next animation frame, and in that frame asks for
 * the one after it, and opens the gate there. The first frame is painted before the gate opens,
 * so everything that runs in the task that armed it, in the tasks before the first frame, and in
 * the first frame's own callbacks (a host's `requestAnimationFrame()` scheduled right after the
 * constructor runs after the gate's) stays instant. `close()` cancels whichever frame is pending
 * and shuts the gate again.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "MotionGate", {
    enumerable: true,
    get: function() {
        return MotionGate;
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
   * Whether motion is allowed.
   */ _isOpen = /*#__PURE__*/ new WeakMap(), /**
   * The pending animation frame on the way to opening the gate, with the window it was
   * requested from, or `null` when none is pending.
   */ _frame = /*#__PURE__*/ new WeakMap();
class MotionGate {
    /**
   * Tells whether motion is allowed.
   */ isOpen() {
        return _class_private_field_get(this, _isOpen);
    }
    /**
   * Opens the gate in the second animation frame of `rootWindow` from now, when `canOpen()`
   * still answers `true` then. Does nothing while the gate is open or a frame is already pending.
   */ arm(rootWindow, canOpen) {
        if (_class_private_field_get(this, _isOpen) || _class_private_field_get(this, _frame) !== null) {
            return;
        }
        _class_private_field_set(this, _frame, {
            rootWindow,
            id: rootWindow.requestAnimationFrame(()=>{
                _class_private_field_set(this, _frame, {
                    rootWindow,
                    id: rootWindow.requestAnimationFrame(()=>{
                        _class_private_field_set(this, _frame, null);
                        _class_private_field_set(this, _isOpen, canOpen());
                    })
                });
            })
        });
    }
    /**
   * Shuts the gate and cancels the pending frame that would open it.
   */ close() {
        if (_class_private_field_get(this, _frame) !== null) {
            _class_private_field_get(this, _frame).rootWindow.cancelAnimationFrame(_class_private_field_get(this, _frame).id);
            _class_private_field_set(this, _frame, null);
        }
        _class_private_field_set(this, _isOpen, false);
    }
    constructor(){
        _class_private_field_init(this, _isOpen, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _frame, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _isOpen, false);
        _class_private_field_set(this, _frame, null);
    }
}
