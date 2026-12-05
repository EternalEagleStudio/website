/**
 * A source record followed by its physical row while something waits on it (a change that waits for its
 * validator, an editor that waits for the answer). `physicalRow` is `null` once a removal took the row.
 */
export interface TrackedRecord {
    /**
     * A number that names the record for as long as it is tracked, unique per tracker.
     */
    readonly id: number;
    /**
     * The physical row the record holds now, or `null` once its row was removed.
     */
    physicalRow: number | null;
}
/**
 * The part of the index mapper the tracker listens to.
 */
interface TrackedIndexMapper {
    addLocalHook(key: string, callback: Function): unknown;
    removeLocalHook(key: string, callback: Function): unknown;
    getNumberOfIndexes(): number;
}
/**
 * Follows records by their physical rows.
 */
export interface RecordTracker {
    /**
     * Starts following the record at a physical row, or takes one more hold on the record already followed there.
     */
    track(physicalRow: number): TrackedRecord;
    /**
     * Returns the record followed at a physical row, without taking a hold on it.
     */
    find(physicalRow: number): TrackedRecord | undefined;
    /**
     * Drops one hold on a record. The record stops being followed when no hold is left.
     */
    release(record: TrackedRecord): void;
    /**
     * Moves followed records to other physical rows at once, for a change that moved records without the index
     * mapper's insert and removal hooks (`updateData()` with the same row objects in another order). A move that
     * would leave two followed records on one physical row is not made. Returns the records it moved.
     */
    relocate(moves: Map<TrackedRecord, number>): Set<TrackedRecord>;
    /**
     * The number of records followed now.
     */
    readonly size: number;
}
/**
 * Creates a tracker that keeps the physical row of each followed record current on the index mapper's
 * `indexesInserted` and `indexesRemoved` local hooks. A row a removal takes leaves its record with a `null`
 * physical row. The tracker listens only while it follows a record, so an idle grid pays nothing, and an
 * event costs one pass over the followed records, never O(rows). The index that finds a record by its row is
 * rebuilt lazily, on the first `track()` or `find()` after an event, so a burst of inserts or removals (an
 * `alter()` loop while a large paste waits) pays one rebuild, not one per event.
 *
 * A sort, a move, a filter, and hiding or trimming rows do not change physical rows, so they need nothing.
 * Code that rewrites the data without these hooks (NestedRows' tree operations) leaves a record on a stale
 * row, which the caller has to verify before it trusts it.
 *
 * @param {Function} getIndexMapper Returns the row index mapper.
 * @returns {object}
 */
export declare function createRecordTracker(getIndexMapper: () => TrackedIndexMapper): RecordTracker;
export {};
