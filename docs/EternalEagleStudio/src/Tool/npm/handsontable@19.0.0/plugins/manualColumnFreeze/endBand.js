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
    get canFreezeFit () {
        return canFreezeFit;
    },
    get getConfiguredStartBandCount () {
        return getConfiguredStartBandCount;
    },
    get getEndBandCount () {
        return getEndBandCount;
    },
    get getStartBandCount () {
        return getStartBandCount;
    },
    get isInEndBand () {
        return isInEndBand;
    },
    get unfreezeWouldShiftEndBand () {
        return unfreezeWouldShiftEndBand;
    }
});
const _fixedColumnsEnd = require("../../3rdparty/walkontable/src/settings/fixedColumnsEnd");
function getEndBandCount(hot, fixedColumnsStart) {
    return (0, _fixedColumnsEnd.clampFixedColumnsEnd)(hot.getSettings().fixedColumnsEnd, fixedColumnsStart, hot.countCols());
}
function getStartBandCount(hot) {
    return hot.view ? hot.view.countFixedColumnsStart() : Number(hot.getSettings().fixedColumnsStart) || 0;
}
function getConfiguredStartBandCount(hot) {
    return Number(hot.getSettings().fixedColumnsStart) || 0;
}
function canFreezeFit(hot, column) {
    return hot.view ? hot.view.canFreezeStartColumn(column) : true;
}
function isInEndBand(hot, column) {
    const endCount = getEndBandCount(hot, getConfiguredStartBandCount(hot));
    return endCount > 0 && column >= hot.countCols() - endCount;
}
function unfreezeWouldShiftEndBand(hot) {
    // The unfreeze writes the drawn start count minus one over the configured one. With `limitFixedToViewport` the
    // configured start can be larger than the drawn one, so the band it replaces is the one the CONFIGURED start gives,
    // not the one at the drawn start: comparing the drawn start with the drawn start minus one would miss that the
    // smaller write un-squeezes `fixedColumnsEnd`. Without the option the two starts are the same number.
    const configuredStart = getConfiguredStartBandCount(hot);
    const startAfterUnfreeze = Math.max(getStartBandCount(hot) - 1, 0);
    return getEndBandCount(hot, configuredStart) !== getEndBandCount(hot, startAfterUnfreeze);
}
