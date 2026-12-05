/**
 * Tells whether a change source marks a correction a validator writes through a nested `setDataAtCell()`. Such a
 * correction belongs to the change it corrects, so it opens no ledger call of its own.
 *
 * @param {*} source The change source.
 * @returns {boolean}
 */ export function isValidatorCorrection(source) {
    return typeof source === 'string' && source.endsWith('Validator');
}
const accessorIds = new WeakMap();
let accessorCount = 0;
/**
 * Builds the key a write to a cell is ordered by. It names the cell the write lands on: the record,
 * which `applyChanges()` writes to (the id of the record core tracks for the change, or the visual row of a
 * row the write creates), and the property. A data accessor function is the property of its column, so the
 * function itself names the column and survives a column move. An unbound column has no property, so the
 * visual column stands in for it.
 *
 * @param row The key of the record the change writes to.
 * @param prop The property of the change.
 * @param visualColumn The visual column of the change.
 * @returns {string}
 */ export function getCellWriteKey(row, prop, visualColumn) {
    if (typeof prop === 'string' || typeof prop === 'number') {
        return `${row}:p${prop}`;
    }
    if (typeof prop === 'function') {
        if (!accessorIds.has(prop)) {
            accessorCount += 1;
            accessorIds.set(prop, accessorCount);
        }
        return `${row}:f${accessorIds.get(prop)}`;
    }
    return `${row}:c${typeof visualColumn === 'function' ? '' : visualColumn}`;
}
/**
 * Orders the writes to one cell that wait on a validator, so the last write made to a cell wins
 * whatever order the validators answer in. A write is dropped only when a NEWER write to the cell has
 * already been applied. A newer write that is still queued does not overtake it, because that write may
 * yet be rejected under `allowInvalid: false`, and the older value would be lost with it.
 *
 * An entry lives only while a call holds a write to the cell.
 *
 * @returns {Function} Opens the ledger of one `validateChanges()` call.
 */ export function createWriteLedger() {
    const cells = new Map();
    let sequence = 0;
    return function open() {
        sequence += 1;
        const callSequence = sequence;
        const keys = new Set();
        const changeKeys = new Map();
        return {
            register (change, key, cellMeta, structureVersion) {
                changeKeys.set(change, {
                    key,
                    cellMeta,
                    structureVersion
                });
                if (keys.has(key)) {
                    return;
                }
                keys.add(key);
                const entry = cells.get(key);
                if (entry) {
                    entry.inflight += 1;
                } else {
                    cells.set(key, {
                        applied: 0,
                        inflight: 1
                    });
                }
            },
            answered (change, valid) {
                const registered = changeKeys.get(change);
                if (registered) {
                    registered.valid = valid;
                }
            },
            claim (changes, restoreValidity) {
                for(let i = changes.length - 1; i >= 0; i--){
                    const registered = changeKeys.get(changes[i]);
                    const entry = registered === undefined ? undefined : cells.get(registered.key);
                    if (!registered || !entry) {
                        continue;
                    }
                    const isOvertaken = entry.applied > callSequence;
                    const valid = isOvertaken ? entry.valid : registered.valid;
                    if (isOvertaken) {
                        changes.splice(i, 1);
                    }
                    if (typeof valid === 'boolean') {
                        restoreValidity(registered.cellMeta, valid, registered.structureVersion);
                    }
                }
            },
            settle (changes) {
                changes.forEach((change)=>{
                    const registered = changeKeys.get(change);
                    const entry = registered === undefined ? undefined : cells.get(registered.key);
                    if (registered && entry && entry.applied < callSequence) {
                        entry.applied = callSequence;
                        entry.valid = registered.valid ?? entry.valid;
                    }
                });
            },
            release () {
                keys.forEach((key)=>{
                    const entry = cells.get(key);
                    if (!entry) {
                        return;
                    }
                    entry.inflight -= 1;
                    if (entry.inflight <= 0) {
                        cells.delete(key);
                    }
                });
                keys.clear();
            }
        };
    };
}
