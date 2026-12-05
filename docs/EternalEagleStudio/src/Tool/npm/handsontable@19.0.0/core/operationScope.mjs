function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
/**
 * The hold handed out when no transaction is open. Its continuation runs as a plain call.
 */ const DETACHED_HOLD = Object.freeze({
    resume: (callback)=>callback(),
    release: ()=>{}
});
var /**
   * The transactions running right now. The top one receives the journal entries. There is
   * normally at most one: a held transaction leaves the stack until its continuation resumes.
   */ _stack = /*#__PURE__*/ new WeakMap(), /**
   * The id the next transaction gets.
   */ _nextId = /*#__PURE__*/ new WeakMap(), /**
   * How many suppression scopes are open. While it is above zero no transaction opens and nothing
   * is journaled.
   */ _suppressDepth = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether the write paths record journal entries. Off until a consumer (UndoRedo) asks for
   * them, so a grid without one pays nothing on its write paths.
   */ _journaling = /*#__PURE__*/ new WeakMap(), /**
   * Called when a new transaction opens.
   */ _openListeners = /*#__PURE__*/ new WeakMap(), /**
   * Called when a transaction settles.
   */ _settleListeners = /*#__PURE__*/ new WeakMap(), /**
   * The transactions that settled, so none settles twice.
   */ _settled = /*#__PURE__*/ new WeakMap(), /**
   * The transactions whose continuation threw. Another hold of such a transaction may never be
   * released – a validator that throws never leaves the validators queue, so the change waiting for
   * the queue never resumes – so it settles as soon as none of its operations runs.
   */ _broken = /*#__PURE__*/ new WeakMap(), /**
   * The order each journal entry was recorded in, across every transaction – what puts the entries of
   * two transactions that ran interleaved back into one sequence.
   */ _entryOrder = /*#__PURE__*/ new WeakMap(), /**
   * The order the next journal entry gets.
   */ _nextEntryOrder = /*#__PURE__*/ new WeakMap(), /**
   * The hold handed out while the scope is suppressed. Its continuation runs suppressed too: an
   * asynchronous continuation keeps the recording context of the call that started it, so a validator
   * answering after an undo returned does not record what it writes.
   */ _suppressedHold = /*#__PURE__*/ new WeakMap(), /**
   * Runs a held transaction's continuation. The transaction goes back on top of the stack for the
   * duration of the callback, so the writes it makes are journaled into it rather than into
   * whatever transaction happens to be open when the validator answers.
   *
   * @param {OperationTransaction} transaction The held transaction.
   * @param {Function} callback The continuation.
   * @returns {*} The callback's return value.
   */ _runInside = /*#__PURE__*/ new WeakSet(), /**
   * Settles a transaction once none of its operations runs and no hold is left – or, for one whose
   * continuation threw, once none of its operations runs.
   *
   * @param {OperationTransaction} transaction The transaction.
   */ _settleIfDone = /*#__PURE__*/ new WeakSet(), /**
   * Hands a finished transaction to the settle listeners, once.
   *
   * @param {OperationTransaction} transaction The transaction.
   */ _settle = /*#__PURE__*/ new WeakSet();
/**
 * Groups the grid's mutating operations into transactions – one per user action.
 *
 * Core opens an operation in each mutating entry point (`setDataAtCell`, `alter`, `setCellMeta`,
 * `batch`, ...) and plugins open one in each public mutator. The first operation opens a
 * transaction, the ones nested inside it only join it, and the transaction settles when the last of
 * them returns. A change that waits for an asynchronous validator takes a hold, so its transaction
 * settles only once the change has been applied.
 *
 * The scope never swallows an error: an operation that throws marks the transaction as aborted and
 * still closes it, so a failed operation cannot leave the scope stuck open. A continuation that throws
 * settles its transaction without waiting for the transaction's other holds, which may never be
 * released; a hold of it resumed later runs as an operation of its own.
 */ export class OperationScope {
    /**
   * Returns the transaction the next journal entry belongs to, or `null` when no transaction is
   * open or the scope is suppressed.
   *
   * @returns {OperationTransaction|null}
   */ current() {
        if (_class_private_field_get(this, _suppressDepth) > 0) {
            return null;
        }
        return _class_private_field_get(this, _stack)[_class_private_field_get(this, _stack).length - 1] ?? null;
    }
    /**
   * Tells whether a transaction is open (and the scope is not suppressed).
   *
   * @returns {boolean}
   */ isActive() {
        return this.current() !== null;
    }
    /**
   * Tells whether the scope is suppressed.
   *
   * @returns {boolean}
   */ isSuppressed() {
        return _class_private_field_get(this, _suppressDepth) > 0;
    }
    /**
   * Turns the journal on or off.
   *
   * @param {boolean} enabled `true` to record journal entries.
   */ setJournaling(enabled) {
        _class_private_field_set(this, _journaling, enabled);
    }
    /**
   * Returns the transaction a write path should record its journal entry in, or `null` when
   * nothing is to be recorded (journaling is off, no transaction is open, or the scope is
   * suppressed). Write paths call it once and skip the extra reads a journal entry needs when it
   * returns `null`.
   *
   * @returns {OperationTransaction|null}
   */ getRecordingTransaction() {
        return _class_private_field_get(this, _journaling) ? this.current() : null;
    }
    /**
   * Appends a journal entry to the recording transaction. Does nothing when no transaction records.
   *
   * @param {object} journalOp The entry to append.
   */ record(journalOp) {
        const transaction = this.getRecordingTransaction();
        if (transaction !== null) {
            this.append(transaction, journalOp);
        }
    }
    /**
   * Appends a journal entry to a transaction and stamps the order it was recorded in.
   *
   * @param {OperationTransaction} transaction The transaction.
   * @param {object} journalOp The entry to append.
   */ append(transaction, journalOp) {
        transaction.journal.push(journalOp);
        _class_private_field_get(this, _entryOrder).set(journalOp, _class_private_field_get(this, _nextEntryOrder));
        _class_private_field_set(this, _nextEntryOrder, _class_private_field_get(this, _nextEntryOrder) + 1);
    }
    /**
   * Returns the order a journal entry was recorded in, across every transaction.
   *
   * @param {object} journalOp The entry.
   * @returns {number} `0` for an entry this scope did not record.
   */ getEntryOrder(journalOp) {
        return _class_private_field_get(this, _entryOrder).get(journalOp) ?? 0;
    }
    /**
   * Tells whether no journal entry was recorded after the given one, in any transaction. A change may
   * be merged into an earlier entry only then, or it would be replayed out of order when its step is
   * put together with another transaction's.
   *
   * @param {object} journalOp The entry.
   * @returns {boolean}
   */ isLatestEntry(journalOp) {
        return _class_private_field_get(this, _entryOrder).get(journalOp) === _class_private_field_get(this, _nextEntryOrder) - 1;
    }
    /**
   * Attaches public details to the open transaction – but only when called from the outermost
   * operation itself. A nested operation describes nothing: the transaction is the outer action,
   * and the details of one of its parts (the index of an `alter()` inside a `batch()`) would
   * misdescribe it.
   *
   * @param {object} details The details to merge in.
   */ describe(details) {
        const transaction = this.current();
        if (transaction !== null && transaction.depth === 1) {
            Object.assign(transaction.details, details);
        }
    }
    /**
   * Runs the callback as an operation. Nested inside an open transaction, it joins it; otherwise it
   * opens a new one, which settles when the callback returns (or throws).
   *
   * @param {string} name The operation name.
   * @param {string|undefined} source The operation source.
   * @param {Function} callback The operation.
   * @returns {*} The callback's return value.
   */ run(name, source, callback) {
        this.enter(name, source);
        let threw = true;
        try {
            const result = callback();
            threw = false;
            return result;
        } finally{
            this.leave(threw);
        }
    }
    /**
   * Starts an operation. Each call must be matched by one `leave()` call – prefer `run()`.
   *
   * @param {string} name The operation name.
   * @param {string|undefined} source The operation source.
   */ enter(name, source) {
        if (_class_private_field_get(this, _suppressDepth) > 0) {
            return;
        }
        const openTransaction = _class_private_field_get(this, _stack)[_class_private_field_get(this, _stack).length - 1];
        if (openTransaction) {
            openTransaction.depth += 1;
            openTransaction.operations.push(name);
            openTransaction.sources.push(source);
            return;
        }
        const transaction = {
            id: _class_private_field_get(this, _nextId),
            name,
            source,
            operations: [
                name
            ],
            sources: [
                source
            ],
            journal: [],
            details: {},
            depth: 1,
            holds: 0,
            aborted: false
        };
        _class_private_field_set(this, _nextId, _class_private_field_get(this, _nextId) + 1);
        _class_private_field_get(this, _stack).push(transaction);
        // `enter()` either opens the transaction or does not: a listener that throws takes it off the
        // stack again, or every later operation would join it and nothing would settle anymore. The
        // caller's `leave()` never runs, since `run()` enters outside its `try`.
        try {
            _class_private_field_get(this, _openListeners).forEach((listener)=>listener(transaction));
        } catch (error) {
            _class_private_field_get(this, _stack).splice(_class_private_field_get(this, _stack).lastIndexOf(transaction), 1);
            throw error;
        }
    }
    /**
   * Ends the operation started by the matching `enter()` call.
   *
   * @param {boolean} [threw=false] `true` when the operation threw.
   */ leave(threw = false) {
        if (_class_private_field_get(this, _suppressDepth) > 0) {
            return;
        }
        const transaction = _class_private_field_get(this, _stack)[_class_private_field_get(this, _stack).length - 1];
        if (!transaction) {
            return;
        }
        if (threw) {
            transaction.aborted = true;
        }
        transaction.depth -= 1;
        if (transaction.depth > 0) {
            return;
        }
        _class_private_field_get(this, _stack).pop();
        _class_private_method_get(this, _settleIfDone, settleIfDone).call(this, transaction);
    }
    /**
   * Takes a hold on the open transaction, so it does not settle until the hold is released. Used by
   * a change that waits for an asynchronous validator: the transaction must record the values the
   * change writes once the validator answers.
   *
   * @returns {OperationHold}
   */ hold() {
        if (_class_private_field_get(this, _suppressDepth) > 0) {
            return _class_private_field_get(this, _suppressedHold);
        }
        const transaction = this.current();
        if (transaction === null) {
            return DETACHED_HOLD;
        }
        transaction.holds += 1;
        let released = false;
        return {
            resume: (callback)=>{
                if (released || _class_private_field_get(this, _suppressDepth) > 0) {
                    return callback();
                }
                // A transaction that settled early (its other continuation threw) is recorded already, so
                // what arrives late is an operation of its own.
                if (_class_private_field_get(this, _settled).has(transaction)) {
                    return this.run(transaction.name, transaction.source, callback);
                }
                return _class_private_method_get(this, _runInside, runInside).call(this, transaction, callback);
            },
            release: ()=>{
                if (released) {
                    return;
                }
                released = true;
                transaction.holds -= 1;
                _class_private_method_get(this, _settleIfDone, settleIfDone).call(this, transaction);
            }
        };
    }
    /**
   * Runs the callback with nothing recorded and no transaction opened – used while a recorded state
   * is being restored, so the restore cannot record itself.
   *
   * @param {Function} callback The callback to run.
   * @returns {*} The callback's return value.
   */ suppress(callback) {
        _class_private_field_set(this, _suppressDepth, _class_private_field_get(this, _suppressDepth) + 1);
        try {
            return callback();
        } finally{
            _class_private_field_set(this, _suppressDepth, _class_private_field_get(this, _suppressDepth) - 1);
        }
    }
    /**
   * Registers a listener called when a new transaction opens.
   *
   * @param {Function} listener The listener.
   */ addOpenListener(listener) {
        _class_private_field_get(this, _openListeners).add(listener);
    }
    /**
   * Removes a listener registered by `addOpenListener()`.
   *
   * @param {Function} listener The listener.
   */ removeOpenListener(listener) {
        _class_private_field_get(this, _openListeners).delete(listener);
    }
    /**
   * Registers a listener called when a transaction settles.
   *
   * @param {Function} listener The listener.
   */ addSettleListener(listener) {
        _class_private_field_get(this, _settleListeners).add(listener);
    }
    /**
   * Removes a listener registered by `addSettleListener()`.
   *
   * @param {Function} listener The listener.
   */ removeSettleListener(listener) {
        _class_private_field_get(this, _settleListeners).delete(listener);
    }
    /**
   * Drops every open transaction and listener. Nothing settles after this call.
   */ destroy() {
        _class_private_field_get(this, _stack).length = 0;
        _class_private_field_get(this, _openListeners).clear();
        _class_private_field_get(this, _settleListeners).clear();
        _class_private_field_set(this, _journaling, false);
    }
    constructor(){
        _class_private_method_init(this, _runInside);
        _class_private_method_init(this, _settleIfDone);
        _class_private_method_init(this, _settle);
        _class_private_field_init(this, _stack, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _nextId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _suppressDepth, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _journaling, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _openListeners, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _settleListeners, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _settled, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _broken, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _entryOrder, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _nextEntryOrder, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _suppressedHold, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _stack, []);
        _class_private_field_set(this, _nextId, 1);
        _class_private_field_set(this, _suppressDepth, 0);
        _class_private_field_set(this, _journaling, false);
        _class_private_field_set(this, _openListeners, new Set());
        _class_private_field_set(this, _settleListeners, new Set());
        _class_private_field_set(this, _settled, new WeakSet());
        _class_private_field_set(this, _broken, new WeakSet());
        _class_private_field_set(this, _entryOrder, new WeakMap());
        _class_private_field_set(this, _nextEntryOrder, 1);
        _class_private_field_set(this, _suppressedHold, Object.freeze({
            resume: (callback)=>this.suppress(callback),
            release: ()=>{}
        }));
    }
}
function runInside(transaction, callback) {
    const isOpen = _class_private_field_get(this, _stack).includes(transaction);
    if (!isOpen) {
        _class_private_field_get(this, _stack).push(transaction);
    }
    transaction.depth += 1;
    let threw = true;
    try {
        const result = callback();
        threw = false;
        return result;
    } finally{
        if (threw) {
            transaction.aborted = true;
            _class_private_field_get(this, _broken).add(transaction);
        }
        transaction.depth -= 1;
        if (!isOpen) {
            const position = _class_private_field_get(this, _stack).lastIndexOf(transaction);
            if (position !== -1) {
                _class_private_field_get(this, _stack).splice(position, 1);
            }
        }
        // The last hold can be released inside its own continuation, while `depth` still counted it.
        _class_private_method_get(this, _settleIfDone, settleIfDone).call(this, transaction);
    }
}
function settleIfDone(transaction) {
    if (transaction.depth === 0 && (transaction.holds === 0 || _class_private_field_get(this, _broken).has(transaction))) {
        _class_private_method_get(this, _settle, settle).call(this, transaction);
    }
}
function settle(transaction) {
    if (_class_private_field_get(this, _settled).has(transaction)) {
        return;
    }
    _class_private_field_get(this, _settled).add(transaction);
    _class_private_field_get(this, _settleListeners).forEach((listener)=>listener(transaction));
}
