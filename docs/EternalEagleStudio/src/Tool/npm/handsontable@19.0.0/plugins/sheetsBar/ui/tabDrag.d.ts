import type EventManager from '../../../eventManager';
import { type LongPressTimers } from '../../../helpers/dom/longPress';
/**
 * The class the bar wears for the length of a drag. The stylesheet keys the grab cursor and the
 * muted hover states off it.
 *
 * @type {string}
 */
export declare const DRAGGING_CLASS = "ht-sheets-bar-dragging";
/**
 * The class the bar wears from the moment a tab is pressed, before the drag threshold. The
 * stylesheet keys the grab cursor off it, so the hand closes on press-down rather than on the
 * first move — the UX review asked for the cursor a beat earlier than the drag itself.
 *
 * @type {string}
 */
export declare const PRESSING_CLASS = "ht-sheets-bar-pressing";
/**
 * The class a tab wears once a touch press has held it long enough to drag it.
 *
 * @type {string}
 */
export declare const LIFTED_CLASS = "ht-sheets-bar__tab--lifted";
/**
 * Reads how far a transform currently shifts an element along the x axis, in pixels.
 *
 * During the reorder animation the transition drives the transform, so the offset lives in the
 * computed style rather than in the inline one.
 *
 * @param {HTMLElement} element The element to read.
 * @returns {number} The current x translation, `0` for an untransformed element.
 */
export declare function translationOf(element: HTMLElement): number;
/**
 * Drags a sheet tab along the strip, reordering the tabs under the pointer as it goes.
 *
 * The controller is presentation only: it shuffles DOM nodes so the strip always shows the
 * result, and on release reports the index the tab landed on. Committing that to the workbook —
 * and repainting from it — belongs to the plugin.
 */
export declare class TabDrag {
    #private;
    /**
     * Binds the controller to a strip.
     *
     * @param {object} options The strip, the element that wears the dragging class, the event
     *   manager the document listeners register with, and an optional drag-start callback.
     * @param {Function} onCommit Called with the sheet id and the index it landed on.
     */
    constructor(options: {
        host: HTMLElement;
        dragRoot: HTMLElement;
        eventManager: EventManager;
        onDragStart?: () => void;
        timers?: LongPressTimers;
        onHoldRelease?: (id: number) => void;
    }, onCommit: (id: number, toIndex: number) => void);
    /**
     * Begins tracking a press on a tab. The gesture only becomes a drag once the pointer travels
     * past the threshold, so this is safe to call on every `pointerdown`.
     *
     * @param {PointerEvent} event The originating pointer event.
     * @param {HTMLElement} tab The tab element under the pointer.
     * @param {number} id The sheet id the tab represents.
     */
    start(event: PointerEvent, tab: HTMLElement, id: number): void;
    /**
     * Whether a primary-button press on a tab is held: from `start()` until the pointer is lifted
     * or the press is canceled, wherever that happens on the page.
     *
     * @returns {boolean} `true` while a press is tracked.
     */
    isPressing(): boolean;
    /**
     * Whether the press in progress is a finger or a pen on a tab. Such a press decides what it is by
     * how long it is held: a `contextmenu` the browser raises during it is not the menu's opener.
     *
     * @returns {boolean} `true` while a touch press is tracked.
     */
    isTouchPressing(): boolean;
    /**
     * The tab a press holds before it became a drag: a mouse press under the drag threshold, or a
     * touch press timing its hold or lifted. A repaint that keeps this tab where it was can leave
     * the press alone.
     *
     * @returns {HTMLElement | null} The pressed tab, or `null` with no press or mid-drag.
     */
    heldTab(): HTMLElement | null;
    /**
     * Whether a gesture has passed the threshold and is reordering the strip.
     *
     * @returns {boolean} `true` mid-drag.
     */
    isDragging(): boolean;
    /**
     * Stops any gesture in progress, restoring the original tab order, without detaching the
     * listeners. Safe to call whenever the host is about to be rebuilt out from under the
     * gesture — the listeners re-attach on the next `start()`.
     */
    abort(): void;
    /**
     * Stops any gesture in progress and detaches every listener.
     */
    destroy(): void;
}
