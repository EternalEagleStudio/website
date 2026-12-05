import type { WalkontableInstance } from '../types';
import type { EngineContext } from '../wire';
import type Settings from '../settings';
import type Table from '../table/baseTable';
import type { Overlay } from './regions/_base';
import type { AxisVisibleRange } from '../selection/border/adjustHandlesOwnership';
import type EventManager from '../../../../eventManager';
import { InlineEndOverlay, TopInlineEndCornerOverlay, BottomOverlay, BottomInlineEndCornerOverlay } from './index';
import { StickyScrollStrategy } from './strategies/stickyScrollStrategy';
import { ResizeMonitor } from './resizeMonitor';
import { type ScrollbarProxyCandidates, type ScrollbarProxyInput } from './scrollbarProxies';
import { type ScrollbarBandsOpen } from './scrollbarClearance';
/**
 * Assembles the Overlays module's dependencies from the engine composition context. Overlays is the
 * sub-composition point for the individual overlays, so it carries `makeOverlayDeps` — a factory that
 * mints a fresh overlay dependency set (via `createOverlayDeps`) for each overlay it builds.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @returns {object} The Overlays dependency set.
 */
export declare function createOverlaysDeps(ctx: EngineContext): {
    wot: WalkontableInstance;
    wtSettings: Settings;
    rootDocument: Document;
    rootWindow: Window & typeof globalThis;
    geometryReader: import("../domMeasure/geometryReader").GeometryReader;
    eventManager: EventManager;
    wtTable: Table;
    makeOverlayDeps: () => {
        wot: WalkontableInstance;
        facadeGetter: Function;
        wtSettings: Settings;
        rootDocument: Document;
        rootWindow: Window & typeof globalThis;
        geometryReader: import("../domMeasure/geometryReader").GeometryReader;
        getWtTable: () => Table;
        getWtViewport: () => import("../viewport/viewport").default;
        getWtOverlays: () => Overlays;
        getWtEvent: () => WalkontableInstance["wtEvent"];
        getSelectionManager: () => import("../selection").SelectionManager;
    };
    makeStickyScrollDeps: (overlays: Overlays) => {
        wtSettings: Settings;
        rootDocument: Document;
        rootWindow: Window & typeof globalThis;
        eventManager: EventManager;
        wtTable: Table;
        getWtViewport: () => import("../viewport/viewport").default;
        getTopOverlay: () => Overlay;
        getBottomOverlay: () => Overlay;
        getInlineStartOverlay: () => Overlay;
        getInlineEndOverlay: () => InlineEndOverlay;
        getScrollableElement: () => HTMLElement | Window;
        isScrollbarProxy: (element: EventTarget | null) => boolean;
        refreshAll: () => void;
        applyToDOM: () => void;
    };
    makeResizeMonitorDeps: () => {
        wtSettings: Settings;
        wtTable: Table;
        rootWindow: Window & typeof globalThis;
    };
    makeScrollbarVisibilityDeps: () => {
        rootWindow: Window & typeof globalThis;
        geometryReader: import("../domMeasure/geometryReader").GeometryReader;
        getWtTable: () => Table;
    };
    makeScrollbarProxiesDeps: (getCandidates: () => ScrollbarProxyCandidates, getInsets: () => ScrollbarProxyInput["insets"]) => {
        rootDocument: Document;
        geometryReader: import("../domMeasure/geometryReader").GeometryReader;
        wtSettings: Settings;
        eventManager: EventManager;
        getWtTable: () => Table;
        getCandidates: () => ScrollbarProxyCandidates;
        getInsets: () => ScrollbarProxyInput["insets"];
    };
    makeSpreaderSizeDeps: () => {
        wtSettings: Settings;
        wtTable: Table;
        getWtViewport: () => import("../viewport/viewport").default;
        getTopOverlay: () => Overlay;
        getInlineStartOverlay: () => Overlay;
        getInlineEndOverlay: () => InlineEndOverlay;
        getBottomOverlay: () => Overlay;
    };
    makeScrollSyncDeps: (overlays: Overlays, stickyScroll: StickyScrollStrategy) => {
        wtSettings: Settings;
        rootWindow: Window & typeof globalThis;
        geometryReader: import("../domMeasure/geometryReader").GeometryReader;
        wtTable: Table;
        getWtViewport: () => import("../viewport/viewport").default;
        getTopOverlay: () => Overlay;
        getInlineStartOverlay: () => Overlay;
        getInlineEndOverlay: () => InlineEndOverlay;
        getBottomOverlay: () => BottomOverlay;
        getDestroyed: () => boolean;
        refreshAll: () => void;
        registerScrollableElementListeners: () => void;
        tryActivateStickyScroll: (verticalScrolling: boolean, horizontalScrolling: boolean) => void;
        syncStickyScrollOffsets: () => void;
    };
    makeNativeScrollInputDeps: (overlays: Overlays, stickyScroll: StickyScrollStrategy, resizeMonitor: ResizeMonitor) => {
        wtSettings: Settings;
        rootDocument: Document;
        rootWindow: Window & typeof globalThis;
        geometryReader: import("../domMeasure/geometryReader").GeometryReader;
        wtTable: Table;
        eventManager: EventManager;
        notifyScrolledForScrollbarVisibility: () => void;
        getTopOverlay: () => Overlay;
        getInlineStartOverlay: () => Overlay;
        getCloneableOverlays: () => Overlay[];
        getScrollMirroredOverlays: () => Overlay[];
        getScrollableElement: () => HTMLElement | Window;
        syncScrollPositions: () => void;
        getCloneScrollTarget: (holder: HTMLElement) => import("./scroll/cloneScrollDrift").CloneScrollTarget;
        recordClampedCloneScrollTarget: (holder: HTMLElement, offset: {
            top: number;
            left: number;
        }) => void;
        scrollVertically: (delta: number) => boolean;
        scrollHorizontally: (delta: number) => boolean;
        registerStickyScrollListeners: () => void;
        resetStickyScroll: () => void;
        resetResizeCount: () => void;
        observeResize: () => void;
    };
};
/**
 * The Overlays module dependencies, inferred from `createOverlaysDeps`.
 */
export type OverlaysDeps = ReturnType<typeof createOverlaysDeps>;
/**
 * @class Overlays
 */
declare class Overlays {
    #private;
    /**
     * Reference to the master table instance.
     *
     * @protected
     * @type {MasterTable}
     */
    wtTable: Table;
    /**
     * The walkontable event manager instance.
     *
     * @protected
     * @type {EventManager}
     */
    eventManager: EventManager;
    /**
     * The width of the scrollbar.
     *
     * @protected
     * @type {number}
     */
    scrollbarSize: number;
    /**
     * Flag indicating whether the overlay has been destroyed.
     *
     * @protected
     * @type {boolean}
     */
    destroyed: boolean;
    /**
     * `true` while the in-progress master draw was entered as a fast/scroll draw (`draw(true)`), and
     * `false` for a full render (`draw(false)`, e.g. a `forceFullRender` from `hot.render()`). Set once
     * per master draw before the cells are rendered, and read by the draw cycle (master and its clones,
     * which reach it through the clone source) to gate the column-header render skip. It exists because
     * the `verticalScrolling`/`horizontalScrolling` flags can still be set when an `afterScroll` hook
     * synchronously triggers a `forceFullRender`, and a full render must always rebuild the headers.
     *
     * @type {boolean}
     */
    isScrollDrivenDraw: boolean;
    /**
     * `true` while the in-progress master draw allows row recycling (`Viewport#allowsRowRecycling`),
     * resolved once per master draw after `beforeDraw()` refreshed the axis owners. Read by the draw
     * cycle for the row recycling and the stable cell identity handed to `shouldPaintCell`, on the
     * master and on its clones (through the clone source), so the two never disagree within a draw.
     *
     * @type {boolean}
     */
    rowRecyclingAllowed: boolean;
    /**
     * The master's visible rows and columns, snapshotted by the master draw cycle right before the
     * overlays render (`snapshotSelectionVisibleRange` in `table/drawCycle.ts`). The selection handles
     * decide which overlay draws each handle from it (`selection/border/adjustHandlesOwnership.ts`),
     * and the clones render their selections before the master does, with a possible
     * `createVisibleCalculators()` in between. Reading the live range there would let the clones and the
     * master decide on different ranges, drawing a handle twice or not at all. `null` until the first
     * snapshot. `bottomCloneCoversLinedUpRow` belongs to the same draw, and is `null` until the first ask
     * (see {@link Overlays#bottomCloneCoversLinedUpRow}).
     *
     * @type {{row: AxisVisibleRange, column: AxisVisibleRange, bottomCloneCoversLinedUpRow: boolean|null}|null}
     */
    selectionVisibleRange: {
        row: AxisVisibleRange;
        column: AxisVisibleRange;
        bottomCloneCoversLinedUpRow: boolean | null;
    } | null;
    /**
     * Flag indicating whether the table is being scrolled vertically.
     *
     * @returns {boolean}
     */
    get verticalScrolling(): boolean;
    /**
     * @param {boolean} value Whether the table is being scrolled vertically.
     */
    set verticalScrolling(value: boolean);
    /**
     * Flag indicating whether the table is being scrolled horizontally.
     *
     * @returns {boolean}
     */
    get horizontalScrolling(): boolean;
    /**
     * @param {boolean} value Whether the table is being scrolled horizontally.
     */
    set horizontalScrolling(value: boolean);
    /**
     * The element that scrolls the table (the trimming container or the window).
     *
     * @returns {HTMLElement | Window}
     */
    get scrollableElement(): HTMLElement | Window;
    /**
     * Whether the scrolling element was resolved while the table generated no boxes, so the answer was
     * taken against nothing and a later draw still has to settle it.
     *
     * Covers that answer only, not the sizes measured in the same state. Goes false once a pass settles
     * it, or once a pass gives up because the answer stopped changing.
     *
     * @returns {boolean}
     */
    get isScrollableElementProvisional(): boolean;
    /**
     * Walkontable instance's reference.
     *
     * @protected
     * @type {Walkontable}
     */
    wot: WalkontableInstance;
    /**
     * Refer to the TopOverlay instance.
     *
     * @protected
     * @type {TopOverlay}
     */
    topOverlay: Overlay;
    /**
     * Refer to the BottomOverlay instance.
     *
     * @protected
     * @type {BottomOverlay}
     */
    bottomOverlay: BottomOverlay;
    /**
     * Refer to the InlineStartOverlay or instance.
     *
     * @protected
     * @type {InlineStartOverlay}
     */
    inlineStartOverlay: Overlay;
    /**
     * Refer to the InlineEndOverlay instance.
     *
     * @protected
     * @type {InlineEndOverlay}
     */
    inlineEndOverlay: InlineEndOverlay;
    /**
     * Refer to the TopInlineStartCornerOverlay instance.
     *
     * @protected
     * @type {TopInlineStartCornerOverlay}
     */
    topInlineStartCornerOverlay: Overlay;
    /**
     * Refer to the TopInlineEndCornerOverlay instance.
     *
     * @protected
     * @type {TopInlineEndCornerOverlay}
     */
    topInlineEndCornerOverlay: TopInlineEndCornerOverlay;
    /**
     * Refer to the BottomInlineEndCornerOverlay instance.
     *
     * @protected
     * @type {BottomInlineEndCornerOverlay}
     */
    bottomInlineEndCornerOverlay: BottomInlineEndCornerOverlay;
    /**
     * Refer to the BottomInlineStartCornerOverlay instance.
     *
     * @protected
     * @type {BottomInlineStartCornerOverlay}
     */
    bottomInlineStartCornerOverlay: Overlay;
    /**
     * The walkontable settings.
     *
     * @protected
     * @type {Settings}
     */
    wtSettings: Settings;
    /**
     * @param {OverlaysDeps} deps The Overlays module dependencies.
     */
    constructor(deps: OverlaysDeps);
    /**
     * Get the list of references to all overlays.
     *
     * @param {boolean} [includeMaster = false] If set to `true`, the list will contain the master table as the last
     * element.
     * @returns {(TopOverlay|BottomOverlay|InlineStartOverlay|InlineEndOverlay|TopInlineStartCornerOverlay|
     * BottomInlineStartCornerOverlay|TopInlineEndCornerOverlay|BottomInlineEndCornerOverlay)[]}
     */
    getOverlays(includeMaster?: boolean): (Table | Overlay)[];
    /**
     * Prepare overlays based on user settings.
     *
     * @private
     */
    initOverlays(): void;
    /**
     * Runs logic for the overlays before the table is drawn.
     */
    beforeDraw(): void;
    /**
     * Runs logic for the overlays after the table is drawn.
     *
     * A fast draw never runs `alignOverlaysWithTrimmingContainer`, so the holder still carries the
     * `overflow: visible` it was born with and the trimming container is whatever the last full draw
     * left – a layout resolution taken from it would read a table that nothing has aligned yet. No such
     * draw can currently precede the first full one (`refreshAll()` returns while `drawn` is false, and
     * a table built outside the layout stays undrawn until it joins it), so the gate protects the
     * settle test in `ScrollSync#resolveProvisionalLayout` from a state it never has to judge.
     *
     * @param {boolean} cellsRendered Whether this draw rendered the cell band. `false` for a fast
     *                                (scroll) draw and for a draw whose `beforeDraw` hook set
     *                                `skipRender`. Only a draw that rendered the band re-measured the
     *                                sizes the reset on the way in dropped, so only it may spend the
     *                                mark – otherwise the drop is retaken on the next draw.
     */
    afterDraw(cellsRendered: boolean): void;
    /**
     * Whether the element is a scrollbar proxy, so a press on it counts as a press on the scrollbar.
     *
     * @param {EventTarget | null} element The element to test.
     * @returns {boolean}
     */
    isScrollbarProxy(element: EventTarget | null): boolean;
    /**
     * Refresh and redraw table.
     */
    refreshAll(): void;
    /**
     * Re-binds the listeners that depend on the scrollable elements, leaving the ones on the document
     * and the window bound.
     */
    registerScrollableElementListeners(): void;
    /**
     * Register all necessary event listeners.
     */
    registerListeners(): void;
    /**
     * Whether an overlay scrollbar is currently on screen, and so whether the frozen overlays should be
     * leaving a clearance strip for it (#10370).
     *
     * @returns {ScrollbarBandsOpen}
     */
    isScrollbarVisible(): ScrollbarBandsOpen;
    /**
     * Reports a scroll to the scrollbar-visibility tracker: scrolling is what puts an overlay scrollbar
     * on screen, alongside the pointer nearing it.
     */
    notifyScrolledForScrollbarVisibility(): void;
    /**
     * Scrolls the vertical axis by a delta, on whatever owns that axis: the top overlay's scrolling
     * element — the holder (or a scrollable ancestor) when an element owns the axis, the window when
     * the page does. Reports whether the position moved, which is what the wheel listener uses to
     * decide whether it consumed the event.
     *
     * Driving the axis owner rather than the single `scrollableElement` matters in split mode, where
     * that element is the holder while the window owns the vertical axis: a wheel that moved the
     * holder's `scrollLeft` was canceled, and the window-owned vertical part went with it — the
     * columns moved, the page did not. Scrolling the window from here consumes both axes at once.
     *
     * @param {number} delta Relative value to scroll.
     * @returns {boolean}
     */
    scrollVertically(delta: number): boolean;
    /**
     * Scrolls the horizontal axis by a delta, on whatever owns that axis (the inline-start overlay's
     * scrolling element). See `scrollVertically`.
     *
     * @param {number} delta Relative value to scroll.
     * @returns {boolean}
     */
    scrollHorizontally(delta: number): boolean;
    /**
     * Synchronize scroll position between master table and overlay table.
     *
     * @private
     */
    syncScrollPositions(): void;
    /**
     * Toggles `INLINE_END_FREEZE_LINE_SHARED_CLASS` on the three inline-end clone roots: set while the row
     * header draws the freeze line, cleared while the clones' own first-cell border does. The state depends
     * on the settings only, never on the scroll position, so it runs after every draw; a root is written
     * only on a change.
     */
    syncInlineEndFreezeLine(): void;
    /**
     * Returns the offset the engine last wrote to a clone holder (see `ScrollSync#getCloneScrollTarget`).
     *
     * @param {HTMLElement} holder A clone's `.wtHolder` element.
     * @returns {object}
     */
    getCloneScrollTarget(holder: HTMLElement): import("./scroll/cloneScrollDrift").CloneScrollTarget;
    /**
     * Records what a clone holder holds after the browser clamped the engine's write (see
     * `ScrollSync#recordClampedCloneScrollTarget`).
     *
     * @param {HTMLElement} holder A clone's `.wtHolder` element.
     * @param {object} offset The offset the holder holds.
     */
    recordClampedCloneScrollTarget(holder: HTMLElement, offset: {
        top: number;
        left: number;
    }): void;
    /**
     * Synchronize overlay scrollbars with the master scrollbar.
     */
    syncScrollWithMaster(): void;
    /**
     * Update the main scrollable elements for all the overlays.
     */
    updateMainScrollableElements(): void;
    /**
     *
     */
    destroy(): void;
    /**
     * Tells whether the bottom clone is taller than the height the row calculators count for the frozen bottom
     * rows. Its first row draws its own top border, the freeze line. While that row has no height of its own
     * the border is one pixel on top of the counted height, so the clone covers the bottom border of a row that
     * scrolling lined up with it. A first row with a height of its own (`rowHeights`, `minRowHeights`, a
     * resized row, a recorded content height) holds the border inside that height: the clone is as tall as
     * counted, and a lined-up row ends at its top edge with its own border in view.
     *
     * The answer is read once per draw and kept in the draw's snapshot, so every overlay decides on the same
     * one. It is read on the first ask and not with the snapshot, because the snapshot is taken before
     * `refresh()` and the clone's height is only current after the bottom overlay rendered. That overlay is
     * the first one `refresh()` renders, and it asks while it draws its own selections, so no overlay reads a
     * height from the previous draw (a `minRowHeights` or `fixedRowsBottom` change would otherwise be one
     * draw late).
     *
     * @returns {boolean}
     */
    bottomCloneCoversLinedUpRow(): boolean;
    /**
     * @param {boolean} [fastDraw=false] When `true`, try to refresh only the positions of borders without rerendering
     *                                   the data. It will only work if Table.draw() does not force
     *                                   rendering anyway.
     */
    refresh(fastDraw?: boolean): void;
    /**
     * Re-applies the column-header heights to the master and every header-bearing overlay after the
     * Handsontable-side render-size probe has measured content-driven header heights. The probe runs
     * after the draw completes (once the DOM is final), so the overlays first render at the provided
     * height and are corrected here to match the master - a synchronous, hook-free reconcile that
     * replaces the old mid-draw `markOversizedColumnHeaders` measurement. The frozen-overlay sync runs
     * last so a wrapped header inside the frozen region still wins, and the sizes are flushed to the DOM.
     */
    refreshColumnHeaderHeights(): void;
    /**
     * Adjust overlays elements size and master table size.
     */
    adjustElementsSize(): void;
    /**
     *
     */
    applyToDOM(): void;
    /**
     * Whether the sticky-scroll strategy currently owns the spreaders' position (a native scrollbar
     * drag is in progress). The overlays then leave the spreader transform alone.
     *
     * @returns {boolean}
     */
    isStickyScrollActive(): boolean;
    /**
     * Whether the sticky-scroll strategy currently owns the overlay clones' spreaders too. It does not
     * in window-scroll mode, and the clone transform writes must then keep running during a drag.
     *
     * @returns {boolean}
     */
    isStickyScrollOwningClones(): boolean;
    /**
     * Get the overlay whose rendered area contains the provided element.
     *
     * This matches against each clone's spreader rather than its `TABLE`, so it also resolves the
     * elements an overlay renders beside its table — the selection borders, which are appended to the
     * spreader. `getParentOverlay` misses those and reports them as the master's.
     *
     * @param {HTMLElement} element An element to process.
     * @returns {WalkontableInstance|null}
     */
    getParentOverlayByRenderedArea(element: HTMLElement): WalkontableInstance | null;
    /**
     * Get the parent overlay of the provided element.
     *
     * @param {HTMLElement} element An element to process.
     * @returns {WalkontableInstance|null}
     */
    getParentOverlay(element: HTMLElement): WalkontableInstance | null;
    /**
     * Synchronize the class names between the main overlay table and the tables on the other overlays.
     *
     */
    syncOverlayTableClassNames(): void;
    /**
     * Resize the overlay elements, but only when the geometry the engine would write differs from the
     * geometry it last wrote.
     *
     * This is the engine's own gate and the engine calls it for itself on every draw — nothing outside
     * Walkontable needs to. It is public only so `TableView#adjustElementsSize()`, which is reachable
     * as `hot.view.adjustElementsSize()` and cannot be removed, has something safe to forward to: an
     * integrator who moved the grid gets a resize if the geometry really moved, and pays nothing if it
     * did not.
     */
    adjustElementsSizeIfNeeded(): void;
}
export default Overlays;
