/**
 * Where a clone sits on the block (vertical) axis inside its rail.
 *
 * `pinned` means the window owns that axis, so the clone travels it and the rail spans the table's
 * height. Otherwise the rail has no height and hangs where the clone stood.
 */
export type RailBlockPlacement = {
    pinned: true;
    edge: 'top' | 'bottom';
} | {
    pinned: false;
    edge: 'top';
} | {
    pinned: false;
    edge: 'bottom';
    offset: number;
    height: number;
};
/**
 * What a clone's rail must span, and which axes the clone travels inside it.
 */
export type RailPlacement = {
    /** Whether the grid is right-to-left, so the inline-start edge is the right one. */
    isRtl: boolean;
    /** The master table's total width – the inline span a pinned clone may travel. */
    width: number;
    /** The master table's total height – the block span a pinned clone may travel. */
    height: number;
    /** Whether the clone travels the inline axis (the window owns it). */
    inline: boolean;
    /** Where the clone sits on the block axis. */
    block: RailBlockPlacement;
    /**
     * Which edge of the rail the clone stands against on the inline axis: the inline-start edge (the
     * default) or the inline-end one. While the clone travels the inline axis (`inline`), the browser
     * holds it against that edge of the viewport. While it does not, the rail spans the box the clone
     * lives in (`width`), and the clone stands at that box's edge.
     */
    inlineEdge?: 'start' | 'end';
};
/**
 * Whether a rail already carries the offset of the axis an overlay names.
 *
 * An overlay that names NO axis gets `false`: the question is about one axis, and there is none to
 * answer for, so the caller keeps the whole offset rather than the answer for some other axis. The
 * corners are that case – their clone travels both axes, and a rail may hold either one.
 *
 * @param {OverlayRail | null} rail The overlay's rail, if it has one.
 * @param {'inline' | 'block' | null} axis The axis the overlay follows.
 * @returns {boolean}
 */
export declare function railCarriesAxis(rail: OverlayRail | null, axis: 'inline' | 'block' | null): boolean;
/**
 * Keeps an overlay clone at the viewport's edge with CSS while the WINDOW scrolls the grid
 * (DEV-127 for the inline axis, DEV-126 for the block axis).
 *
 * The browser scrolls the page on its compositor, without waiting for JavaScript. A clone moved
 * from a `scroll` listener – a transform or an inset written after the event – is therefore painted
 * one step behind the page: on about every other frame of a wheel scroll the row headers were torn
 * away from the edge, or the column headers were missing altogether, in every engine.
 * `position: sticky` is resolved by the browser on the scroll's own frame, so a sticky clone cannot
 * fall behind.
 *
 * A sticky box only travels inside its parent's box, and every ancestor of the clones is as large as
 * the viewport, not as the table. Pinned where it stands, a clone would stop after one viewport
 * width or height. So the clone is moved into a "rail": an absolutely positioned box that spans the
 * table on each axis the clone travels, holding only that clone, at the clone's old slot among the
 * master's siblings. A rail takes no pointer events; the clone inside it takes its own again.
 *
 * Two consequences for readers of a clone's position, both measured on Chromium, Firefox and WebKit:
 * - a sticky shift IS part of the layout, so `offsetLeft`/`offsetTop` and the `offset()` helper see
 *   it, where they never saw the transform. A reader that walks that chain and then adds the overlay
 *   offset on top counts the scroll twice – see `Overlay#getOverlayTransformOffset`;
 * - the clone is no longer a sibling of the master while pinned, so a stylesheet rule that reaches the
 *   clones through `.ht_master ~` must also reach them through the rail.
 */
export declare class OverlayRail {
    #private;
    /**
     * @param {HTMLElement} clone The clone root element.
     * @param {Document} rootDocument The document the grid lives in.
     */
    constructor(clone: HTMLElement, rootDocument: Document);
    /**
     * Whether the clone currently sits in this rail.
     *
     * @returns {boolean}
     */
    isPinned(): boolean;
    /**
     * Whether the browser, not the scroll listener, holds the clone on the inline axis.
     *
     * @returns {boolean}
     */
    pinsInline(): boolean;
    /**
     * Whether the browser, not the scroll listener, holds the clone on the block axis.
     *
     * @returns {boolean}
     */
    pinsBlock(): boolean;
    /**
     * Puts the clone in its rail, or updates the rail of a clone already in one.
     *
     * @param {RailPlacement} placement What the rail spans and which axes the clone travels.
     */
    pin(placement: RailPlacement): void;
    /**
     * Puts the clone back where the rail stands, positioned as the clone factory created it.
     */
    release(): void;
}
