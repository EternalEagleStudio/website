import type { TableDeps } from '../../table/baseTable';
import BottomOverlayTable from '../../table/regions/bottomTable';
import { Overlay, type OverlayDeps } from './_base';
/**
 * @class BottomOverlay
 */
export declare class BottomOverlay extends Overlay {
    #private;
    /**
     * Cached value which holds the previous value of the `fixedRowsBottom` option.
     * It is used as a comparison value that can be used to detect changes in that value.
     *
     * @type {number}
     */
    cachedFixedRowsBottom: number;
    /**
     */
    constructor(deps: OverlayDeps);
    /**
     * Factory method to create a subclass of `Table` that is relevant to this overlay.
     *
     * @see Table#constructor
     * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
     * @returns {BottomOverlayTable}
     */
    createTable(deps: TableDeps): BottomOverlayTable;
    /**
     * Checks if overlay should be fully rendered.
     *
     * @returns {boolean}
     */
    shouldBeRendered(): boolean;
    /**
     * @returns {'block'} This overlay follows the page up and down.
     */
    get railAxis(): 'block';
    /**
     * Updates the top overlay position.
     *
     * Reports no position change, for the same reason `TopOverlay#resetFixedPosition` does not:
     * `innerBorderBottom` shifts no layout since DEV-2786, so the draw cycle has nothing to reconcile.
     *
     * @returns {boolean}
     */
    resetFixedPosition(): boolean;
    /**
     * How far the clone's bottom edge sits above the holder's bottom edge, for a grid whose rows an
     * element scrolls. The bottom-inline-end corner is placed with the same number.
     *
     * @returns {number}
     */
    getBottomInset(): number;
    /**
     * Updates the bottom overlay position.
     */
    repositionOverlay(): void;
    /**
     * Sets the main overlay's vertical scroll position.
     *
     * @param {number} pos The scroll position.
     * @returns {boolean}
     */
    setScrollPosition(pos: number): boolean;
    /**
     * Triggers onScroll hook callback.
     */
    onScroll(): void;
    /**
     * Calculates total sum cells height. Delegates to the viewport's row-height prefix-sum cache
     * (`Viewport#sumRowHeights`), so a call costs O(1) instead of walking every row in the
     * `[from, to)` range — `scrollTo` passes ranges that start at row 0, which made keyboard
     * navigation near the bottom of a large grid re-sum the whole dataset on every keypress.
     *
     * @param {number} from Row index which calculates started from.
     * @param {number} to Row index where calculation is finished.
     * @returns {number} Height sum.
     */
    sumCellSizes(from: number, to: number): number;
    /**
     * Adjust overlay root element, children and master table element sizes (width, height).
     */
    adjustElementsSize(): void;
    /**
     * The bottom clearance strip this overlay last computed, in pixels (0 when none applies). The
     * bottom-inline-start corner is drawn over this overlay's bottom edge and must clip exactly the
     * same strip - a corner that decides on its own can disagree by one gate and leave a notch where
     * the frozen columns stop and the frozen rows carry on (#10370) - so it reads the value from here
     * instead of recomputing it. The draw cycle positions this overlay before the corner.
     *
     * @returns {number}
     */
    getBottomClearance(): number;
    /**
     * Adjust overlay root element size (width and height).
     */
    adjustRootElementSize(): void;
    /**
     * Adjust overlay root childs size.
     */
    adjustRootChildrenSize(): void;
    /**
     * Adjust the overlay dimensions and position.
     */
    applyToDOM(): void;
    /**
     * Synchronize calculated left position to an element.
     */
    syncOverlayOffset(): void;
    /**
     * Scrolls vertically to a row.
     *
     * @param {number} sourceRow Row index which you want to scroll to.
     * @param {boolean} [bottomEdge=false] If `true`, scrolls according to the bottom edge (top edge is by default).
     */
    scrollTo(sourceRow: number, bottomEdge: boolean): boolean;
    /**
     * Gets table parent top position.
     *
     * @returns {number}
     */
    getTableParentOffset(): number;
    /**
     * Gets the main overlay's vertical scroll position.
     *
     * @returns {number} Main table's vertical scroll position.
     */
    getScrollPosition(): number;
    /**
     * Gets the main overlay's vertical overlay offset.
     *
     * @returns {number} Main table's vertical overlay offset.
     */
    getOverlayOffset(): number;
    /**
     * Stamps the `innerBorderBottom` class on the master's root element.
     *
     * Kept for backward compatibility only: no stylesheet has read it since DEV-2786 handed the seam
     * under the column header to the header's own `border-bottom` at every scroll position. See
     * `TopOverlay#adjustHeaderBordersPosition`.
     *
     * @param {number} position Header Y position if trimming container is window or scroll top if not.
     */
    adjustHeaderBordersPosition(position: number): void;
}
