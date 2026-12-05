/**
 * One call of a source (a single cell or a batch) waiting for, or holding, a concurrency slot.
 */
export declare class Launch {
    #private;
    /**
     * Creates a launch.
     *
     * @param {Function} run Calls the source, with a function to call once it settled.
     * @param {Function} isLive Tells whether the launch still has a cell to compute.
     */
    constructor(run: (release: () => void) => void, isLive: () => boolean);
    /**
     * Tells whether the launch still has a cell to compute.
     *
     * @returns {boolean}
     */
    isLive(): boolean;
    /**
     * Whether the source was called.
     *
     * @returns {boolean}
     */
    isStarted(): boolean;
    /**
     * Calls the source, holding a slot until `release()`.
     *
     * @param {Function} onRelease Frees the slot.
     */
    start(onRelease: () => void): void;
    /**
     * Frees the slot. Safe to call more than once, and before the source settles: a launch whose cells were
     * all canceled gives its slot back at once, even when its source ignores the abort signal.
     */
    readonly release: () => void;
}
/**
 * Runs launches with at most `limit()` of them holding a slot at once, first in, first out.
 */
export declare class LaunchQueue {
    #private;
    /**
     * Creates a queue.
     *
     * @param {Function} limit Returns the number of slots.
     */
    constructor(limit: () => number);
    /**
     * Queues a launch and starts what fits.
     *
     * @param {Launch} launch The launch.
     */
    push(launch: Launch): void;
    /**
     * Starts waiting launches while slots are free. A launch with nothing left to compute is dropped.
     */
    pump(): void;
    /**
     * Drops every waiting launch. Running ones keep their slots until they release them.
     */
    clear(): void;
}
