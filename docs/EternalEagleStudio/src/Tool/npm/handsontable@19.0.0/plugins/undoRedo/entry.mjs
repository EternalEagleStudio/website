/**
 * The selection of a step that leaves the selection alone in both directions.
 */ const NO_SELECTION = Object.freeze({
    undo: null,
    redo: null
});
/**
 * Returns the visual row of a physical row, or `null` for a row with no visual index (trimmed).
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {number} physicalRow The physical row.
 * @returns {number|null}
 */ function toVisualRowOrNull(hot, physicalRow) {
    const visualRow = hot.toVisualRow(physicalRow);
    return Number.isInteger(visualRow) ? visualRow : null;
}
/**
 * Collects the `changes` field of a `change` step: `[visualRow, visualColumn, oldValue, newValue]` per
 * changed cell, in the order the cells were written.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {JournalOp[]} journal The step journal.
 * @returns {Array}
 */ function collectChanges(hot, journal) {
    const changes = [];
    journal.forEach((op)=>{
        if (op.type !== 'cells') {
            return;
        }
        const deltas = op.reversed === true ? op.changes.slice().reverse() : op.changes;
        deltas.forEach(({ physicalRow, prop, oldValue, newValue })=>{
            // A `columns[].data` accessor has no public prop-to-column translation; it reports `null`,
            // as a trimmed row does.
            const visualColumn = typeof prop === 'function' ? null : hot.propToCol(prop);
            changes.push([
                toVisualRowOrNull(hot, physicalRow),
                visualColumn,
                oldValue,
                newValue
            ]);
        });
    });
    return changes;
}
/**
 * Returns an index, or `null` when it is not a number (a row with no visual index).
 *
 * @param {number|null} index The index.
 * @returns {number|null}
 */ function toVisualOrNull(index) {
    return typeof index === 'number' && Number.isInteger(index) ? index : null;
}
/**
 * Returns the physical index the first insertion of a type started at.
 *
 * @param {JournalOp[]} journal The step journal.
 * @param {string} type `insertRows` or `insertColumns`.
 * @returns {number}
 */ function firstInserted(journal, type) {
    for (const op of journal){
        if (op.type === type) {
            return op.physicalIndex;
        }
    }
    return -1;
}
/**
 * Sums the `amount` of every journal entry of a type.
 *
 * @param {JournalOp[]} journal The step journal.
 * @param {string} type `insertRows` or `insertColumns`.
 * @returns {number}
 */ function sumInserted(journal, type) {
    return journal.reduce((sum, op)=>op.type === type ? sum + op.amount : sum, 0);
}
/**
 * Returns the values of the removed columns of a step, row by row (`data[row][removedColumn]`).
 *
 * @param {JournalOp[]} journal The step journal.
 * @returns {Array}
 */ function collectRemovedColumnData(journal) {
    const removedColumns = journal.filter((op)=>op.type === 'removeColumns').flatMap((op)=>op.values);
    const rowCount = removedColumns.reduce((max, column)=>Math.max(max, column.length), 0);
    const data = [];
    for(let row = 0; row < rowCount; row++){
        data.push(removedColumns.map((column)=>column[row]));
    }
    return data;
}
/**
 * Collects the fields a structural step exposes, the same ones the actions it replaces exposed.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {OperationTransaction} transaction The settled transaction.
 * @param {GridStateSnapshot} before The grid state before the step.
 * @returns {object}
 */ function describeStructuralStep(hot, transaction, before) {
    const { name, journal } = transaction;
    switch(name){
        case 'insert_row':
            return {
                index: toVisualOrNull(hot.toVisualRow(firstInserted(journal, 'insertRows'))),
                amount: sumInserted(journal, 'insertRows')
            };
        case 'insert_col':
            return {
                index: toVisualOrNull(hot.toVisualColumn(firstInserted(journal, 'insertColumns'))),
                amount: sumInserted(journal, 'insertColumns')
            };
        case 'remove_row':
            {
                const removals = journal.filter((op)=>op.type === 'removeRows');
                const indexes = removals.flatMap((op)=>op.physicalIndexes);
                const data = removals.flatMap((op)=>op.rows);
                return {
                    index: removals[0]?.firstPhysicalIndex ?? null,
                    amount: data.length,
                    indexes,
                    data,
                    accessorValues: removals.flatMap((op)=>op.accessorValues)
                };
            }
        case 'remove_col':
            {
                const indexes = journal.filter((op)=>op.type === 'removeColumns').flatMap((op)=>op.physicalIndexes);
                const colHeaders = before.settings.colHeaders;
                return {
                    amount: indexes.length,
                    indexes,
                    data: collectRemovedColumnData(journal),
                    headers: colHeaders === null ? [] : indexes.map((physicalColumn)=>colHeaders[physicalColumn] ?? null)
                };
            }
        default:
            return {};
    }
}
/**
 * Tells whether a value is a list of integers.
 *
 * @param {*} value The value.
 * @returns {boolean}
 */ function isIndexList(value) {
    return Array.isArray(value) && value.every((index)=>Number.isInteger(index));
}
/**
 * Returns the ranges a change step selects: the selection it started with when it wrote more than
 * one cell, and the written cell otherwise – the `selected` field the replaced action exposed.
 *
 * @param {Array} changes The `changes` field of the step.
 * @param {Array} selectionAtOpen The selection when the step started.
 * @returns {Array|undefined}
 */ function selectChangedCells(changes, selectionAtOpen) {
    if (changes.length > 1) {
        return selectionAtOpen;
    }
    const [row, column] = changes[0] ?? [];
    return typeof row === 'number' && typeof column === 'number' ? [
        [
            row,
            column
        ]
    ] : undefined;
}
/**
 * Returns the cell selection of a list of ranges, or `null` when there is none.
 *
 * @param {*} ranges The ranges.
 * @returns {object|null}
 */ function toCellsSelection(ranges) {
    return Array.isArray(ranges) && ranges.length > 0 && ranges.every(isIndexList) ? {
        kind: 'cells',
        ranges
    } : null;
}
/**
 * Returns the selection of a row or column move: the moved span where it started for an undo, and
 * where it landed for a redo.
 *
 * @param {string} kind `rows` or `columns`.
 * @param {*} moved The moved indexes.
 * @param {*} finalIndex The index the move landed on.
 * @returns {StepSelection}
 */ function describeMoveSelection(kind, moved, finalIndex) {
    if (!isIndexList(moved) || moved.length === 0 || typeof finalIndex !== 'number') {
        return NO_SELECTION;
    }
    const span = moved.length - 1;
    return {
        undo: {
            kind,
            from: moved[0],
            to: moved[0] + span
        },
        redo: {
            kind,
            from: finalIndex,
            to: finalIndex + span
        }
    };
}
/**
 * Returns the selections a step puts back. Only the steps whose replaced actions moved the selection
 * do: a change selects the cells it wrote, a move selects what was moved, where it was before an undo
 * and where it went after a redo. Every other step leaves the selection alone.
 *
 * @param {UndoRedoStep} step The step.
 * @returns {StepSelection}
 */ function describeStepSelection(step) {
    switch(step.actionType){
        case 'change':
            {
                const cells = toCellsSelection(step.selected);
                return {
                    undo: cells,
                    redo: cells
                };
            }
        case 'row_move':
            return describeMoveSelection('rows', step.rows, step.finalRowIndex);
        case 'col_move':
            return describeMoveSelection('columns', step.columns, step.finalColumnIndex);
        case 'move_cells':
            return {
                undo: toCellsSelection([
                    step.sourceRange
                ]),
                redo: toCellsSelection([
                    step.targetRange
                ])
            };
        default:
            return NO_SELECTION;
    }
}
/**
 * Builds the public undo step for a settled transaction. Its `actionType` is the name of the
 * transaction's outermost operation – the names the replaced action classes used (`change`,
 * `remove_row`, `col_sort`, ...) for the operations they covered. The fields beyond that are the
 * ones those actions exposed and hooks have been reading, derived from the journal or attached by the
 * operation itself; the snapshots and the journal are deliberately not on it, because hooks receive
 * the step as it is.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {OperationTransaction} transaction The settled transaction.
 * @param {GridStateSnapshot} before The grid state before the step.
 * @param {Array} selectionAtOpen The selection when the step started.
 * @returns {object} The step and the selections its undo and redo put back.
 */ export function createStep(hot, transaction, before, selectionAtOpen) {
    let fields;
    if (transaction.name === 'change') {
        const changes = collectChanges(hot, transaction.journal);
        fields = {
            changes,
            selected: selectChangedCells(changes, selectionAtOpen)
        };
    } else {
        fields = describeStructuralStep(hot, transaction, before);
    }
    const step = {
        ...transaction.details,
        ...fields,
        actionType: transaction.name,
        source: transaction.source,
        operations: transaction.operations.slice(),
        sources: transaction.sources.slice()
    };
    return {
        step,
        selection: describeStepSelection(step)
    };
}
