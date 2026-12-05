/**
 * How far above the default row height a measured row can sit and still count as a default-height
 * row, in CSS pixels. Both numbers are read off the same layout, so they differ by the layout grid
 * (1/64px) at most; the margin is a few of those steps.
 */ "use strict";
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
    get DEFAULT_HEIGHT_TOLERANCE () {
        return DEFAULT_HEIGHT_TOLERANCE;
    },
    get toStoredRowHeight () {
        return toStoredRowHeight;
    }
});
const DEFAULT_HEIGHT_TOLERANCE = 0.05;
function toStoredRowHeight(measuredHeight, defaultHeight, overgrowth = 0) {
    return measuredHeight <= defaultHeight + overgrowth + DEFAULT_HEIGHT_TOLERANCE ? Math.round(measuredHeight) : Math.ceil(measuredHeight);
}
