/**
 * Calculate the scale ratio applied to the element in the horizontal/vertical axis.
 *
 * @param {HTMLElement} element The element to measure.
 * @param {'horizontal'|'vertical'} [axis='horizontal'] The axis to inspect.
 * @returns {number}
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
    get COLUMN_SIZE_OPTIONS () {
        return COLUMN_SIZE_OPTIONS;
    },
    get ROW_SIZE_OPTIONS () {
        return ROW_SIZE_OPTIONS;
    },
    get getElementScaleFactor () {
        return getElementScaleFactor;
    },
    get isStorableSize () {
        return isStorableSize;
    },
    get normalizeVisualDelta () {
        return normalizeVisualDelta;
    },
    get pickStorableSizes () {
        return pickStorableSizes;
    },
    get redeclaresManualSizes () {
        return redeclaresManualSizes;
    },
    get shouldRefreshHandleAfterAutoResize () {
        return shouldRefreshHandleAfterAutoResize;
    },
    get shouldSkipResizeHandlePositioning () {
        return shouldSkipResizeHandlePositioning;
    }
});
function getElementScaleFactor(element, axis = 'horizontal') {
    const boundingRect = element.getBoundingClientRect();
    const transformedSize = axis === 'vertical' ? boundingRect.height : boundingRect.width;
    const unscaledSize = axis === 'vertical' ? element.offsetHeight : element.offsetWidth;
    if (!Number.isFinite(transformedSize) || !Number.isFinite(unscaledSize) || transformedSize <= 0 || unscaledSize <= 0) {
        return 1;
    }
    // Table headers and border-collapse can make `getBoundingClientRect()` one CSS pixel wider/taller
    // than `offsetWidth`/`offsetHeight` with no CSS transform. Treat that as unscaled so resize deltas
    // are not short by one layout pixel after `normalizeVisualDelta`.
    if (transformedSize >= unscaledSize && transformedSize - unscaledSize <= 1) {
        return 1;
    }
    const scaleFactor = transformedSize / unscaledSize;
    return Number.isFinite(scaleFactor) && scaleFactor > 0 ? scaleFactor : 1;
}
function normalizeVisualDelta(visualDelta, scaleFactor) {
    if (!Number.isFinite(scaleFactor) || scaleFactor <= 0) {
        return visualDelta;
    }
    return Math.round(visualDelta / scaleFactor);
}
function shouldSkipResizeHandlePositioning(header, resizeClickCount) {
    return !header.parentNode || resizeClickCount > 1;
}
function shouldRefreshHandleAfterAutoResize(header, resizeClickCount) {
    return !!header?.parentNode && resizeClickCount >= 2;
}
const ROW_SIZE_OPTIONS = [
    'rowHeights',
    'minRowHeights'
];
const COLUMN_SIZE_OPTIONS = [
    'colWidths'
];
function redeclaresManualSizes(newSettings, sizeOptionKeys, pluginSetting) {
    if (!newSettings || Array.isArray(pluginSetting) && pluginSetting.length > 0) {
        return false;
    }
    return sizeOptionKeys.some((sizeOptionKey)=>{
        const sizeOption = newSettings[sizeOptionKey];
        // A function states no fixed size - it is called again on every render, and a framework wrapper
        // rebuilds an inline one on every render too, which would discard the stored sizes each time.
        // Clear them with `clearManualSizes()` instead.
        if (typeof sizeOption === 'function') {
            return false;
        }
        // Matches how `BasePlugin` itself tests a config key for relevance.
        return sizeOption !== undefined;
    });
}
function isStorableSize(size) {
    return typeof size === 'number' && Number.isFinite(size);
}
function pickStorableSizes(sizes, count) {
    if (!Array.isArray(sizes)) {
        return [];
    }
    return sizes.filter((pair)=>{
        if (!Array.isArray(pair)) {
            return false;
        }
        const index = pair[0];
        return Number.isInteger(index) && index >= 0 && index < count && isStorableSize(pair[1]);
    });
}
