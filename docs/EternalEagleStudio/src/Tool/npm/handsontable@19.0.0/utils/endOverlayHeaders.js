"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "getEndOverlayHeaders", {
    enumerable: true,
    get: function() {
        return getEndOverlayHeaders;
    }
});
function getEndOverlayHeaders(hotInstance) {
    const { wtOverlays } = hotInstance.view._wt;
    return [
        wtOverlays.inlineEndOverlay?.clone?.wtTable.THEAD,
        wtOverlays.topInlineEndCornerOverlay?.clone?.wtTable.THEAD
    ].filter((thead)=>!!thead);
}
