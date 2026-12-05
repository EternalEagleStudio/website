import type { GeometryReader } from '../domMeasure/geometryReader';
/**
 * Clearance strips an overlay root may leave beside or below its content.
 */
export interface OverlayScrollbarClearanceStrips {
    bottom?: number;
    inlineEnd?: number;
    /**
     * Which physical side the inline-end strip falls on. `inset()` takes physical sides only.
     */
    rtl?: boolean;
}
/**
 * Which bands are currently showing, per edge. A browser shows only the scrollbar for the axis being
 * scrolled, so the two edges open and close independently.
 */
export interface ScrollbarBandsOpen {
    bottom: boolean;
    inlineEnd: boolean;
}
/**
 * Pointer events swallowed for a press inside a scrollbar band, so it neither moves the selection nor
 * opens a menu. Wheel is deliberately absent: scrolling over the band must keep working.
 *
 * `mouseup` is absent too, and must stay that way. A drag that began on a cell can legitimately end
 * inside the band - auto-scrolling during a drag-select is the common case - and stopping that release
 * strands every document-level drag-end handler: the selection never finishes, an autofill never
 * applies, and drag-to-scroll keeps running. Swallowing the press is enough on its own, because a
 * gesture that starts here never begins a drag in the first place.
 *
 * Stopped by coordinate rather than by target, because the band is not the only thing drawn in that
 * strip. It sits inside the master holder and therefore *under* the frozen clones, so a press over the
 * part of the strip a clone still spans targets the clone; only the segment over the master targets the
 * band. One coordinate test covers the whole strip, where a target test would have to be repeated on
 * every clone.
 *
 * (An earlier version of this note claimed the band is never hit-tested and that a listener on it could
 * not fire. That is wrong - measured: `elementFromPoint` in the middle of the band returns the filler,
 * and a press there reaches the holder with `target` set to it. The band does take pointer events, and
 * `styles/base/_base.scss` says so and depends on it.)
 */
export declare const BAND_SWALLOWED_EVENTS: string[];
/**
 * Tells whether a viewport point falls inside one of the scrollbar bands.
 *
 * @param {DOMRect} scrollportRect The master scrollport's viewport rect.
 * @param {number} bottom The horizontal scrollbar's band height, in pixels.
 * @param {number} inlineEnd The vertical scrollbar's band width, in pixels.
 * @param {boolean} rtl Whether the grid runs right-to-left.
 * @param {number} clientX The point's viewport X.
 * @param {number} clientY The point's viewport Y.
 * @returns {boolean}
 */
export declare function isPointInScrollbarBand(scrollportRect: {
    top: number;
    right: number;
    bottom: number;
    left: number;
}, bottom: number, inlineEnd: number, rtl: boolean, clientX: number, clientY: number): boolean;
/**
 * Whether any pointing device on this machine could actually grab a scrollbar thumb.
 *
 * The clearance exists so a *pointer* can reach a scrollbar a frozen overlay would otherwise cover.
 * On a touch-only device there is nothing to reach: the scroll indicator is decorative, it is not
 * hit-testable, and scrolling is done by dragging the content. Reserving a strip there is all cost and
 * no benefit - and worse than neutral, because the band swallows the press that becomes a tap, so
 * "scroll, then tap a cell near the edge" stops working (#10370).
 *
 * `getScrollbarWidth()` cannot tell the two apart: a phone reports 0 for the same reason a floating
 * scrollbar does, so every condition downstream passes.
 *
 * `any-pointer: fine` is the question itself rather than a proxy for it - is *any* available pointer
 * precise enough to hit a thumb - so it keeps the clearance on a touchscreen laptop, which has a mouse
 * and needs it, and on a tablet with a trackpad attached, both of which a user-agent test gets wrong.
 * Where the query cannot be asked at all the answer is yes, leaving behavior unchanged.
 *
 * @param {Window} rootWindow The window the grid lives in.
 * @returns {boolean}
 */
export declare function canGrabScrollbar(rootWindow: Window): boolean;
/**
 * Whether the holder owns the scrollbar a clearance strip would be kept clear for.
 *
 * Two conditions: the holder has to scroll the axis that scrollbar belongs to (when the window owns
 * the axis its scrollbar sits outside the grid's box, nowhere near these overlays), and some pointer
 * has to be able to reach a thumb (see `canGrabScrollbar`).
 *
 * One function because all four overlays have to answer it the same way. They did not: the frozen
 * bottom rows required the holder to be the scrollport, the frozen top rows and columns accepted any
 * `preventOverflow` grid, and the bottom corner asked neither. Where those disagreed the band was left
 * half-covered - the corner clipped out of a strip the frozen rows beside it still painted into, which
 * reads as a notch along the bottom edge (#10370).
 *
 * **Ask about the axis the strip lies on, not about the overlay asking.** The two axes have separate
 * owners, so a grid can own one and leave the other to the page. Pass
 * `isVerticallyScrollableByWindow()` for a strip along the inline-end edge (where the vertical
 * scrollbar is painted) and `isHorizontallyScrollableByWindow()` for one along the bottom edge. The
 * bottom strip was gated on the vertical owner at first, which re-created the #10370 notch in the
 * split mode: the frozen columns clipped a bottom strip while the frozen bottom rows and the corner
 * beside them published none.
 *
 * @param {boolean} axisOwnedByWindow Whether the window owns the axis the strip lies on.
 * @param {Window} rootWindow The window the grid lives in.
 * @returns {boolean}
 */
export declare function holderOwnsAxisScrollbar(axisOwnedByWindow: boolean, rootWindow: Window): boolean;
/**
 * The clearance one axis needs, reading the holder's gutter only when it could change the answer.
 *
 * An overlay ("floating") scrollbar is painted over the content and reserves no space for it, so the
 * browser never shrinks the master holder and the measured width is 0. A frozen overlay sized to the
 * full holder then covers it, hiding the scrollbar and swallowing the press (#10370). That is not keyed
 * to an engine: the clones are *siblings* of the master, not its contents, so they cover it wherever
 * the scrollbar takes no layout space - Firefox everywhere, Chrome and Safari on macOS while "Show
 * scroll bars" is "Automatically", Chrome on Windows 11 and on GTK. A measured 0 is the whole
 * condition, and it is what switches the clearance off again on a classic-scrollbar system.
 *
 * `reservedScrollbarSpace` forces a layout read per call, and there are five call sites across the
 * coordinator and the region files, on the draw path. Passing it as an argument evaluated it every
 * time, including on classic-scrollbar systems where the cheap `scrollbarWidth` test already settles
 * the question - so the reads happened precisely where the answer was known in advance. Ordering the
 * checks by cost keeps a classic-scrollbar grid paying nothing but a cached lookup.
 *
 * @param {GeometryReader} geometryReader The geometry reader.
 * @param {HTMLElement} holder The master overlay's holder.
 * @param {number} scrollbarWidth The measured scrollbar width, from `getScrollbarWidth()` (cached).
 * @param {boolean} axisScrolls Whether the axis this overlay would cover actually scrolls.
 * @param {'vertical' | 'horizontal'} axis Which scrollbar's gutter settles it.
 * @returns {number} The strip to keep clear, in pixels, or 0 when none is needed.
 */
export declare function axisScrollbarClearance(geometryReader: GeometryReader, holder: HTMLElement, scrollbarWidth: number, axisScrolls: boolean, axis: 'vertical' | 'horizontal'): number;
/**
 * The extent an overlay may occupy alongside the master's scrollbar, on either axis.
 *
 * The scroller's own inner size is the authority: it already excludes whatever gutter this particular
 * holder gives up, at the browser's sub-pixel accuracy. The probed width is only a fallback for when
 * the holder cannot be measured at all - a detached or hidden grid reports 0. The two disagree exactly
 * where the defect lives, because the probe describes the engine and not this element, and trusting it
 * left the overlay running underneath a real scrollbar (#10370).
 *
 * Axis-neutral on purpose: this is the same rule `inlineStartOverlay` applies to heights for #12632,
 * and keeping two copies meant a fix to one silently missed the other.
 *
 * Only where this holder is the element the scrollbar belongs to, though, and `holderGutter` is what
 * says so. A grid with no size of its own inside an `overflow: auto` container is laid out to the FULL
 * inner width of that container, so its holder reserves nothing and its `clientWidth` is the whole
 * workspace - the container owns the scrollbar. Returning the holder's inner size there widened the
 * frozen overlays by the scrollbar's width on a classic-scrollbar system, a regime this fix has no
 * business touching. Where the probe reads 0 the holder is the only thing that can answer, so it still
 * wins; where the holder reserves a real gutter it is measuring its own scrollbar and is the better
 * answer. Everywhere else, fall back to the arithmetic that shipped before.
 *
 * @param {number} workspaceExtent The size the overlay would take with no scrollbar in the way.
 * @param {number} masterClientExtent The master holder's inner size on this axis, or 0 when unmeasurable.
 * @param {number} probedScrollbarWidth The engine-wide scrollbar width, from `getScrollbarWidth()`.
 * @param {number} holderGutter The space this holder gives up to its own scrollbar on this axis.
 * @returns {number}
 */
export declare function overlayExtentBesideScrollbar(workspaceExtent: number, masterClientExtent: number, probedScrollbarWidth: number, holderGutter?: number): number;
/**
 * The space a scroller actually gives up to its own scrollbar on one axis, in pixels.
 *
 * Zero means the scrollbar is painted over the content and the clearance is needed; anything above zero
 * means the browser already carved out a gutter, the frozen overlays already stop short of it, and a
 * strip on top would be a second scrollbar.
 *
 * @param {GeometryReader} geometryReader The geometry reader.
 * @param {HTMLElement} holder The master overlay's holder - the element that actually scrolls.
 * @param {'vertical' | 'horizontal'} axis Which scrollbar's gutter to measure.
 * @returns {number}
 */
export declare function reservedScrollbarSpace(geometryReader: GeometryReader, holder: HTMLElement, axis: 'vertical' | 'horizontal'): number;
/**
 * The thickness to reserve for one scrollbar.
 *
 * @param {GeometryReader} geometryReader The geometry reader.
 * @param {HTMLElement | null | undefined} holder The master holder, when it exists.
 * @param {'vertical' | 'horizontal'} axis Which scrollbar. Vertical consumes width.
 * @param {number} probe The thickness to use when the holder has no gutter on this axis.
 * @returns {number} The holder's gutter when it is above zero, otherwise `probe`.
 */
export declare function scrollbarAxisThickness(geometryReader: GeometryReader, holder: HTMLElement | null | undefined, axis: 'vertical' | 'horizontal', probe: number): number;
/**
 * Builds the `clip-path` that keeps an overlay out of the bands the scrollbars are drawn in.
 *
 * Clipping, rather than resizing, is what makes this free of side effects: every box the viewport
 * calculations measure keeps its size, the clone simply stops painting in the band, and a clipped
 * region is not hit-tested either - so the press lands on the master's scrollbar underneath.
 *
 * While the scrollbar is hidden the same `inset()` is emitted with zeroed sides rather than dropped, so
 * the property only ever changes value and never switches to and from `none`.
 *
 * @param {OverlayScrollbarClearanceStrips} strips The bands to keep clear, in pixels.
 * @param {ScrollbarBandsOpen} open Which bands are currently showing.
 * @returns {string} An `inset()` value, or '' when this overlay never needs clipping.
 */
export declare function clearanceClipPath(strips: OverlayScrollbarClearanceStrips, open?: ScrollbarBandsOpen): string;
/**
 * Draws the scrollbar track bands inside the master holder, so the whole strip the scrollbar sits in
 * reads as one band across the grid (#10370).
 *
 * Covering only the frozen overlays' own strips left the rest of the band transparent, showing the
 * master's cells beside an opaque patch - so the band has to span the full scrollport, master included.
 * These live inside the master holder for the same reason the per-overlay patches did: the browser
 * paints a scroll container's scrollbar above that container's contents, so a band in here is drawn
 * under the thumb while one stacked above the holder would hide it.
 *
 * @param {HTMLElement} masterHolder The master overlay's holder.
 * @param {object} bands The band sizes and the scrollport they span.
 * @param {number} bands.bottom The horizontal scrollbar's band height, in pixels.
 * @param {number} bands.inlineEnd The vertical scrollbar's band width, in pixels.
 * @param {number} bands.scrollportWidth The scrollport's width, in pixels.
 * @param {number} bands.scrollportHeight The scrollport's height, in pixels.
 * @param {ScrollbarBandsOpen} open Which bands are currently showing.
 */
export declare function syncScrollbarTrackBands(masterHolder: HTMLElement, bands: {
    bottom: number;
    inlineEnd: number;
    scrollportWidth: number;
    scrollportHeight: number;
}, open: ScrollbarBandsOpen): void;
/**
 * Keeps an overlay clone out of the bands the scrollbars are drawn in (#10370).
 *
 * Only the clone's own clipping happens here. The band's background is drawn once for the whole grid by
 * `syncScrollbarTrackBands`, so the strip reads as one track rather than an opaque patch under the
 * frozen cells beside a transparent gap over the master.
 *
 * @param {HTMLElement} overlayRoot The overlay's root element.
 * @param {OverlayScrollbarClearanceStrips} strips The bands to keep clear, in pixels.
 * @param {ScrollbarBandsOpen} open Which bands are currently showing.
 */
export declare function applyOverlayScrollbarClearance(overlayRoot: HTMLElement, strips: OverlayScrollbarClearanceStrips, open?: ScrollbarBandsOpen): void;
