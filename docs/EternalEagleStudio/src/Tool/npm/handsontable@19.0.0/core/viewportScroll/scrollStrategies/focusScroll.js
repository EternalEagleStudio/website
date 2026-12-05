"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "focusScrollStrategy", {
    enumerable: true,
    get: function() {
        return focusScrollStrategy;
    }
});
const _utils = require("../utils");
function focusScrollStrategy(hot) {
    return (cellCoords)=>{
        (0, _utils.scrollViewportThenWindow)(hot, cellCoords.toObject(), ()=>{
            const activeRange = hot.getSelectedRangeActive();
            if (!activeRange) {
                return null;
            }
            const { row, col } = activeRange.highlight;
            return row !== null && col !== null ? hot.getCell(row, col, true) : null;
        });
    };
}
