import { isFunction } from '../../../helpers/function.mjs';
import { error as logError } from '../../../helpers/console.mjs';
import { throwWithCause } from '../../../helpers/errors.mjs';
import { DATA_PROVIDER_BATCH_UPDATE_SOURCES, DATA_PROVIDER_ERROR_UPDATE_MISSING_ROW_ID, dataProviderErrorRemoveMissingRowId } from '../constants.mjs';
/**
 * Runs `beforeRowsMutation`. Return `false` from a listener to cancel.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string} operation Mutation kind (`create`, `update`, or `remove`).
 * @param {object} payload Hook payload (`RowMutationPayload` in `types/plugins/dataProvider/dataProvider.d.ts`).
 * @returns {boolean|undefined} `false` when canceled.
 */ export function runBeforeRowsMutation(hot, operation, payload) {
    if (hot.runHooks('beforeRowsMutation', operation, payload) === false) {
        return false;
    }
    return undefined;
}
/**
 * Runs `afterRowsMutation`.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string} operation Mutation kind (`create`, `update`, or `remove`).
 * @param {object} payload Hook payload (`RowMutationPayload` in `types/plugins/dataProvider/dataProvider.d.ts`).
 * @returns {void}
 */ export function runAfterRowsMutation(hot, operation, payload) {
    hot.runHooks('afterRowsMutation', operation, payload);
}
/**
 * Runs `afterRowsMutationError`.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string} operation Mutation kind (`create`, `update`, or `remove`).
 * @param {Error} err Failure from the server callback.
 * @param {object} payload Hook payload (`RowMutationPayload` in `types/plugins/dataProvider/dataProvider.d.ts`).
 * @returns {void}
 */ export function runAfterRowsMutationError(hot, operation, err, payload) {
    hot.runHooks('afterRowsMutationError', operation, err, payload);
}
/**
 * Appends a mutation onto the queue so concurrent CRUD runs sequentially.
 *
 * @param {{ tail: Promise<void> }} state Mutable queue tail (mutated).
 * @param {function(): Promise<void>|void} fn Async work for one mutation.
 * @returns {Promise<void>}
 */ export function enqueueMutation(state, fn) {
    const mutationPromise = state.tail.then(fn);
    state.tail = mutationPromise.catch(()=>{});
    return mutationPromise;
}
/**
 * Row id for a visual row index. The id comes from Core's row identity, which reads `dataProvider.rowId` from the
 * settings and applies it to the source row itself. `getSourceDataAtRow()` would hand over a copy that
 * `dataDotNotation` rebuilds, turning a literal dotted key into a nested object, so a string key would read a
 * different value from the one the cell shows.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string|Function|undefined|null} rowIdOption `rowId` from config. Only its kind is checked: without a string
 * or function key there is no id, the same rule Core uses before it falls back to the grid-level `rowId`.
 * @param {number} visualRow Visual row index.
 * @returns {*|undefined}
 */ export function getRowIdByVisualRow(hot, rowIdOption, visualRow) {
    if (typeof rowIdOption !== 'string' && !isFunction(rowIdOption)) {
        return undefined;
    }
    const physicalRow = hot.toPhysicalRow(visualRow);
    return physicalRow === null ? undefined : hot.getRowIdAtPhysicalRow(physicalRow) ?? undefined;
}
/**
 * Reads the id of a physical row, the way `readRowIdOrUndefined()` reads the id of a visual one: `undefined` without
 * a string or function key, or when the key function throws (logged).
 *
 * @param {Core} hot Handsontable instance.
 * @param {string|Function|undefined|null} rowIdOption `rowId` from config.
 * @param {number|null} physicalRow Physical row index, or `null` for a record that is gone.
 * @returns {*|undefined}
 */ export function readRowIdAtPhysicalRowOrUndefined(hot, rowIdOption, physicalRow) {
    if (physicalRow === null || typeof rowIdOption !== 'string' && !isFunction(rowIdOption)) {
        return undefined;
    }
    try {
        return hot.getRowIdAtPhysicalRow(physicalRow) ?? undefined;
    } catch (err) {
        logError('Reading the row id failed:', err);
        return undefined;
    }
}
/**
 * Reads the id of a row for a CRUD payload. A function key that throws is logged and read as a missing id, so an
 * update takes the missing-id path (revert, `afterRowsMutationError`) instead of rejecting inside the mutation
 * queue, where nothing would report it, and a removal raises the missing-id error instead of the key's own.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string|Function|undefined|null} rowIdOption `rowId` from config.
 * @param {number} visualRow Visual row index.
 * @returns {*|undefined}
 */ export function readRowIdOrUndefined(hot, rowIdOption, visualRow) {
    try {
        return getRowIdByVisualRow(hot, rowIdOption, visualRow);
    } catch (err) {
        logError('Reading the row id failed:', err);
        return undefined;
    }
}
/**
 * True when a value cannot be used as a server row id (`null` and `undefined` only).
 *
 * @param {*} id Resolved row id.
 * @returns {boolean}
 */ export function isMissingRowId(id) {
    return id === undefined || id === null;
}
/**
 * Finds a visual row index for a row id.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string|Function|undefined|null} rowIdOption `rowId` from config.
 * @param {*} rowId Row id.
 * @returns {number} Visual row index or -1 when not found.
 */ export function findVisualRowById(hot, rowIdOption, rowId) {
    for(let row = 0; row < hot.countRows(); row += 1){
        if (getRowIdByVisualRow(hot, rowIdOption, row) === rowId) {
            return row;
        }
    }
    return -1;
}
/**
 * Collects row ids (or row snapshots) for `remove_row` alter ranges, including grouped indices.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string|Function|undefined|null} rowIdOption `rowId` from config.
 * @param {number|Array|undefined|null} index Visual start index or `[[index, amount], ...]`.
 * @param {number} amount Row count when `index` is scalar.
 * @returns {Array<*>}
 * @throws {Error} When `rowId` resolves to null or undefined for a row in range.
 */ export function rowIdsFromAlterRemove(hot, rowIdOption, index, amount) {
    const ids = [];
    const n = ()=>hot.countRows();
    const pushRange = (start, amt)=>{
        for(let r = 0; r < amt; r += 1){
            const v = start + r;
            if (v >= 0 && v < n()) {
                const id = readRowIdOrUndefined(hot, rowIdOption, v);
                if (isMissingRowId(id)) {
                    throwWithCause(dataProviderErrorRemoveMissingRowId(v));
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
/**
 * Builds `changes` map and merged `rowData` for one visual row from Handsontable change tuples.
 *
 * @param {Core} hot Handsontable instance.
 * @param {Array} rowChanges Tuples `[visualRow, prop, oldVal, newVal]` for one row.
 * @returns {{ changesObj: object, rowData: object|Array }}
 */ export function buildChangesAndRowData(hot, rowChanges) {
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
/**
 * Reverts optimistic cell edits after a failed server update.
 *
 * @param {Core} hot Handsontable instance.
 * @param {Array} changeTuples `[visualRow, prop, oldVal, newVal][]`.
 * @returns {void}
 */ export function revertChangeTuples(hot, changeTuples) {
    if (!changeTuples?.length) {
        return;
    }
    hot.batch(()=>{
        changeTuples.forEach(([row, prop, oldVal])=>{
            hot.setDataAtRowProp(row, prop, oldVal, 'DataProvider.revert');
        });
    });
}
/**
 * Whether every changed cell passes validator when `allowInvalid` is false.
 *
 * @param {Core} hot Handsontable instance.
 * @param {number} visualRow Visual row index.
 * @param {object} changes Prop-keyed new values.
 * @returns {Promise<boolean>}
 */ export function validateRowChanges(hot, visualRow, changes) {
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
/**
 * True when `afterChange` should not enqueue a batched `onRowsUpdate`.
 *
 * @param {boolean} hasOnRowsUpdate Whether `onRowsUpdate` is configured.
 * @param {Array} changes Change list from `afterChange`.
 * @param {string} [source] Change source.
 * @returns {boolean}
 */ export function shouldIgnoreAfterChangeForServerUpdate(hasOnRowsUpdate, changes, source) {
    if (!hasOnRowsUpdate || !changes?.length) {
        return true;
    }
    if (source === 'DataProvider.revert') {
        return true;
    }
    if (!DATA_PROVIDER_BATCH_UPDATE_SOURCES.has(source)) {
        return true;
    }
    return false;
}
/**
 * Filters change tuples to those with real edits and passing cell `valid` meta. A change whose row is `null` landed
 * on a record a trimming map took out of the visual space while it waited for its validator; DataProvider cannot be
 * combined with TrimRows, and its filtering refetches through `loadData()`, which drops a waiting change, so such a
 * change has no row to save and is skipped.
 *
 * @param {Core} hot Handsontable instance.
 * @param {Array} changes `[visualRow, prop, oldVal, newVal][]`.
 * @returns {Array} Subset safe to send to the server update path.
 */ export function filterChangesForBatchedServerUpdate(hot, changes) {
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
/**
 * Builds `{ id, changes, rowData }` payloads for programmatic `updateRows`.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string|Function|undefined|null} rowIdOption `rowId` from config.
 * @param {object[]} rows Caller payloads `{ id, changes, rowData? }`.
 * @returns {object[]}
 */ export function buildManualUpdateRowPayloads(hot, rowIdOption, rows) {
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
/**
 * Calls `onRowsUpdate`, success/error hooks, then re-fetches or re-renders.
 */ export async function commitRowsUpdate(hot, callbacks, rowPayloads, options = {}) {
    const onRowsUpdate = callbacks.getOnRowsUpdate();
    if (!isFunction(onRowsUpdate)) {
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
        if (isFunction(revertOptimistic)) {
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
        if (isFunction(revertOptimistic)) {
            revertOptimistic();
        }
        render();
    // Do not call `onRequestFailed('fetch', err)` here: `fetchData` already surfaces fetch errors (and rethrows).
    }
}
/**
 *
 */ export async function runManualUpdateRowsMutation(hot, ctx, rowPayloads) {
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
        logError('Row update failed: validation failed for one or more cells');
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
        logError('Reading the row id failed:', err);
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
/**
 * Groups cell changes by row and builds one `{ id, changes, rowData }` payload per row from the rows the grid
 * shows now. With `validateNow`, the cells are validated now too, against the same rows.
 *
 * @param {Core} hot Handsontable instance.
 * @param {string|Function|undefined|null} rowIdOption `rowId` from config.
 * @param {Array} changes Filtered change tuples `[visualRow, prop, oldVal, newVal][]`.
 * @param {object} [options] Optional flags.
 * @param {boolean} [options.validateNow] Starts the validation now instead of when the update runs.
 * @returns {object}
 */ export function prepareUpdateFromChanges(hot, rowIdOption, changes, options = {}) {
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
/**
 * Groups cell changes by row, validates, then commits a single batched `onRowsUpdate`.
 *
 * @param {Core} hot Handsontable instance.
 * @param {object} ctx Row resolution and commit.
 * @param {function(): string|Function|undefined|null} ctx.getRowIdOption Current `rowId` config.
 * @param {function(object[], object): Promise<void>} ctx.commitRowsUpdate Commits payloads (e.g. server + refetch).
 * @param {function(Array): void} [ctx.revertChanges] Restores the previous values of the change tuples; the
 * default writes them back into the grid.
 * @param {Array} changes Filtered change tuples `[visualRow, prop, oldVal, newVal][]`.
 * @param {object} [prepared] Payloads built earlier by `prepareUpdateFromChanges()`; built now when omitted.
 * @returns {Promise<void>} Settles without touching the grid when it is destroyed while the validation runs.
 */ export async function runUpdateFromChanges(hot, ctx, changes, prepared) {
    const { getRowIdOption, commitRowsUpdate: commitFn, revertChanges } = ctx;
    const { sortedRows, rowPayloads, validation } = prepared ?? prepareUpdateFromChanges(hot, getRowIdOption(), changes);
    const payload = {
        rows: rowPayloads
    };
    const revertTuples = isFunction(revertChanges) ? revertChanges : (tuples)=>revertChangeTuples(hot, tuples);
    const revert = ()=>revertTuples(readdressChangesById(hot, changes, sortedRows, rowPayloads));
    if (rowPayloads.some((p)=>isMissingRowId(p.id))) {
        revert();
        runAfterRowsMutationError(hot, 'update', new Error(DATA_PROVIDER_ERROR_UPDATE_MISSING_ROW_ID), payload);
        logError('Row update failed:', DATA_PROVIDER_ERROR_UPDATE_MISSING_ROW_ID);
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
        logError('Row update failed: validation failed for one or more cells');
        hot.render();
        return;
    }
    await commitFn(rowPayloads, {
        revertOptimistic: revert
    });
}
/**
 *
 */ export function queueCrud(ctx, operation, payload, userPromiseFn, onSuccess) {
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
    if (!isFunction(getOnRowsCreate())) {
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
    if (!isFunction(getOnRowsRemove())) {
        return;
    }
    const rowIds = rowIdsFromAlterRemove(hot, getRowIdOption(), index, amount);
    if (rowIds.length === 0) {
        return;
    }
    void removeRows(rowIds);
    return false;
}
/**
 * Handles `beforeAlter` for server-backed row insert/remove when DataProvider CRUD is configured.
 *
 * @param {object} ctx Context.
 * @param {Core} ctx.hot - Handsontable instance.
 * @param {function(): *} ctx.getOnRowsCreate - Returns configured `onRowsCreate` when present.
 * @param {function(): *} ctx.getOnRowsRemove - Returns configured `onRowsRemove` when present.
 * @param {function(): string|Function|undefined|null} ctx.getRowIdOption - Returns current `rowId` setting.
 * @param {function(number): *} ctx.getRowId - Row id for a visual index (public API).
 * @param {function(object): Promise<void>|void} ctx.createRows - Invokes server create path.
 * @param {function(*|*[]): Promise<void>|void} ctx.removeRows - Invokes server remove path.
 * @param {string} action Alter action name.
 * @param {number|Array|undefined|null} index Row index, grouped `[[index, amount], ...]`, or undefined (alter default).
 * @param {number} amount Row count when `index` is a number.
 * @returns {boolean|undefined} False when alter is handled here.
 */ export function handleBeforeAlterForCrud(ctx, action, index, amount) {
    if (action === 'insert_row_above' || action === 'insert_row_below') {
        return handleInsertRowAlterForCrud(ctx, action, index, amount);
    }
    if (action === 'remove_row') {
        return handleRemoveRowAlterForCrud(ctx, index, amount);
    }
}
