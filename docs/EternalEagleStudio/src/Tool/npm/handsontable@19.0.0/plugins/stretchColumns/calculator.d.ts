import type { HotInstance } from '../../core/types';
/**
 * The class responsible for calculating the column widths based on the specified column stretching strategy.
 *
 * @private
 * @class StretchCalculator
 */
export declare class StretchCalculator {
    #private;
    /**
     * Initializes the stretch columns calculator with the Handsontable instance and registers the stretch widths index map.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Sets the active stretch strategy.
     *
     * @param {'all' | 'last' | 'none'} strategyName The stretch strategy to use.
     */
    useStrategy(strategyName: unknown): void;
    /**
     * Recalculates the column widths.
     *
     * The result is written to the widths map with a single `setValues()` call, and only when it
     * differs from what the map already holds. Two consumers depend on that shape. The `change`
     * hook of the map is what a caller of `observeMapChange` sees, so one write means one
     * notification per real change and none in steady state. And the engine's column-width
     * prefix-sum cache (`Viewport#columnWidthCache`) is keyed on the item COUNT only — a stretched
     * width that moves keeps the count, so the cache has to be dropped explicitly, the way
     * `ManualColumnResize` and `AutoColumnSize` drop it when their maps change. Left in place, the
     * cache fed the layout snapshot the PREVIOUS total, the solver predicted scrollbars for a grid
     * that had none, and the top overlay clipped the last header by the scrollbar width (DEV-2902).
     */
    refreshStretching(): void;
    /**
     * Gets the calculated column width.
     *
     * @param {number} columnVisualIndex Column visual index.
     * @returns {number | null}
     */
    getStretchedWidth(columnVisualIndex: number): unknown;
}
