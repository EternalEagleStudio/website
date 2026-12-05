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
    get buildChangesAndRowData () {
        return buildChangesAndRowData;
    },
    get buildManualUpdateRowPayloads () {
        return buildManualUpdateRowPayloads;
    },
    get commitRowsUpdate () {
        return commitRowsUpdate;
    },
    get enqueueMutation () {
        return enqueueMutation;
    },
    get filterChangesForBatchedServerUpdate () {
        return filterChangesForBatchedServerUpdate;
    },
    get findVisualRowById () {
        return findVisualRowById;
    },
    get getRowIdByVisualRow () {
        return getRowIdByVisualRow;
    },
    get handleBeforeAlterForCrud () {
        return handleBeforeAlterForCrud;
    },
    get isMissingRowId () {
        return isMissingRowId;
    },
    get prepareUpdateFromChanges () {
        return prepareUpdateFromChanges;
    },
    get queueCrud () {
        return queueCrud;
    },
    get readRowIdAtPhysicalRowOrUndefined () {
        return readRowIdAtPhysicalRowOrUndefined;
    },
    get readRowIdOrUndefined () {
        return readRowIdOrUndefined;
    },
    get revertChangeTuples () {
        return revertChangeTuples;
    },
    get rowIdsFromAlterRemove () {
        return rowIdsFromAlterRemove;
    },
    get runAfterRowsMutation () {
        return runAfterRowsMutation;
    },
    get runAfterRowsMutationError () {
        return runAfterRowsMutationError;
    },
    get runBeforeRowsMutation () {
        return runBeforeRowsMutation;
    },
    get runManualUpdateRowsMutation () {
        return runManualUpdateRowsMutation;
    },
    get runUpdateFromChanges () {
        return runUpdateFromChanges;
    },
    get shouldIgnoreAfterChangeForServerUpdate () {
        return shouldIgnoreAfterChangeForServerUpdate;
    },
    get validateRowChanges () {
        return validateRowChanges;
    }
});
const _function = require("../../../helpers/function");
const _console = require("../../../helpers/console");
const _errors = require("../../../helpers/errors");
const _constants = require("../constants");
function runBeforeRowsMutation(hot, operation, payload) {
    if (hot.runHooks('beforeRowsMutation', operation, payload) === false) {
        return false;
    }
    return undefined;
}
function runAfterRowsMutation(hot, operation, payload) {
    hot.runHooks('afterRowsMutation', operation, payload);
}
function runAfterRowsMutationError(hot, operation, err, payload) {
    hot.runHooks('afterRowsMutationError', operation, err, payload);
}
function enqueueMutation(state, fn) {
    const mutationPromise = state.tail.then(fn);
    state.tail = mutationPromise.catch(()=>{});
    return mutationPromise;
}
function getRowIdByVisualRow(hot, rowIdOption, visualRow) {
    if (typeof rowIdOption !== 'string' && !(0, _function.isFunction)(rowIdOption)) {
        return undefined;
    }
    const physicalRow = hot.toPhysicalRow(visualRow);
    return physicalRow === null ? undefined : hot.getRowIdAtPhysicalRow(physicalRow) ?? undefined;
}
function readRowIdAtPhysicalRowOrUndefined(hot, rowIdOption, physicalRow) {
    if (physicalRow === null || typeof rowIdOption !== 'string' && !(0, _function.isFunction)(rowIdOption)) {
        return undefined;
    }
    try {
        return hot.getRowIdAtPhysicalRow(physicalRow) ?? undefined;
    } catch (err) {
        (0, _console.error)('Reading the row id failed:', err);
        return undefined;
    }
}
function readRowIdOrUndefined(hot, rowIdOption, visualRow) {
    try {
        return getRowIdByVisualRow(hot, rowIdOption, visualRow);
    } catch (err) {
        (0, _console.error)('Reading the row id failed:', err);
        return undefined;
    }
}
function isMissingRowId(id) {
    return id === undefined || id === null;
}
function findVisualRowById(hot, rowIdOption, rowId) {
    for(let row = 0; row < hot.countRows(); row += 1){
        if (getRowIdByVisualRow(hot, rowIdOption, row) === rowId) {
            return row;
        }
    }
    return -1;
}
function rowIdsFromAlterRemove(hot, rowIdOption, index, amount) {
    const ids = [];
    const n = ()=>hot.countRows();
    const pushRange = (start, amt)=>{
        for(let r = 0; r < amt; r += 1){
            const v = start + r;
            if (v >= 0 && v < n()) {
                const id = readRowIdOrUndefined(hot, rowIdOption, v);
                if (isMissingRowId(id)) {
                    (0, _errors.throwWithCause)((0, _constants.dataProviderErrorRemoveMissingRowId)(v));
                }
                ids.push(id);
            }
        }
    };
    if (Array.isArray(index)) {
        index.forEach(([gi, ga])=>{
            const start = gi === undefined || gi === null ? Math.max(0, n() - (ga ?? 1)) : Math.max(0, gi);
            pushRange(start, ga ?? 1);
        });
    } else {
        const amt = typeof amount === 'number' && amount >= 1 ? amount : 1;
        const start = index === undefined || index === null ? Math.max(0, n() - amt) : Math.max(0, index);
        pushRange(start, amt);
    }
    return ids;
}
function buildChangesAndRowData(hot, rowChanges) {
    const visualRow = rowChanges[0][0];
    const rowData = hot.getSourceDataAtRow(hot.toPhysicalRow(visualRow));
    const isObj = rowData && typeof rowData === 'object' && !Array.isArray(rowData);
    const changesObj = {};
    rowChanges.forEach(([, prop, , nv])=>{
        const col = typeof prop === 'number' ? prop : hot.propToCol(prop);
        const key = isObj ? hot.colToProp(col) : col;
        changesObj[key] = nv;
    });
    let rowDataWithChanges;
    if (Array.isArray(rowData)) {
        rowDataWithChanges = [
            ...rowData
        ];
        rowChanges.forEach(([, prop, , nv])=>{
            const col = typeof prop === 'number' ? prop : hot.propToCol(prop);
            rowDataWithChanges[col] = nv;
        });
    } else if (isObj) {
        rowDataWithChanges = {
            ...rowData,
            ...changesObj
        };
    } else {
        rowDataWithChanges = {
            ...changesObj
        };
    }
    return {
        changesObj,
        rowData: rowDataWithChanges
    };
}
function revertChangeTuples(hot, changeTuples) {
    if (!changeTuples?.length) {
        return;
    }
    hot.batch(()=>{
        changeTuples.forEach(([row, prop, oldVal])=>{
            hot.setDataAtRowProp(row, prop, oldVal, 'DataProvider.revert');
        });
    });
}
function validateRowChanges(hot, visualRow, changes) {
    const entries = Object.entries(changes);
    if (entries.length === 0) {
        return Promise.resolve(true);
    }
    return new Promise((resolve)=>{
        let pending = entries.length;
        let valid = true;
        const done = ()=>{
            pending -= 1;
            if (pending === 0) {
                resolve(valid);
            }
        };
        entries.forEach(([prop, value])=>{
            const col = hot.propToCol(prop);
            if (col === null || col === undefined || col < 0) {
                done();
                return;
            }
            const cellMeta = hot.getCellMeta(visualRow, col);
            if (!hot.getCellValidator(cellMeta)) {
                done();
                return;
            }
            hot.validateCell(value, cellMeta, (result)=>{
                if (result === false && cellMeta.allowInvalid === false) {
                    valid = false;
                }
                done();
            }, 'DataProvider.updateRows');
        });
    });
}
function shouldIgnoreAfterChangeForServerUpdate(hasOnRowsUpdate, changes, source) {
    if (!hasOnRowsUpdate || !changes?.length) {
        return true;
    }
    if (source === 'DataProvider.revert') {
        return true;
    }
    if (!_constants.DATA_PROVIDER_BATCH_UPDATE_SOURCES.has(source)) {
        return true;
    }
    return false;
}
function filterChangesForBatchedServerUpdate(hot, changes) {
    if (!changes) {
        return [];
    }
    const tuples = changes;
    const real = tuples.filter((c)=>c[2] !== c[3]);
    if (real.length === 0) {
        return [];
    }
    return real.filter((c)=>{
        if (c[0] === null) {
            return false;
        }
        // A write past the last column still lands locally (deprecated, skipped from 20.0.0 on), so it
        // keeps its index and reaches the server too, as it did before `propToCol()` could answer `null`.
        const col = hot.propToCol(c[1]) ?? (typeof c[1] === 'number' ? c[1] : null);
        if (col === null || col === undefined || col < 0) {
            return false;
        }
        return hot.getCellMetaTransient(c[0], col).valid !== false;
    });
}
function buildManualUpdateRowPayloads(hot, rowIdOption, rows) {
    return rows.map((p)=>{
        const visualRow = findVisualRowById(hot, rowIdOption, p.id);
        let rowData;
        if (visualRow >= 0) {
            rowData = hot.getSourceDataAtRow(hot.toPhysicalRow(visualRow));
        } else if (p.rowData !== undefined) {
            rowData = p.rowData;
        } else {
            rowData = {};
        }
        return {
            id: p.id,
            changes: p.changes,
            rowData: rowData && typeof rowData === 'object' ? rowData : {}
        };
    });
}
async function commitRowsUpdate(hot, callbacks, rowPayloads, options = {}) {
    const onRowsUpdate = callbacks.getOnRowsUpdate();
    if (!(0, _function.isFunction)(onRowsUpdate)) {
        return;
    }
    const payload = {
        rows: rowPayloads
    };
    const { revertOptimistic } = options;
    const { onRequestFailed, runAfterRowsMutation: afterMutation = (op, p)=>runAfterRowsMutation(hot, op, p), runAfterRowsMutationError: afterMutationError = (op, e, p)=>runAfterRowsMutationError(hot, op, e, p), render = ()=>hot.render() } = callbacks;
    try {
        await onRowsUpdate(rowPayloads);
    } catch (err) {
        afterMutationError('update', err, payload);
        callbacks.logError('Row update failed:', err);
        if ((0, _function.isFunction)(revertOptimistic)) {
            revertOptimistic();
        }
        render();
        onRequestFailed?.('update', err);
        return;
    }
    try {
        afterMutation('update', payload);
        await callbacks.fetchData();
    } catch (err) {
        afterMutationError('update', err, payload);
        callbacks.logError('Data reload failed:', err);
        if ((0, _function.isFunction)(revertOptimistic)) {
            revertOptimistic();
        }
        render();
    // Do not call `onRequestFailed('fetch', err)` here: `fetchData` already surfaces fetch errors (and rethrows).
    }
}
async function runManualUpdateRowsMutation(hot, ctx, rowPayloads) {
    const { getRowIdOption, commitRowsUpdate: commitUpdate } = ctx;
    const payload = {
        rows: rowPayloads
    };
    if (runBeforeRowsMutation(hot, 'update', payload) === false) {
        return;
    }
    const rowIdOption = getRowIdOption();
    const validationResults = await Promise.all(rowPayloads.map(async (p)=>{
        const visualRow = findVisualRowById(hot, rowIdOption, p.id);
        if (visualRow < 0) {
            return true;
        }
        return validateRowChanges(hot, visualRow, p.changes ?? {});
    }));
    if (hot.isDestroyed) {
        return;
    }
    if (validationResults.some((ok)=>!ok)) {
        runAfterRowsMutationError(hot, 'update', new Error('Row update validation failed'), payload);
        (0, _console.error)('Row update failed: validation failed for one or more cells');
        return;
    }
    await commitUpdate(rowPayloads);
}
/**
 * Finds the visual row that holds a row id when an update runs, or the row the payload was read from when the id
 * is missing or the lookup throws (a `rowId` function that throws on another row).
 *
 * @param {Core} hot Handsontable instance.
 * @param {*} id The row id of the payload.
 * @param {number} visualRow The visual row the payload was read from.
 * @returns {number|null} The visual row, or `null` when no row holds the id.
 */ function findRowOfPayload(hot, id, visualRow) {
    if (isMissingRowId(id)) {
        return visualRow;
    }
    try {
        return hot.getVisualRowById(id);
    } catch (err) {
        (0, _console.error)('Reading the row id failed:', err);
        return visualRow;
    }
}
/**
 * Validates every row of an update against its cells' validators. Validated when the update runs
 * (`findsRowsById`), a row is found by its id, so an update queued behind another save's refetch validates the
 * record it was made on, wherever the refetch put it; a record the refetch did not bring back is not validated
 * here, and its update goes to the server by its id. Validated right away, the rows are the ones the payloads were
 * read from.
 *
 * @param {Core} hot Handsontable instance.
 * @param {number[]} sortedRows The visual rows, in the order of `rowPayloads`.
 * @param {object[]} rowPayloads The per-row payloads.
 * @param {boolean} findsRowsById Whether to find each row by its id.
 * @returns {Promise<boolean[]>} One result per row.
 */ function validatePreparedRows(hot, sortedRows, rowPayloads, findsRowsById) {
    return Promise.all(sortedRows.map((vr, i)=>{
        const { id, changes } = rowPayloads[i];
        const visualRow = findsRowsById ? findRowOfPayload(hot, id, vr) : vr;
        return visualRow === null ? Promise.resolve(true) : validateRowChanges(hot, visualRow, changes);
    }));
}
function prepareUpdateFromChanges(hot, rowIdOption, changes, options = {}) {
    const byRow = new Map();
    changes.forEach((ch)=>{
        const vr = ch[0];
        if (!byRow.has(vr)) {
            byRow.set(vr, []);
        }
        byRow.get(vr).push(ch);
    });
    const sortedRows = [
        ...byRow.keys()
    ].sort((a, b)=>a - b);
    const rowPayloads = sortedRows.map((vr)=>{
        const { changesObj, rowData } = buildChangesAndRowData(hot, byRow.get(vr));
        return {
            id: readRowIdOrUndefined(hot, rowIdOption, vr),
            changes: changesObj,
            rowData
        };
    });
    return {
        sortedRows,
        rowPayloads,
        validation: options.validateNow ? validatePreparedRows(hot, sortedRows, rowPayloads, false) : undefined
    };
}
/**
 * Points every change tuple of an update at the visual row that holds its record now, found by the id of its row
 * payload (`findRowOfPayload()`), so a revert that runs after a refetch moved the rows writes the previous values
 * into the records that were edited. A change whose record no row holds any more is left out.
 *
 * @param {Core} hot Handsontable instance.
 * @param {Array} changes Change tuples `[visualRow, prop, oldVal, newVal][]`.
 * @param {number[]} sortedRows The visual rows the payloads were read from, in the order of `rowPayloads`.
 * @param {object[]} rowPayloads The per-row payloads.
 * @returns {Array} The change tuples, addressed to the rows their records have now.
 */ function readdressChangesById(hot, changes, sortedRows, rowPayloads) {
    const currentRows = new Map();
    sortedRows.forEach((visualRow, i)=>{
        currentRows.set(visualRow, findRowOfPayload(hot, rowPayloads[i].id, visualRow));
    });
    return changes.flatMap((change)=>{
        const [visualRow, prop, oldValue, newValue] = change;
        const currentRow = currentRows.get(visualRow);
        if (currentRow === null) {
            return [];
        }
        return [
            [
                currentRow ?? visualRow,
                prop,
                oldValue,
                newValue
            ]
        ];
    });
}
async function runUpdateFromChanges(hot, ctx, changes, prepared) {
    const { getRowIdOption, commitRowsUpdate: commitFn, revertChanges } = ctx;
    const { sortedRows, rowPayloads, validation } = prepared ?? prepareUpdateFromChanges(hot, getRowIdOption(), changes);
    const payload = {
        rows: rowPayloads
    };
    const revertTuples = (0, _function.isFunction)(revertChanges) ? revertChanges : (tuples)=>revertChangeTuples(hot, tuples);
    const revert = ()=>revertTuples(readdressChangesById(hot, changes, sortedRows, rowPayloads));
    if (rowPayloads.some((p)=>isMissingRowId(p.id))) {
        revert();
        runAfterRowsMutationError(hot, 'update', new Error(_constants.DATA_PROVIDER_ERROR_UPDATE_MISSING_ROW_ID), payload);
        (0, _console.error)('Row update failed:', _constants.DATA_PROVIDER_ERROR_UPDATE_MISSING_ROW_ID);
        hot.render();
        return;
    }
    if (runBeforeRowsMutation(hot, 'update', payload) === false) {
        revert();
        return;
    }
    const ok = await (validation ?? validatePreparedRows(hot, sortedRows, rowPayloads, true));
    if (hot.isDestroyed) {
        return;
    }
    if (ok.some((v)=>!v)) {
        revert();
        runAfterRowsMutationError(hot, 'update', new Error('Row update validation failed'), payload);
        (0, _console.error)('Row update failed: validation failed for one or more cells');
        hot.render();
        return;
    }
    await commitFn(rowPayloads, {
        revertOptimistic: revert
    });
}
function queueCrud(ctx, operation, payload, userPromiseFn, onSuccess) {
    const { enqueueMutation: enqueue, runBeforeRowsMutation: beforeMut, runAfterRowsMutation: afterMut, runAfterRowsMutationError: afterMutErr, logError: logErr, onRequestFailed } = ctx;
    return enqueue(async ()=>{
        if (beforeMut(operation, payload) === false) {
            return;
        }
        const mutationLabel = operation === 'create' ? 'Row create' : 'Row remove';
        try {
            await userPromiseFn();
        } catch (err) {
            afterMutErr(operation, err, payload);
            logErr(`${mutationLabel} failed:`, err);
            onRequestFailed?.(operation, err);
            return;
        }
        try {
            afterMut(operation, payload);
            await onSuccess();
        } catch (err) {
            afterMutErr(operation, err, payload);
            logErr('Data reload failed:', err);
        // Do not call `onRequestFailed('fetch', err)` here: `onSuccess` is typically `fetchData`, which already surfaces fetch errors (and rethrows).
        }
    });
}
/**
 * @param {object} ctx Same shape as `handleBeforeAlterForCrud()`.
 * @param {'insert_row_above'|'insert_row_below'} action Insert direction.
 * @param {number|Array|undefined|null} index Row index or alter grouping.
 * @param {number} amount Row count when `index` is a number.
 * @returns {boolean|undefined} `false` when the alter is handled.
 */ function handleInsertRowAlterForCrud(ctx, action, index, amount) {
    const { hot, getOnRowsCreate, getRowId, createRows } = ctx;
    if (!(0, _function.isFunction)(getOnRowsCreate())) {
        return;
    }
    const n = hot.countSourceRows();
    if (hot.getSettings().maxRows === n) {
        return;
    }
    const position = action === 'insert_row_below' ? 'below' : 'above';
    const visualIndex = index ?? (position === 'below' ? n : 0);
    void createRows({
        position,
        referenceRowId: typeof visualIndex === 'number' && visualIndex >= 0 ? getRowId(visualIndex) : undefined,
        rowsAmount: typeof amount === 'number' && amount >= 1 ? amount : 1
    });
    return false;
}
/**
 * @param {object} ctx Same shape as `handleBeforeAlterForCrud()`.
 * @param {number|Array|undefined|null} index Row index or alter grouping.
 * @param {number} amount Row count when `index` is a number.
 * @returns {boolean|undefined} `false` when the alter is handled.
 */ function handleRemoveRowAlterForCrud(ctx, index, amount) {
    const { hot, getOnRowsRemove, getRowIdOption, removeRows } = ctx;
    if (!(0, _function.isFunction)(getOnRowsRemove())) {
        return;
    }
    const rowIds = rowIdsFromAlterRemove(hot, getRowIdOption(), index, amount);
    if (rowIds.length === 0) {
        return;
    }
    void removeRows(rowIds);
    return false;
}
function handleBeforeAlterForCrud(ctx, action, index, amount) {
    if (action === 'insert_row_above' || action === 'insert_row_below') {
        return handleInsertRowAlterForCrud(ctx, action, index, amount);
    }
    if (action === 'remove_row') {
        return handleRemoveRowAlterForCrud(ctx, index, amount);
    }
}
