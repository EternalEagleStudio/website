import type { RecordTracker, TrackedRecord } from './recordTracker';
import type { ColumnTracking, TrackedColumn } from './columnTracker';
import type { CellChange } from '../settings';
/**
 * What the record resolution reads from the grid.
 */
export interface RecordReader {
    /**
     * Returns the number of physical rows.
     */
    countPhysicalRows(): number;
    /**
     * Returns the number of visual rows.
     */
    countVisualRows(): number;
    /**
     * Returns the source row object at a physical row (not a copy).
     */
    readRowObject(physicalRow: number): unknown;
    /**
     * Returns the stored cell meta of a cell, or `undefined` when none is stored.
     */
    getStoredMeta(physicalRow: number, physicalColumn: number): object | undefined;
    /**
     * Returns the id a configured row key (the `rowId` option or `dataProvider.rowId`) reads from a physical row, or
     * `null` when no key is configured or the row has no id. Generated ids (`rowId: true`) follow the same index
     * mapper events as the tracker, so they are not read here.
     */
    readKeyedRowId(physicalRow: number): unknown;
    /**
     * Returns the physical row that holds a row id, or `null`.
     */
    findPhysicalRowById(id: unknown): number | null;
}
/**
 * A record captured when something started to wait on it, with what tells it apart from other records later.
 */
export interface RecordAnchor {
    /**
     * The tracked physical row of the record.
     */
    record: TrackedRecord;
    /**
     * The source row object the record had when it was captured.
     */
    rowObject: unknown;
    /**
     * The id a row key read from the record when it was captured, or `null`.
     */
    rowId: unknown;
    /**
     * A stored cell meta object of the record, which follows the record on inserts and removals.
     */
    meta: object | null;
    /**
     * The physical column of `meta`.
     */
    metaColumn: number;
}
/**
 * A record followed while something waits on it, returned by the `@private` `Core#_trackRecord()`.
 */
export interface TrackedRecordHandle {
    /**
     * Returns the physical row the record holds now, or `null` once it is gone.
     */
    getPhysicalRow(): number | null;
    /**
     * Returns the visual row the record has now, or `null` once it is gone or while it is trimmed out of the
     * visual space.
     */
    getVisualRow(): number | null;
    /**
     * Returns the visual column the followed column has now, `null` once a removal took it or a trim hid it, or
     * `undefined` when no column is followed (the handle was made without one).
     */
    getVisualColumn(): number | null | undefined;
    /**
     * Stops following the record, and the column. Call it once the wait ends.
     */
    release(): void;
}
/**
 * Captures the record at a physical row and starts to track it.
 *
 * @param {object} tracker The record tracker.
 * @param {object} reader Reads the grid.
 * @param {number} physicalRow The physical row of the record.
 * @returns {object}
 */
export declare function captureRecord(tracker: RecordTracker, reader: RecordReader, physicalRow: number): RecordAnchor;
/**
 * Finds the physical rows of source row objects. Returns the physical row that holds an object, `null` when more
 * than one row holds it (so it names no record), or `undefined` when no row holds it.
 */
export type RowObjectLocator = (rowObject: object) => number | null | undefined;
/**
 * Creates a locator that indexes every physical row once, on its first call, and answers from that index. Use it
 * while the source rows cannot change, for example for the records of one change set resolved at once.
 *
 * @param {object} reader Reads the grid.
 * @returns {Function}
 */
export declare function createIndexedLocator(reader: Pick<RecordReader, 'countPhysicalRows' | 'readRowObject'>): RowObjectLocator;
/**
 * Tells whether a source row is an object that names one record by its reference.
 *
 * @param {*} rowObject The source row.
 * @returns {boolean}
 */
export declare function isRowObject(rowObject: unknown): rowObject is object;
/**
 * Returns the physical row a captured record holds now, or `null` when the record is gone.
 *
 * 1. The tracked physical row, when it holds the row object the record was captured with.
 * 2. With a row id, the row the id names (`resolveKeyedRecord()`).
 * 3. Without one, the row the row object names, or the tracked row by its stored meta (`resolveUnkeyedRecord()`).
 *
 * @param {object} reader Reads the grid.
 * @param {object} anchor The record anchor.
 * @param {Function} [locate] Finds the physical row of a row object. Scans the rows on every call by default.
 * @returns {number|null}
 */
export declare function resolveRecord(reader: RecordReader, anchor: RecordAnchor, locate?: RowObjectLocator): number | null;
/**
 * Moves the tracked records of waiting change sets to the physical rows that hold them after the data was replaced
 * without the index mapper's insert and removal hooks (`updateData()`): with the same row objects in another order,
 * or with row ids that now sit on other rows, the tracked row holds another record. A record moves only when every
 * anchor that shares it resolves to one row, and no two records end on one row. The anchor's stored meta becomes
 * the one at the new row, because `updateData()` keeps cell meta by physical row. Returns the records it moved.
 *
 * @param {object} tracker The record tracker.
 * @param {object} reader Reads the grid.
 * @param {Array<object>} sets The record bookkeeping of the waiting change sets.
 * @returns {Set<object>}
 */
export declare function followReplacedRecords(tracker: RecordTracker, reader: RecordReader, sets: WaitingChangeRecords[]): Set<TrackedRecord>;
/**
 * Told about the rows inserted into or removed from the visual space, by the visual row of the first one and their
 * count, and about a change of the number of trimmed rows. A removal is told after its rows are gone, an insert
 * after its rows are in.
 */
export interface RowShiftListener {
    /**
     * Called after rows are inserted at a visual row.
     */
    rowsInserted(visualRow: number, amount: number): void;
    /**
     * Called after rows are removed from a visual row.
     */
    rowsRemoved(visualRow: number, amount: number): void;
    /**
     * Called after a trimming map (a filter, `trimRows`, a collapse) changed the number of trimmed rows, with the
     * difference (positive when more rows are trimmed).
     */
    trimmedRowsChanged(difference: number): void;
}
/**
 * Starts telling a listener about the rows inserted and removed, and returns the function that stops it.
 */
export type RowShiftObserver = (listener: RowShiftListener) => () => void;
/**
 * The records of the changes of one set that waits for its validators.
 */
export interface WaitingChangeRecords {
    /**
     * Captures the record of every change of the set that addresses an existing row, and the visual row of every
     * change of a row past the last one. Runs once, before the first validator of the set is called; later calls do
     * nothing.
     */
    capture(changes: CellChange[]): void;
    /**
     * Notes the stored cell meta a validated change's cell has, which tells its record apart later.
     */
    noteMeta(change: CellChange, meta: object, physicalColumn: number): void;
    /**
     * Keeps the `visualRow` of the cell meta a validator call of a change past the last row gets on the visual row
     * that change has while it waits, so a validator that corrects through `this.visualRow` writes to the row the
     * change creates, not to the record a shift brought to its old row.
     */
    notePastEndMeta(change: CellChange, meta: object): void;
    /**
     * Returns the visual row a change past the last row has now while it waits, or `undefined` for any other
     * change.
     */
    getPastEndRow(change: CellChange): number | undefined;
    /**
     * Tells whether the set captured a record for any change. A set no validator waited on captures none.
     */
    hasRecords(): boolean;
    /**
     * Returns the tracked record of a change, or `undefined` for a change no record was captured for.
     */
    getRecord(change: CellChange): TrackedRecord | undefined;
    /**
     * Returns the physical row the record of a change holds now, `null` when the record is gone, or `undefined` for
     * a change no record was captured for.
     */
    resolve(change: object): number | null | undefined;
    /**
     * Resolves the record of every change when the set is applied: a change whose record is gone is taken out of
     * `changes` (in place) and returned, and every other tracked change gets the visual row its record has now in
     * place of the one it was made at (`null` while the record is trimmed out of the visual space). A change of a
     * row past the last one moves only by the rows inserted or removed above it while it waited, so such a row does
     * not turn it into a write to the record that slid to its row. A row appended at the end does not move it: a
     * write past the last row appends the row that a later change to the same row then writes to.
     */
    settle(changes: CellChange[], toVisualRow: (physicalRow: number) => number | null): CellChange[];
    /**
     * Returns the physical row `settle()` resolved for a change, or `undefined` for a change it did not resolve.
     */
    getSettledPhysicalRow(change: CellChange): number | undefined;
    /**
     * Returns the physical row of a change's record: the one `settle()` resolved once the set is applied, the one
     * the record holds now while it waits (`null` once it is gone), or `undefined` for a change no record was
     * captured for.
     */
    getPhysicalRow(change: object): number | null | undefined;
    /**
     * Returns the property a change addresses now. A change made at a column's physical index follows the column
     * across inserts and removals, so this is the property of the column it holds now, `undefined` once a removal
     * took it. Any other change keeps the property it was made with.
     */
    getProp(change: CellChange): CellChange[1] | undefined;
    /**
     * Returns the tracked column of a change, or `undefined` for a change whose property names its column some
     * other way.
     */
    getColumn(change: CellChange): TrackedColumn | undefined;
    /**
     * Calls a function with every record anchor the set holds.
     */
    forEachAnchor(callback: (anchor: RecordAnchor) => void): void;
    /**
     * Stops tracking the records.
     */
    release(): void;
}
/**
 * Creates the record bookkeeping of one change set.
 *
 * @param {object} tracker The record tracker.
 * @param {object} reader Reads the grid.
 * @param {Function} toPhysicalRow Returns the physical row of a visual row of an existing row, or `null` for a row
 *   past the last one, which the write creates and which keeps its visual coordinates.
 * @param {WeakMap} registry Maps each captured change to the bookkeeping of its set, for as long as the set holds
 *   its records, so the record of one change is found in O(1) whatever number of sets waits.
 * @param {Function} observeRowShifts Tells the changes of rows past the last one about the rows inserted and
 *   removed while they wait.
 * @param {object} [columns] Follows the columns the changes are made at by their physical index. Left out, a
 *   change keeps the property it was made with.
 * @returns {object}
 */
export declare function createWaitingChangeRecords(tracker: RecordTracker, reader: RecordReader, toPhysicalRow: (visualRow: number) => number | null, registry: WeakMap<object, WaitingChangeRecords>, observeRowShifts: RowShiftObserver, columns?: ColumnTracking): WaitingChangeRecords;
