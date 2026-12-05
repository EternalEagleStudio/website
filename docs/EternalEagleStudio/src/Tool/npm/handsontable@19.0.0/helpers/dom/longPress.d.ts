/**
 * How long, in milliseconds, a finger has to rest on a point before the press counts as a long
 * press.
 */
export declare const LONG_PRESS_DELAY = 500;
/**
 * How far, in CSS pixels on either axis, a finger may drift before a press stops counting as a
 * long press and becomes a scroll or a drag.
 */
export declare const LONG_PRESS_MOVE_THRESHOLD = 10;
/**
 * The timer functions the detector schedules with, usually the grid's own window.
 */
export interface LongPressTimers {
    setTimeout: (callback: () => void, delay: number) => number;
    clearTimeout: (handle: number) => void;
}
/**
 * What a {@link LongPressDetector} is built with.
 */
export interface LongPressDetectorOptions {
    /**
     * The timer functions to schedule with.
     */
    timers: LongPressTimers;
    /**
     * Runs once when a press has been held long enough.
     */
    onLongPress: () => void;
    /**
     * The hold, in milliseconds. Defaults to {@link LONG_PRESS_DELAY}.
     */
    delay?: number;
    /**
     * The drift, in CSS pixels, that cancels the press. Defaults to {@link LONG_PRESS_MOVE_THRESHOLD}.
     */
    threshold?: number;
}
/**
 * Tells a long press apart from a tap and from a scroll or a drag: a press that stays within
 * {@link LONG_PRESS_MOVE_THRESHOLD} of where it started for {@link LONG_PRESS_DELAY} is a long press.
 * The grid's cells open the context menu with it, and the sheets bar's tabs lift for a drag or open
 * their menu, so both answer a touch the same way. What a long press does is the caller's; the
 * detector only measures the press. It takes plain coordinates, so it works with touch events and
 * with pointer events alike.
 */
export declare class LongPressDetector {
    #private;
    /**
     * Builds a detector.
     *
     * @param {LongPressDetectorOptions} options The timers, the callback, and optionally the hold and
     *   the drift.
     */
    constructor({ timers, onLongPress, delay, threshold }: LongPressDetectorOptions);
    /**
     * Starts timing a press, dropping any press timed before.
     *
     * @param {number} x Where the press started, horizontally.
     * @param {number} y Where the press started, vertically.
     */
    start(x: number, y: number): void;
    /**
     * Reports where the finger is now. A drift past the threshold cancels the press.
     *
     * @param {number} x The finger's position, horizontally.
     * @param {number} y The finger's position, vertically.
     * @returns {boolean} `true` when this move canceled a press that was being timed.
     */
    move(x: number, y: number): boolean;
    /**
     * Stops timing the press, if one is being timed. A press that already became a long press stays one.
     */
    cancel(): void;
    /**
     * Stops timing the press and forgets that it became a long press.
     */
    reset(): void;
    /**
     * Whether a press is being timed: it started and has neither drifted, been canceled, nor fired.
     *
     * @returns {boolean} `true` while the press is timed.
     */
    isTracking(): boolean;
    /**
     * Whether the current press became a long press.
     *
     * @returns {boolean} `true` once the hold has run out.
     */
    hasFired(): boolean;
}
