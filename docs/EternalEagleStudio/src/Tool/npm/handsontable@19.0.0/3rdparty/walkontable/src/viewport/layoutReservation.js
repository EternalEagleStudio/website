/**
 * The smallest height the table keeps of a vertical axis owner's box after the host's layout slots
 * (the `layoutReservedHeight` setting) took theirs. One pixel, not zero: at zero the holder collapses,
 * `hasTableHeight` reads `false`, and the overlays stop repositioning, so a container briefly
 * shorter than its bar (a collapsing panel) would blank the grid instead of showing a sliver. Both
 * sizing paths (`measureWorkspaceHeight` and the master table's holder height) floor here, so they
 * cannot disagree once the bar is taller than the box (DEV-2848).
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
    get MIN_RESERVED_LAYOUT_HEIGHT () {
        return MIN_RESERVED_LAYOUT_HEIGHT;
    },
    get subtractReservedHeight () {
        return subtractReservedHeight;
    }
});
const MIN_RESERVED_LAYOUT_HEIGHT = 1;
function subtractReservedHeight(ownerHeight, reservedHeight) {
    if (reservedHeight <= 0 || ownerHeight <= 0) {
        return ownerHeight;
    }
    return Math.max(ownerHeight - reservedHeight, MIN_RESERVED_LAYOUT_HEIGHT);
}
