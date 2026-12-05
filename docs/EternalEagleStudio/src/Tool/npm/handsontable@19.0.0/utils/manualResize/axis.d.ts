import type { HotInstance } from '../../core/types';
import type { default as CellCoords } from '../../3rdparty/walkontable/src/cell/coords';
import type { IndexMapper } from '../../translations';
/**
 * The direction a resize drag moves the header edge in. A row is resized vertically, a column
 * horizontally.
 */
export type ResizeOrientation = 'vertical' | 'horizontal';
/**
 * A header's position relative to the overlay that renders it, as `getRelativeCellPosition()`
 * reports it.
 */
export type HeaderPosition = {
    top: number;
    start: number;
};
/**
 * Everything the shared resize gesture needs to know about one axis.
 *
 * Only `orientation` decides the geometry – which CSS property moves, which one stays, what is
 * measured, and which pointer coordinate is read. The remaining entries hold the parts that are
 * genuinely different between the two plugins rather than mirrored.
 */
export interface ResizeAxis {
    /**
     * The direction the header edge is dragged in.
     */
    orientation: ResizeOrientation;
    /**
     * The CSS class of the resize handle element.
     */
    handleClassName: string;
    /**
     * The CSS class of the resize guide element.
     */
    guideClassName: string;
    /**
     * The hook fired before a size is applied.
     */
    beforeResizeHook: 'beforeRowResize' | 'beforeColumnResize';
    /**
     * The hook fired after a size is applied.
     */
    afterResizeHook: 'afterRowResize' | 'afterColumnResize';
    /**
     * The name of the undo step a resize is recorded as.
     */
    operationName: 'resize_row' | 'resize_column';
    /**
     * The source the undo step of a resize carries.
     */
    operationSource: string;
    /**
     * Returns the index mapper of this axis.
     */
    getIndexMapper(hot: HotInstance): IndexMapper;
    /**
     * Returns this axis' index from a coordinate.
     */
    getCoordsIndex(coords: CellCoords): number | null;
    /**
     * Checks whether the current selection was made through this axis' headers.
     */
    isSelectedByHeader(hot: HotInstance): boolean;
    /**
     * Checks whether an element sits inside a header that belongs to this axis.
     */
    isHeaderElement(hot: HotInstance, element: HTMLElement): boolean;
    /**
     * Checks whether a header may show the resize handle at all.
     */
    canResizeHeader(header: HTMLElement): boolean;
    /**
     * Resolves the header's position against the overlay that renders it.
     */
    getHeaderPosition(hot: HotInstance, header: HTMLElement, coords: CellCoords): HeaderPosition | undefined;
    /**
     * Checks whether a header is anchored to the inline-end edge of the grid, as the frozen end columns are.
     * Such a header keeps its inline-end edge when it is resized, so the gesture puts the handle on its
     * inline-start edge. Optional: an axis without anchored headers leaves it out.
     */
    isAnchoredAtInlineEnd?(hot: HotInstance, header: HTMLElement): boolean;
    /**
     * Returns how many pixels the header renders wider than its track, over the freeze line of the end band: the
     * band's first header reaches over the border of the column before it. `0` for every other header. Optional:
     * an axis without an end band leaves it out.
     */
    getFreezeLineOverlap?(hot: HotInstance, header: HTMLElement): number;
    /**
     * Returns how many pixels the edge before the end band sits before the inline-end edge of the header that
     * ends there: the band's first column covers that header's border, so the line a user sees is the band's.
     * Optional, like {@link ResizeAxis#getFreezeLineOverlap}.
     */
    getEndBandEdgeShift?(hot: HotInstance): number;
    /**
     * Returns the size reported to the resize hooks.
     */
    getHookSize(hot: HotInstance, index: number, newSize: number | null): number | null;
}
/**
 * The row axis, used by the `ManualRowResize` plugin.
 */
export declare const ROW_RESIZE_AXIS: ResizeAxis;
/**
 * The column axis, used by the `ManualColumnResize` plugin.
 */
export declare const COLUMN_RESIZE_AXIS: ResizeAxis;
