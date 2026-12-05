/*
 * This file is auto-generated. Do not edit directly.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "iconsMap", {
    enumerable: true,
    get: function() {
        return iconsMap;
    }
});
const _console = require("../../../../helpers/console");
const _iconStyles = require("./iconStyles");
const iconsMap = (icons, themePrefix)=>{
    (0, _console.deprecatedWarnOnce)('themes.iconsMap', 'The `iconsMap()` helper (`handsontable/themes/static/variables/helpers/iconsMap`) is deprecated and ' + 'will be removed in Handsontable 20.0.0. It now returns the `iconStyles()` output. Use `iconStyles(icons, ' + 'scopeSelector)` from `handsontable/themes/static/variables/helpers/iconStyles` instead.');
    return (0, _iconStyles.iconStyles)(icons, themePrefix ? `[class*=${themePrefix}]` : ':root');
};
