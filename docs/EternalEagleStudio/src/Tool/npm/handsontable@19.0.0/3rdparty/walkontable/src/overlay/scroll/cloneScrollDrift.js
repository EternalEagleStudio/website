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
    get matchesCloneScrollTarget () {
        return matchesCloneScrollTarget;
    },
    get measureCloneScrollDrift () {
        return measureCloneScrollDrift;
    }
});
const _number = require("../../../../../helpers/number");
/**
 * Treats a difference under one pixel as none: a zoomed page stores a fractional offset for an
 * integer write, and that rounding is not a scroll.
 *
 * @param {number} difference The difference between two scroll offsets.
 * @returns {number}
 */ function dropSubpixelDifference(difference) {
    return Math.abs(difference) < 1 ? 0 : difference;
}
function matchesCloneScrollTarget(current, target) {
    return dropSubpixelDifference(current.top - target.top) === 0 && dropSubpixelDifference(current.left - target.left) === 0;
}
function measureCloneScrollDrift(current, range, target) {
    const maxTop = Math.max(0, range.maxTop);
    const maxLeft = Math.max(0, range.maxLeft);
    const expectedTop = (0, _number.clamp)(target.top, 0, maxTop);
    const expectedLeft = (0, _number.clamp)(target.left, -maxLeft, maxLeft);
    return {
        expectedTop,
        expectedLeft,
        driftTop: dropSubpixelDifference(current.top - expectedTop),
        driftLeft: dropSubpixelDifference(current.left - expectedLeft)
    };
}
