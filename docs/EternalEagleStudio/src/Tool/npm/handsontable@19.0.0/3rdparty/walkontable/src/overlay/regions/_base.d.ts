import type { WalkontableInstance } from '../../types';
import type { EngineContext } from '../../wire';
import type Settings from '../../settings';
import { type OverflowAxis } from '../axisOwner';
import { type OverlayScrollbarClearanceStrips, type ScrollbarBandsOpen } from '../scrollbarClearance';
import { OverlayRail } from '../overlayRail';
/**
 * Assembles the dependency set shared by every overlay (and its corner subclasses) from the engine
 * composition context. Overlays still hold `wot` (the master instance) — the clone they build is a
 * second Walkontable instance that also reaches back to the master, so `wot` is a structural handle,
 * not a reach-through to be thunked away in this pass. The DOM roots are folded in flat.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @returns {object} The overlay dependency set.
 */
export declare function createOverlayDeps(ctx: EngineContext): {
    wot: WalkontableInstance;
    facadeGetter: Function;
    wtSettings: Settings;
    rootDocument: Document;
    rootWindow: Window & typeof globalThis;
    geometryReader: import("../../domMeasure/geometryReader").GeometryReader;
    getWtTable: () => import("../../table/baseTable").default;
    getWtViewport: () => import("../../viewport/viewport").default;
    getWtOverlays: () => import("../overlays").default;
    getWtEvent: () => WalkontableInstance["wtEvent"];
    getSelectionManager: () => import("../../selection").SelectionManager;
};
/**
 * The overlay dependencies, inferred from `createOverlayDeps`.
 */
export type OverlayDeps = ReturnType<typeof createOverlayDeps>;
/**
 * Assembles the dependency set for the clone (a second Walkontable instance the overlay renders).
 * Replaces the former inline `this.wot.wtViewport` / `this.wot.wtEvent` / `this.wot.selectionManager`
 * reach-throughs: the shared master collaborators now come through the overlay's declared deps, and
 * the clone's back-reference to the master (`source`) and its owning `overlay` are passed explicitly.
 *
 * @param {OverlayDeps} deps The owning overlay's dependency set.
 * @param {Overlay} overlay The overlay that renders the clone.
 * @returns {object} The clone dependency set.
 */
export declare function createCloneDeps(deps: OverlayDeps, overlay: Overlay): {
    source: WalkontableInstance;
    overlay: Overlay;
    viewport: import("../../viewport/viewport").default;
    event: Record<string, unknown> | import("../../event").default;
    selectionManager: import("../../selection").SelectionManager;
    geometryReader: import("../../domMeasure/geometryReader").GeometryReader;
};
/**
 * The clone dependencies, inferred from `createCloneDeps`.
 */
export type CloneDeps = ReturnType<typeof createCloneDeps>;
/**
 * Creates an overlay over the original Walkontable instance. The overlay renders the clone of the original Walkontable
 * and (optionally) implements behavior needed for native horizontal and vertical scrolling.
 *
 * @abstract
 * @class Overlay
 * @property {Walkontable} wot The Walkontable instance.
 */
export declare abstract class Overlay {
    #private;
    /**
     *  The Walkontable settings.
     *
     * @private
     * @type {Settings}
     */
    wtSettings: Settings;
    /**
     * The Walkontable instance.
     *
     * @type {WalkontableInstance}
     */
    wot: WalkontableInstance;
    /**
     * Read-only access to the dependencies, for the overlay subclasses (top/bottom/inline-start and
     * the corner overlays), which are defined outside this class and so cannot reach the private
     * `#deps`.
     *
     * @returns {OverlayDeps}
     */
    get deps(): OverlayDeps;
    /**
     * Function that returns the proper facade.
     *
     * @type {Function}
     */
    facadeGetter: Function;
    /**
     * The overlay type name.
     *
     * @type {string}
     */
    type: string;
    /**
     * The main table scrollable element.
     *
     * @type {HTMLElement | Window}
     */
    mainTableScrollableElement: HTMLElement | Window;
    /**
     * The table element.
     *
     * @type {HTMLTableElement}
     */
    TABLE: HTMLTableElement;
    /**
     * The hider element.
     *
     * @type {HTMLElement}
     */
    hider: HTMLElement;
    /**
     * The spreader element.
     *
     * @type {HTMLElement}
     */
    spreader: HTMLElement;
    /**
     * The holder element.
     *
     * @type {HTMLElement | Window}
     */
    holder: HTMLElement | Window;
    /**
     * The Walkontable root element.
     *
     * @type {HTMLElement}
     */
    wtRootElement: HTMLElement;
    /**
     * The element that owns scrolling on this overlay's axis, or the window. The top and bottom
     * overlays carry the vertical owner and the inline-start overlay the horizontal one, so the two can
     * differ: a root element with `overflow-x: clip` and no vertical clip owns the horizontal axis
     * while the window owns the vertical one. A decision about the *other* axis must go through the
     * viewport predicates (`isVerticallyScrollableByWindow()` / `isHorizontallyScrollableByWindow()`),
     * never through this field. The corner overlays, which have no axis of their own, hold the
     * single-answer trimming container of `getTrimmingContainer()` resolved at construction only – it
     * is never refreshed – and position themselves from their two neighbors' owners, which
     * `Overlays#beforeDraw` re-resolves on every full draw.
     *
     * @type {HTMLElement | Window}
     */
    trimmingContainer: HTMLElement | Window;
    /**
     * Flag indicating if full render is needed.
     *
     * @type {boolean}
     */
    needFullRender: boolean;
    /**
     * The cloned Walkontable instance.
     *
     * @type {WalkontableInstance | null}
     */
    clone: WalkontableInstance | null;
    /**
     * @param {OverlayDeps} deps The overlay module dependencies.
     * @param {CLONE_TYPES_ENUM} type The overlay type name (clone name).
     */
    constructor(deps: OverlayDeps, type: string);
    /**
     * The scroll axis an overlay of the given type is pinned against.
     *
     * @param {string} type The overlay type name (clone name).
     * @returns {OverflowAxis | null}
     */
    static axisOf(type: string): OverflowAxis | null;
    /**
     * Whether the window scrolls the columns (and not the holder). It reads the element that really scrolls
     * them (`mainTableScrollableElement`), never the horizontal axis owner (`trimmingContainer`): with
     * `preventOverflow: 'vertical'` (or an ancestor that clips the vertical axis only) the window owns the
     * horizontal axis while the holder scrolls the columns. Anything that is only true while the window
     * scrolls them (the page offset in front of the grid, a clone held at the viewport's edge) asks this.
     *
     * @returns {boolean}
     */
    isScrolledByWindow(): boolean;
    abstract resetFixedPosition(): boolean;
    abstract createTable(...args: unknown[]): unknown;
    abstract setScrollPosition(pos: number): boolean;
    abstract getScrollPosition(): number;
    abstract getTableParentOffset(): number;
    abstract getOverlayOffset(): number;
    abstract onScroll(): void;
    abstract sumCellSizes(from: number, to: number): number;
    abstract adjustElementsSize(): void;
    abstract applyToDOM(): void;
    abstract scrollTo(sourceIndex: number, snapToEdge: boolean): boolean;
    /**
     * The rail that holds this overlay's clone at the viewport's edge while the window scrolls the grid
     * (`overlay/overlayRail.ts`). Used by every overlay that follows the page: the inline-start one and
     * both corners sideways, the top and bottom ones and both corners up and down.
     *
     * @returns {OverlayRail | null} `null` when the overlay has no clone.
     */
    getRail(): OverlayRail | null;
    /**
     * The axis this overlay follows while the window owns it, which decides whether a rail already
     * carries its offset. The corners follow both, so they name none and keep the default: there is no
     * single axis to answer for, and {@link Overlay#getOverlayTransformOffset} then reports the whole
     * offset rather than the answer for the other axis.
     *
     * @returns {'inline' | 'block' | null}
     */
    get railAxis(): 'inline' | 'block' | null;
    /**
     * The part of {@link Overlay#getOverlayOffset} that the layout does not already carry.
     *
     * A reader that places something from a clone element's document position (`offsetLeft`, the
     * `offset()` helper) has to add the overlay offset only when the clone is moved by something that
     * position cannot see – a transform. A clone pinned by its rail is shifted by `position: sticky`,
     * which IS in the layout, so adding the offset again would count the scroll twice.
     *
     * @returns {number}
     */
    getOverlayTransformOffset(): number;
    /**
     * Checks if the overlay rendering state has changed.
     *
     * @returns {boolean}
     */
    hasRenderingStateChanged(): boolean;
    /**
     * Records the bands this overlay keeps clear for an overlay scrollbar, and applies them (#10370).
     *
     * @param {OverlayScrollbarClearanceStrips} strips The bands to keep clear, in pixels.
     * @param {ScrollbarBandsOpen} open Which bands are currently showing.
     */
    publishScrollbarClearance(strips: OverlayScrollbarClearanceStrips, open: ScrollbarBandsOpen): void;
    /**
     * Whether this overlay is currently keeping a strip clear along one of the scrollbar edges.
     *
     * The track band is drawn only where the answer is yes for at least one overlay. A band with nothing
     * clipped behind it is a gray strip painted over live cells, and it swallows presses there.
     *
     * The strips are the single source of truth here, and an overlay publishes one only while its clone
     * is rendered - so this asks nothing else. Two gates for one decision is how this feature drifted: a
     * band was suppressed while the clip that needed it stayed.
     *
     * @param {'bottom' | 'inlineEnd'} edge The scrollbar edge to ask about.
     * @returns {boolean}
     */
    coversScrollbarEdge(edge: 'bottom' | 'inlineEnd'): boolean;
    /**
     * Drops the clearance this overlay was keeping, for when it stops rendering altogether.
     *
     * The record has to go with it. Leaving it behind meant the next scrollbar flip re-applied a stale
     * strip to a stopped overlay, and made it look as though the edge were still covered.
     */
    clearScrollbarClearance(): void;
    /**
     * Re-applies the recorded bands after the scrollbar appears or fades. Paint only - nothing is
     * measured or resized, which is what keeps a fade off the layout path.
     *
     * @param {ScrollbarBandsOpen} open Which bands are currently showing.
     */
    refreshScrollbarClearance(open: ScrollbarBandsOpen): void;
    /**
     * Updates internal state with an information about the need of full rendering of the overlay in the next draw cycles.
     *
     * If the state is changed to render the overlay, the `needFullRender` property is set to `true` which means that
     * the overlay will be fully rendered in the current draw cycle. If the state is changed to not render the overlay,
     * the `needFullRender` property is set to `false` which means that the overlay will be fully rendered in the
     * current draw cycle but it will not be rendered in the next draw cycles.
     *
     * @param {'before' | 'after'} drawPhase The phase of the rendering process.
     */
    updateStateOfRendering(drawPhase: 'before' | 'after'): void;
    /**
     * Checks if overlay should be fully rendered.
     *
     * @returns {boolean}
     */
    shouldBeRendered(): boolean;
    /**
     * Update the trimming container (the owner of this overlay's axis).
     */
    updateTrimmingContainer(): void;
    /**
     * Update the main scrollable element.
     *
     * The owner is re-resolved first, so the answer never rests on one a previous draw left behind.
     * A draw refreshes the owners on its way in, but this is also reached from
     * `updateSettings` — through `ScrollSync#updateMainScrollableElements()` — and a suspended render
     * has drawn nothing in between.
     */
    updateMainScrollableElement(): void;
    /**
     * Calculates coordinates of the provided element, relative to the root Handsontable element.
     * NOTE: The element needs to be a child of the overlay in order for the method to work correctly.
     *
     * @param {HTMLElement} element The cell element to calculate the position for.
     * @param {number} rowIndex Visual row index.
     * @param {number} columnIndex Visual column index.
     * @returns {{top: number, start: number}|undefined}
     */
    getRelativeCellPosition(element: HTMLElement, rowIndex: number, columnIndex: number): {
        start: number;
        top: number;
    } | undefined;
    /**
     * Get inline start value depending of direction.
     *
     * @param {HTMLElement} el Element.
     * @returns {number}
     */
    getRelativeStartPosition(el: HTMLElement): number;
    /**
     * Calculates coordinates of the provided element, relative to the root Handsontable element within a table with window
     * as a scrollable element.
     *
     * @private
     * @param {boolean} onFixedRowTop `true` if the coordinates point to a place within the top fixed rows.
     * @param {boolean} onFixedColumn `true` if the coordinates point to a place within the fixed columns.
     * @param {number} elementOffset Offset position of the cell element.
     * @param {number} spreaderOffset Offset position of the spreader element.
     * @returns {{top: number, left: number}}
     */
    getRelativeCellPositionWithinWindow(onFixedRowTop: boolean, onFixedColumn: boolean, elementOffset: {
        start: number;
        top: number;
    }, spreaderOffset: {
        start: number;
        top: number;
    }): {
        start: number;
        top: number;
    };
    /**
     * Calculates coordinates of the provided element, relative to the root Handsontable element within a table with window
     * as a scrollable element.
     *
     * @private
     * @param {boolean} onFixedRowTop `true` if the coordinates point to a place within the top fixed rows.
     * @param {boolean} onFixedRowBottom `true` if the coordinates point to a place within the bottom fixed rows.
     * @param {boolean} onFixedColumn `true` if the coordinates point to a place within the fixed columns.
     * @param {number} elementOffset Offset position of the cell element.
     * @param {number} spreaderOffset Offset position of the spreader element.
     * @returns {{top: number, left: number}}
     */
    getRelativeCellPositionWithinHolder(onFixedRowTop: boolean, onFixedRowBottom: boolean, onFixedColumn: boolean, elementOffset: {
        start: number;
        top: number;
    }, spreaderOffset: {
        start: number;
        top: number;
    }): {
        start: number;
        top: number;
    };
    /**
     * Make a clone of table for overlay.
     *
     * @returns {Clone}
     */
    makeClone(): WalkontableInstance;
    /**
     * Refresh/Redraw overlay.
     *
     * @param {boolean} [fastDraw=false] When `true`, try to refresh only the positions of borders without rerendering
     *                                   the data. It will only work if Table.draw() does not force
     *                                   rendering anyway.
     */
    refresh(fastDraw?: boolean): void;
    /**
     * Reset overlay styles to initial values.
     */
    reset(): void;
    /**
     * Determine if Walkontable is running in RTL mode.
     *
     * @returns {boolean}
     */
    isRtl(): boolean;
    /**
     * Destroy overlay instance.
     */
    destroy(): void;
}
