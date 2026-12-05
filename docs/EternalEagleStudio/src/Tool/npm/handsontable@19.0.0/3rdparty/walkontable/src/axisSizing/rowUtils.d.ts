import type { TableDeps } from '../table/baseTable';
/**
 * Row utils class contains all necessary information about sizes of the rows.
 *
 * @class {RowUtils}
 */
export default class RowUtils {
    #private;
    /**
     * @type {Settings}
     */
    wtSettings: import("../settings").default;
    /**
     * Read-only access to the dependencies, for the renderer, which reads `rowUtils.deps` externally
     * and so cannot reach the private `#deps`.
     *
     * @returns {TableDeps}
     */
    get deps(): TableDeps;
    /**
     * @param {TableDeps} deps The table module dependencies.
     */
    constructor(deps: TableDeps);
    /**
     * Whether ANY row of this table could be exact. `false` when the mode cannot vary per row and is
     * the floor — which is every grid that never sets the mode — so a caller looping over rows can
     * skip the per-row `isExact` probe entirely. Reading it once per draw instead of once per row is
     * what keeps a default grid paying nothing for the mode.
     *
     * @returns {boolean}
     */
    mayHaveExactRows(): boolean;
    /**
     * Whether one row renders at exactly its provided height, with taller content clipped.
     *
     * @param {number} sourceIndex Row source index.
     * @returns {boolean}
     */
    isExact(sourceIndex: number): boolean;
    /**
     * Returns row height based on passed source index.
     *
     * @param {number} sourceIndex Row source index.
     * @returns {number}
     */
    getHeight(sourceIndex: number): number | undefined;
    /**
     * Returns the height of a row that has no height of its own. The host's answer can be `null` before the
     * theme's styles resolve.
     *
     * @returns {number|null}
     */
    getDefaultHeight(): number | null;
    /**
     * Returns row height based on passed source index for the specified overlay type.
     *
     * @param {number} sourceIndex Row source index.
     * @param {'inline_start'|'inline_end'|'top'|'top_inline_start_corner'|'top_inline_end_corner'|'bottom'|'bottom_inline_start_corner'|'bottom_inline_end_corner'|'master'} overlayName The overlay name.
     * @param {boolean} [isExact] Whether the row is exact (see `isExact`). A caller that already
     *   resolved it for the row passes it in, so the row-height funnel is not run a second time.
     * @returns {number}
     */
    getHeightByOverlayName(sourceIndex: number, overlayName: string, isExact?: boolean): number | undefined;
}
