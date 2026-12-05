/**
 * Places the spreader - the box that holds the rendered rows and columns - at the offset of the
 * first rendered row and column inside the hider.
 *
 * The offset is written as a CSS transform, not as the `top`/`left` insets. The spreader is
 * repositioned on every scroll draw, and a change to an inset is a layout move that the browser
 * reports as a layout shift: it subtracts the scroll distance, but the spreader can only sit on a
 * row boundary, so a sub-row remainder is reported on every frame and the page's CLS grows without
 * bound (DEV-54). A transform moves pixels without moving layout and is exempt from that accounting.
 *
 * The consequence for readers: `offsetTop`/`offsetLeft` and the `offset()` helper walk the layout
 * chain, so they no longer see this movement. Read it back with `getSpreaderOffset()` and add it
 * wherever a cell's document position is compared against an element outside the spreader.
 * `getBoundingClientRect()` is unaffected.
 *
 * The last written offset is kept per element so each axis can be written by a different overlay
 * (the top overlay owns the vertical axis, the inline-start overlay the horizontal one) without
 * either reading the DOM back. The record also knows whether the transform is currently LIFTED:
 * during a native scrollbar drag the sticky-scroll strategy positions the element through the
 * insets instead, which the offset chain does see, so `getSpreaderOffset()` reports zero for as
 * long as that lasts - otherwise every reader would count the offset twice.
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
    get applySpreaderTransform () {
        return applySpreaderTransform;
    },
    get clearSpreaderTransform () {
        return clearSpreaderTransform;
    },
    get getSpreaderOffset () {
        return getSpreaderOffset;
    },
    get setSpreaderOffset () {
        return setSpreaderOffset;
    }
});
const offsets = new WeakMap();
/**
 * @param {HTMLElement} spreader The spreader element.
 * @returns {SpreaderOffsetRecord} The element's record, created on first use.
 */ function recordFor(spreader) {
    let record = offsets.get(spreader);
    if (!record) {
        record = {
            x: 0,
            y: 0,
            lifted: false
        };
        offsets.set(spreader, record);
    }
    return record;
}
function getSpreaderOffset(spreader) {
    const record = offsets.get(spreader);
    if (!record || record.lifted) {
        return {
            x: 0,
            y: 0
        };
    }
    return {
        x: record.x,
        y: record.y
    };
}
function setSpreaderOffset(spreader, axis, value, suspended = false) {
    const record = recordFor(spreader);
    if (record[axis] === value) {
        return;
    }
    record[axis] = value;
    if (!suspended) {
        applySpreaderTransform(spreader);
    }
}
function applySpreaderTransform(spreader) {
    const record = recordFor(spreader);
    record.lifted = false;
    if (record.x === 0 && record.y === 0) {
        spreader.style.transform = '';
        return;
    }
    spreader.style.transform = `translate(${record.x}px, ${record.y}px)`;
}
function clearSpreaderTransform(spreader) {
    recordFor(spreader).lifted = true;
    spreader.style.transform = '';
}
