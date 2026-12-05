import type { RowIdKey } from '../../utils/rowId';
import type { HotInstance } from '../types';
/**
 * The value of the `rowId` option: a row key, `true` for generated ids, or `false`/`undefined` for no row ids.
 */
export type RowIdSetting = RowIdKey | boolean | undefined | null;
/**
 * The name of the row index map that holds the generated ids.
 */
export declare const GENERATED_ROW_IDS_MAP_NAME = "rowId";
/**
 * Gives every row an id that stays with the record across sorting, filtering, moving, trimming, inserting,
 * removing, and undo/redo, and finds a row by its id.
 *
 * The id comes from the row data through a row key (the `rowId` option, or `dataProvider.rowId`, which wins), or
 * from a counter (`rowId: true`). Generated ids live in a row index map, so the index mapper keeps them with
 * their physical rows on inserts and removals, and UndoRedo's index map snapshot puts them back. The map is
 * registered only while `rowId: true` is set: registered for every grid, it would cost every grid a
 * full-length map and every structural undo step a copy of it.
 */
export declare class RowIdentity {
    #private;
    /**
     * Follows the settings, which decide how rows get their ids.
     */
    constructor(hot: HotInstance, readSourceRow: (physicalRow: number) => unknown);
    /**
     * Returns the id of a physical row.
     *
     * @param {number} physicalRow The physical row index.
     * @returns {*} The id, or `null` when the row has none.
     */
    getRowIdAtPhysicalRow(physicalRow: number): unknown;
    /**
     * Returns the id a row KEY reads from a physical row: the `rowId` option or `dataProvider.rowId` set to a
     * property path or a function. Generated ids (`rowId: true`) are not returned, and a key function that throws
     * reads as no id.
     *
     * @param {number} physicalRow The physical row index.
     * @returns {*} The id, or `null` when no key is configured or the row has none.
     */
    getKeyedRowIdAtPhysicalRow(physicalRow: number): unknown;
    /**
     * Returns the ids of several physical rows, reading the settings once.
     *
     * @param {Array<number|null>} physicalRows The physical row indexes (`null` for a row that does not exist).
     * @returns {Array} The ids, with `null` for a row that does not exist or has no id.
     */
    getRowIdsAtPhysicalRows(physicalRows: Array<number | null>): unknown[];
    /**
     * Returns the physical row that holds an id.
     *
     * @param {*} id The row id.
     * @returns {number|null} The physical row index, or `null` when no row holds the id.
     */
    getPhysicalRowById(id: unknown): number | null;
}
