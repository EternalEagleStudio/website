import type { TableDeps } from '../../table/baseTable';
import TopOverlayTable from '../../table/regions/topTable';
import { Overlay, type OverlayDeps } from './_base';
import type { Selection } from '../../selection';
/**
 * @class TopOverlay
 */
export declare class TopOverlay extends Overlay {
    #private;
    /**
     * Cached value which holds the previous value of the `fixedRowsTop` option.
     * It is used as a comparison value that can be used to detect changes in this value.
     *
     * @type {number}
     */
    cachedFixedRowsTop: number;
    /**
     */
    constructor(deps: OverlayDeps);
    /**
     * Factory method to create a subclass of `Table` that is relevant to this overlay.
     *
     * @see Table#constructor
     * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
     * @returns {TopOverlayTable}
     */
    createTable(deps: TableDeps): TopOverlayTable;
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
     * Reports no position change. `innerBorderTop` is still stamped for backward compatibility, but it
     * shifts no layout since DEV-2786 — the column header carries its `border-bottom` at every scroll
     * position — so there is nothing for the draw cycle to reconcile. The #7256 loop guard went with
     * it: it suppressed the toggle when the table's bottom and the overlay's bottom coincided, because
     * the 1px shift moved the viewport, fired `scroll`, and re-entered the toggle on Chrome. A class
     * that moves nothing cannot start that loop.
     *
     * @returns {boolean}
     */
    resetFixedPosition(): boolean;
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
     * Adjust overlay root element size (width and height).
     */
    adjustRootElementSize(): void;
    /**
     * Tells whether the holder must reserve the selection corner's protruding half-height (#6937),
     * needed only when the selection's bottom-end corner falls within the frozen top rows this overlay
     * renders — otherwise the reserved strip leaves a leftover top border at the seam. On mobile the
     * handles always protrude so the range check suffices; on desktop the fill handle must also be
     * enabled (`cornerVisible` truthy), mirroring `Border#appear`.
     *
     * @private
     * @param {Selection|null} focusSelection The focus Selection instance (or `null` when none).
     * @returns {boolean}
     */
    shouldReserveSelectionCornerOffset(focusSelection: Selection | null): boolean;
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
     * @param {boolean} [bottomEdge] If `true`, scrolls according to the bottom edge (top edge is by default).
     * @returns {boolean}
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
     * Stamps the `emptyColumns` and `innerBorderTop` classes on the master's root element.
     *
     * `emptyColumns` is live — `_base.scss` reads it to give the row header the grid's own inline-end
     * frame when no column stands beside it. `innerBorderTop` is kept for backward compatibility only:
     * no stylesheet has read it since DEV-2786 handed the seam under the column header to the header's
     * own `border-bottom` at every scroll position. It is not a usable "has scrolled" signal either —
     * it only toggles on a grid that has column headers and no frozen top rows.
     *
     * @param {number} position Header Y position if trimming container is window or scroll top if not.
     */
    adjustHeaderBordersPosition(position: number): void;
}
