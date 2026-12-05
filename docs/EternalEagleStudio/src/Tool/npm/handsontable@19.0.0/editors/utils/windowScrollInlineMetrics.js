"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "getWindowScrollInlineMetrics", {
    enumerable: true,
    get: function() {
        return getWindowScrollInlineMetrics;
    }
});
function getWindowScrollInlineMetrics(hot) {
    // The space is viewport-relative, so the inline-end boundary is the viewport's too, not the holder's
    // `offsetWidth`.
    const viewportWidth = hot.rootDocument.documentElement.clientWidth;
    if (hot.isRtl()) {
        return {
            inlineStartOffset: viewportWidth - hot.rootElement.getBoundingClientRect().right,
            viewportWidth
        };
    }
    return {
        inlineStartOffset: hot.rootElement.getBoundingClientRect().left,
        viewportWidth
    };
}
