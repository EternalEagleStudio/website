import type { HotInstance } from '../core/types';
import type { OperationScope } from '../core/operationScope';
import type { CellMetaKeyState, CellMetaKeyStateEntry } from './metaManager/metaLayers/cellMeta';
import type { DataAccessorFn } from './dataSource';
/**
 * One cell value change, addressed by physical row and by prop. Both values are SOURCE values – what
 * the data source stored before and after the write – never the values a change hook reports: those
 * have passed through `valueGetter`/`valueSetter` and `modifyData`, so writing one back into the
 * source would store the display value (a key/value autocomplete cell would get its label instead of
 * its key).
 */
export interface CellDelta {
    physicalRow: number;
    prop: string | number | DataAccessorFn;
    oldValue: unknown;
    newValue: unknown;
}
/**
 * Cell value changes, in the order they were written.
 */
export interface CellsJournalOp {
    type: 'cells';
    changes: CellDelta[];
    /**
     * Set when the changes were written from the last one to the first: `applyChanges()` walks its
     * list backwards. The journal keeps the write order, which the replay depends on, and a step's
     * public `changes` field reads such a run backwards, so it lists the cells in the order they were
     * passed. Such an entry holds the writes of ONE call (see `ReversedCellRun`), so reading it
     * backwards cannot reorder two calls.
     */
    reversed?: true;
}
/**
 * The writes of one `applyChanges()` call, which walks its changes from the last one to the first.
 * They are journaled as one reversed `cells` entry, and a write of another call never joins it – a
 * nested edit from an `afterChange` listener, say – so each call's changes read back in the order
 * they were passed.
 */
export interface ReversedCellRun {
    /**
     * The entry the run writes into, `null` until its first write.
     */
    op: CellsJournalOp | null;
}
/**
 * Rows inserted into the data source. They hold no content of their own: the rows are rebuilt from
 * the schema when the insertion is replayed, and whatever was written into them afterwards is a
 * separate `cells` entry.
 */
export interface InsertRowsJournalOp {
    type: 'insertRows';
    physicalIndex: number;
    amount: number;
    /**
     * Whether the rows were added after the last row the index mapper held at that moment.
     */
    atAxisEnd: boolean;
}
/**
 * Rows removed from the data source, together with everything needed to put them back.
 */
export interface RemoveRowsJournalOp {
    type: 'removeRows';
    /**
     * The removed physical rows, in ascending order.
     */
    physicalIndexes: number[];
    /**
     * The physical row of the first visual row removed – the removal's public `index`, as the undo
     * step has always reported it.
     */
    firstPhysicalIndex: number;
    /**
     * A detached copy of each removed row, in the order of `physicalIndexes`.
     */
    rows: unknown[];
    /**
     * For each removed row, the `[physicalColumn, value]` pairs of every column whose `data` is an
     * accessor function – those values live behind the function and are invisible to `rows`.
     */
    accessorValues: Array<Array<[number, unknown]>>;
    /**
     * The cell meta keys the removed rows carried, by the physical coordinates they had.
     */
    metas: CellMetaKeyStateEntry[];
    /**
     * Whether the removed rows were the last ones the index mapper held at that moment.
     */
    atAxisEnd: boolean;
}
/**
 * Columns inserted into the data source (array data only).
 */
export interface InsertColumnsJournalOp {
    type: 'insertColumns';
    physicalIndex: number;
    amount: number;
    /**
     * Whether the columns were added after the last column the index mapper held at that moment.
     */
    atAxisEnd: boolean;
}
/**
 * Columns removed from the data source (array data only), together with their values.
 */
export interface RemoveColumnsJournalOp {
    type: 'removeColumns';
    /**
     * The removed physical columns, in ascending order.
     */
    physicalIndexes: number[];
    /**
     * For each removed column (in the order of `physicalIndexes`), the value it held in every source row.
     */
    values: unknown[][];
    /**
     * The cell meta keys the removed columns carried, by the physical coordinates they had.
     */
    metas: CellMetaKeyStateEntry[];
    /**
     * Whether the removed columns were the last ones the index mapper held at that moment.
     */
    atAxisEnd: boolean;
}
/**
 * One cell meta key changed through `setCellMeta` or `removeCellMeta`.
 */
export interface MetaJournalOp {
    type: 'meta';
    physicalRow: number;
    physicalColumn: number;
    key: string;
    before: CellMetaKeyState;
    after: CellMetaKeyState;
}
/**
 * Cell meta rows inserted or removed without a row insertion or removal around them – by a plugin
 * that restructures the rows by hand (NestedRows), or through `spliceCellsMeta()`. The data does not
 * move with them.
 */
export interface MetaRowsJournalOp {
    type: 'metaRows';
    /**
     * `true` for empty meta rows inserted, `false` for meta rows removed.
     */
    insert: boolean;
    physicalRow: number;
    amount: number;
    /**
     * The removed rows' own key states, so an undo can put them back. Empty for an insertion.
     */
    metas: CellMetaKeyStateEntry[];
}
/**
 * One entry of a transaction's journal.
 */
export type JournalOp = CellsJournalOp | InsertRowsJournalOp | RemoveRowsJournalOp | InsertColumnsJournalOp | RemoveColumnsJournalOp | MetaJournalOp | MetaRowsJournalOp;
/**
 * Cell meta keys that are never journaled. `valid` is the validation result: the validation flow
 * writes it straight onto the meta object and recomputes it after every change, so a recorded value
 * would only replay a stale verdict.
 */
export declare const UNJOURNALED_META_KEYS: ReadonlySet<string>;
/**
 * Returns a detached copy of a value that is safe to keep in a journal: objects and arrays are
 * cloned, so a later in-place mutation of the stored value does not rewrite the recorded one.
 *
 * @param {*} value The value to copy.
 * @returns {*}
 */
export declare function detachValue(value: unknown): unknown;
/**
 * Snapshots one source row for later restoration. Function-valued keys are dropped (at every
 * depth) – a function is never a cell value, and writing it back would alias the removed row's
 * closure onto the row the `dataSchema` creates when the removal is undone. `__children` is dropped
 * because `nestedRows` restores its own tree.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number} physicalRow Physical index of the row being removed.
 * @returns {unknown} A detached copy of the row.
 */
export declare function captureRowData(hot: HotInstance, physicalRow: number): unknown;
/**
 * Collects the `[physicalColumnIndex, accessor]` pair of every column whose `data` is an accessor
 * function. The set does not depend on the row, so it is scanned once per removal and reused for
 * every removed row. Returns an empty list when no column uses a function `data` accessor.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {Array<Array>} `[physicalColumnIndex, accessor]` pairs.
 */
export declare function collectAccessorColumns(hot: HotInstance): Array<[number, DataAccessorFn]>;
/**
 * Reads the values of every accessor-function column for one row.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number} physicalRow Physical index of the row.
 * @param {Array<Array>} accessorColumns The pairs collected by `collectAccessorColumns`.
 * @returns {Array<Array>} `[physicalColumnIndex, value]` pairs.
 */
export declare function captureAccessorValues(hot: HotInstance, physicalRow: number, accessorColumns: Array<[number, DataAccessorFn]>): Array<[number, unknown]>;
/**
 * Appends one cell value change to the transaction's journal. Consecutive forward changes are kept
 * in one `cells` entry; a structural entry in between starts a new one, so the journal keeps the
 * order the writes happened in. So does an entry another transaction recorded in between: the two
 * can end up in one step, merged by the order their entries were recorded in. A change of a `run`
 * joins only that run's own entry, and only while it is still the last one.
 *
 * @param {OperationScope} scope The operation scope.
 * @param {CellDelta} delta The change.
 * @param {ReversedCellRun} [run] The backwards-walking call the change belongs to (see
 *   `CellsJournalOp#reversed`).
 */
export declare function recordCellChange(scope: OperationScope, delta: CellDelta, run?: ReversedCellRun): void;
/**
 * Records a shift of the cell meta rows made outside a row insertion or removal. Must run before the
 * shift, so a removal can still read the rows' own key states.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {boolean} insert `true` for inserted meta rows, `false` for removed ones.
 * @param {number} physicalRow The first physical row of the shift.
 * @param {number} amount The number of meta rows.
 */
export declare function recordMetaRowsShift(hot: HotInstance, insert: boolean, physicalRow: number, amount: number): void;
/**
 * Records the rows a removal is about to take out of the data source. Must run after the
 * `beforeRemoveRow` hook (a listener may widen the list) and before the rows are spliced out.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number[]} physicalRows The physical rows about to be removed.
 */
export declare function recordRemovedRows(hot: HotInstance, physicalRows: number[]): void;
/**
 * Records the columns a removal is about to take out of an array data source. Must run after the
 * `beforeRemoveCol` hook and before the columns are spliced out.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {unknown[][]} dataSource The data source rows.
 * @param {number[]} physicalColumns The physical columns about to be removed.
 */
export declare function recordRemovedColumns(hot: HotInstance, dataSource: unknown[], physicalColumns: number[]): void;
