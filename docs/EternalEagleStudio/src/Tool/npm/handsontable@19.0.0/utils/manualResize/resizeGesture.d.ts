import type { HotInstance } from '../../core/types';
import type EventManager from '../../eventManager';
import type { ResizeAxis } from './axis';
/**
 * What the gesture asks of the plugin that owns it.
 */
export interface ResizeGestureOwner {
    /**
     * Checks whether the owning plugin is currently switched on – the runtime flag that
     * `disablePlugin()` clears. Deliberately not called `isEnabled()`: `BasePlugin#isEnabled()` asks a
     * different question, whether the plugin option is truthy in the settings, and that stays true
     * through the `disablePlugin(); enablePlugin();` cycle `updatePlugin()` runs. Wiring this to the
     * settings answer would re-open the `afterMouseDownTimeout()` trap below.
     */
    isActive(): boolean;
    /**
     * Returns the size the owner would store for the given size, without storing it. The drag tracks
     * the pointer with it and writes nothing until the release.
     */
    clampSize(size: number): number;
    /**
     * Stores a size for a visual index and returns it after the minimum is applied. Nothing is stored
     * while the owner is disabled, for an index that does not exist, or for a size that is not finite; the
     * clamped size is returned all the same. The gesture records its own undo step, so this must not open one.
     */
    setManualSize(index: number, size: number): number;
    /**
     * Returns how much wider (taller) a header renders than the size the owner stores for it, because
     * something else adds to the stored size on every render. The drag starts from the stored size, so
     * that what it stores is the pointer's travel on top of it. Optional: an owner whose headers render
     * exactly their stored size leaves it out. The resize hooks and the stored size then report the size
     * without the overhead.
     */
    getRenderedOverhead?(index: number): number;
}
/**
 * The drag gesture shared by the `ManualRowResize` and `ManualColumnResize` plugins: the resize
 * handle shown over a header edge, the guide shown while dragging, the press, double-click and
 * autoresize state, and the resize hooks fired when a drag ends.
 *
 * The gesture is written once, in terms of the axis being resized. `ResizeAxis#orientation` decides
 * which CSS property moves with the pointer and which one stays put, so a row moves the handle's
 * `top` while a column moves its inline edge. The inline edge flips under RTL, and RTL can change
 * through `updateSettings()`, so every CSS property is resolved when it is written rather than once
 * at construction.
 */
export declare class ResizeGesture {
    #private;
    /**
     * Creates the handle and the guide. Neither is attached until the pointer reaches a header.
     *
     * @param {HotInstance} hot The Handsontable instance.
     * @param {ResizeAxis} axis The axis being resized.
     * @param {ResizeGestureOwner} owner The plugin that owns the gesture.
     */
    constructor(hot: HotInstance, axis: ResizeAxis, owner: ResizeGestureOwner);
    /**
     * Binds the pointer listeners through the owning plugin's event manager, so that
     * `BasePlugin#disablePlugin()` removes them.
     *
     * @param {EventManager} eventManager The owning plugin's event manager.
     */
    bindEvents(eventManager: EventManager): void;
    /**
     * Returns the rendered size the pointer described last (the owner's overhead included), or `null`
     * before the first drag.
     *
     * @returns {number|null}
     */
    getCurrentSize(): number | null;
    /**
     * Detaches the resize handle and the resize guide from the root element and clears their active
     * state. The owning plugin calls it from `disablePlugin()` and `destroy()`, and the context menu
     * handler calls it too, so a plugin that is turned off leaves nothing of its own in the container.
     *
     * Both elements are detached with `remove()`, which is a no-op on an element that has no
     * parent. The guide is attached only once a "mousedown" over the handle reaches
     * `#onMouseDown`, so a context menu opened over a merely hovered handle reaches a guide that
     * was never attached, and `removeChild` threw there (DEV-2708).
     *
     * The pressed flag is deliberately NOT reset here, and that is a trade rather than a safe
     * default. `updatePlugin()` runs `disablePlugin(); enablePlugin();` on any `updateSettings()`
     * carrying the plugin's own key, which is what a framework wrapper sends on every re-render -
     * clearing the flag there would make the "mouseup" that ends an in-flight drag take the idle
     * branch, so the drag would be dropped with no after-resize hook and the dragged size never
     * confirmed. That path is common, so it wins. The context menu handler resets the flag at its own
     * call site, where aborting the drag is the point.
     *
     * The undo step the press holds is closed here, though. A drag writes no size before its
     * "mouseup", so that "mouseup" records the drag in a step of its own (`#runInStep()`), and a
     * real disable, whose "mouseup" never arrives, leaves no step held.
     *
     * Two consequences to know, neither introduced here. On a real disable – the plugin option set to
     * `false` rather than a re-init – `super.disablePlugin()` clears the events, so the "mouseup" never
     * arrives and the flag stays latched true; after a later re-enable `#onMouseMove` then reads
     * plain pointer movement as a drag, and the next "mouseup" stores a size from a stale start
     * offset. And a drag in
     * flight when the re-init fires loses both elements until its "mouseup" positions the handle
     * again, because `enablePlugin()` does not re-attach them and `#onMouseOver` early-returns while
     * the flag is set – the resize itself still lands, so that one is visual only. An
     * `event.buttons === 0` check in `#onMouseMove` would close the latch, but the frozen Jasmine
     * helpers simulate "mousemove" without `buttons`, so it reds 41 of the 147 specs in the two plugin
     * suites and belongs with a sweep of those instead.
     */
    detach(): void;
    /**
     * Ends a drag without storing a size, the way opening a context menu over it does. The owner calls it
     * when the grid's data is replaced under the drag: the indexes it resizes belong to the data that
     * left, and the release would resize the tracks of the data that replaced it. It also ends the
     * double-click window, or the pending auto-size timer would auto-size the same index on the data that
     * replaced it, with a size and an undo step the user never asked for.
     */
    abort(): void;
    /**
     * Removes the undo and redo listeners and detaches the handle and the guide.
     */
    destroy(): void;
    /**
     * Ends the double-click window, and applies the auto-size when the window saw a double-click.
     * A held second press hides the guide here rather than on mouseup (DEV-1038). A second press
     * that already moved the pointer is a drag: the press stays so mouseup can still save a size.
     *
     * @fires Hooks#beforeRowResize
     * @fires Hooks#afterRowResize
     * @fires Hooks#beforeColumnResize
     * @fires Hooks#afterColumnResize
     */
    afterMouseDownTimeout(): void;
}
