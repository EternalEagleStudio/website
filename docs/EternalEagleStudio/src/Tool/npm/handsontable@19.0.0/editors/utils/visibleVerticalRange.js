/**
 * The vertical stretch of the viewport an editor's `fixed` list can be seen in, in viewport coordinates.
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
    get getVerticalRoom () {
        return getVerticalRoom;
    },
    get getVisibleVerticalRange () {
        return getVisibleVerticalRange;
    }
});
function getVisibleVerticalRange(block, viewportHeight) {
    const top = Math.max(block.top, 0);
    return {
        top,
        bottom: Math.max(Math.min(block.top + block.height, viewportHeight), top)
    };
}
function getVerticalRoom(cellRect, block, viewportHeight) {
    const visible = getVisibleVerticalRange(block, viewportHeight);
    return {
        spaceAbove: Math.max(cellRect.top - visible.top, 0),
        spaceBelow: Math.max(visible.bottom - cellRect.bottom, 0)
    };
}
