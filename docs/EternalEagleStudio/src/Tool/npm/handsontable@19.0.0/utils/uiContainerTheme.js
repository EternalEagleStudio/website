"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "applyUiContainerTheme", {
    enumerable: true,
    get: function() {
        return applyUiContainerTheme;
    }
});
const _element = require("../helpers/dom/element");
/**
 * The classes a theme puts on an element: the theme class (`ht-theme-*`) and the theme engine's
 * per-grid scope class (`ht-scope-*`).
 */ const THEME_CLASSES = [
    /^ht-theme-/,
    /^ht-scope-/
];
function applyUiContainerTheme(element, themeName, scopeClassName) {
    (0, _element.removeClass)(element, THEME_CLASSES);
    if (themeName) {
        (0, _element.addClass)(element, scopeClassName ? [
            themeName,
            scopeClassName
        ] : themeName);
    }
}
