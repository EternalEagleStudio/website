import type { TableDeps } from '../../table/baseTable';
import InlineEndOverlayTable from '../../table/regions/inlineEndTable';
import { Overlay, type OverlayDeps } from './_base';
/**
 * The overlay that keeps the LAST columns of the grid (`fixedColumnsEnd`) at the inline-end edge
 * (the right edge in LTR, the left edge in RTL). The counterpart of `InlineStartOverlay`.
 *
 * Its clone is positioned the way the bottom overlay's clone is on the block axis, not the way the
 * inline-start one is:
 * - with an element scrolling the columns, the clone is an absolutely positioned box with an
 *   inline-end inset (`repositionOverlay`), lifted off the holder's vertical scrollbar and, when the
 *   columns do not fill the holder, moved in to rest against the last column;
 * - with the window scrolling the columns, the clone is held by `position: sticky` inside a rail
 *   (`overlay/overlayRail.ts`), anchored to the rail's inline END, so the browser pins it to the
 *   viewport's inline-end edge on the scroll's own frame.
 *
 * It owns no horizontal scroll state: the inline-start overlay is the owner of the horizontal axis and the
 * scroll methods here read the same element. Row headers are rendered by the inline-start clone only.
 *
 * @class InlineEndOverlay
 */
export declare class InlineEndOverlay extends Overlay {
    #private;
    /**
     */
    constructor(deps: OverlayDeps);
    /**
     * Factory method to create a subclass of `Table` that is relevant to this overlay.
     *
     * @see Table#constructor
     * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
     * @returns {InlineEndOverlayTable}
     */
    createTable(deps: TableDeps): InlineEndOverlayTable;
    /**
     * Checks if overlay should be fully rendered.
     *
     * @returns {boolean}
     */
    shouldBeRendered(): boolean;
    /**
     * Updates the rendering state. When the overlay wakes up (`fixedColumnsEnd` went from 0 to positive),
     * it re-reads the element that scrolls the columns first: while idle, `ScrollSync` skips it, so the
     * element it holds may be one the horizontal axis owner (the inline-start overlay) has since left.
     *
     * @param {'before' | 'after'} drawPhase The phase of the rendering process.
     */
    updateStateOfRendering(drawPhase: 'before' | 'after'): void;
    /**
     * @returns {'inline'} This overlay follows the page sideways.
     */
    get railAxis(): 'inline';
    /**
     * Updates the overlay position.
     *
     * @returns {boolean} Always `false` - the overlay shifts no layout, so there is nothing to reconcile.
     */
    resetFixedPosition(): boolean;
    /**
     * How far the clone's inline-end edge sits inside the holder's inline-end edge, for a grid whose
     * columns an element scrolls (the inline-end counterpart of the bottom inset in
     * `BottomOverlay#repositionOverlay`). The end corners are placed with the same number.
     *
     * @returns {number}
     */
    getInlineEndInset(): number;
    /**
     * Places the clone at the inline-end edge of an element-scrolled grid.
     */
    repositionOverlay(): void;
    /**
     * Sets the main overlay's horizontal scroll position. The inline-start overlay owns the axis; this
     * overlay reads the same scrollable element.
     *
     * @param {number} pos The scroll position.
     * @returns {boolean}
     */
    setScrollPosition(pos: number): boolean;
    /**
     * Handles scroll events (intentionally empty: the inline-start overlay fires the scroll hooks).
     */
    onScroll(): void;
    /**
     * Calculates total sum cells width. Walks the columns live, for the reason spelled out in
     * `InlineStartOverlay#sumCellSizes`.
     *
     * @param {number} from Column index which calculates started from.
     * @param {number} to Column index where calculation is finished.
     * @returns {number} Width sum.
     */
    sumCellSizes(from: number, to: number): number;
    /**
     * The width of the end band, in pixels. Zero when the band is empty.
     *
     * @returns {number}
     */
    getBandWidth(): number;
    /**
     * Adjust overlay root element, children and master table element sizes (width, height).
     */
    adjustElementsSize(): void;
    /**
     * The inline-end clearance strip this overlay last computed, in pixels (0 when none applies). The
     * end corners are drawn over this overlay's edge and read the value from here instead of recomputing it.
     *
     * @returns {number}
     */
    getInlineEndClearance(): number;
    /**
     * The bottom clearance strip this overlay last computed, in pixels (0 when none applies).
     *
     * @returns {number}
     */
    getBottomClearance(): number;
    /**
     * How many pixels the band's first column reaches over the freeze line, toward the inline start
     * (`getFreezeLineOverlap()` in `settings/fixedColumnsEnd.ts`). A header of that column renders this much wider
     * than its column width.
     *
     * @returns {number}
     */
    getFreezeLineOverlap(): number;
    /**
     * Whether the row header draws the freeze line at the clone's inline-start edge, so the clone must not
     * add its own border (a 2px line against the 1px of the start side). That holds only when the end band
     * covers every column and the grid has row headers. With a column before the band, the clone's first
     * column reaches over that column's inline-end border (`TableRenderer#getFreezeLineOverlap`) and draws
     * the line itself, on the same pixel in every scroll state. With nothing before the band, the clone's
     * border is the grid's outer frame line.
     *
     * @returns {boolean}
     */
    isFreezeLineShared(): boolean;
    /**
     * Adjust overlay root element size (width and height).
     */
    adjustRootElementSize(): void;
    /**
     * Adjust overlay root childs size.
     */
    adjustRootChildrenSize(): void;
    /**
     * Adjust the overlay dimensions and position. The master spreader belongs to the other overlays; this
     * one only places its own clone's rows.
     */
    applyToDOM(): void;
    /**
     * Synchronize the calculated top position to the clone's spreader.
     */
    syncOverlayOffset(): void;
    /**
     * The end columns never scroll horizontally, so there is nothing to scroll to. The inline-start overlay
     * scrolls the master.
     *
     * @param {number} _sourceCol Column index.
     * @param {boolean} _beyondRendered Unused.
     * @returns {boolean} Always `false`.
     */
    scrollTo(_sourceCol: number, _beyondRendered: boolean): boolean;
    /**
     * Gets the distance between the page's inline-start edge and the table's - the same answer as the
     * inline-start overlay's, which owns the axis: a left offset in LTR, the right-hand page margin in RTL.
     *
     * @returns {number}
     */
    getTableParentOffset(): number;
    /**
     * Gets the main overlay's horizontal scroll position.
     *
     * @returns {number} Main table's horizontal scroll position.
     */
    getScrollPosition(): number;
    /**
     * How far the window-pinned clone sits inward of its natural resting place at the end of the table,
     * in pixels (0 while the window is scrolled to the end of the table, or when an element scrolls the
     * columns). The inline-end counterpart of `BottomOverlay#getOverlayOffset`.
     *
     * @returns {number}
     */
    getOverlayOffset(): number;
}
