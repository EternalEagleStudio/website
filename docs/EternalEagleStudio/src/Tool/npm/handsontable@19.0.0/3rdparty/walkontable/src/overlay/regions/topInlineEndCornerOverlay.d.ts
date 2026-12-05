import type { TableDeps } from '../../table/baseTable';
import TopInlineEndCornerOverlayTable from '../../table/regions/topInlineEndCornerTable';
import { Overlay, type OverlayDeps } from './_base';
import type { InlineEndOverlay } from './inlineEndOverlay';
/**
 * The corner where the frozen top rows and the frozen end columns meet. The counterpart of
 * `TopInlineStartCornerOverlay`.
 *
 * @class TopInlineEndCornerOverlay
 */
export declare class TopInlineEndCornerOverlay extends Overlay {
    #private;
    /**
     * The instance of the Top overlay.
     *
     * @type {TopOverlay}
     */
    topOverlay: Overlay;
    /**
     * The instance of the InlineEnd overlay.
     *
     * @type {InlineEndOverlay}
     */
    inlineEndOverlay: InlineEndOverlay;
    /**
     * @param {TopOverlay} topOverlay The instance of the Top overlay.
     * @param {InlineEndOverlay} inlineEndOverlay The instance of the InlineEnd overlay.
     */
    constructor(deps: OverlayDeps, topOverlay: Overlay, inlineEndOverlay: InlineEndOverlay);
    /**
     * Factory method to create a subclass of `Table` that is relevant to this overlay.
     *
     * @see Table#constructor
     * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
     * @returns {TopInlineEndCornerOverlayTable}
     */
    createTable(deps: TableDeps): TopInlineEndCornerOverlayTable;
    /**
     * Checks if overlay should be fully rendered.
     *
     * @returns {boolean}
     */
    shouldBeRendered(): boolean;
    /**
     * Prevents scroll position changes for this overlay.
     * @param {number} _pos The scroll position to set (ignored).
     * @returns {boolean} Always returns false.
     */
    setScrollPosition(_pos: number): boolean;
    /**
     * Gets the scroll position for this overlay.
     * @returns {number} Always returns 0.
     */
    getScrollPosition(): number;
    /**
     * Gets the parent table offset for this overlay.
     * @returns {number} Always returns 0.
     */
    getTableParentOffset(): number;
    /**
     * Gets the overlay offset for this corner overlay.
     * @returns {number} Always returns 0.
     */
    getOverlayOffset(): number;
    /**
     * Handles scroll events (intentionally empty for corner overlay).
     */
    onScroll(): void;
    /**
     * Sums cell sizes within a range.
     * @param {number} _from The starting cell index (ignored).
     * @param {number} _to The ending cell index (ignored).
     * @returns {number} Always returns 0.
     */
    sumCellSizes(_from: number, _to: number): number;
    /**
     * Adjusts overlay element sizes (intentionally empty for corner overlay).
     */
    adjustElementsSize(): void;
    /**
     * Applies changes to the DOM (intentionally empty for corner overlay).
     */
    applyToDOM(): void;
    /**
     * Scrolls the overlay to a specified position.
     * @param {number} _sourceIndex The source index to scroll to (ignored).
     * @param {boolean} _snapToEdge Whether to snap to edge (ignored).
     * @returns {boolean} Always returns false.
     */
    scrollTo(_sourceIndex: number, _snapToEdge: boolean): boolean;
    /**
     * Updates the corner overlay position. An idle corner does no geometry reads: nothing pins it, and
     * `Overlay#reset()` already took it out of its rail.
     *
     * @returns {boolean}
     */
    resetFixedPosition(): boolean;
}
