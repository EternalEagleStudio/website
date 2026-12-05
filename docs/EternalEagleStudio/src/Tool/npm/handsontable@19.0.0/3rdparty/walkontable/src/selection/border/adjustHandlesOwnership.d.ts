/**
 * The four handle edges, in the order the handles are positioned.
 */
export declare const ADJUST_HANDLE_EDGES: readonly ["top", "bottom", "start", "end"];
/**
 * One of the four handle edges.
 */
export type AdjustHandleEdge = typeof ADJUST_HANDLE_EDGES[number];
/**
 * The frozen-pane segment an index falls in on one axis: `start` for the `fixedRowsTop` /
 * `fixedColumnsStart` pane, `end` for the `fixedRowsBottom` / `fixedColumnsEnd` pane, `main` for the
 * scrollable part.
 */
export type AxisSegment = 'start' | 'main' | 'end';
/**
 * The master's visible tracks on one axis, as `[first, last]` renderable indexes. `partial` counts a
 * track the viewport shows any of, `full` only a track it shows whole. Both leave the frozen panes
 * out, and a range starting below 0 is empty.
 */
export interface AxisVisibleRange {
    partial: [number, number];
    full: [number, number];
}
/**
 * What the ownership rules know about one axis.
 */
export interface AdjustHandlesAxisLayout {
    total: number;
    main: [number, number];
    overlaySegment: AxisSegment;
    visible: AxisVisibleRange;
}
/**
 * What {@link ownsCornerCell} needs to know about the two axes: the segments, not the visible range.
 */
export interface CornerCellLayout {
    row: Pick<AdjustHandlesAxisLayout, 'main' | 'overlaySegment'>;
    column: Pick<AdjustHandlesAxisLayout, 'main' | 'overlaySegment'>;
}
/**
 * The per-axis layout.
 */
export interface AdjustHandlesLayout {
    row: AdjustHandlesAxisLayout;
    column: AdjustHandlesAxisLayout;
}
/**
 * Tells which segment an overlay renders on one axis. The `inline_start` and `inline_end` overlays and
 * their corners render the frozen start and end columns; the `top`/`bottom` overlays and their corners
 * render the frozen rows; everything else belongs to the scrollable part.
 *
 * Every clone type in `CLONE_TYPES` (`overlay/constants.ts`) must be listed here: a name this
 * function does not know falls through to `main` on both axes, and that overlay would then claim the
 * handles of the scrollable part.
 *
 * @param {string} overlayName The overlay (table) name.
 * @param {'row'|'column'} axis The axis to test.
 * @returns {AxisSegment}
 */
export declare function getOverlaySegment(overlayName: string, axis: 'row' | 'column'): AxisSegment;
/**
 * Tells which segment a renderable index falls in on one axis.
 *
 * @param {AdjustHandlesAxisLayout} axis The axis layout.
 * @param {number} index The renderable index.
 * @returns {AxisSegment}
 */
export declare function getAxisSegment(axis: Pick<AdjustHandlesAxisLayout, 'main'>, index: number): AxisSegment;
/**
 * Tells whether the overlay owns a cell: the cell lies in the overlay's segment on both axes. Each
 * mobile selection handle sits on one corner cell of the selection, and only the overlay owning that
 * cell draws it. The master renders the frozen panes' cells too, under the clones, and a handle it
 * drew there would hang out past the freeze line next to the clone's own (DEV-749). A header index
 * (below 0) counts as the first track.
 *
 * @param {CornerCellLayout} layout The per-axis segments: where the scrollable part starts and ends,
 * and which segment the overlay renders. No visible range is needed.
 * @param {number} row The renderable row of the cell.
 * @param {number} column The renderable column of the cell.
 * @returns {boolean}
 */
export declare function ownsCornerCell(layout: CornerCellLayout, row: number, column: number): boolean;
/**
 * Tells whether the start or end edge of a scrollable track is on screen. A track the viewport shows
 * only part of has one edge cut off: the first partially visible track loses its start edge (behind a
 * frozen pane or before the holder), the last one its end edge, unless the track is also fully visible.
 *
 * @param {AxisVisibleRange} visible The master's visible range on the axis.
 * @param {number} index The renderable index of the track.
 * @param {'start'|'end'} side Which edge of the track.
 * @returns {boolean}
 */
export declare function isTrackEdgeVisible(visible: AxisVisibleRange, index: number, side: 'start' | 'end'): boolean;
/**
 * Picks the segment the handles are centered in on one axis: the scrollable (`main`) part when the
 * viewport shows a whole track of the selection's scrollable part, otherwise the frozen pane the
 * selection reaches into. A sliver of a scrollable track does not count, or the handles would be
 * centered on it and land behind the frozen pane. The fallback also keeps the handles on screen when
 * the scrollable part is scrolled out of view.
 *
 * @param {AdjustHandlesAxisLayout} axis The axis layout.
 * @param {number} from The selection's first index on that axis.
 * @param {number} to The selection's last index on that axis.
 * @returns {AxisSegment}
 */
export declare function getCenterSegment(axis: AdjustHandlesAxisLayout, from: number, to: number): AxisSegment;
/**
 * Tells whether the overlay owns a selection edge on the edge's own axis: the edge lies in the
 * overlay's segment on that axis, and the overlay renders it unclamped. An edge clamped to the
 * rendered range lies inside the selection, not on it, so a slice ending on a freeze line does not
 * own the edge it ends on.
 *
 * @param {AdjustHandlesAxisLayout} axis The layout of the edge's own axis.
 * @param {number} index The raw renderable index of the edge's track.
 * @param {number} clampedIndex The same index clamped to the range the overlay renders.
 * @returns {boolean}
 */
export declare function ownsEdgeOnOwnAxis(axis: AdjustHandlesAxisLayout, index: number, clampedIndex: number): boolean;
/**
 * Tells which of the four handles the overlay described by `layout` draws:
 *
 * - The overlay's segment on the handle's own axis must contain the edge, and the overlay must
 * render that edge unclamped. An edge clamped to the rendered range lies inside the selection, not
 * on it. In the scrollable segment the edge must also be on screen, or its handle would sit behind a
 * frozen pane or outside the holder.
 * - The overlay's segment on the cross axis, where the handle is centered, must be the one
 * {@link getCenterSegment} picks.
 *
 * @param {AdjustHandlesLayout} layout The per-axis layout.
 * @param {number[]} corners The raw `[fromRow, fromColumn, toRow, toColumn]` renderable corners.
 * @param {number[]} clampedCorners The corners clamped to the range the overlay renders.
 * @returns {object} One flag per edge (`top`, `bottom`, `start`, `end`), `true` when the overlay
 * draws that edge's handle.
 */
export declare function getHandleOwnership(layout: AdjustHandlesLayout, corners: number[], clampedCorners: number[]): Record<AdjustHandleEdge, boolean>;
/**
 * Tells which of the four `moveCells` move bands the overlay described by `layout` draws. Only the
 * own-axis half of the handle rule applies ({@link ownsEdgeOnOwnAxis}):
 *
 * - A band spans its whole edge, so there is no center to pick on the cross axis. An edge that
 * crosses a freeze line is drawn by every overlay it passes through, each band covering that
 * overlay's slice.
 * - The edge does not have to be on screen. A band on an overscan track is clipped by the holder or
 * covered by a frozen pane, and a covered band cannot be grabbed.
 *
 * @param {AdjustHandlesLayout} layout The per-axis layout.
 * @param {number[]} corners The raw `[fromRow, fromColumn, toRow, toColumn]` renderable corners.
 * @param {number[]} clampedCorners The corners clamped to the range the overlay renders.
 * @returns {object} One flag per edge (`top`, `bottom`, `start`, `end`), `true` when the overlay
 * draws that edge's band.
 */
export declare function getMoveZoneOwnership(layout: AdjustHandlesLayout, corners: number[], clampedCorners: number[]): Record<AdjustHandleEdge, boolean>;
/**
 * Returns the part of a clamped selection span the handles are centered on: the span inside the
 * overlay's own segment and, in the scrollable segment, inside the master's fully visible tracks (or
 * its partially visible ones, when no whole track of the span is on screen).
 *
 * @param {AdjustHandlesAxisLayout} axis The axis layout.
 * @param {number} from The clamped first index.
 * @param {number} to The clamped last index.
 * @returns {number[]} The `[from, to]` span, empty (`from > to`) when nothing is left.
 */
export declare function getHandlesSpan(axis: AdjustHandlesAxisLayout, from: number, to: number): [number, number];
