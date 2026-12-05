/**
 * The order index the sizing plugins register their `afterFontsLoad` listeners with. It puts them after
 * the listeners of the application (order index 0, the default, which also applies to a listener declared
 * in the settings), so a listener that drops a custom renderer's cached sizes runs before they measure.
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
    get FONT_REMEASURE_ORDER_INDEX () {
        return FONT_REMEASURE_ORDER_INDEX;
    },
    get FONT_REMEASURE_ROWS_ORDER_INDEX () {
        return FONT_REMEASURE_ROWS_ORDER_INDEX;
    },
    get watchFontLoads () {
        return watchFontLoads;
    }
});
const FONT_REMEASURE_ORDER_INDEX = 10;
const FONT_REMEASURE_ROWS_ORDER_INDEX = FONT_REMEASURE_ORDER_INDEX + 1;
function watchFontLoads(rootDocument, onFontsLoaded) {
    const fontFaceSet = rootDocument.fonts;
    if (!fontFaceSet || typeof fontFaceSet.addEventListener !== 'function') {
        return ()=>{};
    }
    let isWaiting = false;
    // Dropped on stop: a `ready` that never settles (a font load that hangs) keeps the pending `then`
    // callback, and through this the grid that is gone, for as long as the document lives.
    let callback = onFontsLoaded;
    const waitForReady = ()=>{
        fontFaceSet.ready.then(()=>{
            if (callback === null) {
                return;
            }
            // A load that started after `ready` settled replaced the promise, and its `loading` event was
            // ignored while this wait was pending, so wait for it too.
            if (fontFaceSet.status === 'loading') {
                waitForReady();
                return;
            }
            isWaiting = false;
            callback();
        }, ()=>{
            isWaiting = false;
        });
    };
    const onLoading = ()=>{
        if (isWaiting) {
            return;
        }
        isWaiting = true;
        waitForReady();
    };
    fontFaceSet.addEventListener('loading', onLoading);
    // `loading` fires only when the set goes from loaded to loading, so a font that started loading before
    // the watcher (for example, the page's own text asked for it first) fires no event the watcher sees.
    if (fontFaceSet.status === 'loading') {
        onLoading();
    }
    return ()=>{
        callback = null;
        fontFaceSet.removeEventListener('loading', onLoading);
    };
}
