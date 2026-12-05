import type { HotInstance } from '../types';
import type { default as CellCoords } from '../../3rdparty/walkontable/src/cell/coords';
/**
 * Scrolls the browser's viewport to the specified element.
 *
 * @param {HTMLElement} element The element to scroll.
 */
export declare function scrollWindowToCell(element: HTMLElement | null): void;
/**
 * The `scrollViewportTo()` options a scroll strategy passes.
 */
type ScrollTarget = Parameters<HotInstance['scrollViewportTo']>[0];
/**
 * Scrolls the viewport to the target and then, once that scroll is drawn, the browser window to the element
 * `getWindowTarget` returns (the selected cell or header).
 *
 * `scrollViewportTo()` runs that second step on the next `afterScroll`, which the holder's `scroll` event fires
 * a frame later, not the synchronous render. When the viewport moves again in between - an application that
 * selects a cell and scrolls the grid in the same task, or a command such as Shift+PageDown that scrolls
 * again after `setRangeEnd()` - the `afterScroll` belongs to the later scroll. `scrollIntoView()` then pulled
 * the grid back to the selected cell: directly, or through a frozen overlay's holder that
 * `NativeScrollInput#onCloneScroll` replays onto the master. So in that case the window still scrolls to the
 * element, but every scroll offset inside the grid's container is put back afterwards. When the viewport did
 * not move, `scrollIntoView()` runs untouched: its adjustment of the grid's own holder finishes revealing a
 * clicked merged cell and a partly shown cell of a nested list.
 *
 * @param {Core} hot The Handsontable instance.
 * @param {object} target The `scrollViewportTo()` options.
 * @param {Function} [getWindowTarget] Returns the element to scroll the window to, read after the scroll.
 */
export declare function scrollViewportThenWindow(hot: HotInstance, target: ScrollTarget, getWindowTarget?: () => HTMLElement | null): void;
/**
 * Creates a scroll target calculator that calculates the target row and column best viewport
 * scroll position based on the current selection.
 *
 * @param {Core} hotInstance The Handsontable instance.
 * @returns {{ getComputedColumnTarget: Function, getComputedRowTarget: Function }}
 */
export declare function createScrollTargetCalculator(hotInstance: HotInstance): {
    /**
     * Calculates the target column for scrolling.
     *
     * @param {CellCoords} lastSelectionCoords The last selection coordinates.
     * @returns {number}
     */
    getComputedColumnTarget(lastSelectionCoords: CellCoords): number;
    /**
     * Calculates the target row for scrolling.
     *
     * @param {CellCoords} lastSelectionCoords The last selection coordinates.
     * @returns {number}
     */
    getComputedRowTarget(lastSelectionCoords: CellCoords): number;
};
export {};
