/**
 * Legacy path. The module lives in `src/utils/menu/menu/positioner.ts`.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
_export_star(require("../../../utils/menu/menu/positioner"), exports);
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
