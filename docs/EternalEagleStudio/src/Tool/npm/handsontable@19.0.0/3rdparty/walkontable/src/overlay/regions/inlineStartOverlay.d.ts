import type { TableDeps } from '../../table/baseTable';
import InlineStartOverlayTable from '../../table/regions/inlineStartTable';
import { Overlay, type OverlayDeps } from './_base';
/**
 * @class InlineStartOverlay
 */
export declare class InlineStartOverlay extends Overlay {
    #private;
    /**
     */
    constructor(deps: OverlayDeps);
    /**
     * Factory method to create a subclass of `Table` that is relevant to this overlay.
     *
     * @see Table#constructor
     * @param {...*} args Parameters that will be forwarded to the `Table` constructor.
     * @returns {InlineStartOverlayTable}
     */
    createTable(deps: TableDeps): InlineStartOverlayTable;
    /**
     * Checks if overlay should be fully rendered.
     *
     * @returns {boolean}
     */
    shouldBeRendered(): boolean;
    /**
     * @returns {'inline'} This overlay follows the page sideways.
     */
    get railAxis(): 'inline';
    /**
     * Updates the left overlay position.
     *
     * @returns {boolean} Always `false` - this overlay's header-border classes shift no layout, so it
     * never reports a position change. See `InlineStartOverlay#adjustHeaderBordersPosition`.
     */
    resetFixedPosition(): boolean;
    /**
     * Sets the main overlay's horizontal scroll position.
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
     * Calculates total sum cells width. Walks the columns live instead of reading the column-width
     * prefix-sum cache: stretched widths (`stretchH`) are derived from the workspace width, which in
     * turn depends on this sum — the live read resolves that cycle fresh on every call, while a
     * cached read would freeze pre-stretch widths (nothing invalidates the cache when stretching
     * recomputes). Column counts stay far below row counts, so this walk is not a scroll hotspot.
     *
     * @param {number} from Column index which calculates started from.
     * @param {number} to Column index where calculation is finished.
     * @returns {number} Width sum.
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
     * Adjust overlay root childs size.
     */
    adjustRootChildrenSize(): void;
    /**
     * Adjust the overlay dimensions and position.
     */
    applyToDOM(): void;
    /**
     * Synchronize calculated top position to an element.
     */
    syncOverlayOffset(): void;
    /**
     * Scrolls horizontally to a column at the left edge of the viewport.
     *
     * @param {number} sourceCol  Column index which you want to scroll to.
     * @param {boolean} [beyondRendered]  If `true`, scrolls according to the right
     *                                    edge (left edge is by default).
     * @returns {boolean}
     */
    scrollTo(sourceCol: number, beyondRendered: boolean): boolean;
    /**
     * Gets the distance between the page's inline-start edge and the table's: the table's left edge in LTR, and
     * its right edge, measured from the page's right edge, in RTL. The RTL value is the page margin on the right
     * and does not depend on how far the page is scrolled. It is `0` while the holder, not the window, scrolls
     * the columns: the page offset is not part of the holder's scroll position.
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
     * Gets the main overlay's horizontal overlay offset.
     *
     * @returns {number} Main table's horizontal overlay offset.
     */
    getOverlayOffset(): number;
    /**
     * The part of the overlay offset that the layout does not already carry. While the holder scrolls the columns
     * (the reverse split), the clone sits in the holder's own box and nothing moves it, so there is nothing to add,
     * whereas {@link InlineStartOverlay#getOverlayOffset} stays the raw holder scroll position.
     *
     * @returns {number}
     */
    getOverlayTransformOffset(): number;
    /**
     * Stamps the `innerBorderInlineStart` / `innerBorderLeft` / `emptyRows` classes on the master.
     *
     * Always reports `false`: the row header carries its inline-end border at every scroll position
     * and no cell behind it carries an inline-start border (#6673), so none of these classes moves the
     * layout by a pixel and no stylesheet reads them. They are stamped for backward compatibility
     * only. Reporting a position change made every scroll crossing horizontal offset 0 run
     * `refreshAll()` - a nested `wot.draw(true)` over the master and every clone - to reconcile a
     * 1px shift that cannot happen.
     *
     * @param {number} position Header X position if trimming container is window or scroll top if not.
     * @returns {boolean} Always `false`.
     */
    adjustHeaderBordersPosition(position: number): boolean;
}
