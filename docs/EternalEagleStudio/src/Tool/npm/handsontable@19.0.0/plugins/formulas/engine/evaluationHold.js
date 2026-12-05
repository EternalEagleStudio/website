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
    get beginHeldEngineWrite () {
        return beginHeldEngineWrite;
    },
    get beginHeldSheetWrite () {
        return beginHeldSheetWrite;
    },
    get collectHeldDependents () {
        return collectHeldDependents;
    },
    get flushEvaluationHold () {
        return flushEvaluationHold;
    },
    get flushEvaluationHoldNow () {
        return flushEvaluationHoldNow;
    },
    get isEvaluationHeld () {
        return isEvaluationHeld;
    },
    get isEvaluationHolder () {
        return isEvaluationHolder;
    },
    get joinEvaluationHold () {
        return joinEvaluationHold;
    },
    get leaveEvaluationHold () {
        return leaveEvaluationHold;
    },
    get leaveResumedHolders () {
        return leaveResumedHolders;
    },
    get recordHeldWrite () {
        return recordHeldWrite;
    },
    get runAfterEvaluationFlush () {
        return runAfterEvaluationFlush;
    },
    get runEngineBatch () {
        return runEngineBatch;
    },
    get settleEvaluationHold () {
        return settleEvaluationHold;
    },
    get takeHeldRecalculations () {
        return takeHeldRecalculations;
    }
});
const _pluginEngineWrite = require("../indexSyncer/pluginEngineWrite");
const holdsByEngine = new WeakMap();
/**
 * @param {object} engine The engine.
 * @returns {object} A hold with no holder.
 */ function createHold(engine) {
    const hold = {
        holders: new Set(),
        owned: false,
        suspending: false,
        resuming: 0,
        heldWriteKind: null,
        listening: false,
        changed: [],
        recalculations: [],
        afterFlush: [],
        onSettled: null,
        onSuspended: ()=>{
            hold.owned = hold.suspending;
        },
        onResumed: (changes)=>onEvaluationResumed(engine, hold, changes)
    };
    return hold;
}
/**
 * Ends the hold: detaches it from the engine and hands its recalculations over.
 *
 * @param {object} engine The engine.
 * @param {object} hold The hold.
 * @param {Function} onSettled Validates the recalculations.
 */ function endHold(engine, hold, onSettled) {
    holdsByEngine.delete(engine);
    if (hold.listening) {
        engine.off('evaluationSuspended', hold.onSuspended);
        engine.off('evaluationResumed', hold.onResumed);
        hold.listening = false;
    }
    onSettled(hold.recalculations);
}
/**
 * The bookkeeping of every resume while the hold is open, whoever makes it: the plugin's own flush, a
 * host's `engine.batch()` or `resumeEvaluation()`, the `SHEET()`/`SHEETS()` refresh. The engine emits
 * `valuesUpdated` before this event, and a listener of that one can suspend the engine again, so the
 * ownership is given up and the deferred reads run only when the engine is still resumed. The plugin's
 * own flush claims its resume once it returns (`claimOwnRecalculation()`): a listener of `valuesUpdated`
 * that writes again makes its resumes first, and those must not take the cells of the writes the flush
 * resumes.
 *
 * @param {object} engine The engine.
 * @param {object} hold The hold.
 * @param {Array} changes The change list of the resume.
 */ function onEvaluationResumed(engine, hold, changes) {
    hold.recalculations.push({
        dependents: changes,
        changed: hold.changed
    });
    hold.changed = [];
    hold.heldWriteKind = null;
    if (engine.isEvaluationSuspended()) {
        return;
    }
    hold.owned = false;
    const afterFlush = hold.afterFlush;
    hold.afterFlush = [];
    afterFlush.forEach((read)=>read());
    if (hold.holders.size === 0 && hold.onSettled !== null) {
        endHold(engine, hold, hold.onSettled);
    }
}
/**
 * Gives the plugin's own resume the cells of the writes it resumed. The `evaluationResumed` listener has
 * recorded that resume already, with the cells written while it ran (a listener of its `valuesUpdated`
 * that wrote and suspended the engine again): those are still held, for the next recalculation.
 *
 * @param {object} hold The hold.
 * @param {Array} changes The change list the resume returned, the one its event carried.
 * @param {Array} changed The cells of the writes it resumed.
 */ function claimOwnRecalculation(hold, changes, changed) {
    for(let index = hold.recalculations.length - 1; index >= 0; index--){
        const recalculation = hold.recalculations[index];
        if (recalculation.dependents === changes) {
            recalculation.changed.forEach((cell)=>hold.changed.push(cell));
            hold.recalculations[index] = {
                dependents: changes,
                changed
            };
            return;
        }
    }
    hold.recalculations.push({
        dependents: changes,
        changed
    });
}
/**
 * @param {object} engine The engine.
 * @param {object} [hold] Its hold.
 * @returns {boolean} `true` when the engine is suspended by the plugin's own `suspendEvaluation()`.
 */ function isOwned(engine, hold) {
    return hold !== undefined && hold.owned && engine.isEvaluationSuspended();
}
/**
 * @param {*} change An engine change or a written cell (`{ address }`).
 * @returns {string|null} The key of its cell address, or `null` for a change with no cell (a named expression).
 */ function addressKey(change) {
    const address = typeof change === 'object' && change !== null ? change.address : undefined;
    return typeof address?.sheet === 'number' ? `${address.sheet}:${address.row}:${address.col}` : null;
}
function joinEvaluationHold(engine, holder) {
    let hold = holdsByEngine.get(engine);
    if (hold === undefined) {
        hold = createHold(engine);
        holdsByEngine.set(engine, hold);
    }
    hold.holders.add(holder);
    hold.onSettled = null;
}
function leaveEvaluationHold(engine, holder) {
    const hold = holdsByEngine.get(engine);
    return hold !== undefined && hold.holders.delete(holder) && hold.holders.size === 0;
}
function leaveResumedHolders(engine) {
    const hold = holdsByEngine.get(engine);
    if (hold === undefined || hold.holders.size === 0) {
        return false;
    }
    let left = false;
    hold.holders.forEach((holder)=>{
        if (holder.isDestroyed === true || !holder.isExecutionSuspended()) {
            hold.holders.delete(holder);
            left = true;
        }
    });
    return left && hold.holders.size === 0;
}
function settleEvaluationHold(engine, onSettled) {
    const hold = holdsByEngine.get(engine);
    if (hold === undefined || hold.holders.size > 0 || hold.resuming > 0) {
        return;
    }
    if (engine.isEvaluationSuspended() && hold.listening) {
        hold.onSettled = onSettled;
        return;
    }
    endHold(engine, hold, onSettled);
}
function isEvaluationHolder(engine, holder) {
    return holdsByEngine.get(engine)?.holders.has(holder) === true;
}
function isEvaluationHeld(engine) {
    return !!engine && engine.isEvaluationSuspended() && isOwned(engine, holdsByEngine.get(engine));
}
/**
 * Recalculates the writes held on an engine when they are of another kind than the write about to join
 * them. The engine reports the changes of a suspension that set cells and then moved them at the addresses
 * from before the move, and the dependents of a cell write must not include what a removal broke
 * (`#REF!`): without a hold, they do not.
 *
 * @param {object} engine The engine.
 * @param {object} hold Its hold.
 * @param {string} kind The kind of the write.
 */ function flushHeldWritesOfOtherKind(engine, hold, kind) {
    if (isOwned(engine, hold) && hold.heldWriteKind !== null && hold.heldWriteKind !== kind) {
        flushEvaluationHold(engine);
    }
}
function beginHeldEngineWrite(engine, movesCells = false) {
    const hold = holdsByEngine.get(engine);
    if (hold === undefined) {
        return false;
    }
    const kind = movesCells ? 'moves' : 'cells';
    flushHeldWritesOfOtherKind(engine, hold, kind);
    if (engine.isEvaluationSuspended()) {
        if (hold.owned) {
            hold.heldWriteKind = kind;
        }
        return hold.owned;
    }
    if (hold.holders.size === 0) {
        return false;
    }
    if (!hold.listening) {
        engine.on('evaluationSuspended', hold.onSuspended);
        engine.on('evaluationResumed', hold.onResumed);
        hold.listening = true;
    }
    hold.suspending = true;
    try {
        engine.suspendEvaluation();
    } finally{
        hold.suspending = false;
    }
    hold.owned = true;
    hold.heldWriteKind = kind;
    return true;
}
function beginHeldSheetWrite(engine) {
    const hold = engine ? holdsByEngine.get(engine) : undefined;
    if (!engine || hold === undefined) {
        return;
    }
    flushHeldWritesOfOtherKind(engine, hold, 'moves');
    if (isOwned(engine, hold)) {
        hold.heldWriteKind = 'moves';
    }
}
function runEngineBatch(engine, fn, { joinsAnySuspension = false, movesCells = false } = {}) {
    if (beginHeldEngineWrite(engine, movesCells) || joinsAnySuspension && engine.isEvaluationSuspended()) {
        fn();
        return [];
    }
    return engine.batch(fn);
}
function flushEvaluationHold(engine) {
    if (!engine || !engine.isEvaluationSuspended()) {
        return;
    }
    const hold = holdsByEngine.get(engine);
    if (!isOwned(engine, hold)) {
        return;
    }
    (0, _pluginEngineWrite.withPluginEngineWrite)(engine, ()=>{
        // The cells of the writes this resume recalculates. A listener of its `valuesUpdated` that writes again
        // starts the list afresh.
        const changed = hold.changed;
        let changes = [];
        hold.changed = [];
        hold.heldWriteKind = null;
        hold.resuming += 1;
        try {
            changes = engine.resumeEvaluation();
        } finally{
            hold.resuming -= 1;
        }
        claimOwnRecalculation(hold, changes, changed);
    });
}
function flushEvaluationHoldNow(engine) {
    const hold = holdsByEngine.get(engine);
    if (!isOwned(engine, hold)) {
        return null;
    }
    const from = hold.recalculations.length;
    flushEvaluationHold(engine);
    const dependents = new Map();
    const changed = [];
    hold.recalculations.splice(from).forEach((recalculation)=>{
        recalculation.dependents.forEach((change)=>{
            const key = addressKey(change);
            if (key !== null) {
                dependents.set(key, change);
            }
        });
        recalculation.changed.forEach((cell)=>changed.push(cell));
    });
    return {
        dependents: Array.from(dependents.values()),
        changed
    };
}
function takeHeldRecalculations(engine) {
    const hold = engine ? holdsByEngine.get(engine) : undefined;
    if (hold === undefined || hold.resuming > 0) {
        return [];
    }
    return hold.recalculations.splice(0);
}
function recordHeldWrite(engine, changedCells) {
    const hold = engine ? holdsByEngine.get(engine) : undefined;
    if (!engine || !isOwned(engine, hold)) {
        return false;
    }
    changedCells.forEach((cell)=>hold.changed.push(cell));
    return true;
}
function runAfterEvaluationFlush(engine, read) {
    const hold = engine ? holdsByEngine.get(engine) : undefined;
    if (!engine || !isOwned(engine, hold)) {
        return false;
    }
    hold.afterFlush.push(read);
    return true;
}
function collectHeldDependents(recalculations) {
    const dependents = new Map();
    recalculations.forEach(({ dependents: changes, changed })=>{
        if (changed.length === 0) {
            return;
        }
        const written = new Set(changed.map(addressKey));
        changes.forEach((change)=>{
            const key = addressKey(change);
            if (key !== null && !written.has(key)) {
                dependents.set(key, change);
            }
        });
    });
    return Array.from(dependents.values());
}
