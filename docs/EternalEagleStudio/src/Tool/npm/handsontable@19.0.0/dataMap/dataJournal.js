"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get UNJOURNALED_META_KEYS () {
        return UNJOURNALED_META_KEYS;
    },
    get captureAccessorValues () {
        return captureAccessorValues;
    },
    get captureRowData () {
        return captureRowData;
    },
    get collectAccessorColumns () {
        return collectAccessorColumns;
    },
    get detachValue () {
        return detachValue;
    },
    get recordCellChange () {
        return recordCellChange;
    },
    get recordMetaRowsShift () {
        return recordMetaRowsShift;
    },
    get recordRemovedColumns () {
        return recordRemovedColumns;
    },
    get recordRemovedRows () {
        return recordRemovedRows;
    }
});
const _object = require("../helpers/object");
const _dataSource = require("./dataSource");
const UNJOURNALED_META_KEYS = new Set([
    'valid'
]);
function detachValue(value) {
    return typeof value === 'object' && value !== null ? (0, _object.deepClone)(value) : value;
}
function captureRowData(hot, physicalRow) {
    const rowData = (0, _object.deepClone)(hot.getSourceDataAtRow(physicalRow));
    if ((0, _object.isPlainObject)(rowData)) {
        delete rowData.__children;
        (0, _object.stripFunctionValues)(rowData);
    }
    return rowData;
}
function collectAccessorColumns(hot) {
    const accessorColumns = [];
    for(let visualColumn = 0; visualColumn < hot.countCols(); visualColumn++){
        // `colToProp` is declared as `string | number` – the shape it has always had publicly – but it
        // hands back the `columns[].data` accessor as-is, so read it as `unknown` and narrow it here.
        const prop = hot.colToProp(visualColumn);
        if ((0, _dataSource.isDataAccessorFn)(prop)) {
            accessorColumns.push([
                hot.toPhysicalColumn(visualColumn),
                prop
            ]);
        }
    }
    return accessorColumns;
}
function captureAccessorValues(hot, physicalRow, accessorColumns) {
    return accessorColumns.map(([physicalColumn, prop])=>[
            physicalColumn,
            detachValue(hot.getSourceDataAtCell(physicalRow, prop))
        ]);
}
function recordCellChange(scope, delta, run) {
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
function recordMetaRowsShift(hot, insert, physicalRow, amount) {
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
function recordRemovedRows(hot, physicalRows) {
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
function recordRemovedColumns(hot, dataSource, physicalColumns) {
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
