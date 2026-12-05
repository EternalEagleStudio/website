"use strict";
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
    get isHeightBelow () {
        return isHeightBelow;
    },
    get resolveFractionalHeight () {
        return resolveFractionalHeight;
    },
    get snapToLayoutUnit () {
        return snapToLayoutUnit;
    }
});
/**
 * How many steps a browser divides one CSS pixel into when it lays an element out. Chromium and
 * WebKit use 1/64 (`LayoutUnit`); Firefox uses 1/60, where a snap to 1/64 is off by about 0.001px,
 * which a layout that rounds a height again on write absorbs.
 */ const LAYOUT_UNITS_PER_PIXEL = 64;
function snapToLayoutUnit(value) {
    return Math.round(value * LAYOUT_UNITS_PER_PIXEL) / LAYOUT_UNITS_PER_PIXEL;
}
function resolveFractionalHeight(usedHeight, roundedHeight, zoom = 1) {
    const used = Number.parseFloat(usedHeight);
    if (!Number.isFinite(used) || Math.abs(used - roundedHeight) >= 1) {
        return roundedHeight;
    }
    // Under an ancestor's CSS `zoom` the computed height is in unzoomed pixels, while the browser lays
    // the row out on a grid of zoomed ones: a snap in the unzoomed space lands a step off (`99.8625px`
    // under `zoom: 1.25` is laid out at `99.859375px` after a snap, and a row is `0.003px` off each time).
    // The snap is made where the layout is, then brought back.
    return snapToLayoutUnit(used * zoom) / zoom;
}
function isHeightBelow(height, other) {
    return height < other - 0.5 / LAYOUT_UNITS_PER_PIXEL;
}
