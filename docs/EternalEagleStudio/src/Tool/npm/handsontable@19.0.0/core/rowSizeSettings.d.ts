import type { HotInstance } from './types';
/**
 * The options whose array form is followed by an origin map.
 */
export declare const ROW_SIZE_OPTIONS: readonly ["rowHeights", "minRowHeights"];
export type RowSizeOption = typeof ROW_SIZE_OPTIONS[number];
/**
 * Keeps the `rowHeights` and `minRowHeights` arrays on the rows they were declared for.
 *
 * Each array is read through a physical row index map (one per option, registered only while the option is an
 * array). The map holds, for every physical row, the index of the array entry the row was declared at, or `null`
 * for a row inserted between others after the declaration. The index mapper keeps the map aligned when rows are
 * inserted or removed, and UndoRedo puts it back with the other index maps, so a height stays with its row.
 *
 * The arrays themselves are never changed: `getSettings()` keeps returning the value the user passed, so
 * `updateSettings()` re-declares it and the framework wrappers, which compare their props with that value, see
 * no difference after a row change. An entry the user changes in place still applies to the row it belongs to.
 */
export declare class RowSizeSettings {
    #private;
    /**
     * Follows the settings, which decide whether a map is needed, and the index mapper's inserts.
     *
     * @param {HotInstance} hot The Handsontable instance.
     */
    constructor(hot: HotInstance);
    /**
     * Returns the index of the array entry a physical row was declared at.
     *
     * @param {string} option The option to read.
     * @param {number} physicalRow The physical row index.
     * @returns {number|null} The entry index, or `null` when the row has no entry (created after the declaration).
     * Without an origin map (the option is not an array) the physical index is returned unchanged.
     */
    getDeclaredIndex(option: RowSizeOption, physicalRow: number): number | null;
    /**
     * Moves the slots of the row a hand-built insert just created (the NestedRows plugin) to the physical index the
     * row really took. Such an insert hands the index mapper a position, not always the row's physical index (a
     * position inside the parent, or one past the last row for a child added to the last parent), so the maps take
     * the slots elsewhere. A row that ends the rows takes the next entries, any other row none.
     *
     * @param {number} physicalRow The physical index of the first created row.
     * @param {number} amount The number of created rows.
     */
    alignInsertedRows(physicalRow: number, amount: number): void;
    /**
     * Returns a copy of every origin map's values, for a caller that moves rows by rewriting the data rather than
     * through the index mapper (the NestedRows plugin), or `null` when no map is registered.
     *
     * @returns {Map<string, Array>|null}
     */
    readOrigins(): Map<RowSizeOption, unknown[]> | null;
    /**
     * Writes origin values back, as `readOrigins()` returned them after the caller rearranged them.
     *
     * @param {Map<string, Array>} origins The values, by option.
     */
    writeOrigins(origins: Map<RowSizeOption, unknown[]>): void;
}
