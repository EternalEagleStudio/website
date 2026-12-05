import type { JournalOp } from '../dataMap/dataJournal';
/**
 * One user action, from the first mutating call to the moment it settles. Every operation that runs
 * while it is open – a nested `setDataAtCell`, an `alter` inside a `batch`, the rows `minSpareRows`
 * adds behind a paste – joins it instead of opening one of its own, so the action is recorded as a
 * single step.
 */
export interface OperationTransaction {
    /**
     * A number unique within the grid's lifetime, increasing in the order the transactions opened.
     */
    readonly id: number;
    /**
     * The name of the outermost operation. It describes the whole transaction.
     */
    readonly name: string;
    /**
     * The source of the outermost operation.
     */
    readonly source: string | undefined;
    /**
     * The name of every operation that ran inside the transaction, the outermost one first.
     */
    readonly operations: string[];
    /**
     * The source of every operation that ran inside the transaction, in the same order as `operations`.
     */
    readonly sources: Array<string | undefined>;
    /**
     * The ordered record of data and cell meta changes the transaction made. Filled only while
     * journaling is enabled (see `OperationScope#setJournaling`).
     */
    readonly journal: JournalOp[];
    /**
     * Public details the outermost operation attached to the transaction (see
     * `OperationScope#describe`) – for example the index an `alter()` call was given. UndoRedo hands
     * them to its hooks as fields of the undo step.
     */
    readonly details: Record<string, unknown>;
    /**
     * How many synchronous operations of this transaction are still running.
     */
    depth: number;
    /**
     * How many asynchronous continuations (a validator the change waits for) are still pending.
     */
    holds: number;
    /**
     * Set when an operation of this transaction threw.
     */
    aborted: boolean;
}
/**
 * A pending asynchronous continuation of a transaction. `resume()` runs the continuation inside the
 * transaction it was taken from, and `release()` tells the scope that nothing more will run for it.
 */
export interface OperationHold {
    /**
     * Runs the callback inside the transaction the hold was taken from.
     */
    resume<T>(callback: () => T): T;
    /**
     * Releases the hold. The transaction settles once no operation of it runs and no hold is left.
     */
    release(): void;
}
type OpenListener = (transaction: OperationTransaction) => void;
type SettleListener = (transaction: OperationTransaction) => void;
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
 */
export declare class OperationScope {
    #private;
    /**
     * Returns the transaction the next journal entry belongs to, or `null` when no transaction is
     * open or the scope is suppressed.
     *
     * @returns {OperationTransaction|null}
     */
    current(): OperationTransaction | null;
    /**
     * Tells whether a transaction is open (and the scope is not suppressed).
     *
     * @returns {boolean}
     */
    isActive(): boolean;
    /**
     * Tells whether the scope is suppressed.
     *
     * @returns {boolean}
     */
    isSuppressed(): boolean;
    /**
     * Turns the journal on or off.
     *
     * @param {boolean} enabled `true` to record journal entries.
     */
    setJournaling(enabled: boolean): void;
    /**
     * Returns the transaction a write path should record its journal entry in, or `null` when
     * nothing is to be recorded (journaling is off, no transaction is open, or the scope is
     * suppressed). Write paths call it once and skip the extra reads a journal entry needs when it
     * returns `null`.
     *
     * @returns {OperationTransaction|null}
     */
    getRecordingTransaction(): OperationTransaction | null;
    /**
     * Appends a journal entry to the recording transaction. Does nothing when no transaction records.
     *
     * @param {object} journalOp The entry to append.
     */
    record(journalOp: JournalOp): void;
    /**
     * Appends a journal entry to a transaction and stamps the order it was recorded in.
     *
     * @param {OperationTransaction} transaction The transaction.
     * @param {object} journalOp The entry to append.
     */
    append(transaction: OperationTransaction, journalOp: JournalOp): void;
    /**
     * Returns the order a journal entry was recorded in, across every transaction.
     *
     * @param {object} journalOp The entry.
     * @returns {number} `0` for an entry this scope did not record.
     */
    getEntryOrder(journalOp: JournalOp): number;
    /**
     * Tells whether no journal entry was recorded after the given one, in any transaction. A change may
     * be merged into an earlier entry only then, or it would be replayed out of order when its step is
     * put together with another transaction's.
     *
     * @param {object} journalOp The entry.
     * @returns {boolean}
     */
    isLatestEntry(journalOp: JournalOp): boolean;
    /**
     * Attaches public details to the open transaction – but only when called from the outermost
     * operation itself. A nested operation describes nothing: the transaction is the outer action,
     * and the details of one of its parts (the index of an `alter()` inside a `batch()`) would
     * misdescribe it.
     *
     * @param {object} details The details to merge in.
     */
    describe(details: Record<string, unknown>): void;
    /**
     * Runs the callback as an operation. Nested inside an open transaction, it joins it; otherwise it
     * opens a new one, which settles when the callback returns (or throws).
     *
     * @param {string} name The operation name.
     * @param {string|undefined} source The operation source.
     * @param {Function} callback The operation.
     * @returns {*} The callback's return value.
     */
    run<T>(name: string, source: string | undefined, callback: () => T): T;
    /**
     * Starts an operation. Each call must be matched by one `leave()` call – prefer `run()`.
     *
     * @param {string} name The operation name.
     * @param {string|undefined} source The operation source.
     */
    enter(name: string, source: string | undefined): void;
    /**
     * Ends the operation started by the matching `enter()` call.
     *
     * @param {boolean} [threw=false] `true` when the operation threw.
     */
    leave(threw?: boolean): void;
    /**
     * Takes a hold on the open transaction, so it does not settle until the hold is released. Used by
     * a change that waits for an asynchronous validator: the transaction must record the values the
     * change writes once the validator answers.
     *
     * @returns {OperationHold}
     */
    hold(): OperationHold;
    /**
     * Runs the callback with nothing recorded and no transaction opened – used while a recorded state
     * is being restored, so the restore cannot record itself.
     *
     * @param {Function} callback The callback to run.
     * @returns {*} The callback's return value.
     */
    suppress<T>(callback: () => T): T;
    /**
     * Registers a listener called when a new transaction opens.
     *
     * @param {Function} listener The listener.
     */
    addOpenListener(listener: OpenListener): void;
    /**
     * Removes a listener registered by `addOpenListener()`.
     *
     * @param {Function} listener The listener.
     */
    removeOpenListener(listener: OpenListener): void;
    /**
     * Registers a listener called when a transaction settles.
     *
     * @param {Function} listener The listener.
     */
    addSettleListener(listener: SettleListener): void;
    /**
     * Removes a listener registered by `addSettleListener()`.
     *
     * @param {Function} listener The listener.
     */
    removeSettleListener(listener: SettleListener): void;
    /**
     * Drops every open transaction and listener. Nothing settles after this call.
     */
    destroy(): void;
}
export {};
