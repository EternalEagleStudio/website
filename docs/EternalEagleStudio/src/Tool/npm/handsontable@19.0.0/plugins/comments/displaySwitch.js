"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return _default;
    }
});
const _function = require("../../helpers/function");
const _object = require("../../helpers/object");
const _localHooks = /*#__PURE__*/ _interop_require_default(require("../../mixins/localHooks"));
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
const DEFAULT_DISPLAY_DELAY = 250;
const DEFAULT_HIDE_DELAY = 250;
var /**
   * The range a show is waiting on, or `null` when none is pending. The debounced function keeps
   * its timer in its own closure, so this is the only thing that survives a rebuild and lets a
   * pending show be carried over to the replacement.
   *
   * @type {object|null}
   */ _pendingShowRange = /*#__PURE__*/ new WeakMap(), /**
   * The delay the current debounced function was built with, so a rebuild can be skipped when it
   * would produce the same function.
   *
   * @type {number|null}
   */ _displayDelay = /*#__PURE__*/ new WeakMap();
/**
 * Display switch for the Comments plugin. Manages the time of delayed displaying / hiding comments.
 *
 * @private
 * @class DisplaySwitch
 */ class DisplaySwitch {
    /**
   * Responsible for hiding comment after proper delay.
   */ hide() {
        this.wasLastActionShow = false;
        // A hide overrules the pending show, so it must not survive as something a later rebuild can
        // re-arm. The armed timer itself is deliberately left alone - the flag is what gates it, and
        // `cancelHiding()` reviving it is long-standing behavior - but a re-armed copy would outlive
        // that flag and replace whatever comment was opened next.
        _class_private_field_set(this, _pendingShowRange, null);
        this.hidingTimer = setTimeout(()=>{
            if (this.wasLastActionShow === false) {
                this.runLocalHooks('hide');
            }
        }, DEFAULT_HIDE_DELAY);
    }
    /**
   * Responsible for showing comment after proper delay.
   *
   * @param {object} range Coordinates of selected cell.
   */ show(range) {
        this.wasLastActionShow = true;
        _class_private_field_set(this, _pendingShowRange, range);
        this.showDebounced?.(range);
    }
    /**
   * Cancel hiding comment.
   */ cancelHiding() {
        this.wasLastActionShow = true;
        clearTimeout(this.hidingTimer ?? undefined);
        this.hidingTimer = null;
    }
    /**
   * Keeps the comment that is on screen on screen: cancels a pending hide, and drops a pending
   * show as well.
   *
   * Dropping the show is what separates this from `cancelHiding()`, and it is required rather than
   * tidy. `cancelHiding()` also sets `wasLastActionShow` back to `true`, which is the only thing
   * suppressing a show that a `hide()` had already overruled - so canceling a hide on its own
   * revives that show, and the comment on screen is replaced by another cell's a moment later.
   * The caller here is reacting to the pointer resting ON the editor, where the comment already
   * displayed is the one that belongs there.
   */ keepVisible() {
        this.showDebounced?.cancel();
        _class_private_field_set(this, _pendingShowRange, null);
        this.cancelHiding();
    }
    /**
   * Returns the cell a delayed show waits to open (`row`, `col`), or `null` when no show is pending.
   *
   * @returns {object|null}
   */ getPendingShowCell() {
        const range = _class_private_field_get(this, _pendingShowRange);
        return range?.from ? {
            row: range.from.row,
            col: range.from.col
        } : null;
    }
    /**
   * Drops the delayed show only, and the range it waits on. A pending hide and the last-action flag
   * stay as they are, so a comment on screen still hides when its hide was already armed.
   */ cancelShow() {
        this.showDebounced?.cancel();
        _class_private_field_set(this, _pendingShowRange, null);
    }
    /**
   * Drops every pending action: the delayed show, the delayed hide, and the show a rebuild would carry
   * over. The plugin calls it when it is turned off, because a show armed by a hover before that ran
   * later and opened the editor over a grid with the plugin off, where nothing could close it. The
   * last-action flag goes back to its initial `true`, which also silences an older hide timer that
   * `hide()` left running beside the one it tracks.
   */ cancel() {
        this.showDebounced?.cancel();
        _class_private_field_set(this, _pendingShowRange, null);
        this.wasLastActionShow = true;
        clearTimeout(this.hidingTimer ?? undefined);
        this.hidingTimer = null;
    }
    /**
   * Update the switch settings.
   *
   * @param {number} displayDelay Delay of showing the comments (in milliseconds).
   */ updateDelay(displayDelay = DEFAULT_DISPLAY_DELAY) {
        // Nothing to rebuild when the delay is the same, and this is the common call by a distance:
        // `updatePlugin()` reaches here on every `updateSettings()`, and the wrappers re-send unchanged
        // keys on ordinary commits. Returning leaves a pending show on its original schedule, so an
        // unrelated settings update cannot disturb the hover the user already started.
        if (this.showDebounced && _class_private_field_get(this, _displayDelay) === displayDelay) {
            return;
        }
        // A rebuild has to both cancel and carry over. The replaced function keeps its timer in its own
        // closure, and that timer closes over this instance, so leaving it running would show a comment
        // with nothing holding a reference to stop it - `keepVisible()` can only reach the CURRENT
        // function, so one orphan defeats it. Canceling alone is not enough either: it would drop a
        // hover the user already started, and the comment would never appear until the pointer moved.
        const pendingRange = _class_private_field_get(this, _pendingShowRange);
        this.showDebounced?.cancel();
        _class_private_field_set(this, _displayDelay, displayDelay);
        this.showDebounced = (0, _function.debounce)((range)=>{
            _class_private_field_set(this, _pendingShowRange, null);
            if (this.wasLastActionShow) {
                const r = range;
                this.runLocalHooks('show', r.from.row, r.from.col);
            }
        }, displayDelay);
        if (pendingRange) {
            this.showDebounced(pendingRange);
        }
    }
    /**
   * Destroy the switcher.
   */ destroy() {
        this.cancel();
        this.clearLocalHooks();
    }
    /**
   * Initializes the display switch and configures the debounced show delay.
   */ constructor(displayDelay){
        _class_private_field_init(this, _pendingShowRange, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _displayDelay, {
            writable: true,
            value: void 0
        });
        /**
   * Flag to determine if comment can be showed or hidden. State `true` mean that last performed action
   * was an attempt to show comment element. State `false` mean that it was attempt to hide comment element.
   *
   * @type {boolean}
   */ this.wasLastActionShow = true;
        /**
   * Show comment after predefined delay. It keeps reference to immutable `debounce` function.
   *
   * @type {Function}
   */ this.showDebounced = null;
        /**
   * Reference to timer, run by `setTimeout`, which is hiding comment.
   *
   * @type {number}
   */ this.hidingTimer = null;
        _class_private_field_set(this, _pendingShowRange, null);
        _class_private_field_set(this, _displayDelay, null);
        this.updateDelay(displayDelay);
    }
}
(0, _object.mixin)(DisplaySwitch, _localHooks.default);
const _default = DisplaySwitch;
