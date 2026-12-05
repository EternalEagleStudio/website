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
const _baseTable = /*#__PURE__*/ _interop_require_default(require("../baseTable"));
const _stickyRowsBottom = /*#__PURE__*/ _interop_require_default(require("../rangeQuery/stickyRowsBottom"));
const _stickyColumnsEnd = /*#__PURE__*/ _interop_require_default(require("../rangeQuery/stickyColumnsEnd"));
const _object = require("../../../../../helpers/object");
const _overlay = require("../../overlay");
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
/**
 * Subclass of `Table` that provides the helper methods relevant to bottomInlineEndCornerOverlay
 * (in RTL mode the overlay sits on the left of the screen), implemented through mixins.
 *
 * @mixes stickyRowsBottom
 * @mixes stickyColumnsEnd
 */ class BottomInlineEndCornerOverlayTable extends _baseTable.default {
    /**
   * @param {TableDeps} deps The table module dependencies.
   */ constructor(deps){
        super(deps, _overlay.CLONE_BOTTOM_INLINE_END_CORNER);
    }
}
(0, _object.mixin)(BottomInlineEndCornerOverlayTable, _stickyRowsBottom.default);
(0, _object.mixin)(BottomInlineEndCornerOverlayTable, _stickyColumnsEnd.default);
const _default = BottomInlineEndCornerOverlayTable;
