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
 * How long, in milliseconds, a finger has to rest on a point before the press counts as a long
 * press.
 */ export const LONG_PRESS_DELAY = 500;
/**
 * How far, in CSS pixels on either axis, a finger may drift before a press stops counting as a
 * long press and becomes a scroll or a drag.
 */ export const LONG_PRESS_MOVE_THRESHOLD = 10;
var _timers = /*#__PURE__*/ new WeakMap(), _onLongPress = /*#__PURE__*/ new WeakMap(), _delay = /*#__PURE__*/ new WeakMap(), _threshold = /*#__PURE__*/ new WeakMap(), /**
   * The pending timer, or `null` when no press is being timed.
   */ _timer = /*#__PURE__*/ new WeakMap(), /**
   * Where the timed press started, or `null` when no press is being timed.
   */ _origin = /*#__PURE__*/ new WeakMap(), /**
   * Whether the current press has become a long press.
   */ _fired = /*#__PURE__*/ new WeakMap();
/**
 * Tells a long press apart from a tap and from a scroll or a drag: a press that stays within
 * {@link LONG_PRESS_MOVE_THRESHOLD} of where it started for {@link LONG_PRESS_DELAY} is a long press.
 * The grid's cells open the context menu with it, and the sheets bar's tabs lift for a drag or open
 * their menu, so both answer a touch the same way. What a long press does is the caller's; the
 * detector only measures the press. It takes plain coordinates, so it works with touch events and
 * with pointer events alike.
 */ export class LongPressDetector {
    /**
   * Starts timing a press, dropping any press timed before.
   *
   * @param {number} x Where the press started, horizontally.
   * @param {number} y Where the press started, vertically.
   */ start(x, y) {
        this.cancel();
        _class_private_field_set(this, _fired, false);
        _class_private_field_set(this, _origin, {
            x,
            y
        });
        _class_private_field_set(this, _timer, _class_private_field_get(this, _timers).setTimeout(()=>{
            _class_private_field_set(this, _timer, null);
            _class_private_field_set(this, _origin, null);
            _class_private_field_set(this, _fired, true);
            _class_private_field_get(this, _onLongPress).call(this);
        }, _class_private_field_get(this, _delay)));
    }
    /**
   * Reports where the finger is now. A drift past the threshold cancels the press.
   *
   * @param {number} x The finger's position, horizontally.
   * @param {number} y The finger's position, vertically.
   * @returns {boolean} `true` when this move canceled a press that was being timed.
   */ move(x, y) {
        if (_class_private_field_get(this, _origin) === null) {
            return false;
        }
        if (Math.abs(x - _class_private_field_get(this, _origin).x) > _class_private_field_get(this, _threshold) || Math.abs(y - _class_private_field_get(this, _origin).y) > _class_private_field_get(this, _threshold)) {
            this.cancel();
            return true;
        }
        return false;
    }
    /**
   * Stops timing the press, if one is being timed. A press that already became a long press stays one.
   */ cancel() {
        if (_class_private_field_get(this, _timer) !== null) {
            _class_private_field_get(this, _timers).clearTimeout(_class_private_field_get(this, _timer));
            _class_private_field_set(this, _timer, null);
        }
        _class_private_field_set(this, _origin, null);
    }
    /**
   * Stops timing the press and forgets that it became a long press.
   */ reset() {
        this.cancel();
        _class_private_field_set(this, _fired, false);
    }
    /**
   * Whether a press is being timed: it started and has neither drifted, been canceled, nor fired.
   *
   * @returns {boolean} `true` while the press is timed.
   */ isTracking() {
        return _class_private_field_get(this, _origin) !== null;
    }
    /**
   * Whether the current press became a long press.
   *
   * @returns {boolean} `true` once the hold has run out.
   */ hasFired() {
        return _class_private_field_get(this, _fired);
    }
    /**
   * Builds a detector.
   *
   * @param {LongPressDetectorOptions} options The timers, the callback, and optionally the hold and
   *   the drift.
   */ constructor({ timers, onLongPress, delay = LONG_PRESS_DELAY, threshold = LONG_PRESS_MOVE_THRESHOLD }){
        /**
   * The timer functions to schedule with.
   */ _class_private_field_init(this, _timers, {
            writable: true,
            value: void 0
        });
        /**
   * Runs when a press has been held long enough.
   */ _class_private_field_init(this, _onLongPress, {
            writable: true,
            value: void 0
        });
        /**
   * The hold, in milliseconds.
   */ _class_private_field_init(this, _delay, {
            writable: true,
            value: void 0
        });
        /**
   * The drift, in CSS pixels, that cancels the press.
   */ _class_private_field_init(this, _threshold, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _timer, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _origin, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fired, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _timer, null);
        _class_private_field_set(this, _origin, null);
        _class_private_field_set(this, _fired, false);
        _class_private_field_set(this, _timers, timers);
        _class_private_field_set(this, _onLongPress, onLongPress);
        _class_private_field_set(this, _delay, delay);
        _class_private_field_set(this, _threshold, threshold);
    }
}
