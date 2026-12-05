import type { EngineContext } from '../wire';
/**
 * Assembles the SpreaderSize's dependencies from the engine composition context.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @returns {object} The SpreaderSize dependency set.
 */
export declare function createSpreaderSizeDeps(ctx: EngineContext): {
    wtSettings: import("../settings").default;
    wtTable: import("../table/baseTable").default;
    getWtViewport: () => import("../viewport/viewport").default;
    getTopOverlay: () => import(".").Overlay;
    getInlineStartOverlay: () => import(".").Overlay;
    getInlineEndOverlay: () => import(".").InlineEndOverlay;
    getBottomOverlay: () => import(".").Overlay;
};
/**
 * The SpreaderSize dependencies, inferred from `createSpreaderSizeDeps`.
 */
export type SpreaderSizeDeps = ReturnType<typeof createSpreaderSizeDeps>;
/**
 * Owns the master hider/spreader sizing math: it computes the hider's width/height from the summed
 * cell sizes (plus the header sizes and the first-row border compensation), writes them to the DOM,
 * and then delegates to the top/inline-start/bottom overlays to size their own elements.
 *
 * Extracted from the Overlays coordinator so the sizing lifecycle is self-contained; the coordinator
 * keeps a thin public `adjustElementsSize` delegate because that is part of the public overlay API.
 *
 * @class SpreaderSize
 */
export declare class SpreaderSize {
    #private;
    /**
     * @param {SpreaderSizeDeps} deps The SpreaderSize dependencies.
     */
    constructor(deps: SpreaderSizeDeps);
    /**
     * Computes the width and height the hider element must take, without writing anything.
     *
     * Split out of {@link SpreaderSize#adjustElementsSize} so the change-detection gate in
     * `Overlays` can ask "would this write differ from the last one?" against the very numbers the
     * write uses. A gate built on a separate approximation of these values can disagree with the
     * writer, and every such disagreement is either a missed resize (overlays drift out of step) or
     * a wasted one.
     *
     * @returns {{ width: number, height: number }} The hider size in pixels.
     */
    getProposedHiderSize(): {
        width: number;
        height: number;
    };
    /**
     * Adjust overlays elements size and master table size.
     *
     * Returns the size it wrote so the caller does not have to recompute it. `getProposedHiderSize()`
     * walks every column, and `Overlays` needs the same two numbers for its change-detection
     * signature - handing them back is what keeps a resizing draw at two walks instead of three.
     *
     * @returns {{ width: number, height: number }} The hider size written, in pixels.
     */
    adjustElementsSize(): {
        width: number;
        height: number;
    };
}
