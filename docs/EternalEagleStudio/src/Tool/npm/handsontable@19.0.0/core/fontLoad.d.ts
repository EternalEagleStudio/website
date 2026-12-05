/**
 * The order index the sizing plugins register their `afterFontsLoad` listeners with. It puts them after
 * the listeners of the application (order index 0, the default, which also applies to a listener declared
 * in the settings), so a listener that drops a custom renderer's cached sizes runs before they measure.
 */
export declare const FONT_REMEASURE_ORDER_INDEX = 10;
/**
 * The order index AutoRowSize registers its `afterFontsLoad` listener with. It runs after the other sizing
 * plugins, so AutoColumnSize has started widening the columns that the rows wrap in. The enable order is
 * not enough: a plugin turned off and on again registers its listeners last.
 */
export declare const FONT_REMEASURE_ROWS_ORDER_INDEX: number;
/**
 * The part of `FontFaceSet` the watcher uses. Typed structurally so a document without the CSS Font
 * Loading API, or a test double, can be passed in.
 */
interface FontFaceSetLike {
    readonly status: string;
    readonly ready: Promise<unknown>;
    addEventListener(type: 'loading', listener: () => void): void;
    removeEventListener(type: 'loading', listener: () => void): void;
}
/**
 * Calls `onFontsLoaded` after the document finishes loading web fonts. A font that loads after the grid
 * measured its rows and columns changes the size of the text without changing the grid's container, so
 * no resize observer sees it.
 *
 * The watcher listens for `loading` and then waits for `ready`, not for `loadingdone`: WebKit fires
 * `loading` but never `loadingdone`. `loading` fires once each time the set goes from loaded to loading,
 * not once per font face: a face that starts loading while another one is still loading fires nothing.
 * `ready` settles once every pending font has loaded, so a burst of fonts ends in one call. When another
 * load starts before the callback runs, the watcher waits for that load as well. A load already in
 * progress when the watcher starts is waited for the same way, because its `loading` event fired before
 * the listener was added.
 *
 * Returns a function that removes the listener and drops a pending call. When the document has no `fonts`
 * set (the CSS Font Loading API is missing), nothing is watched and the returned function does nothing.
 *
 * @param {Document} rootDocument The document whose font loads are watched.
 * @param {Function} onFontsLoaded The callback.
 * @returns {Function} The function that stops watching.
 */
export declare function watchFontLoads(rootDocument: {
    fonts?: FontFaceSetLike;
}, onFontsLoaded: () => void): () => void;
export {};
