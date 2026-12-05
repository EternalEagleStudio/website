/**
 * Legacy path. The module lives in `src/utils/menu/predefinedItems/index.ts`.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
_export_star(require("../../../utils/menu/predefinedItems/index"), exports);
function _export_star(from, to) {
    Object.keys(from).forEach(function(k) {
        if (k !== "default" && !Object.prototype.hasOwnProperty.call(to, k)) {
            Object.defineProperty(to, k, {
                enumerable: true,
                get: function() {
                    return from[k];
                }
            });
        }
    });
    return from;
}
