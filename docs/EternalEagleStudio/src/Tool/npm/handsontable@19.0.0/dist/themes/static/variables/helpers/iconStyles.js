/*!
 * Copyright (c) HANDSONCODE sp. z o. o.
 *
 * HANDSONTABLE is a software distributed by HANDSONCODE sp. z o. o., a Polish corporation based in
 * Gdynia, Poland, at Aleja Zwyciestwa 96-98, registered by the District Court in Gdansk under number
 * 538651, EU tax ID number: PL5862294002, share capital: PLN 67,200.00.
 *
 * This software is protected by applicable copyright laws, including international treaties, and dual-
 * licensed - depending on whether your use for commercial purposes, meaning intended for or
 * resulting in commercial advantage or monetary compensation, or not.
 *
 * If your use is strictly personal or solely for evaluation purposes, meaning for the purposes of testing
 * the suitability, performance, and usefulness of this software outside the production environment,
 * you agree to be bound by the terms included in the "handsontable-non-commercial-license.pdf" file.
 *
 * Your use of this software for commercial purposes is subject to the terms included in an applicable
 * license agreement.
 *
 * In any case, you must not make any such use of this software as to develop software which may be
 * considered competitive with this software.
 *
 * UNLESS EXPRESSLY AGREED OTHERWISE, HANDSONCODE PROVIDES THIS SOFTWARE ON AN "AS IS"
 * BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, AND IN NO EVENT AND UNDER NO
 * LEGAL THEORY, SHALL HANDSONCODE BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY DIRECT,
 * INDIRECT, SPECIAL, INCIDENTAL, OR CONSEQUENTIAL DAMAGES OF ANY CHARACTER ARISING FROM
 * USE OR INABILITY TO USE THIS SOFTWARE.
 *
 * Version: 19.0.0
 * Release date: 26/11/2026 (built at 26/11/2026 12:22:31)
 */
(function webpackUniversalModuleDefinition(root, factory) {

      if(typeof exports === 'object' && typeof module === 'object') {
          module.exports = factory();
      }else if(typeof define === 'function' && define.amd) {
          
          define([], factory);

          } else {
          var a = factory();

          for(var i in a) (typeof exports === 'object' ? exports : root)[i] = a[i];

      }

      })(typeof self !== 'undefined' ? self : this, () => {
          return (() => {
"use strict";
// The require scope
var __webpack_require__ = {};

// webpack/runtime/define_property_getters
(() => {
__webpack_require__.d = (exports, definition) => {
	for(var key in definition) {
        if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
            Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
        }
    }
};
})();
// webpack/runtime/has_own_property
(() => {
__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
})();
// webpack/runtime/make_namespace_object
(() => {
// define __esModule on exports
__webpack_require__.r = (exports) => {
	if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
		Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
	}
	Object.defineProperty(exports, '__esModule', { value: true });
};
})();
var __webpack_exports__ = {};
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  iconStyles: () => (iconStyles)
});
/* eslint-disable max-len, quotes */ /*
 * This file is auto-generated. Do not edit directly.
 */ const kebab = (name)=>name.replace(/[A-Z]/g, (m)=>`-${m.toLowerCase()}`);
// The fallback is a fully transparent mask, so a `.ht-icon-<name>` element whose variable is not
// declared paints nothing. The rule is unscoped (menus and the notification host mount outside
// the grid root), so on a page where one grid loads a theme with icons and another a
// `-no-icons` bundle, the second grid's icons match it too; `mask-image: none` would then let
// `background-color: currentColor` paint a solid square.
const glyphRule = (name)=>{
    const variable = `--ht-icon-${kebab(name)}`;
    return `.ht-icon-${kebab(name)} {
  -webkit-mask-image: var(${variable}, linear-gradient(transparent, transparent));
  mask-image: var(${variable}, linear-gradient(transparent, transparent));
  -webkit-mask-size: contain;
  mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  background-color: currentColor;
}`;
};
/**
 * Generates the icon stylesheet for a theme: one `--ht-icon-<name>` custom property per icon,
 * declared under `scopeSelector`, followed by one unscoped `.ht-icon-<name>` rule per icon that
 * paints the `<i class="ht-icon ht-icon-<name>">` element from that variable.
 *
 * `scopeSelector` is written verbatim as the selector of the variables block, so pass a full
 * selector (`.ht-theme-main`, `:root, :host`), not a theme class name or prefix. The glyph rules
 * are left unscoped on purpose: menus and the notification host mount outside the grid root.
 *
 * @param {object} icons Glyph URLs (a `data:` URI, a URL, or a path) keyed by camelCase icon name.
 * @param {string} scopeSelector The selector the `--ht-icon-*` variables are declared under.
 * @returns {string} The generated CSS.
 */ const iconStyles = (icons, scopeSelector)=>{
    const names = Object.keys(icons);
    const variables = names.map((name)=>`  --ht-icon-${kebab(name)}: url("${icons[name].replace(/\\/g, "%5C").replace(/"/g, "%22")}");`).join("\n");
    return `${scopeSelector} {\n${variables}\n}\n\n${names.map(glyphRule).join("\n\n")}\n`;
};

return __webpack_exports__;
})()

});