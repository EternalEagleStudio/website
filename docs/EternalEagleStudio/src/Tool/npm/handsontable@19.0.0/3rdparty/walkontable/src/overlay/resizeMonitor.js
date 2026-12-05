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
    get ResizeMonitor () {
        return ResizeMonitor;
    },
    get createResizeMonitorDeps () {
        return createResizeMonitorDeps;
    }
});
const _console = require("../../../../helpers/console");
const _constants = require("./constants");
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
/**
 * The `warnOnce` key for the loop-guard warning. The message describes the page's configuration, which
 * does not change between trips, so it is printed once per monitor - `warnOnce` is scoped on the
 * instance, so a second grid on the page still gets its own.
 */ const LOOP_GUARD_WARN_KEY = 'resizeObserverLoopGuard';
function createResizeMonitorDeps(ctx) {
    return {
        wtSettings: ctx.wtSettings,
        wtTable: ctx.getWtTable(),
        rootWindow: ctx.rootWindow
    };
}
var _deps = /*#__PURE__*/ new WeakMap(), /**
   * The amount of times the ResizeObserver callback was fired in direct succession.
   *
   * @type {number}
   */ _containerDomResizeCount = /*#__PURE__*/ new WeakMap(), /**
   * Whether the observer delivered since the quiet-frame watchdog last looked. Set synchronously in the
   * observer callback, so a delivery made at the end of a frame is already visible to the watchdog that
   * runs at the start of the next one.
   *
   * @type {boolean}
   */ _deliveredSinceLastFrame = /*#__PURE__*/ new WeakMap(), /**
   * The animation-frame ID of the quiet-frame watchdog, or `null` while no watchdog is armed.
   *
   * @type {number | null}
   */ _quietFrameWatchdogId = /*#__PURE__*/ new WeakMap(), /**
   * The timeout ID of the pending reconnect, or `null` while the observer is not in its cooldown.
   *
   * @type {number | null}
   */ _reconnectTimeoutId = /*#__PURE__*/ new WeakMap(), /**
   * How long the next cooldown lasts, in milliseconds. Doubles on every trip a quiet frame did not
   * separate from the last one, and returns to the base delay as soon as one does.
   *
   * @type {number}
   */ _reconnectDelay = /*#__PURE__*/ new WeakMap(), /**
   * The animation-frame ID of the pending `onContainerElementResize` fire, or `null` when none is
   * pending. At most one can be outstanding: a delivery is broadcast once per rendering update, after
   * that update already ran its animation-frame callbacks, so the frame this schedules runs before the
   * next delivery can schedule another.
   *
   * @type {number | null}
   */ _settingFrameId = /*#__PURE__*/ new WeakMap(), /**
   * Whether the monitor was destroyed. Every callback that outlives a task boundary opens with this,
   * because canceling a handle cannot undo a callback the engine already dispatched.
   *
   * @type {boolean}
   */ _isDestroyed = /*#__PURE__*/ new WeakMap(), _resizeObserver = /*#__PURE__*/ new WeakMap(), /**
   * Records one observer delivery and trips the guard once they reach the threshold in direct
   * succession. Runs synchronously in the observer callback - see the class description for why the
   * deferred part of the callback cannot do this.
   */ _registerDelivery = /*#__PURE__*/ new WeakSet(), /**
   * Arms the watchdog that breaks the succession. It re-arms itself for as long as deliveries keep
   * arriving, so it costs one animation frame per frame that the observer is already busy in, and stops
   * as soon as it finds a frame the observer skipped.
   */ _armQuietFrameWatchdog = /*#__PURE__*/ new WeakSet(), /**
   * Disconnects the observer for a cooldown and warns once. The counter is cleared here rather than on
   * reconnect so that `resetResizeCount()` and a quiet frame during the cooldown stay meaningful.
   */ _tripLoopGuard = /*#__PURE__*/ new WeakSet(), /**
   * Schedules the end of the cooldown. The delay grows before each attempt and is capped, so a page
   * whose loop never goes away backs off toward one burst per `RESIZE_LOOP_GUARD_RECONNECT_MAX_DELAY`.
   *
   * A reconnect that finds the wrapper detached schedules another one instead of giving up. Without
   * that, a host that transiently takes the grid's subtree out of the document - a framework re-render,
   * a `keep-alive` cache, a tab or accordion that parks its panel - could land its detach exactly on
   * this timer, `#attach()` would no-op, and nothing would ever re-arm: the permanent disconnect this
   * class exists to remove, back again through DOM timing. The retry rides the same backoff, so a
   * wrapper that stays detached costs one no-op attempt per capped interval rather than a spinning
   * timer.
   */ _scheduleReconnect = /*#__PURE__*/ new WeakSet(), /**
   * Observes the wrapper's parent element. Returns whether it had one - the wrapper is detached while a
   * host framework holds the grid's subtree outside the document, and there is nothing to observe then.
   */ _attach = /*#__PURE__*/ new WeakSet(), /**
   * Clears the succession: the counter, the delivery flag and the accumulated backoff.
   */ _resetSuccession = /*#__PURE__*/ new WeakSet(), /**
   * Cancels the quiet-frame watchdog, if one is armed.
   */ _cancelQuietFrameWatchdog = /*#__PURE__*/ new WeakSet(), /**
   * Cancels the deferred `onContainerElementResize` fire, if one is pending.
   */ _cancelSettingFrame = /*#__PURE__*/ new WeakSet(), /**
   * Cancels the pending reconnect, if the observer is in a cooldown.
   */ _cancelReconnect = /*#__PURE__*/ new WeakSet();
class ResizeMonitor {
    /**
   * Starts observing the Walkontable wrapper's parent element for size changes. No-op when the monitor
   * was destroyed, and when the wrapper has no parent element.
   *
   * The destroyed check is what keeps `destroy()` final: this is a public method, and a call after
   * teardown would attach the observer again and hold the parent element for the rest of the page's
   * life. Nothing would throw - every callback bails out on the flag - so the leak would be silent.
   *
   * Cancels a pending reconnect first: this method is public and `NativeScrollInput` re-registers its
   * listeners whenever the scrollable element changes, so an explicit re-observe can land in the middle
   * of a cooldown and must not leave a timer behind to observe a second time.
   *
   * Canceling that timer is only safe while this call can replace it. When the wrapper is detached
   * there is nothing to attach to, so a call landing mid-cooldown has to put the reconnect back or it
   * would consume the retry and leave the container watched by nobody - the permanent disconnect
   * again, one call further along. A failed attach OUTSIDE a cooldown arms nothing, which is the
   * behavior this class has always had: a grid built detached is observed when its owner re-registers,
   * not by a timer that polls for the whole session.
   *
   * It deliberately does NOT reset the accumulated backoff, which `resetResizeCount()` does. The two
   * are not symmetrical: a window resize is evidence about the CAUSE of the deliveries, so the
   * succession they belong to can be forgotten, while a change of scrollable element says only which
   * element to watch and nothing about whether the loop went away.
   */ observe() {
        if (_class_private_field_get(this, _isDestroyed)) {
            return;
        }
        const wasInCooldown = _class_private_field_get(this, _reconnectTimeoutId) !== null;
        _class_private_method_get(this, _cancelReconnect, cancelReconnect).call(this);
        if (!_class_private_method_get(this, _attach, attach).call(this) && wasInCooldown) {
            _class_private_method_get(this, _scheduleReconnect, scheduleReconnect).call(this);
        }
    }
    /**
   * Resets the direct-succession resize counter. Called when a window resize accounts for the size
   * change, so it is excluded from the endless-loop-blocking logic. A window resize is external,
   * legitimate activity, so it also returns the cooldown to its base length.
   */ resetResizeCount() {
        _class_private_method_get(this, _cancelQuietFrameWatchdog, cancelQuietFrameWatchdog).call(this);
        _class_private_method_get(this, _resetSuccession, resetSuccession).call(this);
    }
    /**
   * Cleans up on destroy: cancels all three handles that outlive a task boundary - the pending
   * reconnect, the quiet-frame watchdog and the deferred `onContainerElementResize` fire - and
   * disconnects the observer.
   *
   * All three have to go. `observe()` reads the wrapper's parent element, and `getSetting()` on a
   * function-valued key invokes the setting synchronously, so a delivery that landed in the frame
   * before this call would otherwise refresh the dimensions of a torn-down grid. The `#isDestroyed`
   * flag backs the cancels up, because an observer entry carries the state from its own snapshot and
   * can be dispatched after this point.
   */ destroy() {
        _class_private_field_set(this, _isDestroyed, true);
        _class_private_method_get(this, _cancelReconnect, cancelReconnect).call(this);
        _class_private_method_get(this, _cancelQuietFrameWatchdog, cancelQuietFrameWatchdog).call(this);
        _class_private_method_get(this, _cancelSettingFrame, cancelSettingFrame).call(this);
        _class_private_field_get(this, _resizeObserver).disconnect();
    }
    /**
   * @param {ResizeMonitorDeps} deps The ResizeMonitor dependencies.
   */ constructor(deps){
        _class_private_method_init(this, _registerDelivery);
        _class_private_method_init(this, _armQuietFrameWatchdog);
        _class_private_method_init(this, _tripLoopGuard);
        _class_private_method_init(this, _scheduleReconnect);
        _class_private_method_init(this, _attach);
        _class_private_method_init(this, _resetSuccession);
        _class_private_method_init(this, _cancelQuietFrameWatchdog);
        _class_private_method_init(this, _cancelSettingFrame);
        _class_private_method_init(this, _cancelReconnect);
        /**
   * The ResizeMonitor dependencies.
   *
   * @type {ResizeMonitorDeps}
   */ _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _containerDomResizeCount, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _deliveredSinceLastFrame, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _quietFrameWatchdogId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _reconnectTimeoutId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _reconnectDelay, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _settingFrameId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isDestroyed, {
            writable: true,
            value: void 0
        });
        /**
   * The instance of the ResizeObserver that observes the size of the Walkontable wrapper element.
   * In case of the size change detection the `onContainerElementResize` is fired.
   *
   * Constructed in the constructor rather than as a field initializer, because it is built from
   * `rootWindow` and a field initializer runs before `#deps` is assigned. The realm matters: for a
   * grid whose document is an iframe's, the page-global `ResizeObserver` belongs to another window
   * than the timers and frames this class uses, and observations would be delivered on that window's
   * rendering rather than the grid's.
   *
   * @type {ResizeObserver}
   */ _class_private_field_init(this, _resizeObserver, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _containerDomResizeCount, 0);
        _class_private_field_set(this, _deliveredSinceLastFrame, false);
        _class_private_field_set(this, _quietFrameWatchdogId, null);
        _class_private_field_set(this, _reconnectTimeoutId, null);
        _class_private_field_set(this, _reconnectDelay, _constants.RESIZE_LOOP_GUARD_RECONNECT_DELAY);
        _class_private_field_set(this, _settingFrameId, null);
        _class_private_field_set(this, _isDestroyed, false);
        _class_private_field_set(this, _deps, deps);
        _class_private_field_set(this, _resizeObserver, new deps.rootWindow.ResizeObserver((entries)=>{
            if (_class_private_field_get(this, _isDestroyed) || !Array.isArray(entries) || !entries.length) {
                return;
            }
            _class_private_method_get(this, _registerDelivery, registerDelivery).call(this);
            _class_private_field_set(this, _settingFrameId, deps.rootWindow.requestAnimationFrame(()=>{
                _class_private_field_set(this, _settingFrameId, null);
                if (_class_private_field_get(this, _isDestroyed)) {
                    return;
                }
                deps.wtSettings.getSetting('onContainerElementResize');
            }));
        }));
    }
}
function registerDelivery() {
    _class_private_field_set(this, _containerDomResizeCount, _class_private_field_get(this, _containerDomResizeCount) + 1);
    _class_private_field_set(this, _deliveredSinceLastFrame, true);
    _class_private_method_get(this, _armQuietFrameWatchdog, armQuietFrameWatchdog).call(this);
    if (_class_private_field_get(this, _containerDomResizeCount) >= _constants.RESIZE_LOOP_GUARD_THRESHOLD) {
        _class_private_method_get(this, _tripLoopGuard, tripLoopGuard).call(this);
    }
}
function armQuietFrameWatchdog() {
    if (_class_private_field_get(this, _quietFrameWatchdogId) !== null) {
        return;
    }
    _class_private_field_set(this, _quietFrameWatchdogId, _class_private_field_get(this, _deps).rootWindow.requestAnimationFrame(()=>{
        _class_private_field_set(this, _quietFrameWatchdogId, null);
        if (_class_private_field_get(this, _isDestroyed)) {
            return;
        }
        if (_class_private_field_get(this, _deliveredSinceLastFrame)) {
            _class_private_field_set(this, _deliveredSinceLastFrame, false);
            _class_private_method_get(this, _armQuietFrameWatchdog, armQuietFrameWatchdog).call(this);
            return;
        }
        // A whole frame passed with no delivery, so whatever came before it was not a self-sustaining
        // loop - it cannot skip a frame.
        _class_private_method_get(this, _resetSuccession, resetSuccession).call(this);
    }));
}
function tripLoopGuard() {
    (0, _console.warnOnce)(this, LOOP_GUARD_WARN_KEY, 'The ResizeObserver callback was fired too many times in direct succession.' + '\nThis may be due to an infinite loop caused by setting a dynamic height/width (for example, ' + 'with the `dvh` units) to a Handsontable container\'s parent. ' + '\nThe observer will be disconnected and reconnected after a short delay.');
    _class_private_field_get(this, _resizeObserver).disconnect();
    _class_private_method_get(this, _cancelQuietFrameWatchdog, cancelQuietFrameWatchdog).call(this);
    _class_private_field_set(this, _containerDomResizeCount, 0);
    _class_private_field_set(this, _deliveredSinceLastFrame, false);
    _class_private_method_get(this, _scheduleReconnect, scheduleReconnect).call(this);
}
function scheduleReconnect() {
    _class_private_field_set(this, _reconnectTimeoutId, _class_private_field_get(this, _deps).rootWindow.setTimeout(()=>{
        _class_private_field_set(this, _reconnectTimeoutId, null);
        if (_class_private_field_get(this, _isDestroyed)) {
            return;
        }
        _class_private_field_set(this, _reconnectDelay, Math.min(_class_private_field_get(this, _reconnectDelay) * 2, _constants.RESIZE_LOOP_GUARD_RECONNECT_MAX_DELAY));
        if (!_class_private_method_get(this, _attach, attach).call(this)) {
            _class_private_method_get(this, _scheduleReconnect, scheduleReconnect).call(this);
        }
    }, _class_private_field_get(this, _reconnectDelay)));
}
function attach() {
    const parentElement = _class_private_field_get(this, _deps).wtTable.wtRootElement.parentElement;
    if (!parentElement) {
        return false;
    }
    _class_private_field_get(this, _resizeObserver).observe(parentElement);
    return true;
}
function resetSuccession() {
    _class_private_field_set(this, _containerDomResizeCount, 0);
    _class_private_field_set(this, _deliveredSinceLastFrame, false);
    _class_private_field_set(this, _reconnectDelay, _constants.RESIZE_LOOP_GUARD_RECONNECT_DELAY);
}
function cancelQuietFrameWatchdog() {
    if (_class_private_field_get(this, _quietFrameWatchdogId) !== null) {
        _class_private_field_get(this, _deps).rootWindow.cancelAnimationFrame(_class_private_field_get(this, _quietFrameWatchdogId));
        _class_private_field_set(this, _quietFrameWatchdogId, null);
    }
}
function cancelSettingFrame() {
    if (_class_private_field_get(this, _settingFrameId) !== null) {
        _class_private_field_get(this, _deps).rootWindow.cancelAnimationFrame(_class_private_field_get(this, _settingFrameId));
        _class_private_field_set(this, _settingFrameId, null);
    }
}
function cancelReconnect() {
    if (_class_private_field_get(this, _reconnectTimeoutId) !== null) {
        _class_private_field_get(this, _deps).rootWindow.clearTimeout(_class_private_field_get(this, _reconnectTimeoutId));
        _class_private_field_set(this, _reconnectTimeoutId, null);
    }
}
