import type { TableDeps } from '../../table/baseTable';
import BottomInlineEndCornerOverlayTable from '../../table/regions/bottomInlineEndCornerTable';
import { Overlay, type OverlayDeps } from './_base';
import type { BottomOverlay } from './bottomOverlay';
import type { InlineEndOverlay } from './inlineEndOverlay';
/**
 * The corner where the frozen bottom rows and the frozen end columns meet. The counterpart of
 * `BottomInlineStartCornerOverlay`.
 *
 * @class BottomInlineEndCornerOverlay
 */
export declare class BottomInlineEndCornerOverlay extends Overlay {
    #private;
    /**
     * @type {BottomOverlay}
     */
    bottomOverlay: BottomOverlay;
    /**
     * @type {InlineEndOverlay}
     */
    inlineEndOverlay: InlineEndOverlay;
    /**
     * @param {BottomOverlay} bottomOverlay The instance of the Bottom overlay.
     * @param {InlineEndOverlay} inlineEndOverlay The instance of the InlineEnd overlay.
     */
    constructor(deps: OverlayDeps, bottomOverlay: BottomOverlay, inlineEndOverlay: InlineEndOverlay);
    /**
     * Factory method to create a subclass of `Table` that is relevant to this overlay.
     *
     * @see Table#constructor
     * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
     * @returns {BottomInlineEndCornerOverlayTable}
     */
    createTable(deps: TableDeps): BottomInlineEndCornerOverlayTable;
    /**
     * Checks if overlay should be fully rendered.
     *
     * @returns {boolean}
     */
    shouldBeRendered(): boolean;
    /**
     * Updates the corner overlay position. An idle corner does no geometry reads: nothing pins it, and
     * `Overlay#reset()` already took it out of its rail.
     *
     * @returns {boolean}
     */
    resetFixedPosition(): boolean;
    /**
     * Sets the scroll position (no-op for corner overlay).
     * @param {number} _pos The scroll position (unused).
     * @returns {boolean} Always returns false.
     */
    setScrollPosition(_pos: number): boolean;
    /**
     * Gets the scroll position (no-op for corner overlay).
     * @returns {number} Always returns 0.
     */
    getScrollPosition(): number;
    /**
     * Gets the table parent offset (no-op for corner overlay).
     * @returns {number} Always returns 0.
     */
    getTableParentOffset(): number;
    /**
     * Gets the overlay offset (no-op for corner overlay).
     * @returns {number} Always returns 0.
     */
    getOverlayOffset(): number;
    /**
     * Handles scroll events (no-op for corner overlay).
     */
    onScroll(): void;
    /**
     * Sums the size of cells between two indexes (no-op for corner overlay).
     * @param {number} _from The starting cell index (unused).
     * @param {number} _to The ending cell index (unused).
     * @returns {number} Always returns 0.
     */
    sumCellSizes(_from: number, _to: number): number;
    /**
     * Adjusts the size of overlay elements (intentionally empty).
     */
    adjustElementsSize(): void;
    /**
     * Applies changes to the DOM (intentionally empty).
     */
    applyToDOM(): void;
    /**
     * Scrolls to a specified cell index (no-op for corner overlay).
     * @param {number} _sourceIndex The source row or column index (unused).
     * @param {boolean} _snapToEdge Whether to snap to the edge (unused).
     * @returns {boolean} Always returns false.
     */
    scrollTo(_sourceIndex: number, _snapToEdge: boolean): boolean;
    /**
     * Places the corner at the holder's bottom and inline-end edges when an element scrolls both axes.
     */
    repositionOverlay(): void;
}
