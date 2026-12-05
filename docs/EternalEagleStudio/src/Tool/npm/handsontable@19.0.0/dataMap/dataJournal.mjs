import { deepClone, isPlainObject, stripFunctionValues } from '../helpers/object.mjs';
import { isDataAccessorFn } from './dataSource.mjs';
/**
 * Cell meta keys that are never journaled. `valid` is the validation result: the validation flow
 * writes it straight onto the meta object and recomputes it after every change, so a recorded value
 * would only replay a stale verdict.
 */ export const UNJOURNALED_META_KEYS = new Set([
    'valid'
]);
/**
 * Returns a detached copy of a value that is safe to keep in a journal: objects and arrays are
 * cloned, so a later in-place mutation of the stored value does not rewrite the recorded one.
 *
 * @param {*} value The value to copy.
 * @returns {*}
 */ export function detachValue(value) {
    return typeof value === 'object' && value !== null ? deepClone(value) : value;
}
/**
 * Snapshots one source row for later restoration. Function-valued keys are dropped (at every
 * depth) – a function is never a cell value, and writing it back would alias the removed row's
 * closure onto the row the `dataSchema` creates when the removal is undone. `__children` is dropped
 * because `nestedRows` restores its own tree.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number} physicalRow Physical index of the row being removed.
 * @returns {unknown} A detached copy of the row.
 */ export function captureRowData(hot, physicalRow) {
    const rowData = deepClone(hot.getSourceDataAtRow(physicalRow));
    if (isPlainObject(rowData)) {
        delete rowData.__children;
        stripFunctionValues(rowData);
    }
    return rowData;
}
/**
 * Collects the `[physicalColumnIndex, accessor]` pair of every column whose `data` is an accessor
 * function. The set does not depend on the row, so it is scanned once per removal and reused for
 * every removed row. Returns an empty list when no column uses a function `data` accessor.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {Array<Array>} `[physicalColumnIndex, accessor]` pairs.
 */ export function collectAccessorColumns(hot) {
    const accessorColumns = [];
    for(let visualColumn = 0; visualColumn < hot.countCols(); visualColumn++){
        // `colToProp` is declared as `string | number` – the shape it has always had publicly – but it
        // hands back the `columns[].data` accessor as-is, so read it as `unknown` and narrow it here.
        const prop = hot.colToProp(visualColumn);
        if (isDataAccessorFn(prop)) {
            accessorColumns.push([
                hot.toPhysicalColumn(visualColumn),
                prop
            ]);
        }
    }
    return accessorColumns;
}
/**
 * Reads the values of every accessor-function column for one row.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number} physicalRow Physical index of the row.
 * @param {Array<Array>} accessorColumns The pairs collected by `collectAccessorColumns`.
 * @returns {Array<Array>} `[physicalColumnIndex, value]` pairs.
 */ export function captureAccessorValues(hot, physicalRow, accessorColumns) {
    return accessorColumns.map(([physicalColumn, prop])=>[
            physicalColumn,
            detachValue(hot.getSourceDataAtCell(physicalRow, prop))
        ]);
}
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
 */ export function recordCellChange(scope, delta, run) {
    const transaction = scope.getRecordingTransaction();
    if (transaction === null) {
        return;
    }
    const lastOp = transaction.journal[transaction.journal.length - 1];
    if (run !== undefined) {
        if (run.op !== null && lastOp === run.op) {
            run.op.changes.push(delta);
        } else {
            run.op = {
                type: 'cells',
                changes: [
                    delta
                ],
                reversed: true
            };
            scope.append(transaction, run.op);
        }
    } else if (lastOp?.type === 'cells' && lastOp.reversed !== true && scope.isLatestEntry(lastOp)) {
        lastOp.changes.push(delta);
    } else {
        scope.append(transaction, {
            type: 'cells',
            changes: [
                delta
            ]
        });
    }
}
/**
 * Records a shift of the cell meta rows made outside a row insertion or removal. Must run before the
 * shift, so a removal can still read the rows' own key states.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {boolean} insert `true` for inserted meta rows, `false` for removed ones.
 * @param {number} physicalRow The first physical row of the shift.
 * @param {number} amount The number of meta rows.
 */ export function recordMetaRowsShift(hot, insert, physicalRow, amount) {
    const scope = hot._getOperationScope();
    if (scope.getRecordingTransaction() === null || amount <= 0) {
        return;
    }
    const metas = [];
    if (!insert) {
        const metaManager = hot._getMetaManager();
        for(let row = physicalRow; row < physicalRow + amount; row++){
            metaManager.captureRowMetaKeyStates(row, metas);
        }
    }
    scope.record({
        type: 'metaRows',
        insert,
        physicalRow,
        amount,
        metas
    });
}
/**
 * Tells whether ascending indexes are the last ones of an axis of the given length.
 *
 * @param {number[]} physicalIndexes The indexes, in ascending order.
 * @param {number} length The axis length before the removal.
 * @returns {boolean}
 */ function isAxisEnd(physicalIndexes, length) {
    const first = length - physicalIndexes.length;
    return physicalIndexes.every((physicalIndex, offset)=>physicalIndex === first + offset);
}
/**
 * Records the rows a removal is about to take out of the data source. Must run after the
 * `beforeRemoveRow` hook (a listener may widen the list) and before the rows are spliced out.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number[]} physicalRows The physical rows about to be removed.
 */ export function recordRemovedRows(hot, physicalRows) {
    const scope = hot._getOperationScope();
    if (scope.getRecordingTransaction() === null || physicalRows.length === 0) {
        return;
    }
    const physicalIndexes = physicalRows.slice(0).sort((a, b)=>a - b);
    const accessorColumns = collectAccessorColumns(hot);
    const metaManager = hot._getMetaManager();
    const rows = [];
    const accessorValues = [];
    const metas = [];
    physicalIndexes.forEach((physicalRow)=>{
        rows.push(captureRowData(hot, physicalRow));
        accessorValues.push(captureAccessorValues(hot, physicalRow, accessorColumns));
        metaManager.captureRowMetaKeyStates(physicalRow, metas);
    });
    scope.record({
        type: 'removeRows',
        physicalIndexes,
        firstPhysicalIndex: physicalRows[0],
        rows,
        accessorValues,
        metas,
        atAxisEnd: isAxisEnd(physicalIndexes, hot.rowIndexMapper.getNumberOfIndexes())
    });
}
/**
 * Records the columns a removal is about to take out of an array data source. Must run after the
 * `beforeRemoveCol` hook and before the columns are spliced out.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {unknown[][]} dataSource The data source rows.
 * @param {number[]} physicalColumns The physical columns about to be removed.
 */ export function recordRemovedColumns(hot, dataSource, physicalColumns) {
    const scope = hot._getOperationScope();
    if (scope.getRecordingTransaction() === null || physicalColumns.length === 0) {
        return;
    }
    const physicalIndexes = physicalColumns.slice(0).sort((a, b)=>a - b);
    const metaManager = hot._getMetaManager();
    const metas = [];
    const values = physicalIndexes.map((physicalColumn)=>{
        const columnValues = [];
        for(let row = 0; row < dataSource.length; row++){
            const dataRow = dataSource[row];
            columnValues.push(Array.isArray(dataRow) ? detachValue(dataRow[physicalColumn]) : undefined);
        }
        metaManager.captureColumnMetaKeyStates(physicalColumn, metas);
        return columnValues;
    });
    scope.record({
        type: 'removeColumns',
        physicalIndexes,
        values,
        metas,
        atAxisEnd: isAxisEnd(physicalIndexes, hot.columnIndexMapper.getNumberOfIndexes())
    });
}
