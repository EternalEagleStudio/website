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
const _virtualRange = require("../rangeQuery/virtualRange");
const _stickyColumnsEnd = /*#__PURE__*/ _interop_require_default(require("../rangeQuery/stickyColumnsEnd"));
const _object = require("../../../../../helpers/object");
const _overlay = require("../../overlay");
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
/**
 * Subclass of `Table` that provides the helper methods relevant to InlineEndOverlayTable, implemented through mixins
 * (in RTL mode the overlay sits on the left of the screen).
 *
 * @mixes rowRangeQuery
 * @mixes stickyColumnsEnd
 */ class InlineEndOverlayTable extends _baseTable.default {
    /**
   * @param {TableDeps} deps The table module dependencies.
   */ constructor(deps){
        super(deps, _overlay.CLONE_INLINE_END);
    }
}
(0, _object.mixin)(InlineEndOverlayTable, _virtualRange.rowRangeQuery);
(0, _object.mixin)(InlineEndOverlayTable, _stickyColumnsEnd.default);
const _default = InlineEndOverlayTable;
