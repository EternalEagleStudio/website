/**
 * Display switch for the Comments plugin. Manages the time of delayed displaying / hiding comments.
 *
 * @private
 * @class DisplaySwitch
 */
declare class DisplaySwitch {
    #private;
    /**
     * Flag to determine if comment can be showed or hidden. State `true` mean that last performed action
     * was an attempt to show comment element. State `false` mean that it was attempt to hide comment element.
     *
     * @type {boolean}
     */
    wasLastActionShow: boolean;
    /**
     * Registers a local hook listener scoped to this instance. Provided by the `localHooks` mixin.
     */
    addLocalHook: (key: string, callback: Function) => void;
    /**
     * Executes all local hook listeners registered under the given name. Provided by the `localHooks` mixin.
     */
    runLocalHooks: Function;
    /**
     * Removes all local hook listeners. Provided by the `localHooks` mixin.
     */
    clearLocalHooks: Function;
    /**
     * Show comment after predefined delay. It keeps reference to immutable `debounce` function.
     *
     * @type {Function}
     */
    showDebounced: (((...args: unknown[]) => unknown) & {
        cancel: () => void;
    }) | null;
    /**
     * Reference to timer, run by `setTimeout`, which is hiding comment.
     *
     * @type {number}
     */
    hidingTimer: ReturnType<typeof setTimeout> | null;
    /**
     * Initializes the display switch and configures the debounced show delay.
     */
    constructor(displayDelay: number);
    /**
     * Responsible for hiding comment after proper delay.
     */
    hide(): void;
    /**
     * Responsible for showing comment after proper delay.
     *
     * @param {object} range Coordinates of selected cell.
     */
    show(range: object): void;
    /**
     * Cancel hiding comment.
     */
    cancelHiding(): void;
    /**
     * Keeps the comment that is on screen on screen: cancels a pending hide, and drops a pending
     * show as well.
     *
     * Dropping the show is what separates this from `cancelHiding()`, and it is required rather than
     * tidy. `cancelHiding()` also sets `wasLastActionShow` back to `true`, which is the only thing
     * suppressing a show that a `hide()` had already overruled - so canceling a hide on its own
     * revives that show, and the comment on screen is replaced by another cell's a moment later.
     * The caller here is reacting to the pointer resting ON the editor, where the comment already
     * displayed is the one that belongs there.
     */
    keepVisible(): void;
    /**
     * Returns the cell a delayed show waits to open (`row`, `col`), or `null` when no show is pending.
     *
     * @returns {object|null}
     */
    getPendingShowCell(): {
        row: number;
        col: number;
    } | null;
    /**
     * Drops the delayed show only, and the range it waits on. A pending hide and the last-action flag
     * stay as they are, so a comment on screen still hides when its hide was already armed.
     */
    cancelShow(): void;
    /**
     * Drops every pending action: the delayed show, the delayed hide, and the show a rebuild would carry
     * over. The plugin calls it when it is turned off, because a show armed by a hover before that ran
     * later and opened the editor over a grid with the plugin off, where nothing could close it. The
     * last-action flag goes back to its initial `true`, which also silences an older hide timer that
     * `hide()` left running beside the one it tracks.
     */
    cancel(): void;
    /**
     * Update the switch settings.
     *
     * @param {number} displayDelay Delay of showing the comments (in milliseconds).
     */
    updateDelay(displayDelay?: number): void;
    /**
     * Destroy the switcher.
     */
    destroy(): void;
}
export default DisplaySwitch;
