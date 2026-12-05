import type { HotInstance } from './types';
/**
 * Keeps the `colWidths` array on the columns it was declared for.
 *
 * The array is read through a physical column index map, registered only while `colWidths` is an array. The map
 * holds, for every physical column, the index of the array entry the column was declared at, or `null` for a
 * column inserted between others after the declaration. The index mapper keeps the map aligned when columns are
 * inserted or removed, and UndoRedo puts it back with the other index maps, so a width stays with its column.
 *
 * The array itself is never changed: `getSettings()` keeps returning the value the user passed, so
 * `updateSettings()` re-declares it and the framework wrappers, which compare their props with that value, see
 * no difference after a column change. An entry the user changes in place still applies to its column.
 */
export declare class ColumnSizeSettings {
    #private;
    /**
     * Follows the settings, which decide whether the map is needed, and the data loads.
     *
     * @param {HotInstance} hot The Handsontable instance.
     */
    constructor(hot: HotInstance);
    /**
     * Returns the index of the array entry a physical column was declared at.
     *
     * @param {number} physicalColumn The physical column index.
     * @param {Array} array The `colWidths` array being read.
     * @returns {number|null} The entry index, or `null` when the column has no entry. For any other array than
     * the one the origin map was built for, the physical index is returned unchanged: one `updateSettings()`
     * call that carries `data` and a new `colWidths` array holds the new array in the settings before the map
     * follows it.
     */
    getDeclaredIndex(physicalColumn: number, array: unknown[]): number | null;
}
