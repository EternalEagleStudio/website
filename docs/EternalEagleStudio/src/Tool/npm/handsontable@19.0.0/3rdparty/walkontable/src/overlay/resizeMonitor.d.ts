import type { EngineContext } from '../wire';
/**
 * Assembles the ResizeMonitor's dependencies from the engine composition context. It needs the
 * settings accessor (to fire the `onContainerElementResize` setting), the master table (for the
 * wrapper element it observes) and the window the timers and animation frames live on - no callback
 * back into the owning Overlays coordinator.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @returns {object} The ResizeMonitor dependency set.
 */
export declare function createResizeMonitorDeps(ctx: EngineContext): {
    wtSettings: import("../settings").default;
    wtTable: import("../table/baseTable").default;
    rootWindow: Window & typeof globalThis;
};
/**
 * The ResizeMonitor dependencies, inferred from `createResizeMonitorDeps`.
 */
export type ResizeMonitorDeps = ReturnType<typeof createResizeMonitorDeps>;
/**
 * Watches the Walkontable wrapper's parent element for size changes and fires the
 * `onContainerElementResize` setting when one is detected.
 *
 * The class owns the `ResizeObserver` plus the endless-loop guard: a dynamic parent size (for example
 * `dvh` units) can make the observer callback re-trigger itself indefinitely, so a count of deliveries
 * in direct succession disconnects the observer once the callback fires too many times in a row.
 * Extracted from the Overlays coordinator so the loop-guard lifecycle stays self-contained.
 *
 * Two properties of that guard are load-bearing, and both were defects before DEV-2740.
 *
 * **The succession is measured in delivery cycles, not in wall-clock time.** An observer delivers at
 * most once per rendering frame, so a self-sustaining loop occupies every frame regardless of how busy
 * the machine is; the count is therefore reset only when a whole frame passes with no delivery at all.
 * The wall-clock reset it replaced (100 ms of quiet) made the trip a function of CPU speed: under
 * contention Chrome stretches frames past 100 ms, so the count reset before the threshold and the loop
 * ran forever - the guard was disabled in exactly the state it exists for.
 *
 * **The disconnect is temporary.** The guard cannot tell a feedback loop from a gap-free legitimate
 * stream (dragging a splitter around the grid for a few seconds occupies every frame too), so a
 * permanent disconnect would silently end container-resize reactivity for the instance's lifetime. The
 * observer is observed again after a cooldown that doubles on every trip that no quiet frame separated
 * from the last one, up to `RESIZE_LOOP_GUARD_RECONNECT_MAX_DELAY`. A legitimate grid resumes reacting;
 * a page with a real loop is throttled to a bounded rate.
 *
 * The frame ordering is what dictates where the counting happens. Within one frame the browser runs the
 * animation-frame callbacks, then style and layout, then delivers the `ResizeObserver` callbacks. A
 * callback registered during a frame's animation-frame phase therefore runs BEFORE one registered by
 * that same frame's observer delivery. The delivery has to be recorded synchronously, in the observer
 * callback itself, or the quiet-frame watchdog would read its flag before the delivery that was about
 * to set it and call a busy frame quiet.
 *
 * @class ResizeMonitor
 */
export declare class ResizeMonitor {
    #private;
    /**
     * @param {ResizeMonitorDeps} deps The ResizeMonitor dependencies.
     */
    constructor(deps: ResizeMonitorDeps);
    /**
     * Starts observing the Walkontable wrapper's parent element for size changes. No-op when the monitor
     * was destroyed, and when the wrapper has no parent element.
     *
     * The destroyed check is what keeps `destroy()` final: this is a public method, and a call after
     * teardown would attach the observer again and hold the parent element for the rest of the page's
     * life. Nothing would throw - every callback bails out on the flag - so the leak would be silent.
     *
     * Cancels a pending reconnect first: this method is public and `NativeScrollInput` re-registers its
     * listeners whenever the scrollable element changes, so an explicit re-observe can land in the middle
     * of a cooldown and must not leave a timer behind to observe a second time.
     *
     * Canceling that timer is only safe while this call can replace it. When the wrapper is detached
     * there is nothing to attach to, so a call landing mid-cooldown has to put the reconnect back or it
     * would consume the retry and leave the container watched by nobody - the permanent disconnect
     * again, one call further along. A failed attach OUTSIDE a cooldown arms nothing, which is the
     * behavior this class has always had: a grid built detached is observed when its owner re-registers,
     * not by a timer that polls for the whole session.
     *
     * It deliberately does NOT reset the accumulated backoff, which `resetResizeCount()` does. The two
     * are not symmetrical: a window resize is evidence about the CAUSE of the deliveries, so the
     * succession they belong to can be forgotten, while a change of scrollable element says only which
     * element to watch and nothing about whether the loop went away.
     */
    observe(): void;
    /**
     * Resets the direct-succession resize counter. Called when a window resize accounts for the size
     * change, so it is excluded from the endless-loop-blocking logic. A window resize is external,
     * legitimate activity, so it also returns the cooldown to its base length.
     */
    resetResizeCount(): void;
    /**
     * Cleans up on destroy: cancels all three handles that outlive a task boundary - the pending
     * reconnect, the quiet-frame watchdog and the deferred `onContainerElementResize` fire - and
     * disconnects the observer.
     *
     * All three have to go. `observe()` reads the wrapper's parent element, and `getSetting()` on a
     * function-valued key invokes the setting synchronously, so a delivery that landed in the frame
     * before this call would otherwise refresh the dimensions of a torn-down grid. The `#isDestroyed`
     * flag backs the cancels up, because an observer entry carries the state from its own snapshot and
     * can be dispatched after this point.
     */
    destroy(): void;
}
