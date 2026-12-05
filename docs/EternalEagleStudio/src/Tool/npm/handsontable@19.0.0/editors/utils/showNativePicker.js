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
    get hideNativePicker () {
        return hideNativePicker;
    },
    get showNativePicker () {
        return showNativePicker;
    }
});
const _element = require("../../helpers/dom/element");
function showNativePicker(input, event) {
    // The type is read, not `instanceof`, so an event from another window (an iframe) counts too.
    if (event?.type.startsWith('key')) {
        return;
    }
    try {
        input.showPicker();
    } catch  {
    // `showPicker()` throws without a user gesture, for example in tests.
    }
}
/**
 * Checks whether the native picker of the input is shown.
 *
 * Engines without the `:open` pseudo-class (Firefox before 136, Chrome before 133) throw on the selector.
 * There the picker is assumed to be shown, so a blur dismisses it.
 *
 * @param {HTMLInputElement} input The editor's native input.
 * @returns {boolean}
 */ function isPickerOpen(input) {
    try {
        return input.matches(':open');
    } catch  {
        return true;
    }
}
function hideNativePicker(hot, input) {
    if ((0, _element.getDeepActiveElement)(hot.rootDocument) === input && isPickerOpen(input)) {
        input.blur();
        hot.getFocusManager().focusOnHighlightedCell();
    }
}
