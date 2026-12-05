import type { TrackedRecord } from './recordTracker';
import type { TrackedColumn } from './columnTracker';
/**
 * The coordinates a stored cell meta object carries, which a validator reads through `this`.
 */
export interface StampedMeta {
    /**
     * The physical row of the cell.
     */
    row?: number | null;
    /**
     * The visual row of the cell.
     */
    visualRow?: number | null;
    /**
     * The property of the cell.
     */
    prop?: unknown;
    /**
     * The physical column of the cell.
     */
    col?: number | null;
    /**
     * The visual column of the cell.
     */
    visualCol?: number | null;
}
/**
 * What the stamps need to keep the column coordinates of a meta object current.
 */
export interface StampedColumns {
    /**
     * Returns the column index mapper.
     */
    getIndexMapper(): StampedIndexMapper;
    /**
     * Returns the visual column of a physical column, or `null` for a trimmed one.
     */
    toVisualColumn(physicalColumn: number): number | null;
    /**
     * Returns the property of a column from its physical index.
     */
    toProp(physicalColumn: number): unknown;
}
/**
 * The part of the index mapper the stamps listen to.
 */
export interface StampedIndexMapper {
    addLocalHook(key: string, callback: Function): unknown;
    removeLocalHook(key: string, callback: Function): unknown;
}
/**
 * Keeps the row coordinates of stored cell meta objects current while a validator call waits on them.
 */
export interface WaitingMetaStamps<M extends StampedMeta = StampedMeta> {
    /**
     * Keeps the `row` and `visualRow` of a meta object on the rows a tracked record has, and, when a tracked column
     * is given, its `col`, `visualCol` and `prop` on the column that has, until the returned function is called.
     */
    add(record: TrackedRecord, meta: M, column?: TrackedColumn): () => void;
    /**
     * Finds the kept meta of a property whose record still exists but has no visual row (a filter or a trim took it
     * out of the visual space): `preferred` when it is such a meta, else the meta of the only record that has one.
     * Returns `null` when no record, or more than one, has such a meta, or when a meta of the property was released
     * without a visual row while another meta is kept: its validator answered, and a correction it writes later
     * cannot be told from one of the waiting call.
     */
    findUnplaced(prop: unknown, preferred: M | null): {
        record: TrackedRecord;
        meta: M;
    } | null;
    /**
     * Follows a move of records no `cacheUpdated` follows (`RecordTracker#relocate()`). A kept meta of a moved record
     * that is not stored at the record's new row (`isStoredAt`) belongs to the record now at the row it was read
     * from, so it is no longer kept current and is returned with its record; every other kept meta gets the rows its
     * record holds.
     */
    followRelocated(moved: Set<TrackedRecord>, isStoredAt: (meta: M, physicalRow: number) => boolean): Array<{
        record: TrackedRecord;
        meta: M;
    }>;
    /**
     * The number of meta objects kept current now.
     */
    readonly size: number;
}
/**
 * Creates the stamps that keep the row coordinates of the stored cell meta of waiting validator calls current.
 * The meta manager writes `row` and `visualRow` on a stored meta object only when the meta is read again (a
 * render of the cell), so after a sort, a move, a filter, a trim, an insert or a removal that no render of the
 * cell followed, `this.visualRow` in a validator named another record. On every `cacheUpdated` of the row index
 * mapper, which follows each of those changes (inside `batch()`, once at its end), each kept meta gets the
 * physical row its record holds now and that row's visual row: `null` while the record is trimmed out of the
 * visual space or after a removal took it. The stamps listen only while they keep a meta, so an idle grid pays
 * nothing, and an event costs one pass over the kept metas.
 *
 * @param {Function} getIndexMapper Returns the row index mapper.
 * @param {Function} toVisualRow Returns the visual row of a physical row, or `null` for a trimmed one.
 * @param {object} [columns] Keeps the column coordinates current the same way, on every `cacheUpdated` of the
 *   column index mapper. A removed column leaves `visualCol` `null`.
 * @returns {object}
 */
export declare function createWaitingMetaStamps<M extends StampedMeta = StampedMeta>(getIndexMapper: () => StampedIndexMapper, toVisualRow: (physicalRow: number) => number | null, columns?: StampedColumns): WaitingMetaStamps<M>;
