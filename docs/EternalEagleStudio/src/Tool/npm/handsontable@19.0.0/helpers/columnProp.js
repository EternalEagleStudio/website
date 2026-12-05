"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "colToPropOrIndex", {
    enumerable: true,
    get: function() {
        return colToPropOrIndex;
    }
});
function colToPropOrIndex(hotInstance, column) {
    const prop = hotInstance.colToProp(column);
    if (prop === null && hotInstance.toPhysicalColumn(column) === null) {
        return column;
    }
    return prop;
}
