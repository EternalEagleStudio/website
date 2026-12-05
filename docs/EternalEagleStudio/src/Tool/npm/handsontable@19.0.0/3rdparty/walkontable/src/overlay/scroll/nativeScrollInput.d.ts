import type { EngineContext } from '../../wire';
import type { default as Overlays } from '../overlays';
import type { StickyScrollStrategy } from '../strategies/stickyScrollStrategy';
import type { ResizeMonitor } from '../resizeMonitor';
/**
 * Reads the scroll distance a wheel event asks for, in pixels on both axes.
 *
 * A free function so the scroll and the decision whether the grid may swallow the event read the
 * same numbers - including the legacy and line-mode conversions, which `event.deltaX`/`deltaY`
 * alone do not give. With `shiftToHorizontal` on, a vertical delta with Shift held and no horizontal
 * delta is returned on the horizontal axis, the way the browser would scroll it.
 *
 * @param {WheelEvent} event The wheel event.
 * @param {number} browserLineHeight The line height used to convert a line-mode delta.
 * @param {boolean} [shiftToHorizontal] Whether to turn a Shift + vertical delta into a horizontal one.
 * @returns {{ deltaX: number, deltaY: number }}
 */
export declare function resolveWheelDeltas(event: WheelEvent, browserLineHeight: number, shiftToHorizontal?: boolean): {
    deltaX: number;
    deltaY: number;
};
/**
 * Assembles the NativeScrollInput's dependencies. The overlays are resolved off the owning
 * coordinator (its own fields set by `initOverlays`), and the sticky-scroll strategy + resize monitor
 * are passed as the already-built instances so their listener hooks can be re-registered from here.
 * ScrollSync's `syncScrollPositions` and the coordinator's scrollable element are reached via
 * callbacks, so this module type-imports Overlays/StickyScrollStrategy/ResizeMonitor only.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @param {Overlays} overlays The owning Overlays coordinator.
 * @param {StickyScrollStrategy} stickyScroll The overlays' sticky-scroll strategy.
 * @param {ResizeMonitor} resizeMonitor The overlays' container-resize monitor.
 * @returns {object} The NativeScrollInput dependency set.
 */
export declare function createNativeScrollInputDeps(ctx: EngineContext, overlays: Overlays, stickyScroll: StickyScrollStrategy, resizeMonitor: ResizeMonitor): {
    wtSettings: import("../../settings").default;
    rootDocument: Document;
    rootWindow: Window & typeof globalThis;
    geometryReader: import("../../domMeasure/geometryReader").GeometryReader;
    wtTable: import("../../table/baseTable").default;
    eventManager: import("../../../../../eventManager").default;
    notifyScrolledForScrollbarVisibility: () => void;
    getTopOverlay: () => import("..").Overlay;
    getInlineStartOverlay: () => import("..").Overlay;
    getCloneableOverlays: () => import("..").Overlay[];
    getScrollMirroredOverlays: () => import("..").Overlay[];
    getScrollableElement: () => HTMLElement | Window;
    syncScrollPositions: () => void;
    getCloneScrollTarget: (holder: HTMLElement) => import("./cloneScrollDrift").CloneScrollTarget;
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
/**
 * The NativeScrollInput dependencies, inferred from `createNativeScrollInputDeps`.
 */
export type NativeScrollInputDeps = ReturnType<typeof createNativeScrollInputDeps>;
/**
 * Binds the native DOM input listeners (scroll, wheel, keydown/keyup, window resize) and translates
 * them into the engine's scroll actions: a scroll event syncs the master/clone positions, a wheel
 * event over a clone is turned into a scroll of the master scrollable element, and arrow-key presses
 * flip a flag so a keyboard-driven render only syncs master -> overlay.
 *
 * Extracted from the Overlays coordinator so the native-input lifecycle is self-contained. The
 * listeners on the document and the window are registered once; ScrollSync re-binds only the ones
 * on the scrollable elements, through `registerScrollableElementListeners()`, when those change.
 *
 * @class NativeScrollInput
 */
export declare class NativeScrollInput {
    #private;
    /**
     * @param {NativeScrollInputDeps} deps The NativeScrollInput dependencies.
     */
    constructor(deps: NativeScrollInputDeps);
    /**
     * Register all necessary event listeners.
     */
    registerListeners(): void;
    /**
     * Re-binds the listeners that depend on the scrollable elements, and only those. The listeners on
     * the document and the window stay bound from construction: a rebind runs inside whatever called
     * `updateSettings()`, and a listener added there belongs to that caller's context (an Angular zone
     * would run change detection on every pointer move and click on the page).
     */
    registerScrollableElementListeners(): void;
}
