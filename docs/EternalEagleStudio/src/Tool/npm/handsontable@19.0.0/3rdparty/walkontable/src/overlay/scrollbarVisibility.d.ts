import type { EngineContext } from '../wire';
/**
 * Which scrollbars are currently on screen. Tracked per axis, because a browser only shows the one for
 * the axis being scrolled.
 */
export interface ScrollbarAxesVisibility {
    horizontal: boolean;
    vertical: boolean;
}
/**
 * Assembles the ScrollbarVisibility dependencies from the engine composition context. It needs the
 * master table (for the scrollport it watches and the offsets it compares), the window the timers live
 * on, and the geometry reader for the one rect it caches.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @returns {object} The ScrollbarVisibility dependency set.
 */
export declare function createScrollbarVisibilityDeps(ctx: EngineContext): {
    rootWindow: Window & typeof globalThis;
    geometryReader: import("../domMeasure/geometryReader").GeometryReader;
    getWtTable: () => import("../table/baseTable").default;
};
/**
 * The ScrollbarVisibility dependencies, inferred from `createScrollbarVisibilityDeps`.
 */
export type ScrollbarVisibilityDeps = ReturnType<typeof createScrollbarVisibilityDeps>;
/**
 * Tracks which overlay ("floating") scrollbars are currently on screen, so the band each one needs can
 * appear with it and go away again when it fades (#10370).
 *
 * Per axis, and driven by which offset actually moved: a browser shows the horizontal scrollbar when you
 * scroll horizontally and the vertical one when you scroll vertically, never both for one gesture, so a
 * single shared flag would carve out a band along an edge where nothing is drawn.
 *
 * A hover can only *hold* a band open, never open one - no browser draws an overlay scrollbar for a
 * hover alone, so opening on proximity would reserve a band with no scrollbar in it.
 *
 * One flag drives both the band and the clone's clip, so the two can never disagree. The band lives
 * inside the master holder and is therefore drawn *under* the clones: wherever a clone still paints,
 * the band behind it is invisible. Either half-switched state is a visible defect, and both were
 * measured on a real grid:
 *
 * - clip open while the band is part-way through its opacity: only the master's segment of the strip
 *   is tinted while the frozen segments keep their own cells - two colors side by side down the strip
 *   (231,231,233 against 255,255,255), which reads as a different track over each overlay.
 * - clip closed while the band is part-way through its opacity: the strip shows the master's cell where
 *   the frozen content belongs, so a column header looks cut short along its last 16px.
 *
 * That rules out a fade-*out*: a fade-out is by definition a stretch of time when the band is not
 * opaque, and the clip must be either closed for all of it (the second defect) or open for it (the
 * first). So the track fades in and is then dropped outright - the one combination that shows neither.
 *
 * Deliberately cheap: the scrollport's rect is read once per scroll, page scroll or resize and never
 * per pointer move, the offsets it compares are scroll positions (which force no layout), and a change only ever
 * toggles a `clip-path` and an opacity - paint, never layout.
 *
 * @class ScrollbarVisibility
 */
export declare class ScrollbarVisibility {
    #private;
    /**
     * @param {ScrollbarVisibilityDeps} deps The dependency set.
     * @param {Function} onChange Invoked when either axis flips.
     */
    constructor(deps: ScrollbarVisibilityDeps, onChange: () => void);
    /**
     * Which scrollbars should have a band right now.
     *
     * @returns {ScrollbarAxesVisibility}
     */
    get visible(): ScrollbarAxesVisibility;
    /**
     * Reports that the view was just scrolled, and opens the band for whichever axis moved.
     */
    notifyScrolled(): void;
    /**
     * Reports that the scrollport may have moved or changed size, so the cached rect is re-read on next
     * use. Called when the overlay elements are sized, and on a page scroll - the rect is in viewport
     * coordinates, so scrolling the page moves the grid without any of its own offsets changing.
     */
    notifyResized(): void;
    /**
     * Handles a pointer move over the page. Holds open whichever band the pointer is near, and only if
     * that band is already showing.
     *
     * @param {number} clientX The pointer's viewport X.
     * @param {number} clientY The pointer's viewport Y.
     * @param {boolean} rtl Whether the grid runs right-to-left, which puts the vertical scrollbar on the
     * opposite edge.
     */
    notifyPointerMoved(clientX: number, clientY: number, rtl?: boolean): void;
    /**
     * Reports that the pointer left the window, so nothing is holding a band open any more.
     *
     * Without this a pin could never be released: releasing it needs a move that says "no longer near",
     * and once the pointer is gone no more moves arrive - so the strip stayed painted indefinitely.
     */
    notifyPointerLeft(): void;
    /**
     * Releases the pending fade-outs.
     */
    destroy(): void;
}
