export interface FrozenAreaFitOptions {
    /**
     * The size of the viewport on the measured axis (width for columns, height for rows).
     */
    viewportSize: number;
    /**
     * The sizes of the tracks, in the order they would be frozen from the edge being measured.
     */
    trackSizes: ArrayLike<number>;
    /**
     * The size of the band frozen on the opposite edge, which is not available to this one.
     */
    oppositeBandSize: number;
    /**
     * The size that must stay scrollable. The frozen band never grows into it.
     */
    minScrollableSize: number;
}
/**
 * Resolves how many tracks can be frozen on one edge and still leave a scrollable strip.
 *
 * The frozen band is drawn at its full size, so a band as large as the viewport leaves the rest of the grid
 * unreachable. The opposite band has priority (the caller passes its size), and `minScrollableSize` is
 * always kept free for scrolling.
 *
 * @param {FrozenAreaFitOptions} options The measured sizes.
 * @returns {number} A non-negative integer, never larger than the number of tracks.
 */
export declare function getMaxFittingFrozenCount(options: FrozenAreaFitOptions): number;
/**
 * Checks whether a whole band fits: the tracks, added up, leave the opposite band and the scrollable strip their
 * room. Unlike `getMaxFittingFrozenCount()`, it keeps a hidden track at the inner edge of the band, because it
 * answers for the band as requested and does not look for the count to cut it down to.
 *
 * @param {FrozenAreaFitOptions} options The measured sizes.
 * @returns {boolean}
 */
export declare function fitsFrozenBand(options: FrozenAreaFitOptions): boolean;
/**
 * The size that must stay scrollable next to a frozen band, in pixels.
 */
export declare const MIN_SCROLLABLE_SIZE = 40;
export interface ResolveFrozenCountsOptions {
    /**
     * The size of the viewport on the measured axis (width for columns, height for rows).
     */
    viewportSize: number;
    /**
     * The count requested for the leading edge (start columns or top rows). It has priority.
     */
    requestedLeading: number;
    /**
     * The count requested for the trailing edge (end columns or bottom rows).
     */
    requestedTrailing: number;
    /**
     * The number of tracks on the axis.
     */
    total: number;
    /**
     * Returns the size of the track at a visual index. A hidden track has size 0.
     */
    getTrackSize: (visualIndex: number) => number;
    /**
     * The size that must stay scrollable.
     */
    minScrollableSize: number;
}
/**
 * Resolves how many tracks each frozen band may take so both fit the viewport and leave a scrollable strip.
 *
 * The leading band (start columns or top rows) has priority. The trailing band gets what the leading one leaves,
 * and never more than the tracks that remain after the leading band as configured. Counts are visual and include hidden tracks, which take
 * no room.
 *
 * @param {ResolveFrozenCountsOptions} options The measured sizes and the requested counts.
 * @returns {{ leading: number, trailing: number }} The counts that fit.
 */
export declare function resolveFittingFrozenCounts(options: ResolveFrozenCountsOptions): {
    leading: number;
    trailing: number;
};
