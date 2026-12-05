"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "useRecorder", {
    enumerable: true,
    get: function() {
        return useRecorder;
    }
});
const _keyObserver = require("./keyObserver");
const _utils = require("./utils");
const _event = require("../helpers/dom/event");
const _element = require("../helpers/dom/element");
const _browser = require("../helpers/browser");
const _function = require("../helpers/function");
const modifierKeysObserver = (0, _keyObserver.createKeysObserver)();
/**
 * Tracks how many recorder instances reference the shared modifier-key listeners on a given
 * `documentElement`. The listeners are attached on the first reference and removed on the last,
 * so every document that hosts a Handsontable instance feeds the shared observer - not only the
 * document of the first instance created in the realm.
 */ const modKeyListenerRefs = new WeakMap();
/**
 * Re-syncs the observer with the modifier keys that the event reports as held.
 *
 * The OS can consume a modifier key's `keyup` (e.g. the macOS Cmd+Shift+4 screenshot shortcut),
 * which would otherwise leave that key marked as held forever. Every key event carries the current
 * state of the four modifier keys, so the event is the authoritative source. Consequently a
 * synthetic event dispatched without those flags set releases the modifier keys.
 *
 * @param {KeyboardEvent} event The event object
 */ const syncModifierKeysState = (event)=>{
    modifierKeysObserver.setPressed('alt', event.altKey);
    modifierKeysObserver.setPressed('control', event.ctrlKey);
    modifierKeysObserver.setPressed('meta', event.metaKey);
    modifierKeysObserver.setPressed('shift', event.shiftKey);
};
/**
 * `KeyboardEvent`'s callback function for observing the state of the mod keys on key press.
 *
 * @param {KeyboardEvent} event The event object
 */ const onkeydownForModKeys = (event)=>{
    // Guarded because an event without a string `key` (#dev-2096) carries no modifier flags either,
    // so syncing from it would release every modifier key. A genuine `KeyboardEvent` always has one.
    if (typeof event.key === 'string') {
        syncModifierKeysState(event);
        const pressedKey = (0, _utils.normalizeEventKey)(event);
        // Runs after the sync on purpose. A browser that does not set the matching flag on a modifier
        // key's own `keydown` would have had that key released above, so press it back here.
        if ((0, _utils.isModifierKey)(pressedKey)) {
            modifierKeysObserver.press(pressedKey);
        }
    }
};
/**
 * `KeyboardEvent`'s callback function for observing the state of the mod keys on key release.
 *
 * @param {KeyboardEvent} event The event object
 */ const onkeyupForModKeys = (event)=>{
    if (typeof event.key === 'string') {
        syncModifierKeysState(event);
        const pressedKey = (0, _utils.normalizeEventKey)(event);
        if ((0, _utils.isModifierKey)(pressedKey)) {
            modifierKeysObserver.release(pressedKey);
        }
    }
};
function useRecorder(ownerWindow, handleEvent, beforeKeyDown, afterKeyDown, callback, dispatchGlobalShortcutsWhenTableBlocked = null) {
    /**
   * `KeyboardEvent`'s callback function
   *
   * @private
   * @param {KeyboardEvent} event The event object
   */ const onkeydown = (event)=>{
        const tableShortcutsAllowed = handleEvent(event) !== false;
        if (tableShortcutsAllowed) {
            const result = beforeKeyDown(event);
            // keyCode 229 aka 'uninitialized' doesn't take into account with editors. This key code is
            // produced when unfinished character is entering using the IME editor. It is fired on macOS,
            // Windows and linux (ubuntu) with installed ibus-pinyin package.
            if (result === false || event.keyCode === 229 || typeof event.key !== 'string' || (0, _event.isImmediatePropagationStopped)(event)) {
                return;
            }
            const pressedKey = (0, _utils.normalizeEventKey)(event);
            let extraModifierKeys = [];
            if (!(0, _utils.isModifierKey)(pressedKey)) {
                extraModifierKeys = (0, _utils.getPressedModifierKeys)(event);
            }
            const pressedKeys = [
                pressedKey
            ].concat(extraModifierKeys);
            let isExecutionCancelled = callback(event, pressedKeys);
            if (!isExecutionCancelled && ((0, _browser.isMacOS)() && extraModifierKeys.includes('meta') || !(0, _browser.isMacOS)() && extraModifierKeys.includes('control'))) {
                // Trigger the callback for the virtual OS-dependent "control/meta" key
                isExecutionCancelled = callback(event, [
                    pressedKey
                ].concat((0, _utils.getPressedModifierKeys)(event, true)));
            }
            afterKeyDown(event);
            return;
        }
        if ((0, _function.isFunction)(dispatchGlobalShortcutsWhenTableBlocked) === false) {
            return;
        }
        if (event.keyCode === 229 || typeof event.key !== 'string' || (0, _event.isImmediatePropagationStopped)(event)) {
            return;
        }
        const pressedKey = (0, _utils.normalizeEventKey)(event);
        let extraModifierKeys = [];
        if (!(0, _utils.isModifierKey)(pressedKey)) {
            extraModifierKeys = (0, _utils.getPressedModifierKeys)(event);
        }
        const pressedKeys = [
            pressedKey
        ].concat(extraModifierKeys);
        let isExecutionCancelled = dispatchGlobalShortcutsWhenTableBlocked(event, pressedKeys);
        if (!isExecutionCancelled && ((0, _browser.isMacOS)() && extraModifierKeys.includes('meta') || !(0, _browser.isMacOS)() && extraModifierKeys.includes('control'))) {
            isExecutionCancelled = dispatchGlobalShortcutsWhenTableBlocked(event, [
                pressedKey
            ].concat((0, _utils.getPressedModifierKeys)(event, true)));
        }
        afterKeyDown(event);
    };
    /**
   * `FocusEvent`'s callback function
   *
   * @private
   */ const onblur = ()=>{
        modifierKeysObserver.releaseAll();
    };
    /**
   * Add event listeners to the starting window and its parents' windows. The shared modifier-key
   * listeners are attached once per `documentElement` (reference-counted), so every document that
   * hosts an instance - including documents of instances that are not the first one created -
   * feeds the shared observer.
   */ const mount = ()=>{
        let eventTarget = ownerWindow;
        while(eventTarget){
            const { documentElement } = eventTarget.document;
            const refCount = modKeyListenerRefs.get(documentElement) ?? 0;
            if (refCount === 0) {
                documentElement.addEventListener('keydown', onkeydownForModKeys);
                documentElement.addEventListener('keyup', onkeyupForModKeys);
            }
            modKeyListenerRefs.set(documentElement, refCount + 1);
            documentElement.addEventListener('keydown', onkeydown);
            documentElement.addEventListener('blur', onblur);
            eventTarget = (0, _element.getParentWindow)(eventTarget);
        }
    };
    /**
   * Remove event listeners from the starting window and its parents' windows. The shared
   * modifier-key listeners are removed from a `documentElement` only once the last instance
   * referencing it is unmounted.
   */ const unmount = ()=>{
        let eventTarget = ownerWindow;
        while(eventTarget){
            const { documentElement } = eventTarget.document;
            const refCount = modKeyListenerRefs.get(documentElement) ?? 0;
            if (refCount <= 1) {
                documentElement.removeEventListener('keydown', onkeydownForModKeys);
                documentElement.removeEventListener('keyup', onkeyupForModKeys);
                modKeyListenerRefs.delete(documentElement);
            } else {
                modKeyListenerRefs.set(documentElement, refCount - 1);
            }
            documentElement.removeEventListener('keydown', onkeydown);
            documentElement.removeEventListener('blur', onblur);
            eventTarget = (0, _element.getParentWindow)(eventTarget);
        }
    };
    return {
        mount,
        unmount,
        isPressed: (key)=>modifierKeysObserver.isPressed(key),
        releasePressedKeys: ()=>modifierKeysObserver.releaseAll()
    };
}
