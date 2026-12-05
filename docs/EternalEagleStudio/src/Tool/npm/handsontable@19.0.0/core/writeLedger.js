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
    get createWriteLedger () {
        return createWriteLedger;
    },
    get getCellWriteKey () {
        return getCellWriteKey;
    },
    get isValidatorCorrection () {
        return isValidatorCorrection;
    }
});
function isValidatorCorrection(source) {
    return typeof source === 'string' && source.endsWith('Validator');
}
const accessorIds = new WeakMap();
let accessorCount = 0;
function getCellWriteKey(row, prop, visualColumn) {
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
function createWriteLedger() {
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
