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
import { BasePlugin } from '../base/index.mjs';
import { registerConflict } from '../base/conflictRegistry.mjs';
import { hasOwnProperty, isObjectEqual } from '../../helpers/object.mjs';
import { throwWithCause } from '../../helpers/errors.mjs';
import { error as logError, warnOnce } from '../../helpers/console.mjs';
import { announce } from '../../utils/a11yAnnouncer.mjs';
import { detachValue, recordCellChange } from '../../dataMap/dataJournal.mjs';
import { Launch, LaunchQueue } from './launchQueue.mjs';
import { getChangeKey, isArrayLike, isProp, toErrorMessage } from './utils.mjs';
import { normalizeRanges } from '../../utils/copiedRanges.mjs';
import { createIndexedLocator, isRowObject } from '../../core/waitingRecords.mjs';
import { decorateCell, undecorateCell } from './decoration.mjs';
import { LOADING_TITLE } from '../../i18n/constants.mjs';
import { LICENSE } from './feature.generated.mjs';
export const PLUGIN_KEY = 'asyncValues';
export const PLUGIN_PRIORITY = 340;
/**
 * The source the plugin writes a resolved value with, unless a request names its own.
 */ export const ASYNC_VALUES_SOURCE = 'AsyncValues.resolve';
export { PENDING_CLASS_NAME, ERROR_CLASS_NAME, INDICATOR_CLASS_NAME, ERROR_MESSAGE_CLASS_NAME, PENDING_MESSAGE_CLASS_NAME, ERROR_MARKER_CLASS_NAME } from './decoration.mjs';
/**
 * The default number of cells per call of a batch source.
 */ const DEFAULT_BATCH_SIZE = 25;
/**
 * The default number of sources running at once: the per-host connection limit of HTTP/1.1 browsers.
 */ const DEFAULT_CONCURRENCY = 6;
/**
 * The answer of a `beforeAsyncValueResolve` listener that discards a value.
 */ const VETOED = Symbol('vetoed');
// NestedRows moves rows through its own data manager without shifting the index mapper, so a physical
// index does not follow its record there.
registerConflict(PLUGIN_KEY, 'nestedRows');
/**
 * The change sources a request's `source` option cannot take: UndoRedo ignores the first three, and core
 * reads a source ending with `Validator` as a validator correcting the value it validates.
 */ const RESERVED_SOURCES = new Set([
    'auto',
    'UndoRedo.undo',
    'UndoRedo.redo'
]);
/**
 * The physical row of an entry.
 *
 * @param {object} entry The entry.
 * @returns {number}
 */ function rowOf(entry) {
    return entry.state.physicalRow;
}
var /**
   * The state of every row, by physical row index. The index mapper shifts the values on a row insert
   * and removal. The map is listed as derived in the undo snapshot, so an undo never brings a pending
   * request or an error back.
   */ _rowsMap = /*#__PURE__*/ new WeakMap(), _states = /*#__PURE__*/ new WeakMap(), _entries = /*#__PURE__*/ new WeakMap(), /**
   * The number of pending entries.
   */ _pendingCount = /*#__PURE__*/ new WeakMap(), /**
   * Whether a request was pending since the last `afterAsyncValuesIdle`.
   */ _busy = /*#__PURE__*/ new WeakMap(), /**
   * How deep the plugin is in a flush. `#afterSettling()` waits for the outermost one, so the idle hook
   * never fires before the flush's own resolve hooks.
   */ _settlingDepth = /*#__PURE__*/ new WeakMap(), /**
   * The settled requests waiting for the next flush.
   */ _settled = /*#__PURE__*/ new WeakMap(), _queue = /*#__PURE__*/ new WeakMap(), /**
   * Cancels the queued flush, or `null` when none is queued.
   */ _cancelFlush = /*#__PURE__*/ new WeakMap(), /**
   * Whether `disablePlugin()` is clearing the requests. A cancel listener that starts a request then
   * gets a canceled result instead of a request that would outlive the plugin.
   */ _disabling = /*#__PURE__*/ new WeakMap(), /**
   * Whether a `loadData()` or `updateData()` is running. Its spare rows fire `afterCreateRow` before
   * `after*Data`, and the row states then belong to the data replacement, not to a row removal.
   */ _replacingData = /*#__PURE__*/ new WeakMap(), /**
   * The row states captured before the running data replacement.
   */ _replacedRows = /*#__PURE__*/ new WeakMap(), /**
   * Whether the running data replacement is a `loadData()` (not an `updateData()`).
   */ _replacingIsLoad = /*#__PURE__*/ new WeakMap(), /**
   * The first error a hook listener threw while the plugin was starting requests. It is thrown again
   * once the call has finished starting everything, so a throwing listener cannot strand other cells.
   */ _deferredError = /*#__PURE__*/ new WeakMap(), /**
   * How deep the plugin is in applying a flush. Calls finalized meanwhile wait in `#readyRuns` until the
   * flush has written.
   */ _applyDepth = /*#__PURE__*/ new WeakMap(), /**
   * The cells whose resolved value the grid stored and that wait for the next save through DataProvider
   * (`saveToDataProvider`): the value the grid stored, by prop and row id. The id is read when the value lands, because a row state
   * is released at once for a call with no write to keep, and an id still names its record after a data
   * replacement moved the row.
   */ _saveQueue = /*#__PURE__*/ new WeakMap(), /**
   * Whether a save is already scheduled for the end of the current task, so values that land one by one
   * (validated ones) share one `updateRows()` call.
   */ _saveScheduled = /*#__PURE__*/ new WeakMap(), /**
   * The calls ready to be finalized once the running flush has written.
   */ _readyRuns = /*#__PURE__*/ new WeakMap(), /**
   * The animation frame that ends the render hold, or `null`. A flush renders at once when no flush
   * rendered in the current frame, and otherwise holds the render (`suspendRender()`) until the frame:
   * separate network responses then render once per frame instead of once per response.
   */ _frame = /*#__PURE__*/ new WeakMap(), /**
   * Whether the plugin holds the grid's render until `#frame`.
   */ _renderHeld = /*#__PURE__*/ new WeakMap(), /**
   * The number of physical rows the plugin last saw, to tell a row count change the index mapper made
   * without any row hook (the Vue wrapper resizes it when its data changes).
   */ _rowCount = /*#__PURE__*/ new WeakMap(), /**
   * The sequence number the next flight takes, so the flights of a cell are ordered across calls.
   */ _flightSequence = /*#__PURE__*/ new WeakMap(), /**
   * The flights of the write that is running, by cell, with the source it writes with. A change tuple
   * that `beforeChange` reports for that source is mapped to its flight in `#flightByChange`.
   */ _writing = /*#__PURE__*/ new WeakMap(), _flightByChange = /*#__PURE__*/ new WeakMap(), _foreignWrites = /*#__PURE__*/ new WeakMap(), /**
   * Whether a cell meta object may still carry `asyncState`, so `disablePlugin()` knows to clear it.
   */ _reportedMeta = /*#__PURE__*/ new WeakMap(), /**
   * Clears `asyncState` and `asyncError` from every stored cell meta object, which `afterGetCellMeta` can no
   * longer do once the plugin is off.
   */ _clearReportedMeta = /*#__PURE__*/ new WeakSet(), /**
   * Throws when the plugin is disabled.
   */ _assertEnabled = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the options of a call, and starts the call's run.
   *
   * @param {object} options The options as passed.
   * @returns {object}
   */ _createRun = /*#__PURE__*/ new WeakSet(), /**
   * Resolves a request's `source` option, with a warning for a reserved one.
   *
   * @param {*} source The option.
   * @returns {string}
   */ _resolveSource = /*#__PURE__*/ new WeakSet(), /**
   * Starts one request per cell of a call, and renders once.
   *
   * @param {object[]} targets The cells.
   * @param {Function} source The value source.
   * @param {object} options The options as passed.
   * @returns {Promise<object[]>}
   */ _startCells = /*#__PURE__*/ new WeakSet(), /**
   * Renders the cells a call started, reports an idle grid when nothing in the call is pending, and
   * throws the first error a hook listener threw meanwhile.
   *
   * @param {object} run The call.
   */ _afterStarting = /*#__PURE__*/ new WeakSet(), /**
   * Runs a hook listener call, keeping the first error it throws for `#afterStarting()`.
   *
   * @param {Function} call The call.
   * @returns {object|null} What the call returned, as `{ value }`, or `null` when it threw.
   */ _runDeferringErrors = /*#__PURE__*/ new WeakSet(), /**
   * Runs `#afterStarting()` for every call, and throws the first error once all of them ran.
   *
   * @param {object[]} runs The calls.
   */ _afterStartingEach = /*#__PURE__*/ new WeakSet(), /**
   * Calls a function for every item, going on past the ones that throw, and stops once the grid is
   * destroyed (a hook listener can destroy it).
   *
   * @param {Array} items The items.
   * @param {Function} call The function.
   * @returns {object|null} The first error, as `{ error }`, or `null`.
   */ _runEach = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the grid was destroyed. `BasePlugin#destroy()` drops `hot`.
   *
   * @returns {boolean}
   */ _isGone = /*#__PURE__*/ new WeakSet(), /**
   * Resolves a cell to its physical row and column property, or `null` when it does not exist.
   *
   * @param {object} cell The cell.
   * @returns {object|null}
   */ _resolveCell = /*#__PURE__*/ new WeakSet(), /**
   * Resolves rows and one column to cells, throwing before anything starts when one does not exist.
   *
   * @param {string|Array} rows `'all'`, or the rows.
   * @param {string|number} prop The property of the column.
   * @returns {object[]}
   */ _resolveRows = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a number is a physical row of the data.
   *
   * @param {number} physicalRow The number.
   * @returns {boolean}
   */ _isPhysicalRow = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a column property names a column of the grid.
   *
   * @param {*} prop The property.
   * @returns {boolean}
   */ _isColumnProp = /*#__PURE__*/ new WeakSet(), /**
   * Returns the id of a physical row, or `null` when the rows have no ids.
   *
   * @param {number} physicalRow Physical row index.
   * @returns {*}
   */ _rowIdOf = /*#__PURE__*/ new WeakSet(), /**
   * Returns the physical row of a row id, or `null` when no row holds it.
   *
   * @param {*} rowId The row id.
   * @returns {number|null}
   */ _physicalRowOfId = /*#__PURE__*/ new WeakSet(), /**
   * Installs a cell's entry: asks `beforeAsyncValueStart`, replaces a previous request, marks the cell
   * pending, and fires `afterAsyncValueStart`. Calls no source. A listener that throws is treated as a
   * veto (`beforeAsyncValueStart`) or ignored (`afterAsyncValueStart`), and its error is thrown again by
   * `#afterStarting()`.
   *
   * @param {object} target The cell.
   * @param {object} run The call.
   * @param {object|null} origin The source to keep for `retry()`.
   * @returns {object} The entry, when one was installed, and the caller's promise.
   */ _install = /*#__PURE__*/ new WeakSet(), /**
   * Starts a request for one cell, without rendering.
   *
   * @param {object} target The cell.
   * @param {Function|Promise} source The value source.
   * @param {object} run The call.
   * @returns {Promise<object>}
   */ _startCell = /*#__PURE__*/ new WeakSet(), /**
   * Starts batched requests for cells, without rendering. A batch whose installing was interrupted by a
   * throwing listener still starts for the cells it has.
   *
   * @param {object[]} targets The cells.
   * @param {Function} source The batch source.
   * @param {object} run The call.
   * @returns {Array<Promise<object>>} The promises, in the order of `targets`.
   */ _startBatches = /*#__PURE__*/ new WeakSet(), /**
   * Queues one call of a batch source for the batch's cells that are still pending when it runs.
   *
   * @param {object} batch The batch.
   * @param {Function} source The batch source.
   */ _launchBatch = /*#__PURE__*/ new WeakSet(), /**
   * Settles a batch's cells from its answer, by index.
   *
   * @param {object[]} entries The cells the batch source was called with.
   * @param {*} values The answer.
   */ _distributeBatch = /*#__PURE__*/ new WeakSet(), /**
   * Starts failed cells again: a cell source per cell, and a batch source in batches per source and call.
   *
   * @param {object[]} failed The failed entries, each with an origin.
   * @returns {Array<Promise<object>>} The promises, in the order of `failed`.
   */ _retry = /*#__PURE__*/ new WeakSet(), /**
   * Builds the context a source receives for a cell.
   *
   * @param {object} entry The entry.
   * @returns {object}
   */ _contextOf = /*#__PURE__*/ new WeakSet(), /**
   * Returns the visual row of a physical row, or `null` when the grid does not show it: a trimmed row, or a
   * row past `maxRows` (`toVisualRow()` ignores the cap, and `setDataAtRowProp()` skips such a row).
   *
   * @param {number} physicalRow Physical row index.
   * @returns {number|null}
   */ _visualRowOf = /*#__PURE__*/ new WeakSet(), /**
   * Reads a cell's source value by its column property. `getSourceDataAtCell()` takes a number as a visual
   * column, so a numeric property (a physical index of array data, or a `columns[].data` index) goes
   * through its visual column first; reading the number directly reads another column once columns are
   * moved or remapped.
   *
   * @param {number} physicalRow Physical row index.
   * @param {string|number} prop The column property.
   * @returns {*}
   */ _readSource = /*#__PURE__*/ new WeakSet(), /**
   * Queues a settled request for the next flush, unless it is no longer the cell's request.
   *
   * @param {object} settled The settled request.
   */ _onSettled = /*#__PURE__*/ new WeakSet(), /**
   * Queues the flush the `flush` setting asks for.
   */ _scheduleFlush = /*#__PURE__*/ new WeakSet(), _flush = /*#__PURE__*/ new WeakMap(), /**
   * Applies a flush's decisions: takes the vetoed entries off their cells, turns the rejected ones into
   * error states, and writes the resolved values.
   *
   * @param {object} decided The decisions (see `#decide()`).
   * @param {object[]} done Collects the requests that settled.
   * @param {Array} cleared Collects the requests the flush cancels, with their reasons.
   * @returns {object|null} The first error a write threw, as `{ error }`, or `null`.
   */ _apply = /*#__PURE__*/ new WeakSet(), /**
   * See `#apply()`.
   *
   * @param {object} decided The decisions (see `#decide()`).
   * @param {object[]} done Collects the requests that settled.
   * @param {Array} cleared Collects the requests the flush cancels, with their reasons.
   * @returns {object|null} The first error a write threw, as `{ error }`, or `null`.
   */ _applyDecisions = /*#__PURE__*/ new WeakSet(), /**
   * Finds the resolved values of a flush that must not be written: a value computed from a `dependsOn`
   * input that the same flush writes (in two flushes it would be canceled by that write), and a value for
   * the cell the user is editing (the user's edit wins).
   *
   * @param {object[]} resolved The resolved requests still pending.
   * @returns {Map} The stale requests' entries, with the reason they are canceled.
   */ _findStaleResults = /*#__PURE__*/ new WeakSet(), /**
   * Splits a flush's settled requests into rejected, vetoed, and resolved ones, asking every
   * `beforeAsyncValueResolve` listener about the resolved values.
   *
   * @param {object[]} settled The settled requests.
   * @returns {object}
   */ _decide = /*#__PURE__*/ new WeakSet(), /**
   * Turns a pending entry into an error state.
   *
   * @param {object} entry The entry.
   * @param {*} error The rejection reason.
   */ _fail = /*#__PURE__*/ new WeakSet(), /**
   * Asks `beforeAsyncValueResolve` about a resolved value.
   *
   * @param {object} entry The entry.
   * @param {*} value The resolved value.
   * @returns {*} The value to write, or `VETOED`.
   */ _askBeforeResolve = /*#__PURE__*/ new WeakSet(), /**
   * Takes a resolved entry off its cell and adds its value to the flush's writes. A call that records an
   * undo step or applies meta keeps the write pending until the grid stores it.
   *
   * @param {object} entry The entry.
   * @param {*} value The value to write.
   * @param {object} writes The flush's writes.
   */ _planWrite = /*#__PURE__*/ new WeakSet(), /**
   * Writes a flush's values without recording them for undo, and renders once: at once when no flush
   * rendered in this animation frame, otherwise when the frame comes (see `#frame`).
   *
   * @param {object} writes The flush's writes.
   * @returns {object|null} The first error a write threw, as `{ error }`, or `null`.
   */ _write = /*#__PURE__*/ new WeakSet(), _onFrame = /*#__PURE__*/ new WeakMap(), /**
   * Ends the render hold at once.
   */ _releaseRender = /*#__PURE__*/ new WeakSet(), _settleResult = /*#__PURE__*/ new WeakMap(), _reportSettled = /*#__PURE__*/ new WeakMap(), /**
   * Counts a pending entry as done for its call and the pending count.
   *
   * @param {object} entry The entry.
   */ _finish = /*#__PURE__*/ new WeakSet(), /**
   * Finalizes a call once its last request has settled and every value it kept has landed or was
   * dropped. Inside a flush it is finalized when the flush has written; anywhere else (a validator's
   * answer, a user's edit) a microtask later, so its step is never recorded inside another operation.
   *
   * @param {object} run The call.
   */ _maybeFinalize = /*#__PURE__*/ new WeakSet(), /**
   * Runs what follows any settle: reports an idle grid. Waits for the outermost flush.
   */ _afterSettling = /*#__PURE__*/ new WeakSet(), /**
   * Finalizes a finished call: forgets its pending writes and, with `undo: 'record'`, journals the ones
   * that landed as one undo step. The step is journaled directly, without writing, so nothing is written
   * again: no open editor is reset and no listener sees the values go back and forth. It is a `'change'`
   * step, so it carries `changes` and `selected` like any edit, with the call's `source`.
   *
   * @param {object} run The call.
   */ _finalizeRun = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether an entry's cell is the selection's active cell.
   *
   * @param {object} entry The entry.
   * @returns {boolean}
   */ _isActiveCell = /*#__PURE__*/ new WeakSet(), /**
   * Removes an entry and fires its cancel hook (see `#detach()` and `#notifyCleared()`).
   *
   * @param {object} entry The entry.
   * @param {string} reason Why the entry is removed.
   */ _clear = /*#__PURE__*/ new WeakSet(), /**
   * Removes an entry from its cell, without running any host code. The request is aborted later, in
   * `#notifyCleared()`, because `abort()` runs the source's own `abort` listeners.
   *
   * @param {object} entry The entry.
   */ _detach = /*#__PURE__*/ new WeakSet(), /**
   * Aborts detached pending requests and reports them as canceled. A detached error state reports
   * nothing. Every promise settles before the first hook runs, so a throwing listener cannot leave
   * another caller's promise pending.
   *
   * @param {Array} cleared The detached entries, each with the reason it was removed.
   */ _notifyCleared = /*#__PURE__*/ new WeakSet(), /**
   * Gives back the concurrency slot of a canceled cell's source when the source has no cell left, and
   * aborts a batch whose cells were all canceled.
   *
   * @param {object} entry The canceled entry.
   */ _releaseSlot = /*#__PURE__*/ new WeakSet(), /**
   * Removes every entry.
   *
   * @param {string} reason Why the entries are removed.
   */ _clearAll = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether an entry is still the pending request of its cell.
   *
   * @param {object} entry The entry.
   * @returns {boolean}
   */ _isPending = /*#__PURE__*/ new WeakSet(), /**
   * Lists the cells whose entries have a status.
   *
   * @param {string} status The status.
   * @returns {object[]}
   */ _listCells = /*#__PURE__*/ new WeakSet(), /**
   * Returns the entry of a cell, by physical row and property.
   *
   * @param {number} physicalRow Physical row index.
   * @param {string|number} prop The column property.
   * @returns {object|undefined}
   */ _getEntry = /*#__PURE__*/ new WeakSet(), /**
   * Returns the entry of a cell, by any reference.
   *
   * @param {object} cell The cell.
   * @returns {object|undefined}
   */ _getEntryAtRef = /*#__PURE__*/ new WeakSet(), /**
   * Returns the state of a row, creating it.
   *
   * @param {number} physicalRow Physical row index.
   * @returns {object}
   */ _getRowState = /*#__PURE__*/ new WeakSet(), /**
   * Drops a row's state once it holds nothing.
   *
   * @param {object} state The row state.
   */ _releaseRowState = /*#__PURE__*/ new WeakSet(), /**
   * Stores an entry in its row.
   *
   * @param {object} entry The entry.
   */ _setEntry = /*#__PURE__*/ new WeakSet(), /**
   * Removes an entry from its row, and the row's state once it is empty.
   *
   * @param {object} entry The entry.
   */ _deleteEntry = /*#__PURE__*/ new WeakSet(), /**
   * Marks an entry's cell for the next paint under `renderMode: 'onChange'`: the state is plugin
   * state, which the paint stamps cannot see.
   *
   * @param {object} entry The entry.
   */ _markChanged = /*#__PURE__*/ new WeakSet(), /**
   * Drops row states that no row holds any more, cancelling their requests.
   *
   * @param {Set} kept The states the map still holds.
   */ _dropRowStates = /*#__PURE__*/ new WeakSet(), _syncRows = /*#__PURE__*/ new WeakMap(), _onRowIndexInit = /*#__PURE__*/ new WeakMap(), /**
   * Detaches the requests a change makes stale: the changed cell's own request, unless the change is one
   * of the plugin's own values landing, and the requests and errors of the cells that depend on it. A
   * change that is not the plugin's own drops the cell's kept write (the change is a step of its own).
   *
   * @param {number} physicalRow Physical row index of the changed cell.
   * @param {string|number} prop The property of the changed cell.
   * @param {string|undefined} source The source of the change.
   * @param {Array} cleared Collects the detached entries, with their reasons.
   * @param {Set} landedGroups Collects the write groups whose flights landed.
   * @param {Array} [change] The change tuple the grid reported. A source write has none.
   */ _onCellChanged = /*#__PURE__*/ new WeakSet(), /**
   * Lands a flight the change event named.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {object} flight The flight.
   * @param {boolean} byTuple Whether the flight was found by its change tuple, not by the source.
   * @param {Set} landedGroups Collects the write groups whose flights landed.
   */ _landFlight = /*#__PURE__*/ new WeakSet(), /**
   * Handles a change that is not one of the plugin's own values: a kept write is not the cell's value any
   * more, and the request is stale. The grid applied the change, so it overtook the flights that were
   * waiting for their validator when the change was written.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {Array} [change] The change tuple the grid reported.
   * @param {Array} cleared Collects the detached entries, with their reasons.
   */ _applyForeignChange = /*#__PURE__*/ new WeakSet(), /**
   * Handles one of the plugin's own values landing. While a later flight to the cell is still in the queue,
   * the value is already outdated: its write is not landed, and a newer request for the cell is kept.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {object} flight The flight that landed.
   */ _onFlightLanded = /*#__PURE__*/ new WeakSet(), /**
   * Takes the flights of a cell up to a sequence out of its queue. The grid drops a write that a newer
   * write to the cell has overtaken, and a dropped write fires no `afterChange`, so nothing else ends it.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {number} sequence The newest sequence to take out.
   */ _endFlightsUpTo = /*#__PURE__*/ new WeakSet(), /**
   * Queues a landed value for the save through DataProvider, when the option is on. A value of a call that
   * records an undo step is never saved, because DataProvider keeps the local undo stack out of its own
   * saves.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {boolean} recorded Whether the value's call records an undo step.
   */ _queueSave = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether DataProvider is set up to take a save: enabled, with `rowId` and `onRowsUpdate`. Its row
   * ids are the ones `#rowIdOf()` returns then, because core prefers `dataProvider.rowId` to `rowId`.
   *
   * @returns {boolean}
   */ _canSave = /*#__PURE__*/ new WeakSet(), /**
   * Reads the id of a row for the save queue. A `rowId` function that throws counts as no id, so it cannot
   * escape the flush.
   *
   * @param {number} physicalRow Physical row index.
   * @returns {*} The id, or `null`.
   */ _readSaveId = /*#__PURE__*/ new WeakSet(), /**
   * Makes a validator's correction the value to save: DataProvider's own save ignores a `*Validator` source,
   * and the save compares the cell with the value that landed.
   *
   * @param {number} physicalRow Physical row index.
   * @param {string|number} prop The property of the cell.
   */ _refreshQueuedSave = /*#__PURE__*/ new WeakSet(), /**
   * Saves the queued values with one `updateRows()` call. The rows are found by id, so a data replacement
   * or a row removal between the landing and the save moves no value onto another record. A failed save
   * leaves the cell resolved: DataProvider reports it through `afterRowsMutationError`.
   */ _saveLanded = /*#__PURE__*/ new WeakSet(), /**
   * Lands a call's kept write: keeps the value the grid stored and applies the call's `meta`.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {object} write The write.
   */ _landWrite = /*#__PURE__*/ new WeakSet(), /**
   * Drops a kept write with the writes under it: a change that is not the write's own reached the cell, or
   * the write cannot land.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   */ _dropWrite = /*#__PURE__*/ new WeakSet(), /**
   * Drops the writes under a write that landed: the grid applied the newer one, so they never land.
   *
   * @param {object} write The write that landed.
   */ _dropSuperseded = /*#__PURE__*/ new WeakSet(), /**
   * Takes one write out of a cell's kept writes. The write under it, when there is one, is the cell's kept
   * write again, unless its own flight is gone: it can no longer land.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {object} write The write to take out.
   */ _removeWrite = /*#__PURE__*/ new WeakSet(), /**
   * Finds the queued flight of a kept write.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {object} write The write.
   * @returns {object|undefined}
   */ _findQueuedFlight = /*#__PURE__*/ new WeakSet(), /**
   * Counts the writes a discarded row state still waited for as never landing, so their calls can be
   * finalized.
   *
   * @param {object} state The discarded row state.
   */ _forgetWrites = /*#__PURE__*/ new WeakSet(), _onBeforeChange = /*#__PURE__*/ new WeakMap(), _onAfterSetDataAtRowProp = /*#__PURE__*/ new WeakMap(), /**
   * Records which flights a write of another source was written after.
   *
   * @param {Array} change The change tuple of the write.
   */ _stampForeignWrite = /*#__PURE__*/ new WeakSet(), _onBeforeValidate = /*#__PURE__*/ new WeakMap(), _onPostAfterValidate = /*#__PURE__*/ new WeakMap(), _onChangesDropped = /*#__PURE__*/ new WeakMap(), /**
   * Finds the plugin's first flight to a visual cell that matches a test.
   *
   * @param {number} row Visual row index.
   * @param {string|number} prop The property of the cell.
   * @param {Function} test The test.
   * @returns {object|null} The flight and its row state.
   */ _findFlight = /*#__PURE__*/ new WeakSet(), /**
   * Takes a flight out of its cell's queue. A flight that cannot land drops its kept write.
   *
   * @param {object} state The row state.
   * @param {string|number} prop The property of the cell.
   * @param {object} flight The flight.
   * @param {boolean} failed Whether the flight ends without landing.
   */ _endFlight = /*#__PURE__*/ new WeakSet(), /**
   * Re-reads the id a row's state keeps, for a row whose data changed.
   *
   * @param {number} physicalRow The physical row.
   */ _refreshRowId = /*#__PURE__*/ new WeakSet(), /**
   * Cancels the requests a list of changes affects, and renders when one was canceled.
   *
   * @param {Array} changes The changes, as `[physicalRow, prop, tuple]`. The tuple is the change the grid
   *   reported to `afterChange`, and is missing for a source write (`afterSetSourceDataAtCell`).
   * @param {string|undefined} source The source of the changes.
   */ _onCellsChanged = /*#__PURE__*/ new WeakSet(), _onAfterChange = /*#__PURE__*/ new WeakMap(), _onAfterSetSourceDataAtCell = /*#__PURE__*/ new WeakMap(), _onAfterCreateCol = /*#__PURE__*/ new WeakMap(), _onAfterRemoveCol = /*#__PURE__*/ new WeakMap(), /**
   * A column insert or removal shifts the properties of array data, which are column indexes, so the
   * entries keyed by an index at or after the change are removed. String properties are stable.
   *
   * @param {number} firstShifted The first physical column index the change shifted.
   */ _onColumnsShifted = /*#__PURE__*/ new WeakSet(), _onBeforeLoadData = /*#__PURE__*/ new WeakMap(), _onBeforeUpdateData = /*#__PURE__*/ new WeakMap(), /**
   * Captures every row state, with its row id and its source row object, so `after*Data` can put it back on
   * the row that holds the same record.
   *
   * @param {boolean} isLoad Whether the data is replaced with `loadData()`.
   */ _onBeforeDataReplaced = /*#__PURE__*/ new WeakSet(), _onAfterLoadData = /*#__PURE__*/ new WeakMap(), _onAfterUpdateData = /*#__PURE__*/ new WeakMap(), /**
   * Puts the captured row states back after a data replacement (see `#targetRowOf()`). A request whose
   * row is not found is canceled, and the pending writes of its row are dropped.
   *
   * @param {boolean} isLoad Whether the data was replaced with `loadData()`.
   */ _onDataReplaced = /*#__PURE__*/ new WeakSet(), _onRowIndexCacheUpdated = /*#__PURE__*/ new WeakMap(), _followRows = /*#__PURE__*/ new WeakMap(), /**
   * Places each row state that has an id on the row that holds the id, wherever the map holds the state
   * now (or does not hold it any more), and drops the states whose id no row holds or whose row another
   * state took.
   *
   * @param {object} rowsMap The map of the row states.
   * @returns {boolean} `true` when a state moved or was dropped.
   */ _followRowIds = /*#__PURE__*/ new WeakSet(), /**
   * Moves the row states to their target rows. A slot is cleared first when it holds a state that moves,
   * a state that is lost, or one the plugin no longer tracks (an empty state a stale row left in the map),
   * so a swap works and a dead state never blocks a row. A state whose target a state without an id still
   * holds is added to `lost`.
   *
   * @param {object} rowsMap The map of the row states.
   * @param {Map} placements The target physical row of each state.
   * @param {Map} lost Collects the states that could not be placed.
   */ _placeRowStates = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a captured row had an id.
   *
   * @param {object} row The captured row.
   * @returns {boolean}
   */ _hasId = /*#__PURE__*/ new WeakSet(), /**
   * Returns the physical row a captured row state belongs on after a data replacement: the row that holds
   * the same id now, or, without ids, none for `loadData()` (a new dataset), and for `updateData()` the row
   * that holds the same row object now, as core finds the record of a waiting change, or the same physical row
   * when no row holds it (the data was replaced by copies, and `updateData()` keeps cell meta by physical row).
   * A row object two rows hold names no row. Core is stricter for copies: it keeps a waiting change on its
   * physical row only while that row still stores the cell meta its validator call used, and drops it
   * otherwise. A state also stands for requests no change waits on yet, which core has no record of, so it
   * keeps the row; a change core drops reaches `#onChangesDropped`, which ends its flight.
   *
   * @param {object} row The captured row.
   * @param {boolean} isLoad Whether the data was replaced with `loadData()`.
   * @param {Function} locate Returns the physical row that holds a row object.
   * @returns {number|null}
   */ _targetRowOf = /*#__PURE__*/ new WeakSet(), /**
   * Reads the source row object a physical row holds, or `undefined` past the last row.
   *
   * @param {number} physicalRow The physical row.
   * @returns {*}
   */ _readRowObject = /*#__PURE__*/ new WeakSet(), /**
   * Drops the row states a data replacement did not place, cancelling their requests.
   *
   * @param {Set} kept The placed states.
   * @param {Map} reasons The cancel reason of each state not placed.
   */ _dropReplacedRowStates = /*#__PURE__*/ new WeakSet(), _onAfterGetCellMeta = /*#__PURE__*/ new WeakMap(), _onBeforeCopy = /*#__PURE__*/ new WeakMap(), _onAfterRenderer = /*#__PURE__*/ new WeakMap();
/**
 * @plugin AsyncValues
 * @class AsyncValues
 *
 * @description
 * The AsyncValues plugin lets you compute cell values asynchronously, from promises: a remote lookup,
 * a server-computed column, or an AI model filling a column row by row. While a request is pending,
 * the cell shows a pending indicator. When the promise resolves, the plugin writes the value into the
 * cell. When it rejects, the cell keeps its previous value and shows an error state with the rejection
 * message.
 *
 * Start requests by visual coordinates ({@link AsyncValues#setAsyncValue}, {@link AsyncValues#setAsyncValues}),
 * by physical row or row id ({@link AsyncValues#setAsyncValueAt}, {@link AsyncValues#setAsyncValuesForRows}),
 * or many cells per call of one source ({@link AsyncValues#setAsyncValuesInBatches}).
 *
 * A pending request is canceled, and its `AbortSignal` aborted, when:
 * - the cell's value changes (an edit, a paste, an autofill, an undo, or an API write),
 * - the value of a cell listed in `dependsOn` changes,
 * - a new request starts for the same cell,
 * - the row is removed, or the data is replaced with rows that no longer hold it,
 * - a column is inserted or removed at or before the cell's column, in array data.
 *
 * A late result of a canceled request is ignored. Requests follow their row's physical index, so
 * sorting, filtering, or moving rows on the client while a request is pending still lands the result
 * on the right record. With row ids (the `rowId` option, or `dataProvider.rowId`), requests also follow
 * their rows through `loadData()` and `updateData()`. The plugin cannot be enabled together with the
 * `NestedRows` plugin.
 *
 * The plugin writes a resolved value with the `'AsyncValues.resolve'` source (or the request's own
 * `source`), and by default without an undo step. The write goes through `beforeChange` and the cell's
 * validator, so either can still change or reject the value. A cell's state is available in its cell
 * meta as `asyncState` (`'pending'`, `'error'`, or `null`) and `asyncError` (the error message, or `null`).
 *
 * To enable the plugin, set the {@link Options#asyncValues} option to `true` or to an object.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(container, {
 *   data: [{ id: 1, sku: 'A-100', name: null }],
 *   columns: [{ data: 'sku' }, { data: 'name' }],
 *   rowId: 'id',
 *   asyncValues: { concurrency: 4 },
 * });
 *
 * const asyncValues = hot.getPlugin('asyncValues');
 *
 * asyncValues.setAsyncValuesForRows('all', 'name', async({ physicalRow, signal }) => {
 *   const sku = hot.getSourceDataAtCell(physicalRow, 'sku');
 *   const response = await fetch(`/api/products/${sku}`, { signal });
 *
 *   return (await response.json()).name;
 * }, { dependsOn: ['sku'] });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * const hotRef = useRef(null);
 *
 * <HotTable
 *   ref={hotRef}
 *   data={[{ id: 1, sku: 'A-100', name: null }]}
 *   columns={[{ data: 'sku' }, { data: 'name' }]}
 *   rowId="id"
 *   asyncValues={{ concurrency: 4 }}
 * />
 *
 * const asyncValues = hotRef.current.hotInstance.getPlugin('asyncValues');
 *
 * asyncValues.setAsyncValuesForRows(
 *   'all',
 *   'name',
 *   ({ physicalRow, signal }) => fetchProductName(physicalRow, signal),
 *   { dependsOn: ['sku'] },
 * );
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * gridSettings = {
 *   data: [{ id: 1, sku: 'A-100', name: null }],
 *   columns: [{ data: 'sku' }, { data: 'name' }],
 *   rowId: 'id',
 *   asyncValues: { concurrency: 4 },
 * };
 *
 * const asyncValues = this.hotTable.hotInstance.getPlugin('asyncValues');
 *
 * asyncValues.setAsyncValuesForRows(
 *   'all',
 *   'name',
 *   ({ physicalRow, signal }) => fetchProductName(physicalRow, signal),
 *   { dependsOn: ['sku'] },
 * );
 * ```
 *
 * ```html
 * <hot-table [settings]="gridSettings"></hot-table>
 * ```
 * :::
 */ export class AsyncValues extends BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        return {
            flush: 'microtask',
            concurrency: DEFAULT_CONCURRENCY,
            copyPendingAs: 'previous',
            saveToDataProvider: false
        };
    }
    /**
   * Returns an object of validator functions used to type-check each settings property at runtime.
   */ static get SETTINGS_VALIDATORS() {
        return {
            flush: (value)=>value === 'microtask' || value === 'frame' || typeof value === 'number' && value >= 0 && Number.isFinite(value),
            concurrency: (value)=>value === Infinity || Number.isInteger(value) && value >= 1,
            copyPendingAs: (value)=>value === 'previous' || value === 'empty',
            saveToDataProvider: (value)=>typeof value === 'boolean'
        };
    }
    /**
   * Checks if the plugin is enabled in the Handsontable settings.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        _class_private_field_set(this, _rowsMap, this.hot.rowIndexMapper.createAndRegisterIndexMap(this.pluginName, 'physicalIndexToValue', null));
        this.addHook('afterGetCellMeta', _class_private_field_get(this, _onAfterGetCellMeta));
        this.addHook('afterRenderer', _class_private_field_get(this, _onAfterRenderer));
        this.addHook('beforeCopy', _class_private_field_get(this, _onBeforeCopy));
        // A cut builds its own data and runs `beforeCut` instead.
        this.addHook('beforeCut', _class_private_field_get(this, _onBeforeCopy));
        // Before the application's listeners, so a request an application starts from its own
        // `afterChange` is not canceled by the very change that started it.
        this.addHook('afterChange', _class_private_field_get(this, _onAfterChange), -1);
        this.addHook('afterSetSourceDataAtCell', _class_private_field_get(this, _onAfterSetSourceDataAtCell), -1);
        this.addHook('beforeChange', _class_private_field_get(this, _onBeforeChange));
        this.addHook('afterSetDataAtRowProp', _class_private_field_get(this, _onAfterSetDataAtRowProp));
        this.addHook('beforeValidate', _class_private_field_get(this, _onBeforeValidate));
        this.addHook('postAfterValidate', _class_private_field_get(this, _onPostAfterValidate));
        this.hot._addDroppedChangesListener(_class_private_field_get(this, _onChangesDropped));
        // Before the application's listeners, so a listener that cancels or writes a cell there already sees
        // every row state on its current physical row.
        this.addHook('afterCreateRow', _class_private_field_get(this, _syncRows), -1);
        this.addHook('afterRemoveRow', _class_private_field_get(this, _syncRows), -1);
        this.addHook('afterCreateCol', _class_private_field_get(this, _onAfterCreateCol));
        this.addHook('afterRemoveCol', _class_private_field_get(this, _onAfterRemoveCol));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadData));
        this.addHook('beforeUpdateData', _class_private_field_get(this, _onBeforeUpdateData));
        // Before the application's listeners, so requests an application starts when the data loads are not
        // taken for requests of the replaced data.
        this.addHook('afterLoadData', _class_private_field_get(this, _onAfterLoadData), -1);
        this.addHook('afterUpdateData', _class_private_field_get(this, _onAfterUpdateData), -1);
        // `updateSettings()` re-initializes the row index (a `columns` or `dataSchema` change) without a data
        // load, which resets this plugin's map too.
        this.hot.rowIndexMapper.addLocalHook('init', _class_private_field_get(this, _onRowIndexInit));
        this.hot.rowIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        _class_private_field_set(this, _rowCount, this.hot.rowIndexMapper.getNumberOfIndexes());
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state. This method is executed when `updateSettings()` is invoked with the
   * `asyncValues` option. The requests keep running, because the framework wrappers send the option
   * again on every update; a raised `concurrency` starts the queued sources that now fit.
   */ updatePlugin() {
        _class_private_field_get(this, _queue).pump();
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance. Cancels every pending request
   * and clears every error state.
   */ disablePlugin() {
        var _this, _this1, _ref;
        let failure = null;
        // Unlike most plugins, the cleanup runs before `super.disablePlugin()`: the decoration is taken
        // off by `afterRenderer`, so the grid has to paint once while that hook is still registered.
        if (_class_private_field_get(this, _entries).size > 0) {
            _class_private_field_set(this, _disabling, true);
            // A cancel listener that throws must not leave the plugin half disabled: the error is thrown
            // again once the plugin is off.
            try {
                _class_private_method_get(this, _clearAll, clearAll).call(this, 'disabled');
            } catch (error) {
                failure = {
                    error
                };
            } finally{
                _class_private_field_set(this, _disabling, false);
            }
            this.hot.markAllCellsChanged();
            this.hot.render();
        }
        (_this = _class_private_field_get(_ref = _this1 = this, _cancelFlush)) === null || _this === void 0 ? void 0 : _this.call(_this1);
        _class_private_field_set(this, _cancelFlush, null);
        _class_private_field_set(this, _settled, []);
        _class_private_field_get(this, _saveQueue).clear();
        _class_private_field_get(this, _queue).clear();
        _class_private_field_get(this, _states).clear();
        _class_private_field_set(this, _replacingData, false);
        _class_private_field_set(this, _replacedRows, []);
        this.hot.rowIndexMapper.removeLocalHook('init', _class_private_field_get(this, _onRowIndexInit));
        this.hot.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.hot._removeDroppedChangesListener(_class_private_field_get(this, _onChangesDropped));
        _class_private_method_get(this, _releaseRender, releaseRender).call(this);
        _class_private_method_get(this, _clearReportedMeta, clearReportedMeta).call(this);
        if (_class_private_field_get(this, _rowsMap)) {
            this.hot.rowIndexMapper.unregisterMap(this.pluginName);
            _class_private_field_set(this, _rowsMap, null);
        }
        super.disablePlugin();
        if (failure) {
            throw failure.error;
        }
    }
    /**
   * Starts an asynchronous computation of a cell's value, by visual coordinates.
   *
   * The cell shows the pending state until the request settles. A request already pending for the
   * cell is canceled first, and an error state is cleared.
   *
   * The returned promise resolves with `{ status: 'resolved' }` once the plugin passes the value to
   * the grid. A `beforeChange` listener or the cell's validator can still change or reject it, and an
   * asynchronous validator delays the write.
   *
   * @since 19.0.0
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {Function|Promise} source A function that returns a promise of the value, or the promise
   * itself. The function receives an object with the `signal` (an `AbortSignal`), `row`, `column`,
   * `physicalRow`, `prop`, and `rowId` of the cell.
   * @param {object} [options] The request options: `dependsOn`, `source`, `meta`, `undo`, and `keepSource`.
   * @fires Hooks#beforeAsyncValueStart
   * @fires Hooks#afterAsyncValueCancel
   * @fires Hooks#afterAsyncValueStart
   * @throws {Error} When the plugin is disabled, or the coordinates point outside the grid.
   * A hook listener's error is thrown too, once the call has started its other cells.
   * @returns {Promise<object>} A promise that never rejects. It resolves with an object that describes
   * how the request ended: `{ status: 'resolved', value }`, `{ status: 'rejected', error, message }`,
   * or `{ status: 'canceled', reason }`.
   */ setAsyncValue(row, column, source, options = {}) {
        return this.setAsyncValueAt({
            row,
            column
        }, source, options);
    }
    /**
   * Starts an asynchronous computation of a cell's value, by visual coordinates (`{ row, column }`), by
   * physical row (`{ physicalRow, prop }`), or by row id (`{ rowId, prop }`). A physical row or a row id
   * also reaches a row that is filtered out or trimmed.
   *
   * @since 19.0.0
   * @param {object} cell The cell.
   * @param {Function|Promise} source A function that returns a promise of the value, or the promise itself
   * (see {@link AsyncValues#setAsyncValue}).
   * @param {object} [options] The request options (see {@link AsyncValues#setAsyncValue}).
   * @fires Hooks#beforeAsyncValueStart
   * @fires Hooks#afterAsyncValueCancel
   * @fires Hooks#afterAsyncValueStart
   * @throws {Error} When the plugin is disabled, or the cell does not exist.
   * A hook listener's error is thrown too, once the call has started its other cells.
   * @returns {Promise<object>} A promise of how the request ended (see {@link AsyncValues#setAsyncValue}).
   */ setAsyncValueAt(cell, source, options = {}) {
        _class_private_method_get(this, _assertEnabled, assertEnabled).call(this);
        const target = _class_private_method_get(this, _resolveCell, resolveCell).call(this, cell);
        if (!target) {
            throwWithCause(`The cell ${JSON.stringify(cell)} cannot hold an async value.`);
        }
        const run = _class_private_method_get(this, _createRun, createRun).call(this, options);
        let result;
        try {
            result = _class_private_method_get(this, _startCell, startCell).call(this, target, source, run);
        } finally{
            _class_private_method_get(this, _afterStarting, afterStarting).call(this, run);
        }
        return result;
    }
    /**
   * Starts an asynchronous computation for every cell of a range of visual coordinates, and renders
   * once. The `source` function is called once per cell.
   *
   * @since 19.0.0
   * @param {number} rowFrom Visual index of the first row.
   * @param {number} columnFrom Visual index of the first column.
   * @param {number} rowTo Visual index of the last row.
   * @param {number} columnTo Visual index of the last column.
   * @param {Function} source A function that returns a promise of a cell's value (see
   * {@link AsyncValues#setAsyncValue}).
   * @param {object} [options] The request options, shared by every cell (see {@link AsyncValues#setAsyncValue}).
   * @fires Hooks#beforeAsyncValueStart
   * @fires Hooks#afterAsyncValueCancel
   * @fires Hooks#afterAsyncValueStart
   * @throws {Error} When the plugin is disabled, or the range reaches outside the grid.
   * A hook listener's error is thrown too, once the call has started its other cells.
   * @returns {Promise<object[]>} A promise of the results, one per cell, in row-major order.
   */ setAsyncValues(rowFrom, columnFrom, rowTo, columnTo, source, options = {}) {
        _class_private_method_get(this, _assertEnabled, assertEnabled).call(this);
        const targets = [];
        for(let row = Math.min(rowFrom, rowTo); row <= Math.max(rowFrom, rowTo); row++){
            for(let column = Math.min(columnFrom, columnTo); column <= Math.max(columnFrom, columnTo); column++){
                const target = _class_private_method_get(this, _resolveCell, resolveCell).call(this, {
                    row,
                    column
                });
                // Checked up front, so a range that reaches outside the grid starts no cell at all.
                if (!target) {
                    throwWithCause(`The range (${rowFrom}, ${columnFrom}) - (${rowTo}, ${columnTo}) cannot hold async values.`);
                }
                targets.push(target);
            }
        }
        return _class_private_method_get(this, _startCells, startCells).call(this, targets, source, options);
    }
    /**
   * Starts an asynchronous computation of one column for many rows, by physical row or by row id.
   * `'all'` takes every row of the data, the rows that are filtered out or trimmed included. The
   * `source` function is called once per cell.
   *
   * @since 19.0.0
   * @param {string|Array} rows `'all'`, or the rows as `{ physicalRow }` or `{ rowId }` objects.
   * @param {string|number} prop The property of the column.
   * @param {Function} source A function that returns a promise of a cell's value (see
   * {@link AsyncValues#setAsyncValue}).
   * @param {object} [options] The request options, shared by every cell (see {@link AsyncValues#setAsyncValue}).
   * @fires Hooks#beforeAsyncValueStart
   * @fires Hooks#afterAsyncValueCancel
   * @fires Hooks#afterAsyncValueStart
   * @throws {Error} When the plugin is disabled, a row does not exist, or the column cannot hold values.
   * A hook listener's error is thrown too, once the call has started its other cells.
   * @returns {Promise<object[]>} A promise of the results, one per row, in the order of `rows`.
   */ setAsyncValuesForRows(rows, prop, source, options = {}) {
        _class_private_method_get(this, _assertEnabled, assertEnabled).call(this);
        return _class_private_method_get(this, _startCells, startCells).call(this, _class_private_method_get(this, _resolveRows, resolveRows).call(this, rows, prop), source, options);
    }
    /**
   * Starts an asynchronous computation of one column for many rows, with one call of `source` per batch
   * of up to `batchSize` cells (default `25`). Rows are given as in {@link AsyncValues#setAsyncValuesForRows}.
   *
   * `source` receives the cells' contexts and the batch's `AbortSignal`, and resolves with an array aligned
   * with the cells: an element that is an `Error` rejects that cell, and a missing element rejects it with
   * an empty message. A rejection, or an answer that is not an array, rejects every cell of the batch. Each
   * cell settles on its own, and the batch's signal aborts only when every cell of the batch was canceled.
   * A batch takes one concurrency slot. A row listed twice is computed once.
   *
   * @since 19.0.0
   * @param {string|Array} rows `'all'`, or the rows as `{ physicalRow }` or `{ rowId }` objects.
   * @param {string|number} prop The property of the column.
   * @param {Function} source A function that receives the cells and a signal, and returns a promise of
   * their values.
   * @param {object} [options] The request options (see {@link AsyncValues#setAsyncValue}), and `batchSize`.
   * @fires Hooks#beforeAsyncValueStart
   * @fires Hooks#afterAsyncValueCancel
   * @fires Hooks#afterAsyncValueStart
   * @throws {Error} When the plugin is disabled, a row does not exist, or the column cannot hold values.
   * A hook listener's error is thrown too, once the call has started its other cells.
   * @returns {Promise<object[]>} A promise of the results, one per row, in the order of `rows`.
   */ setAsyncValuesInBatches(rows, prop, source, options = {}) {
        _class_private_method_get(this, _assertEnabled, assertEnabled).call(this);
        const targets = _class_private_method_get(this, _resolveRows, resolveRows).call(this, rows, prop);
        const run = _class_private_method_get(this, _createRun, createRun).call(this, options);
        let results = [];
        try {
            results = _class_private_method_get(this, _startBatches, startBatches).call(this, targets, source, run);
        } finally{
            _class_private_method_get(this, _afterStarting, afterStarting).call(this, run);
        }
        return Promise.all(results);
    }
    /**
   * Cancels the pending request of a cell, or clears its error state.
   *
   * @since 19.0.0
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @fires Hooks#afterAsyncValueCancel
   */ cancel(row, column) {
        this.cancelAt({
            row,
            column
        });
    }
    /**
   * Cancels the pending request of a cell, or clears its error state, by visual coordinates, physical
   * row, or row id (see {@link AsyncValues#setAsyncValueAt}).
   *
   * @since 19.0.0
   * @param {object} cell The cell.
   * @fires Hooks#afterAsyncValueCancel
   */ cancelAt(cell) {
        const entry = _class_private_method_get(this, _getEntryAtRef, getEntryAtRef).call(this, cell);
        if (entry) {
            _class_private_method_get(this, _clear, clear).call(this, entry, 'manual');
            this.hot.render();
        }
    }
    /**
   * Cancels every pending request and clears every error state.
   *
   * @since 19.0.0
   * @fires Hooks#afterAsyncValueCancel
   */ cancelAll() {
        if (_class_private_field_get(this, _entries).size > 0) {
            _class_private_method_get(this, _clearAll, clearAll).call(this, 'manual');
            this.hot.render();
        }
    }
    /**
   * Starts a failed cell's request again, with the source and the options it failed with.
   *
   * @since 19.0.0
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @fires Hooks#beforeAsyncValueStart
   * @fires Hooks#afterAsyncValueStart
   * @throws {Error} When a hook listener throws, once the cells are started.
   * @returns {Promise<object>|null} A promise of how the new request ended, or `null` when the cell has
   * no error, or no source to retry (a plain promise, or `keepSource: false`).
   */ retry(row, column) {
        return this.retryAt({
            row,
            column
        });
    }
    /**
   * Starts a failed cell's request again, by visual coordinates, physical row, or row id (see
   * {@link AsyncValues#retry}).
   *
   * @since 19.0.0
   * @param {object} cell The cell.
   * @fires Hooks#beforeAsyncValueStart
   * @fires Hooks#afterAsyncValueStart
   * @throws {Error} When a hook listener throws, once the cells are started.
   * @returns {Promise<object>|null} A promise of how the new request ended, or `null`.
   */ retryAt(cell) {
        const entry = _class_private_method_get(this, _getEntryAtRef, getEntryAtRef).call(this, cell);
        if (!entry || entry.status !== 'error' || !entry.origin) {
            return null;
        }
        return _class_private_method_get(this, _retry, retry).call(this, [
            entry
        ])[0];
    }
    /**
   * Starts the requests of every failed cell again. Cells that failed in one batch are retried in batches
   * again.
   *
   * @since 19.0.0
   * @fires Hooks#beforeAsyncValueStart
   * @fires Hooks#afterAsyncValueStart
   * @throws {Error} When a hook listener throws, once the cells are started.
   * @returns {Promise<object[]>} A promise of the results of the retried cells.
   */ retryErrors() {
        const failed = [
            ..._class_private_field_get(this, _entries)
        ].filter((entry)=>entry.status === 'error' && entry.origin);
        return Promise.all(failed.length > 0 ? _class_private_method_get(this, _retry, retry).call(this, failed) : []);
    }
    /**
   * Returns the state of a cell: `{ status: 'pending' }`, `{ status: 'error', error, message }`, or
   * `null` when the cell has no pending request and no error.
   *
   * @since 19.0.0
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @returns {object|null}
   */ getAsyncState(row, column) {
        return this.getAsyncStateAt({
            row,
            column
        });
    }
    /**
   * Returns the state of a cell, by visual coordinates, physical row, or row id (see
   * {@link AsyncValues#getAsyncState}).
   *
   * @since 19.0.0
   * @param {object} cell The cell.
   * @returns {object|null}
   */ getAsyncStateAt(cell) {
        const entry = _class_private_method_get(this, _getEntryAtRef, getEntryAtRef).call(this, cell);
        if (!entry) {
            return null;
        }
        return entry.status === 'pending' ? {
            status: 'pending'
        } : {
            status: 'error',
            error: entry.error,
            message: entry.message
        };
    }
    /**
   * Checks whether a cell has a pending request.
   *
   * @since 19.0.0
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @returns {boolean}
   */ isPending(row, column) {
        return _class_private_method_get(this, _getEntryAtRef, getEntryAtRef).call(this, {
            row,
            column
        })?.status === 'pending';
    }
    /**
   * Checks whether a cell has a pending request, by visual coordinates, physical row, or row id (see
   * {@link AsyncValues#setAsyncValueAt}).
   *
   * @since 19.0.0
   * @param {object} cell The cell.
   * @returns {boolean}
   */ isPendingAt(cell) {
        return _class_private_method_get(this, _getEntryAtRef, getEntryAtRef).call(this, cell)?.status === 'pending';
    }
    /**
   * Lists the cells that have a pending request.
   *
   * @since 19.0.0
   * @returns {object[]} The cells, as `{ physicalRow, prop, rowId }` objects.
   */ getPendingCells() {
        return _class_private_method_get(this, _listCells, listCells).call(this, 'pending');
    }
    /**
   * Lists the cells whose last request failed.
   *
   * @since 19.0.0
   * @returns {object[]} The cells, as `{ physicalRow, prop, rowId }` objects.
   */ getErrorCells() {
        return _class_private_method_get(this, _listCells, listCells).call(this, 'error');
    }
    /**
   * Returns the number of cells that have a pending request.
   *
   * @since 19.0.0
   * @returns {number}
   */ countPending() {
        return _class_private_field_get(this, _pendingCount);
    }
    /**
   * Returns the number of cells whose last request failed.
   *
   * @since 19.0.0
   * @returns {number}
   */ countErrors() {
        return _class_private_field_get(this, _entries).size - _class_private_field_get(this, _pendingCount);
    }
    /**
   * Destroys the plugin instance. Pending requests and batches are aborted, and their promises resolve
   * as canceled with the `'disabled'` reason.
   */ destroy() {
        var _this, _this1, _ref;
        const entries = [
            ..._class_private_field_get(this, _entries)
        ];
        if (_class_private_field_get(this, _frame) !== null) {
            this.hot.rootWindow.cancelAnimationFrame(_class_private_field_get(this, _frame));
            _class_private_field_set(this, _frame, null);
        }
        // Local hooks are not tracked by `BasePlugin`, and core's own teardown updates the index cache.
        this.hot.rowIndexMapper.removeLocalHook('init', _class_private_field_get(this, _onRowIndexInit));
        this.hot.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.hot._removeDroppedChangesListener(_class_private_field_get(this, _onChangesDropped));
        (_this = _class_private_field_get(_ref = _this1 = this, _cancelFlush)) === null || _this === void 0 ? void 0 : _this.call(_this1);
        _class_private_field_set(this, _cancelFlush, null);
        _class_private_field_get(this, _entries).clear();
        _class_private_field_get(this, _states).clear();
        _class_private_field_set(this, _settled, []);
        _class_private_field_get(this, _queue).clear();
        _class_private_field_set(this, _rowsMap, null);
        entries.forEach((entry)=>{
            if (entry.status === 'pending') {
                entry.controller?.abort();
                entry.batch?.controller.abort();
                entry.controller = null;
                entry.settle({
                    status: 'canceled',
                    reason: 'disabled'
                });
            }
        });
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _clearReportedMeta), _class_private_method_init(this, _assertEnabled), _class_private_method_init(this, _createRun), _class_private_method_init(this, _resolveSource), _class_private_method_init(this, _startCells), _class_private_method_init(this, _afterStarting), _class_private_method_init(this, _runDeferringErrors), _class_private_method_init(this, _afterStartingEach), _class_private_method_init(this, _runEach), _class_private_method_init(this, _isGone), _class_private_method_init(this, _resolveCell), _class_private_method_init(this, _resolveRows), _class_private_method_init(this, _isPhysicalRow), _class_private_method_init(this, _isColumnProp), _class_private_method_init(this, _rowIdOf), _class_private_method_init(this, _physicalRowOfId), _class_private_method_init(this, _install), _class_private_method_init(this, _startCell), _class_private_method_init(this, _startBatches), _class_private_method_init(this, _launchBatch), _class_private_method_init(this, _distributeBatch), _class_private_method_init(this, _retry), _class_private_method_init(this, _contextOf), _class_private_method_init(this, _visualRowOf), _class_private_method_init(this, _readSource), _class_private_method_init(this, _onSettled), _class_private_method_init(this, _scheduleFlush), _class_private_method_init(this, _apply), _class_private_method_init(this, _applyDecisions), _class_private_method_init(this, _findStaleResults), _class_private_method_init(this, _decide), _class_private_method_init(this, _fail), _class_private_method_init(this, _askBeforeResolve), _class_private_method_init(this, _planWrite), _class_private_method_init(this, _write), _class_private_method_init(this, _releaseRender), _class_private_method_init(this, _finish), _class_private_method_init(this, _maybeFinalize), _class_private_method_init(this, _afterSettling), _class_private_method_init(this, _finalizeRun), _class_private_method_init(this, _isActiveCell), _class_private_method_init(this, _clear), _class_private_method_init(this, _detach), _class_private_method_init(this, _notifyCleared), _class_private_method_init(this, _releaseSlot), _class_private_method_init(this, _clearAll), _class_private_method_init(this, _isPending), _class_private_method_init(this, _listCells), _class_private_method_init(this, _getEntry), _class_private_method_init(this, _getEntryAtRef), _class_private_method_init(this, _getRowState), _class_private_method_init(this, _releaseRowState), _class_private_method_init(this, _setEntry), _class_private_method_init(this, _deleteEntry), _class_private_method_init(this, _markChanged), _class_private_method_init(this, _dropRowStates), _class_private_method_init(this, _onCellChanged), _class_private_method_init(this, _landFlight), _class_private_method_init(this, _applyForeignChange), _class_private_method_init(this, _onFlightLanded), _class_private_method_init(this, _endFlightsUpTo), _class_private_method_init(this, _queueSave), _class_private_method_init(this, _canSave), _class_private_method_init(this, _readSaveId), _class_private_method_init(this, _refreshQueuedSave), _class_private_method_init(this, _saveLanded), _class_private_method_init(this, _landWrite), _class_private_method_init(this, _dropWrite), _class_private_method_init(this, _dropSuperseded), _class_private_method_init(this, _removeWrite), _class_private_method_init(this, _findQueuedFlight), _class_private_method_init(this, _forgetWrites), _class_private_method_init(this, _stampForeignWrite), _class_private_method_init(this, _findFlight), _class_private_method_init(this, _endFlight), _class_private_method_init(this, _refreshRowId), _class_private_method_init(this, _onCellsChanged), _class_private_method_init(this, _onColumnsShifted), _class_private_method_init(this, _onBeforeDataReplaced), _class_private_method_init(this, _onDataReplaced), _class_private_method_init(this, _followRowIds), _class_private_method_init(this, _placeRowStates), _class_private_method_init(this, _hasId), _class_private_method_init(this, _targetRowOf), _class_private_method_init(this, _readRowObject), _class_private_method_init(this, _dropReplacedRowStates), _class_private_field_init(this, _rowsMap, {
            writable: true,
            value: void 0
        }), /**
   * Every row state in `#rowsMap`, for the walks that do not start from a row.
   */ _class_private_field_init(this, _states, {
            writable: true,
            value: void 0
        }), /**
   * Every entry, for the walks that do not start from a cell.
   */ _class_private_field_init(this, _entries, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pendingCount, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _busy, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _settlingDepth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _settled, {
            writable: true,
            value: void 0
        }), /**
   * The sources waiting for a concurrency slot.
   */ _class_private_field_init(this, _queue, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cancelFlush, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _disabling, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _replacingData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _replacedRows, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _replacingIsLoad, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _deferredError, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _applyDepth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _saveQueue, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _saveScheduled, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _readyRuns, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _frame, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _renderHeld, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rowCount, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _flightSequence, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _writing, {
            writable: true,
            value: void 0
        }), /**
   * The flight each change tuple the plugin wrote belongs to. The grid reports the same tuple object to
   * `afterChange` once the write is applied, and never reports a write it dropped for a newer one.
   */ _class_private_field_init(this, _flightByChange, {
            writable: true,
            value: void 0
        }), /**
   * The newest flight sequence that was queued on the cell when a write of another source reached
   * `beforeChange`: when that write lands, every flight up to that sequence was written before it.
   */ _class_private_field_init(this, _foreignWrites, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _reportedMeta, {
            writable: true,
            value: void 0
        }), /**
   * Applies every request that settled since the last flush. Every `beforeAsyncValueResolve` listener
   * runs first, before anything is written, so a listener that moves rows cannot misplace a write. Then
   * the values are written in one call per write source and path, and the grid renders once. A listener
   * that throws fails its own cell with the error it threw, and the error is thrown again at the end.
   */ _class_private_field_init(this, _flush, {
            writable: true,
            value: void 0
        }), /**
   * The animation frame callback that ends the render hold.
   */ _class_private_field_init(this, _onFrame, {
            writable: true,
            value: void 0
        }), /**
   * Resolves the promise the caller of a settled request holds.
   *
   * @param {object} settled The settled request.
   */ _class_private_field_init(this, _settleResult, {
            writable: true,
            value: void 0
        }), /**
   * Fires the hook of a settled request. A rejection on the cell the user is on is announced, because
   * its message is not part of the cell's visible text.
   *
   * @param {object} settled The settled request.
   */ _class_private_field_init(this, _reportSettled, {
            writable: true,
            value: void 0
        }), /**
   * `afterCreateRow` and `afterRemoveRow` hook callback. The index map shifted its values, so the
   * physical row of every row state is read again from it, and a state the map no longer holds belonged
   * to a removed row. Comparing against the map, rather than stashing the rows in `beforeRemoveRow`,
   * holds for a removal another listener vetoed, widened, or nested inside its own.
   */ _class_private_field_init(this, _syncRows, {
            writable: true,
            value: void 0
        }), /**
   * The row index mapper's `init` local hook. A data load re-initializes it and puts the states back
   * from `after*Data`. Outside a load (`updateSettings()` with `columns` or `dataSchema`) the data and its
   * physical rows stay, so every row state (its requests and pending writes) is put back on its row.
   */ _class_private_field_init(this, _onRowIndexInit, {
            writable: true,
            value: void 0
        }), /**
   * `beforeChange` hook callback. Stamps the tuple of a write of another source with the newest flight
   * queued on its cell. The grid reports an applied tuple to `afterChange` as the same object, which is
   * what tells the flights apart there.
   *
   * @param {Array} changes The changes about to be written.
   * @param {string} [source] The source of the changes.
   */ _class_private_field_init(this, _onBeforeChange, {
            writable: true,
            value: void 0
        }), /**
   * `afterSetDataAtRowProp` hook callback. Pairs each change tuple of the plugin's own write with its
   * flight. The grid validates and applies exactly this list: it takes out a change a validator rejected
   * or a newer write overtook, and reports an applied change to `afterChange` as the same tuple.
   *
   * @param {Array} changes The changes the grid validates and applies.
   * @param {string} [source] The source of the changes.
   */ _class_private_field_init(this, _onAfterSetDataAtRowProp, {
            writable: true,
            value: void 0
        }), /**
   * `beforeValidate` hook callback. Marks the plugin's flight to a cell whose validator starts: it lands
   * when the validator answers, in a later task.
   *
   * @param {*} value The validated value.
   * @param {number} row Visual row index.
   * @param {string|number} prop The property of the cell.
   * @param {string} [source] The source of the change.
   */ _class_private_field_init(this, _onBeforeValidate, {
            writable: true,
            value: void 0
        }), /**
   * `postAfterValidate` hook callback, which runs once the grid has applied the answer. Ends the flights of
   * the cell whose change the grid took out of its list: a validator rejected it under
   * `allowInvalid: false`, or a newer write overtook it. Such a change never lands, and `afterChange` does
   * not report it. A validator's answer names no flight, so the list is what tells which one it was. A tuple
   * leaves its list only in the answer for its own cell (the rejection, or a newer write's answer to the same
   * cell), and the grid reports that cell's current visual row. So a number row is looked up alone: its
   * record's state is the one at that row's physical index, and a row with no state holds no flight to end.
   * Only a `null` row (a filter or a trim took the record out of the visual space) walks the flights of every
   * row, because a tuple that left its list never lands on any row.
   *
   * @param {boolean} isValid Whether the value is valid.
   * @param {*} value The validated value.
   * @param {number|null} row Visual row index, or `null` for a record out of the visual space.
   * @param {string|number} prop The property of the cell.
   */ _class_private_field_init(this, _onPostAfterValidate, {
            writable: true,
            value: void 0
        }), /**
   * Called by the Core for a change set it dropped: the set waited for its validators while `loadData()`
   * replaced the data, so it never lands, and neither `afterChange` nor a spliced-out tuple tells the
   * plugin so. Ends the flight of every tuple the plugin wrote as failed, like a rejected one, so its call
   * can finalize and its row state is released. The last validator's answer drops the set before its own
   * `postAfterValidate` runs, and a tuple that answer rejected was already spliced out of the array. So every
   * flight that holds this array (`flight.changes`) is ended, not only the flights of the tuples still in it. A set
   * whose record core removed or no longer finds comes as a new array of the tuples core took out of the set, so a
   * flight whose own tuple (`flight.change`) is in it is ended too.
   *
   * @param {Array[]} changes The dropped change array.
   */ _class_private_field_init(this, _onChangesDropped, {
            writable: true,
            value: void 0
        }), /**
   * `afterChange` hook callback. A write through the visual API cancels the cell's request.
   *
   * @param {Array} changes The changes (visual rows).
   * @param {string} source The source of the changes.
   */ _class_private_field_init(this, _onAfterChange, {
            writable: true,
            value: void 0
        }), /**
   * `afterSetSourceDataAtCell` hook callback. A source write (an undo or redo replays through it)
   * cancels the cell's request.
   *
   * @param {Array} changes The changes (physical rows).
   * @param {string} [source] The source of the changes.
   */ _class_private_field_init(this, _onAfterSetSourceDataAtCell, {
            writable: true,
            value: void 0
        }), /**
   * `afterCreateCol` hook callback. See `#onColumnsShifted()`.
   *
   * @param {number} index Visual index of the first inserted column.
   * @param {number} amount The number of inserted columns.
   */ _class_private_field_init(this, _onAfterCreateCol, {
            writable: true,
            value: void 0
        }), /**
   * `afterRemoveCol` hook callback. See `#onColumnsShifted()`.
   *
   * @param {number} index Visual index of the first removed column.
   * @param {number} amount The number of removed columns.
   * @param {number[]} physicalColumns Physical indexes of the removed columns.
   */ _class_private_field_init(this, _onAfterRemoveCol, {
            writable: true,
            value: void 0
        }), /**
   * `beforeLoadData` hook callback.
   */ _class_private_field_init(this, _onBeforeLoadData, {
            writable: true,
            value: void 0
        }), /**
   * `beforeUpdateData` hook callback.
   */ _class_private_field_init(this, _onBeforeUpdateData, {
            writable: true,
            value: void 0
        }), /**
   * `afterLoadData` hook callback.
   */ _class_private_field_init(this, _onAfterLoadData, {
            writable: true,
            value: void 0
        }), /**
   * `afterUpdateData` hook callback.
   */ _class_private_field_init(this, _onAfterUpdateData, {
            writable: true,
            value: void 0
        }), /**
   * The row index mapper's `cacheUpdated` local hook. A row count change that no row hook reports (the Vue
   * wrapper resizes the index mapper when its data array changes) is caught up with a microtask later,
   * once a change that does fire row hooks (`alter()`) has synced the rows itself.
   */ _class_private_field_init(this, _onRowIndexCacheUpdated, {
            writable: true,
            value: void 0
        }), /**
   * With row ids, puts every row state on the row that holds its id and drops one whose id no row holds,
   * then re-reads the physical row of the states without an id from the map (dropping the states of
   * removed rows): the data array was changed in place, so the index mapper only grew or shrank at its
   * end. The ids go first: the map's own loss (the last index) says nothing about which record was
   * removed, and reading it first dropped the request of a row that still exists.
   */ _class_private_field_init(this, _followRows, {
            writable: true,
            value: void 0
        }), /**
   * `afterGetCellMeta` hook callback. Reports the cell's state in its meta.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {object} cellProperties The cell meta object.
   */ _class_private_field_init(this, _onAfterGetCellMeta, {
            writable: true,
            value: void 0
        }), /**
   * `beforeCopy` hook callback. With `copyPendingAs: 'empty'`, a pending cell is copied as an empty value.
   * Walks the pending cells rather than the copied ones, so a large copy costs nothing extra.
   *
   * @param {Array[]} data The copied data.
   * @param {object[]} coords The copied ranges (visual).
   */ _class_private_field_init(this, _onBeforeCopy, {
            writable: true,
            value: void 0
        }), /**
   * `afterRenderer` hook callback. Decorates a pending or failed cell, and takes the decoration off a
   * recycled cell element.
   *
   * @param {HTMLTableCellElement} TD The rendered cell element.
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {string|number} prop The column property.
   * @param {*} value The cell value.
   * @param {object} cellProperties The cell meta object.
   */ _class_private_field_init(this, _onAfterRenderer, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _rowsMap, null), _class_private_field_set(this, _states, new Set()), _class_private_field_set(this, _entries, new Set()), _class_private_field_set(this, _pendingCount, 0), _class_private_field_set(this, _busy, false), _class_private_field_set(this, _settlingDepth, 0), _class_private_field_set(this, _settled, []), _class_private_field_set(this, _queue, new LaunchQueue(()=>this.getSetting('concurrency') ?? DEFAULT_CONCURRENCY)), _class_private_field_set(this, _cancelFlush, null), _class_private_field_set(this, _disabling, false), _class_private_field_set(this, _replacingData, false), _class_private_field_set(this, _replacedRows, []), _class_private_field_set(this, _replacingIsLoad, false), _class_private_field_set(this, _deferredError, null), _class_private_field_set(this, _applyDepth, 0), _class_private_field_set(this, _saveQueue, new Map()), _class_private_field_set(this, _saveScheduled, false), _class_private_field_set(this, _readyRuns, []), _class_private_field_set(this, _frame, null), _class_private_field_set(this, _renderHeld, false), _class_private_field_set(this, _rowCount, 0), _class_private_field_set(this, _flightSequence, 0), _class_private_field_set(this, _writing, null), _class_private_field_set(this, _flightByChange, new WeakMap()), _class_private_field_set(this, _foreignWrites, new WeakMap()), _class_private_field_set(this, _reportedMeta, false), _class_private_field_set(this, _flush, ()=>{
            _class_private_field_set(this, _cancelFlush, null);
            // A settled request can be canceled between the settle and this flush (an edit in between).
            const settled = _class_private_field_get(this, _settled).filter(({ entry })=>_class_private_method_get(this, _isPending, isPending).call(this, entry));
            _class_private_field_set(this, _settled, []);
            if (settled.length === 0 || !_class_private_field_get(this, _rowsMap)) {
                return;
            }
            const done = [];
            const cleared = [];
            const failures = [];
            _class_private_field_set(this, _settlingDepth, _class_private_field_get(this, _settlingDepth) + 1);
            try {
                const decided = _class_private_method_get(this, _decide, decide).call(this, settled);
                failures.push(decided.failure, _class_private_method_get(this, _apply, apply).call(this, decided, done, cleared));
            } finally{
                done.forEach(_class_private_field_get(this, _settleResult));
                try {
                    _class_private_method_get(this, _notifyCleared, notifyCleared).call(this, cleared);
                } catch (error) {
                    failures.push({
                        error
                    });
                }
                // One throwing listener must not cost the other cells their hooks.
                failures.push(_class_private_method_get(this, _runEach, runEach).call(this, done, _class_private_field_get(this, _reportSettled)));
                _class_private_field_set(this, _settlingDepth, _class_private_field_get(this, _settlingDepth) - 1);
                _class_private_method_get(this, _afterSettling, afterSettling).call(this);
            }
            const failure = failures.find((item)=>item !== null);
            if (failure) {
                throw failure.error;
            }
        }), _class_private_field_set(this, _onFrame, ()=>{
            _class_private_field_set(this, _frame, null);
            if (_class_private_field_get(this, _renderHeld)) {
                _class_private_field_set(this, _renderHeld, false);
                this.hot.resumeRender();
            }
        }), _class_private_field_set(this, _settleResult, ({ entry, outcome })=>{
            entry.settle(outcome.status === 'resolved' ? {
                status: 'resolved',
                value: outcome.value
            } : {
                status: 'rejected',
                error: entry.error,
                message: entry.message
            });
        }), _class_private_field_set(this, _reportSettled, ({ entry, outcome })=>{
            const physicalRow = rowOf(entry);
            const rowId = _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow);
            if (outcome.status === 'resolved') {
                this.hot.runHooks('afterAsyncValueResolve', physicalRow, entry.prop, outcome.value, rowId);
                return;
            }
            // The write of another result in the same flush can clear the error already (a `dependsOn` change);
            // then there is no error state to report.
            if (!_class_private_field_get(this, _entries).has(entry)) {
                return;
            }
            if (entry.message !== '' && _class_private_method_get(this, _isActiveCell, isActiveCell).call(this, entry) && this.hot.getSettings().ariaTags && this.hot.isListening()) {
                announce(entry.message, 'polite');
            }
            this.hot.runHooks('afterAsyncValueReject', physicalRow, entry.prop, entry.error, entry.message, rowId);
        }), _class_private_field_set(this, _syncRows, ()=>{
            if (_class_private_field_get(this, _states).size === 0 || !_class_private_field_get(this, _rowsMap) || _class_private_field_get(this, _replacingData)) {
                return;
            }
            const rowsMap = _class_private_field_get(this, _rowsMap);
            const kept = new Set();
            rowsMap.getValues().forEach((state, physicalRow)=>{
                if (!state) {
                    return;
                }
                state.physicalRow = physicalRow;
                if (state.entries.size === 0 && state.writes.size === 0 && state.flights.size === 0) {
                    rowsMap.setValueAtIndex(physicalRow, null);
                } else {
                    kept.add(state);
                }
            });
            _class_private_method_get(this, _dropRowStates, dropRowStates).call(this, kept);
        }), _class_private_field_set(this, _onRowIndexInit, ()=>{
            const rowsMap = _class_private_field_get(this, _rowsMap);
            if (_class_private_field_get(this, _replacingData) || !rowsMap || _class_private_field_get(this, _states).size === 0) {
                return;
            }
            const kept = new Set();
            _class_private_field_get(this, _states).forEach((state)=>{
                if (state.physicalRow < rowsMap.getLength()) {
                    rowsMap.setValueAtIndex(state.physicalRow, state);
                    kept.add(state);
                }
            });
            _class_private_method_get(this, _dropRowStates, dropRowStates).call(this, kept);
        }), _class_private_field_set(this, _onBeforeChange, (changes, source)=>{
            // A validator's correction is part of the write it corrects.
            if (_class_private_field_get(this, _states).size === 0 || _class_private_field_get(this, _writing)?.source === source || typeof source === 'string' && source.endsWith('Validator')) {
                return;
            }
            changes.forEach((change)=>{
                if (change && isProp(change[1])) {
                    _class_private_method_get(this, _stampForeignWrite, stampForeignWrite).call(this, change);
                }
            });
        }), _class_private_field_set(this, _onAfterSetDataAtRowProp, (changes, source)=>{
            const writing = _class_private_field_get(this, _writing);
            if (!writing || writing.source !== source) {
                return;
            }
            changes.forEach((change)=>{
                const flight = isProp(change[1]) ? writing.flights.get(getChangeKey(change[0], change[1])) : undefined;
                if (flight) {
                    flight.change = change;
                    flight.changes = changes;
                    _class_private_field_get(this, _flightByChange).set(change, flight);
                }
            });
        }), _class_private_field_set(this, _onBeforeValidate, (value, row, prop, source)=>{
            const found = _class_private_method_get(this, _findFlight, findFlight).call(this, row, prop, (flight)=>flight.source === source && !flight.validating);
            if (found) {
                found.flight.validating = true;
                found.flight.validated = true;
            }
        }), _class_private_field_set(this, _onPostAfterValidate, (isValid, value, row, prop)=>{
            if (_class_private_field_get(this, _states).size === 0) {
                return;
            }
            const ended = [];
            const collect = (state)=>{
                state.flights.get(prop)?.forEach((flight)=>{
                    if (flight.change && !flight.changes?.includes(flight.change)) {
                        ended.push(flight);
                    }
                });
            };
            if (row === null) {
                _class_private_field_get(this, _states).forEach(collect);
            } else {
                const physicalRow = this.hot.toPhysicalRow(row);
                const state = physicalRow === null ? null : _class_private_field_get(this, _rowsMap)?.getValueAtIndex(physicalRow);
                if (state) {
                    collect(state);
                }
            }
            ended.forEach((flight)=>_class_private_method_get(this, _endFlight, endFlight).call(this, flight.state, flight.prop, flight, true));
        }), _class_private_field_set(this, _onChangesDropped, (changes)=>{
            const dropped = [];
            const droppedTuples = new Set(changes);
            _class_private_field_get(this, _states).forEach((state)=>{
                state.flights.forEach((flights)=>{
                    flights.forEach((flight)=>{
                        if (flight.changes === changes || flight.change !== null && droppedTuples.has(flight.change)) {
                            dropped.push(flight);
                        }
                    });
                });
            });
            dropped.forEach((flight)=>_class_private_method_get(this, _endFlight, endFlight).call(this, flight.state, flight.prop, flight, true));
        }), _class_private_field_set(this, _onAfterChange, (changes, source)=>{
            // A value waiting for its save has no state to find, but a validator's correction still reaches it.
            if (!changes || _class_private_field_get(this, _states).size === 0 && _class_private_field_get(this, _saveQueue).size === 0) {
                return;
            }
            _class_private_method_get(this, _onCellsChanged, onCellsChanged).call(this, changes.map((change)=>[
                    this.hot.getPhysicalRowOfChange(change),
                    change[1],
                    change
                ]), source);
        }), _class_private_field_set(this, _onAfterSetSourceDataAtCell, (changes, source)=>{
            if (_class_private_field_get(this, _states).size === 0) {
                return;
            }
            // Core reports a change its `sourceDataValidator` rejected too: the cell does not hold the value.
            const applied = changes.filter(([row, prop, , newValue])=>{
                if (!isProp(prop) || Object.is(_class_private_method_get(this, _readSource, readSource).call(this, row, prop), newValue)) {
                    return true;
                }
                const state = _class_private_field_get(this, _rowsMap)?.getValueAtIndex(row);
                const flight = state?.flights.get(prop)?.find((item)=>item.source === source);
                if (state && flight) {
                    _class_private_method_get(this, _endFlight, endFlight).call(this, state, prop, flight, true);
                }
                return false;
            });
            _class_private_method_get(this, _onCellsChanged, onCellsChanged).call(this, applied.map(([row, prop])=>[
                    row,
                    prop
                ]), source);
        }), _class_private_field_set(this, _onAfterCreateCol, (index, amount)=>{
            const physicalColumn = this.hot.toPhysicalColumn(index);
            // `amount` is 0 when `maxCols` stopped the insert; a `null` column means it appended past the end.
            if (amount > 0 && physicalColumn !== null) {
                _class_private_method_get(this, _onColumnsShifted, onColumnsShifted).call(this, physicalColumn);
            }
        }), _class_private_field_set(this, _onAfterRemoveCol, (index, amount, physicalColumns)=>{
            if (physicalColumns.length > 0) {
                _class_private_method_get(this, _onColumnsShifted, onColumnsShifted).call(this, physicalColumns.reduce((min, column)=>Math.min(min, column), Infinity));
            }
        }), _class_private_field_set(this, _onBeforeLoadData, ()=>{
            _class_private_method_get(this, _onBeforeDataReplaced, onBeforeDataReplaced).call(this, true);
        }), _class_private_field_set(this, _onBeforeUpdateData, ()=>{
            _class_private_method_get(this, _onBeforeDataReplaced, onBeforeDataReplaced).call(this, false);
        }), _class_private_field_set(this, _onAfterLoadData, ()=>{
            _class_private_method_get(this, _onDataReplaced, onDataReplaced).call(this, true);
        }), _class_private_field_set(this, _onAfterUpdateData, ()=>{
            _class_private_method_get(this, _onDataReplaced, onDataReplaced).call(this, false);
        }), _class_private_field_set(this, _onRowIndexCacheUpdated, ()=>{
            if (_class_private_method_get(this, _isGone, isGone).call(this)) {
                return;
            }
            const count = this.hot.rowIndexMapper.getNumberOfIndexes();
            if (count === _class_private_field_get(this, _rowCount)) {
                return;
            }
            _class_private_field_set(this, _rowCount, count);
            if (_class_private_field_get(this, _states).size > 0 && !_class_private_field_get(this, _replacingData)) {
                this.hot.rootWindow.queueMicrotask(_class_private_field_get(this, _followRows));
            }
        }), _class_private_field_set(this, _followRows, ()=>{
            if (_class_private_method_get(this, _isGone, isGone).call(this) || !_class_private_field_get(this, _rowsMap) || _class_private_field_get(this, _states).size === 0 || _class_private_field_get(this, _replacingData)) {
                return;
            }
            const changed = _class_private_method_get(this, _followRowIds, followRowIds).call(this, _class_private_field_get(this, _rowsMap));
            _class_private_field_get(this, _syncRows).call(this);
            if (changed) {
                this.hot.markAllCellsChanged();
                this.hot.render();
            }
        }), _class_private_field_set(this, _onAfterGetCellMeta, (row, column, cellProperties)=>{
            const physicalRow = _class_private_field_get(this, _entries).size === 0 ? null : this.hot.toPhysicalRow(row);
            const entry = physicalRow === null ? undefined : _class_private_method_get(this, _getEntry, getEntry).call(this, physicalRow, cellProperties.prop);
            if (entry) {
                cellProperties.asyncState = entry.status;
                cellProperties.asyncError = entry.status === 'error' ? entry.message : null;
                _class_private_field_set(this, _reportedMeta, true);
            } else if (hasOwnProperty(cellProperties, 'asyncState') && cellProperties.asyncState !== null) {
                cellProperties.asyncState = null;
                cellProperties.asyncError = null;
            }
        }), _class_private_field_set(this, _onBeforeCopy, (data, coords)=>{
            if (_class_private_field_get(this, _pendingCount) === 0 || this.getSetting('copyPendingAs') !== 'empty') {
                return;
            }
            const { rows, columns } = normalizeRanges(coords);
            const rowIndexes = new Map(rows.map((row, index)=>[
                    row,
                    index
                ]));
            const columnIndexes = new Map(columns.map((column, index)=>[
                    column,
                    index
                ]));
            _class_private_field_get(this, _entries).forEach((entry)=>{
                if (entry.status !== 'pending') {
                    return;
                }
                const rowIndex = rowIndexes.get(this.hot.toVisualRow(rowOf(entry)) ?? -1);
                const columnIndex = columnIndexes.get(this.hot.propToCol(entry.prop));
                if (rowIndex !== undefined && columnIndex !== undefined && data[rowIndex]) {
                    data[rowIndex][columnIndex] = '';
                }
            });
        }), _class_private_field_set(this, _onAfterRenderer, (TD, row, column, prop, value, cellProperties)=>{
            const physicalRow = _class_private_field_get(this, _entries).size === 0 ? null : this.hot.toPhysicalRow(row);
            const entry = physicalRow === null ? undefined : _class_private_method_get(this, _getEntry, getEntry).call(this, physicalRow, prop);
            undecorateCell(TD);
            if (entry) {
                const message = entry.status === 'pending' ? this.hot.getTranslatedPhrase(LOADING_TITLE) : entry.message;
                decorateCell(TD, entry.status, typeof message === 'string' ? message : '', !!cellProperties.ariaTags);
            }
        });
    }
}
function clearReportedMeta() {
    if (!_class_private_field_get(this, _reportedMeta)) {
        return;
    }
    _class_private_field_set(this, _reportedMeta, false);
    this.hot.getCellsMeta().forEach((cellMeta)=>{
        if (hasOwnProperty(cellMeta, 'asyncState') && cellMeta.asyncState !== null) {
            cellMeta.asyncState = null;
            cellMeta.asyncError = null;
        }
    });
}
function assertEnabled() {
    if (!_class_private_field_get(this, _disabling) && (!this.enabled || !_class_private_field_get(this, _rowsMap))) {
        throwWithCause('The AsyncValues plugin is not enabled.');
    }
}
function createRun(options) {
    const batchSize = options.batchSize;
    return {
        options: {
            dependsOn: [
                ...options.dependsOn ?? []
            ],
            source: _class_private_method_get(this, _resolveSource, resolveSource).call(this, options.source),
            meta: options.meta ?? null,
            undo: options.undo === 'record' ? 'record' : 'skip',
            keepSource: options.keepSource !== false,
            batchSize: typeof batchSize === 'number' && batchSize >= 1 ? Math.floor(batchSize) : DEFAULT_BATCH_SIZE
        },
        live: 0,
        unlanded: 0,
        writeStates: new Set(),
        finalized: false
    };
}
function resolveSource(source) {
    if (typeof source !== 'string' || source === '') {
        return ASYNC_VALUES_SOURCE;
    }
    if (RESERVED_SOURCES.has(source) || source.endsWith('Validator')) {
        warnOnce(this, `asyncValues.source.${source}`, `The AsyncValues plugin: the "${source}" source is reserved, so "${ASYNC_VALUES_SOURCE}" is used instead.`);
        return ASYNC_VALUES_SOURCE;
    }
    return source;
}
function startCells(targets, source, options) {
    const run = _class_private_method_get(this, _createRun, createRun).call(this, options);
    const results = [];
    const started = new Map();
    try {
        targets.forEach((target)=>{
            // A cell listed twice (by physical row and by row id) is computed once, as in a batch: a second
            // start would restart the first request.
            let row = started.get(target.physicalRow);
            let result = row?.get(target.prop);
            if (!result) {
                result = _class_private_method_get(this, _startCell, startCell).call(this, target, source, run);
                if (!row) {
                    row = new Map();
                    started.set(target.physicalRow, row);
                }
                row.set(target.prop, result);
            }
            results.push(result);
        });
    } finally{
        _class_private_method_get(this, _afterStarting, afterStarting).call(this, run);
    }
    return Promise.all(results);
}
function afterStarting(run) {
    const deferred = _class_private_field_get(this, _deferredError);
    _class_private_field_set(this, _deferredError, null);
    if (_class_private_field_get(this, _rowsMap)) {
        this.hot.render();
    }
    if (run.live === 0) {
        _class_private_method_get(this, _afterSettling, afterSettling).call(this);
    }
    if (deferred) {
        throw deferred.error;
    }
}
function runDeferringErrors(call) {
    try {
        return {
            value: call()
        };
    } catch (error) {
        _class_private_field_set(this, _deferredError, _class_private_field_get(this, _deferredError) ?? {
            error
        });
        return null;
    }
}
function afterStartingEach(runs) {
    const failure = _class_private_method_get(this, _runEach, runEach).call(this, runs, (run)=>_class_private_method_get(this, _afterStarting, afterStarting).call(this, run));
    if (failure) {
        throw failure.error;
    }
}
function runEach(items, call) {
    let failure = null;
    items.forEach((item)=>{
        if (_class_private_method_get(this, _isGone, isGone).call(this)) {
            return;
        }
        try {
            call(item);
        } catch (error) {
            failure ??= {
                error
            };
        }
    });
    return failure;
}
function isGone() {
    return !this.hot || this.hot.isDestroyed;
}
function resolveCell(cell) {
    if ('row' in cell) {
        const { row, column } = cell;
        const valid = Number.isInteger(row) && Number.isInteger(column) && row >= 0 && row < this.hot.countRows() && column >= 0 && column < this.hot.countCols();
        const physicalRow = valid ? this.hot.toPhysicalRow(row) : null;
        const prop = valid ? this.hot.colToProp(column) : null;
        return physicalRow !== null && isProp(prop) ? {
            physicalRow,
            prop
        } : null;
    }
    const physicalRow = 'rowId' in cell ? _class_private_method_get(this, _physicalRowOfId, physicalRowOfId).call(this, cell.rowId) : cell.physicalRow;
    return physicalRow !== null && _class_private_method_get(this, _isPhysicalRow, isPhysicalRow).call(this, physicalRow) && _class_private_method_get(this, _isColumnProp, isColumnProp).call(this, cell.prop) ? {
        physicalRow,
        prop: cell.prop
    } : null;
}
function resolveRows(rows, prop) {
    if (!_class_private_method_get(this, _isColumnProp, isColumnProp).call(this, prop)) {
        throwWithCause(`The column ${JSON.stringify(prop)} cannot hold async values.`);
    }
    if (rows === 'all') {
        return Array.from({
            length: this.hot.rowIndexMapper.getNumberOfIndexes()
        }, (_, physicalRow)=>({
                physicalRow,
                prop
            }));
    }
    if (!Array.isArray(rows)) {
        throwWithCause('The rows must be `\'all\'` or an array of `{ physicalRow }` or `{ rowId }` objects.');
    }
    return rows.map((row)=>{
        const target = typeof row === 'object' && row !== null ? _class_private_method_get(this, _resolveCell, resolveCell).call(this, {
            ...row,
            prop
        }) : null;
        if (!target) {
            throwWithCause(`The row ${JSON.stringify(row)} cannot hold an async value.`);
        }
        return target;
    });
}
function isPhysicalRow(physicalRow) {
    return Number.isInteger(physicalRow) && physicalRow >= 0 && physicalRow < this.hot.rowIndexMapper.getNumberOfIndexes();
}
function isColumnProp(prop) {
    if (!isProp(prop)) {
        return false;
    }
    const column = this.hot.propToCol(prop);
    return typeof column === 'number' && column >= 0 && column < this.hot.countCols();
}
function rowIdOf(physicalRow) {
    return this.hot.getRowIdAtPhysicalRow(physicalRow) ?? null;
}
function physicalRowOfId(rowId) {
    return rowId === null || rowId === undefined ? null : this.hot.getPhysicalRowById(rowId);
}
function install(target, run, origin) {
    if (_class_private_field_get(this, _disabling) || !_class_private_field_get(this, _rowsMap)) {
        return {
            entry: null,
            result: Promise.resolve({
                status: 'canceled',
                reason: 'disabled'
            })
        };
    }
    const { physicalRow, prop } = target;
    const answer = _class_private_method_get(this, _runDeferringErrors, runDeferringErrors).call(this, ()=>this.hot.runHooks('beforeAsyncValueStart', physicalRow, prop, _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow)));
    if (!answer || answer.value === false) {
        return {
            entry: null,
            result: Promise.resolve({
                status: 'canceled',
                reason: 'vetoed'
            })
        };
    }
    if (_class_private_field_get(this, _disabling) || !_class_private_field_get(this, _rowsMap)) {
        return {
            entry: null,
            result: Promise.resolve({
                status: 'canceled',
                reason: 'disabled'
            })
        };
    }
    let settle = ()=>{};
    const result = new Promise((resolve)=>{
        settle = resolve;
    });
    const state = _class_private_method_get(this, _getRowState, getRowState).call(this, physicalRow);
    const entry = {
        status: 'pending',
        state,
        prop,
        controller: new AbortController(),
        error: null,
        message: '',
        settle,
        run,
        origin: run.options.keepSource ? origin : null,
        batch: null,
        launch: null,
        finished: false,
        reported: false
    };
    const previous = state.entries.get(prop);
    run.live += 1;
    // The new entry takes the cell before the previous one's cancel hook runs, so a listener that
    // starts a request for the same cell from that hook replaces this entry instead of leaving it
    // orphaned next to its own. It is stored first, so detaching the previous one never finds the row
    // empty and drops its state.
    _class_private_method_get(this, _setEntry, setEntry).call(this, entry);
    if (previous) {
        _class_private_method_get(this, _detach, detach).call(this, previous);
    }
    _class_private_method_get(this, _markChanged, markChanged).call(this, entry);
    // Deferred like the start hooks: a throwing cancel listener must not leave the new entry pending with
    // no source launched for it.
    if (previous) {
        _class_private_method_get(this, _runDeferringErrors, runDeferringErrors).call(this, ()=>_class_private_method_get(this, _notifyCleared, notifyCleared).call(this, [
                [
                    previous,
                    'restart'
                ]
            ]));
    }
    if (_class_private_method_get(this, _isPending, isPending).call(this, entry)) {
        _class_private_method_get(this, _runDeferringErrors, runDeferringErrors).call(this, ()=>this.hot.runHooks('afterAsyncValueStart', physicalRow, prop, _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow)));
    }
    return {
        entry: _class_private_method_get(this, _isPending, isPending).call(this, entry) ? entry : null,
        result
    };
}
function startCell(target, source, run) {
    // A promise source the plugin never awaits (the cell is canceled while it waits for a slot, or a
    // listener skips it) must not turn a later rejection into an unhandled one.
    if (typeof source !== 'function') {
        Promise.resolve(source).catch(()=>{});
    }
    const { entry, result } = _class_private_method_get(this, _install, install).call(this, target, run, typeof source === 'function' ? {
        kind: 'cell',
        source
    } : null);
    if (entry) {
        entry.launch = new Launch((release)=>{
            if (!_class_private_method_get(this, _isPending, isPending).call(this, entry)) {
                release();
                return;
            }
            const context = _class_private_method_get(this, _contextOf, contextOf).call(this, entry);
            // The executor turns a source that throws synchronously into a rejection.
            const request = new Promise((resolve)=>{
                resolve(typeof source === 'function' ? source(context) : source);
            });
            request.then((value)=>{
                release();
                _class_private_method_get(this, _onSettled, onSettled).call(this, {
                    entry,
                    outcome: {
                        status: 'resolved',
                        value
                    }
                });
            }, (error)=>{
                release();
                _class_private_method_get(this, _onSettled, onSettled).call(this, {
                    entry,
                    outcome: {
                        status: 'rejected',
                        error
                    }
                });
            });
        }, ()=>_class_private_method_get(this, _isPending, isPending).call(this, entry));
        _class_private_field_get(this, _queue).push(entry.launch);
    }
    return result;
}
function startBatches(targets, source, run) {
    const results = [];
    const started = new Map();
    const { batchSize } = run.options;
    let batch = {
        controller: new AbortController(),
        entries: [],
        canceled: 0
    };
    try {
        targets.forEach(({ physicalRow, prop })=>{
            let row = started.get(physicalRow);
            const known = row?.get(prop);
            // A row listed twice is computed once: a second install would restart the first entry, which would
            // count as a canceled cell of its batch.
            if (known) {
                results.push(known);
                return;
            }
            const { entry, result } = _class_private_method_get(this, _install, install).call(this, {
                physicalRow,
                prop
            }, run, {
                kind: 'batch',
                source
            });
            if (!row) {
                row = new Map();
                started.set(physicalRow, row);
            }
            row.set(prop, result);
            results.push(result);
            if (entry) {
                entry.batch = batch;
                batch.entries.push(entry);
            }
            if (batch.entries.length === batchSize) {
                _class_private_method_get(this, _launchBatch, launchBatch).call(this, batch, source);
                batch = {
                    controller: new AbortController(),
                    entries: [],
                    canceled: 0
                };
            }
        });
    } finally{
        // Also when installing threw, so the cells already pending are computed.
        if (batch.entries.length > 0) {
            _class_private_method_get(this, _launchBatch, launchBatch).call(this, batch, source);
        }
    }
    return results;
}
function launchBatch(batch, source) {
    const launch = new Launch((release)=>{
        const live = batch.entries.filter((entry)=>_class_private_method_get(this, _isPending, isPending).call(this, entry));
        if (live.length === 0) {
            release();
            return;
        }
        const contexts = live.map((entry)=>_class_private_method_get(this, _contextOf, contextOf).call(this, entry));
        const request = new Promise((resolve)=>{
            resolve(source(contexts, batch.controller.signal));
        });
        request.then((values)=>{
            release();
            _class_private_method_get(this, _distributeBatch, distributeBatch).call(this, live, values);
        }, (error)=>{
            release();
            live.forEach((entry)=>_class_private_method_get(this, _onSettled, onSettled).call(this, {
                    entry,
                    outcome: {
                        status: 'rejected',
                        error
                    }
                }));
        });
    }, ()=>batch.entries.some((entry)=>_class_private_method_get(this, _isPending, isPending).call(this, entry)));
    batch.entries.forEach((entry)=>{
        entry.launch = launch;
    });
    _class_private_field_get(this, _queue).push(launch);
}
function distributeBatch(entries, values) {
    if (!isArrayLike(values)) {
        warnOnce(this, 'asyncValues.batchAnswer', 'The AsyncValues plugin: a batch source resolved with something that is not an array, so every cell ' + 'of the batch was rejected.');
        entries.forEach((entry)=>_class_private_method_get(this, _onSettled, onSettled).call(this, {
                entry,
                outcome: {
                    status: 'rejected',
                    error: undefined
                }
            }));
        return;
    }
    entries.forEach((entry, index)=>{
        const value = values[index];
        // A missing element (past the end, a hole, or `undefined`) rejects its cell with an empty message.
        _class_private_method_get(this, _onSettled, onSettled).call(this, {
            entry,
            outcome: value === undefined || value instanceof Error ? {
                status: 'rejected',
                error: value
            } : {
                status: 'resolved',
                value
            }
        });
    });
}
function retry(failed) {
    const results = new Map();
    const runs = new Map();
    const batches = new Map();
    try {
        failed.forEach((entry)=>{
            let run = runs.get(entry.run.options);
            if (!run) {
                run = {
                    options: entry.run.options,
                    live: 0,
                    unlanded: 0,
                    writeStates: new Set(),
                    finalized: false
                };
                runs.set(entry.run.options, run);
            }
            const origin = entry.origin;
            if (origin.kind === 'cell') {
                results.set(entry, _class_private_method_get(this, _startCell, startCell).call(this, {
                    physicalRow: rowOf(entry),
                    prop: entry.prop
                }, origin.source, run));
                return;
            }
            let byRun = batches.get(origin.source);
            if (!byRun) {
                byRun = new Map();
                batches.set(origin.source, byRun);
            }
            const list = byRun.get(run);
            if (list) {
                list.push(entry);
            } else {
                byRun.set(run, [
                    entry
                ]);
            }
        });
        batches.forEach((byRun, source)=>{
            byRun.forEach((entries, run)=>{
                _class_private_method_get(this, _startBatches, startBatches).call(this, entries.map((entry)=>({
                        physicalRow: rowOf(entry),
                        prop: entry.prop
                    })), source, run).forEach((result, index)=>results.set(entries[index], result));
            });
        });
    } finally{
        _class_private_method_get(this, _afterStartingEach, afterStartingEach).call(this, [
            ...runs.values()
        ]);
    }
    return failed.map((entry)=>results.get(entry));
}
function contextOf(entry) {
    const physicalRow = rowOf(entry);
    const column = this.hot.propToCol(entry.prop);
    return {
        signal: entry.controller.signal,
        row: _class_private_method_get(this, _visualRowOf, visualRowOf).call(this, physicalRow),
        column: typeof column === 'number' && column >= 0 ? column : null,
        physicalRow,
        prop: entry.prop,
        rowId: _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow)
    };
}
function visualRowOf(physicalRow) {
    const visualRow = this.hot.toVisualRow(physicalRow);
    return visualRow !== null && visualRow < this.hot.countRows() ? visualRow : null;
}
function readSource(physicalRow, prop) {
    if (typeof prop === 'string') {
        return this.hot.getSourceDataAtCell(physicalRow, prop);
    }
    const column = this.hot.propToCol(prop);
    return this.hot.getSourceDataAtCell(physicalRow, typeof column === 'number' && column >= 0 ? column : prop);
}
function onSettled(settled) {
    if (!_class_private_method_get(this, _isPending, isPending).call(this, settled.entry)) {
        return;
    }
    _class_private_field_get(this, _settled).push(settled);
    if (!_class_private_field_get(this, _cancelFlush)) {
        _class_private_method_get(this, _scheduleFlush, scheduleFlush).call(this);
    }
}
function scheduleFlush() {
    const flush = this.getSetting('flush');
    const rootWindow = this.hot.rootWindow;
    let canceled = false;
    const run = ()=>{
        if (!canceled) {
            _class_private_field_get(this, _flush).call(this);
        }
    };
    _class_private_field_set(this, _cancelFlush, ()=>{
        canceled = true;
    });
    if (flush === 'frame') {
        const frame = rootWindow.requestAnimationFrame(run);
        _class_private_field_set(this, _cancelFlush, ()=>{
            canceled = true;
            rootWindow.cancelAnimationFrame(frame);
        });
    } else if (typeof flush === 'number') {
        this.hot._registerTimeout(run, flush);
    } else {
        // A bare microtask: `#cancelFlush` cancels it, and `#flush` reads nothing after a destroy, so it
        // needs none of `_registerMicrotask()`'s bookkeeping.
        rootWindow.queueMicrotask(run);
    }
}
function apply(decided, done, cleared) {
    if (_class_private_method_get(this, _isGone, isGone).call(this)) {
        return null;
    }
    _class_private_field_set(this, _applyDepth, _class_private_field_get(this, _applyDepth) + 1);
    try {
        return _class_private_method_get(this, _applyDecisions, applyDecisions).call(this, decided, done, cleared);
    } finally{
        _class_private_field_set(this, _applyDepth, _class_private_field_get(this, _applyDepth) - 1);
        // Finalized here rather than a task later, so a caller that awaits the call, and an
        // `afterAsyncValuesIdle` listener, already find the call's undo step.
        _class_private_field_get(this, _readyRuns).splice(0).forEach((run)=>_class_private_method_get(this, _finalizeRun, finalizeRun).call(this, run));
        // A nested flush leaves the save to the outermost one, which has written everything by then.
        if (_class_private_field_get(this, _applyDepth) === 0) {
            _class_private_method_get(this, _saveLanded, saveLanded).call(this);
        }
    }
}
function applyDecisions(decided, done, cleared) {
    const cancel = (entry, reason)=>{
        _class_private_method_get(this, _detach, detach).call(this, entry);
        _class_private_method_get(this, _finish, finish).call(this, entry);
        cleared.push([
            entry,
            reason
        ]);
    };
    decided.vetoed.forEach((entry)=>cancel(entry, 'vetoed'));
    decided.rejected.forEach((request)=>{
        if (_class_private_method_get(this, _isPending, isPending).call(this, request.entry)) {
            _class_private_method_get(this, _fail, fail).call(this, request.entry, request.outcome.status === 'rejected' ? request.outcome.error : undefined);
            done.push(request);
        }
    });
    const resolved = decided.resolved.filter(({ entry, outcome })=>_class_private_method_get(this, _isPending, isPending).call(this, entry) && outcome.status === 'resolved');
    const stale = _class_private_method_get(this, _findStaleResults, findStaleResults).call(this, resolved);
    const writes = {
        bySource: new Map(),
        flights: []
    };
    resolved.forEach((request)=>{
        const reason = stale.get(request.entry);
        if (reason) {
            cancel(request.entry, reason);
        } else if (request.outcome.status === 'resolved') {
            _class_private_method_get(this, _planWrite, planWrite).call(this, request.entry, request.outcome.value, writes);
            done.push(request);
        }
    });
    const failure = _class_private_method_get(this, _write, write).call(this, writes);
    // A write that neither landed nor waits for its cell's validator never lands: a `beforeChange` listener
    // vetoed it, or a source write was rejected. Every validator answers in a later task, which is what
    // `validating` waits for.
    // Core holds a whole `setDataAtRowProp()` call until every validator of it answered, so a group with
    // one validated cell keeps all of its flights waiting.
    writes.flights.forEach((flight)=>{
        if (flight.group?.some((item)=>item.validating)) {
            flight.validating = true;
        }
    });
    writes.flights.forEach((flight)=>{
        if (!flight.validating) {
            _class_private_method_get(this, _endFlight, endFlight).call(this, flight.state, flight.prop, flight, true);
        }
    });
    return failure;
}
function findStaleResults(resolved) {
    const stale = new Map();
    const written = new Map();
    const editor = this.hot.getActiveEditor();
    const edited = editor?.isOpened() ? {
        row: editor.row,
        prop: editor.prop
    } : null;
    resolved.forEach(({ entry })=>{
        written.set(entry.state, (written.get(entry.state) ?? new Set()).add(entry.prop));
    });
    resolved.forEach(({ entry })=>{
        const props = written.get(entry.state);
        if (edited && edited.prop === entry.prop && edited.row === this.hot.toVisualRow(rowOf(entry))) {
            stale.set(entry, 'edit');
        } else if (entry.run.options.dependsOn.some((input)=>input !== entry.prop && props.has(input))) {
            stale.set(entry, 'dependency');
        }
    });
    return stale;
}
function decide(settled) {
    const rejected = [];
    const vetoed = [];
    const resolved = [];
    let failure = null;
    settled.forEach((request)=>{
        const { entry, outcome } = request;
        // A listener can destroy the grid, or cancel another cell of this flush.
        if (_class_private_method_get(this, _isGone, isGone).call(this) || !_class_private_method_get(this, _isPending, isPending).call(this, entry)) {
            return;
        }
        if (outcome.status === 'rejected') {
            rejected.push(request);
            return;
        }
        try {
            const value = _class_private_method_get(this, _askBeforeResolve, askBeforeResolve).call(this, entry, outcome.value);
            if (value === VETOED) {
                if (_class_private_method_get(this, _isPending, isPending).call(this, entry)) {
                    vetoed.push(entry);
                }
            } else {
                resolved.push({
                    entry,
                    outcome: {
                        status: 'resolved',
                        value
                    }
                });
            }
        } catch (error) {
            failure ??= {
                error
            };
            rejected.push({
                entry,
                outcome: {
                    status: 'rejected',
                    error
                }
            });
        }
    });
    return {
        rejected,
        vetoed,
        resolved,
        failure
    };
}
function fail(entry, error) {
    entry.status = 'error';
    entry.controller = null;
    entry.launch = null;
    entry.batch = null;
    entry.error = error;
    entry.message = toErrorMessage(error);
    _class_private_method_get(this, _finish, finish).call(this, entry);
    _class_private_method_get(this, _markChanged, markChanged).call(this, entry);
}
function askBeforeResolve(entry, value) {
    if (!this.hot.hasHook('beforeAsyncValueResolve')) {
        return value;
    }
    const physicalRow = rowOf(entry);
    const answer = this.hot.runHooks('beforeAsyncValueResolve', value, physicalRow, entry.prop, _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow));
    if (!_class_private_method_get(this, _isPending, isPending).call(this, entry) || answer === false && value !== false) {
        return VETOED;
    }
    return answer === undefined ? value : answer;
}
function planWrite(entry, value, writes) {
    const { state, prop, run } = entry;
    const physicalRow = state.physicalRow;
    let write = null;
    if (run.options.undo === 'record' || run.options.meta) {
        write = {
            run,
            oldValue: detachValue(_class_private_method_get(this, _readSource, readSource).call(this, physicalRow, prop)),
            landed: false,
            landedValue: undefined,
            supersedes: null
        };
        const previous = state.writes.get(prop);
        // A write of another call that has not landed stays under this one, which goes over it. A write that
        // landed is replaced.
        if (previous?.landed) {
            _class_private_method_get(this, _dropWrite, dropWrite).call(this, state, prop);
        } else if (previous) {
            write.supersedes = previous;
        }
        state.writes.set(prop, write);
        run.unlanded += 1;
        run.writeStates.add(state);
    }
    _class_private_field_set(this, _flightSequence, _class_private_field_get(this, _flightSequence) + 1);
    const flight = {
        sequence: _class_private_field_get(this, _flightSequence),
        source: run.options.source,
        write,
        validating: false,
        validated: false,
        change: null,
        changes: null,
        state,
        prop,
        group: null
    };
    const flights = state.flights.get(prop);
    if (flights) {
        flights.push(flight);
    } else {
        state.flights.set(prop, [
            flight
        ]);
    }
    writes.flights.push(flight);
    _class_private_method_get(this, _deleteEntry, deleteEntry).call(this, entry);
    entry.controller = null;
    entry.launch = null;
    _class_private_method_get(this, _finish, finish).call(this, entry);
    _class_private_method_get(this, _markChanged, markChanged).call(this, entry);
    const planned = writes.bySource.get(run.options.source);
    if (planned) {
        planned.push({
            prop,
            value,
            flight
        });
    } else {
        writes.bySource.set(run.options.source, [
            {
                prop,
                value,
                flight
            }
        ]);
    }
}
function write(writes) {
    const errors = [];
    // Each source and path is written on its own, so a throwing `beforeChange` listener cannot keep the
    // other groups' values from the grid while their promises report them as resolved.
    const attempt = (call)=>{
        try {
            call();
        } catch (error) {
            errors.push(error);
        }
    };
    if (_class_private_field_get(this, _frame) !== null && !_class_private_field_get(this, _renderHeld)) {
        this.hot.suspendRender();
        _class_private_field_set(this, _renderHeld, true);
    }
    this.hot.suspendRender();
    try {
        this.hot._getOperationScope().suppress(()=>{
            writes.bySource.forEach((planned, source)=>{
                // Translated right before this source's write: a listener of an earlier write can sort, filter,
                // or insert rows.
                const visible = [];
                const hidden = [];
                const group = [];
                const flights = new Map();
                planned.forEach(({ prop, value, flight })=>{
                    const visualRow = _class_private_method_get(this, _visualRowOf, visualRowOf).call(this, flight.state.physicalRow);
                    if (visualRow === null) {
                        hidden.push([
                            flight.state.physicalRow,
                            prop,
                            value
                        ]);
                    } else {
                        visible.push([
                            visualRow,
                            prop,
                            value
                        ]);
                        flights.set(getChangeKey(visualRow, prop), flight);
                        group.push(flight);
                        flight.group = group;
                    }
                });
                if (visible.length > 0) {
                    const outer = _class_private_field_get(this, _writing);
                    _class_private_field_set(this, _writing, {
                        source,
                        flights
                    });
                    try {
                        attempt(()=>this.hot.setDataAtRowProp(visible, '', '', source));
                    } finally{
                        _class_private_field_set(this, _writing, outer);
                    }
                }
                if (hidden.length > 0) {
                    attempt(()=>this.hot.setSourceDataAtCell(hidden, '', undefined, source));
                }
            });
        });
        this.hot.render();
    } finally{
        this.hot.resumeRender();
    }
    _class_private_field_set(this, _frame, _class_private_field_get(this, _frame) ?? this.hot.rootWindow.requestAnimationFrame(_class_private_field_get(this, _onFrame)));
    return errors.length > 0 ? {
        error: errors[0]
    } : null;
}
function releaseRender() {
    if (_class_private_field_get(this, _frame) !== null) {
        this.hot.rootWindow.cancelAnimationFrame(_class_private_field_get(this, _frame));
        _class_private_field_set(this, _frame, null);
    }
    if (_class_private_field_get(this, _renderHeld)) {
        _class_private_field_set(this, _renderHeld, false);
        this.hot.resumeRender();
    }
}
function finish(entry) {
    if (entry.finished) {
        return;
    }
    entry.finished = true;
    _class_private_field_set(this, _pendingCount, _class_private_field_get(this, _pendingCount) - 1);
    entry.run.live -= 1;
    _class_private_method_get(this, _maybeFinalize, maybeFinalize).call(this, entry.run);
}
function maybeFinalize(run) {
    if (run.finalized || run.live > 0 || run.unlanded > 0 || run.writeStates.size === 0 || _class_private_method_get(this, _isGone, isGone).call(this)) {
        return;
    }
    run.finalized = true;
    if (_class_private_field_get(this, _applyDepth) > 0) {
        _class_private_field_get(this, _readyRuns).push(run);
        return;
    }
    this.hot.rootWindow.queueMicrotask(()=>_class_private_method_get(this, _finalizeRun, finalizeRun).call(this, run));
}
function afterSettling() {
    if (_class_private_field_get(this, _settlingDepth) > 0 || _class_private_method_get(this, _isGone, isGone).call(this)) {
        return;
    }
    if (_class_private_field_get(this, _busy) && _class_private_field_get(this, _pendingCount) === 0) {
        _class_private_field_set(this, _busy, false);
        this.hot.runHooks('afterAsyncValuesIdle');
    }
}
function finalizeRun(run) {
    // Runs after `disablePlugin()` too (the call it finalizes was canceled by it), so it reads no map.
    if (_class_private_method_get(this, _isGone, isGone).call(this)) {
        return;
    }
    const changes = [];
    run.writeStates.forEach((state)=>{
        state.writes.forEach((write, prop)=>{
            if (write.run !== run) {
                return;
            }
            state.writes.delete(prop);
            if (!write.landed || run.options.undo !== 'record' || state.dropped) {
                return;
            }
            const current = _class_private_method_get(this, _readSource, readSource).call(this, state.physicalRow, prop);
            // A cell that no longer holds the landed value is not this call's to undo: a data replacement
            // brought the server's value in, which no change event reports.
            if (Object.is(current, write.landedValue) && !Object.is(current, write.oldValue)) {
                changes.push({
                    physicalRow: state.physicalRow,
                    prop,
                    oldValue: write.oldValue,
                    newValue: detachValue(current)
                });
            }
        });
        _class_private_method_get(this, _releaseRowState, releaseRowState).call(this, state);
    });
    run.writeStates.clear();
    if (changes.length > 0) {
        const scope = this.hot._getOperationScope();
        scope.run('change', run.options.source, ()=>{
            changes.forEach((change)=>recordCellChange(scope, change));
        });
    }
}
function isActiveCell(entry) {
    const highlight = this.hot.getSelectedRangeActive()?.highlight;
    return !!highlight && highlight.row === this.hot.toVisualRow(rowOf(entry)) && highlight.col === this.hot.propToCol(entry.prop);
}
function clear(entry, reason) {
    _class_private_method_get(this, _detach, detach).call(this, entry);
    _class_private_method_get(this, _notifyCleared, notifyCleared).call(this, [
        [
            entry,
            reason
        ]
    ]);
}
function detach(entry) {
    _class_private_method_get(this, _deleteEntry, deleteEntry).call(this, entry);
    _class_private_method_get(this, _markChanged, markChanged).call(this, entry);
}
function notifyCleared(cleared) {
    const canceled = cleared.filter(([entry])=>entry.status === 'pending' && !entry.reported);
    let failure = null;
    if (canceled.length === 0) {
        _class_private_method_get(this, _afterSettling, afterSettling).call(this);
        return;
    }
    try {
        canceled.forEach(([entry, reason])=>{
            const controller = entry.controller;
            entry.controller = null;
            entry.reported = true;
            _class_private_method_get(this, _finish, finish).call(this, entry);
            entry.settle({
                status: 'canceled',
                reason
            });
            controller?.abort();
            _class_private_method_get(this, _releaseSlot, releaseSlot).call(this, entry);
        });
        // One throwing listener must not cost the other cells their hooks.
        failure = _class_private_method_get(this, _runEach, runEach).call(this, canceled, ([entry, reason])=>{
            const physicalRow = rowOf(entry);
            // The state of a removed or replaced row keeps the id it had; the map holds another record there now.
            const rowId = entry.state.dropped ? entry.state.rowId : _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow);
            this.hot.runHooks('afterAsyncValueCancel', physicalRow, entry.prop, reason, rowId);
        });
    } finally{
        _class_private_method_get(this, _afterSettling, afterSettling).call(this);
    }
    if (failure) {
        throw failure.error;
    }
}
function releaseSlot(entry) {
    const { batch, launch } = entry;
    if (batch) {
        batch.canceled += 1;
        if (batch.canceled === batch.entries.length) {
            batch.controller.abort();
        }
    }
    if (launch?.isStarted() && !launch.isLive()) {
        launch.release();
    }
}
function clearAll(reason) {
    const entries = [
        ..._class_private_field_get(this, _entries)
    ];
    entries.forEach((entry)=>_class_private_method_get(this, _detach, detach).call(this, entry));
    _class_private_method_get(this, _notifyCleared, notifyCleared).call(this, entries.map((entry)=>[
            entry,
            reason
        ]));
}
function isPending(entry) {
    return entry.status === 'pending' && _class_private_field_get(this, _entries).has(entry);
}
function listCells(status) {
    return [
        ..._class_private_field_get(this, _entries)
    ].filter((entry)=>entry.status === status).map((entry)=>({
            physicalRow: rowOf(entry),
            prop: entry.prop,
            rowId: _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, rowOf(entry))
        }));
}
function getEntry(physicalRow, prop) {
    if (_class_private_field_get(this, _entries).size === 0 || !_class_private_field_get(this, _rowsMap)) {
        return undefined;
    }
    return _class_private_field_get(this, _rowsMap).getValueAtIndex(physicalRow)?.entries.get(prop);
}
function getEntryAtRef(cell) {
    if (_class_private_field_get(this, _entries).size === 0) {
        return undefined;
    }
    const target = _class_private_method_get(this, _resolveCell, resolveCell).call(this, cell);
    return target ? _class_private_method_get(this, _getEntry, getEntry).call(this, target.physicalRow, target.prop) : undefined;
}
function getRowState(physicalRow) {
    const rowsMap = _class_private_field_get(this, _rowsMap);
    let state = rowsMap.getValueAtIndex(physicalRow);
    if (!state) {
        state = {
            physicalRow,
            rowId: _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow),
            dropped: false,
            entries: new Map(),
            writes: new Map(),
            flights: new Map()
        };
        rowsMap.setValueAtIndex(physicalRow, state);
        _class_private_field_get(this, _states).add(state);
    } else if (!_class_private_field_get(this, _states).has(state)) {
        // An empty state released while its row was stale stays in the map until `#syncRows()`, which
        // returns early once no state is left.
        state.physicalRow = physicalRow;
        _class_private_field_get(this, _states).add(state);
    }
    return state;
}
function releaseRowState(state) {
    if (state.entries.size > 0 || state.writes.size > 0 || state.flights.size > 0) {
        return;
    }
    _class_private_field_get(this, _states).delete(state);
    // While a row insert or removal is reported, `physicalRow` can be stale; `#syncRows()` drops the
    // empty state from the map then.
    if (_class_private_field_get(this, _rowsMap)?.getValueAtIndex(state.physicalRow) === state) {
        _class_private_field_get(this, _rowsMap).setValueAtIndex(state.physicalRow, null);
    }
}
function setEntry(entry) {
    entry.state.entries.set(entry.prop, entry);
    _class_private_field_get(this, _entries).add(entry);
    if (entry.status === 'pending') {
        _class_private_field_set(this, _pendingCount, _class_private_field_get(this, _pendingCount) + 1);
        _class_private_field_set(this, _busy, true);
    }
}
function deleteEntry(entry) {
    if (entry.state.entries.get(entry.prop) === entry) {
        entry.state.entries.delete(entry.prop);
    }
    _class_private_field_get(this, _entries).delete(entry);
    _class_private_method_get(this, _releaseRowState, releaseRowState).call(this, entry.state);
}
function markChanged(entry) {
    const row = this.hot.toVisualRow(rowOf(entry));
    const column = this.hot.propToCol(entry.prop);
    if (row !== null && typeof column === 'number' && column >= 0) {
        this.hot.markCellChanged(row, column);
    }
}
function dropRowStates(kept) {
    const lost = [];
    [
        ..._class_private_field_get(this, _states)
    ].forEach((state)=>{
        if (!kept.has(state)) {
            _class_private_field_get(this, _states).delete(state);
            state.dropped = true;
            _class_private_method_get(this, _forgetWrites, forgetWrites).call(this, state);
            state.entries.forEach((entry)=>{
                _class_private_field_get(this, _entries).delete(entry);
                lost.push([
                    entry,
                    'rowRemoved'
                ]);
            });
        }
    });
    _class_private_method_get(this, _notifyCleared, notifyCleared).call(this, lost);
}
function onCellChanged(physicalRow, prop, source, cleared, landedGroups, change) {
    const state = _class_private_field_get(this, _rowsMap)?.getValueAtIndex(physicalRow);
    // Core reads a source ending with `Validator` as a validator correcting the value it validates.
    const correction = typeof source === 'string' && source.endsWith('Validator');
    if (correction) {
        _class_private_method_get(this, _refreshQueuedSave, refreshQueuedSave).call(this, physicalRow, prop);
    }
    if (!state) {
        return;
    }
    const flights = state.flights.get(prop);
    // A correction of a value still in flight: the corrected value lands with the flight's source next.
    if (correction && flights?.some((flight)=>flight.validating)) {
        return;
    }
    // The tuple names the flight exactly. The source cannot, because two writes of one call source can
    // land in either order.
    const mapped = change ? _class_private_field_get(this, _flightByChange).get(change) : undefined;
    const flight = mapped ?? flights?.find((item)=>item.source === source);
    const own = state.entries.get(prop);
    const write = state.writes.get(prop);
    const dependents = [
        ...state.entries.values()
    ].filter((entry)=>entry !== own && entry.run.options.dependsOn.includes(prop));
    if (correction && write?.landed) {
        // Every validator answers in a later task, so a correction lands after the value it corrects: the
        // call's step records the corrected value.
        write.landedValue = _class_private_method_get(this, _readSource, readSource).call(this, state.physicalRow, prop);
    } else if (flight) {
        _class_private_method_get(this, _landFlight, landFlight).call(this, state, prop, flight, mapped !== undefined, landedGroups);
    } else {
        _class_private_method_get(this, _applyForeignChange, applyForeignChange).call(this, state, prop, change, cleared);
    }
    dependents.forEach((entry)=>{
        _class_private_method_get(this, _detach, detach).call(this, entry);
        cleared.push([
            entry,
            'dependency'
        ]);
    });
}
function landFlight(state, prop, flight, byTuple, landedGroups) {
    // A flight that something else ended, a `beforeChange` veto for one, has nothing left to land.
    if (!state.flights.get(prop)?.includes(flight)) {
        return;
    }
    if (flight.group) {
        landedGroups.add(flight.group);
    }
    // The grid orders the writes of a cell that has a validator, and applies the last one made: the write
    // that landed overtook every older one still waiting for its validator, and the grid drops those.
    if (byTuple && flight.validated) {
        _class_private_method_get(this, _endFlightsUpTo, endFlightsUpTo).call(this, state, prop, flight.sequence - 1);
    }
    _class_private_method_get(this, _onFlightLanded, onFlightLanded).call(this, state, prop, flight);
}
function applyForeignChange(state, prop, change, cleared) {
    const overtaken = change ? _class_private_field_get(this, _foreignWrites).get(change) : undefined;
    const own = state.entries.get(prop);
    if (overtaken !== undefined) {
        _class_private_method_get(this, _endFlightsUpTo, endFlightsUpTo).call(this, state, prop, overtaken);
    }
    const kept = state.writes.get(prop);
    const keptFlight = kept && !kept.landed ? _class_private_method_get(this, _findQueuedFlight, findQueuedFlight).call(this, state, prop, kept) : undefined;
    // A write the grid will still apply after this change keeps its place: only a validated flight written
    // after the change is ordered by the grid.
    if (!keptFlight?.validated || keptFlight.sequence <= (overtaken ?? 0)) {
        _class_private_method_get(this, _dropWrite, dropWrite).call(this, state, prop);
    }
    if (own) {
        _class_private_method_get(this, _detach, detach).call(this, own);
        cleared.push([
            own,
            'edit'
        ]);
    }
}
function onFlightLanded(state, prop, flight) {
    const write = flight.write;
    _class_private_method_get(this, _endFlight, endFlight).call(this, state, prop, flight, false);
    if (state.flights.has(prop)) {
        if (write) {
            _class_private_method_get(this, _removeWrite, removeWrite).call(this, state, prop, write);
        }
        return;
    }
    _class_private_method_get(this, _queueSave, queueSave).call(this, state, prop, write?.run.options.undo === 'record');
    if (write && !write.landed && state.writes.get(prop) === write) {
        _class_private_method_get(this, _landWrite, landWrite).call(this, state, prop, write);
    }
}
function endFlightsUpTo(state, prop, sequence) {
    const flights = state.flights.get(prop);
    if (flights && flights[0].sequence <= sequence) {
        flights.filter((flight)=>flight.sequence <= sequence).forEach((flight)=>_class_private_method_get(this, _endFlight, endFlight).call(this, state, prop, flight, true));
    }
}
function queueSave(state, prop, recorded) {
    if (!this.getSetting('saveToDataProvider')) {
        return;
    }
    if (recorded) {
        warnOnce(this, 'asyncValues.saveUndo', 'The AsyncValues plugin: `saveToDataProvider` does not save the values of a call with ' + '`undo: \'record\'`.');
        return;
    }
    if (!_class_private_method_get(this, _canSave, canSave).call(this)) {
        warnOnce(this, 'asyncValues.saveNoDataProvider', 'The AsyncValues plugin: `saveToDataProvider` needs the `dataProvider` option with `rowId` and ' + '`onRowsUpdate`, so nothing was saved.');
        return;
    }
    const id = _class_private_method_get(this, _readSaveId, readSaveId).call(this, state.physicalRow);
    if (id === null) {
        warnOnce(this, 'asyncValues.saveNoRowId', 'The AsyncValues plugin: `saveToDataProvider` skipped a row whose `dataProvider.rowId` has no value.');
        return;
    }
    // A value the cell's validator rejected stays in the grid with `allowInvalid`, and DataProvider's own save
    // leaves such a cell out too.
    const visualRow = _class_private_method_get(this, _visualRowOf, visualRowOf).call(this, state.physicalRow);
    const column = this.hot.propToCol(prop);
    if (visualRow !== null && typeof column === 'number' && this.hot.getCellMetaTransient(visualRow, column).valid === false) {
        return;
    }
    // The value is kept to tell, at the save, whether something else wrote the cell since.
    const landed = detachValue(_class_private_method_get(this, _readSource, readSource).call(this, state.physicalRow, prop));
    const props = _class_private_field_get(this, _saveQueue).get(id);
    if (props) {
        props.set(prop, landed);
    } else {
        _class_private_field_get(this, _saveQueue).set(id, new Map([
            [
                prop,
                landed
            ]
        ]));
    }
    // A value that lands inside a flush is saved when the flush ends; a validated one lands a task later.
    if (_class_private_field_get(this, _applyDepth) === 0 && !_class_private_field_get(this, _saveScheduled)) {
        _class_private_field_set(this, _saveScheduled, true);
        this.hot._registerMicrotask(()=>{
            _class_private_field_set(this, _saveScheduled, false);
            _class_private_method_get(this, _saveLanded, saveLanded).call(this);
        });
    }
}
function canSave() {
    const config = this.hot.getSettings().dataProvider;
    return !!this.hot.getPlugin('dataProvider')?.enabled && typeof config?.onRowsUpdate === 'function' && !!config.rowId;
}
function readSaveId(physicalRow) {
    try {
        return _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow);
    } catch  {
        return null;
    }
}
function refreshQueuedSave(physicalRow, prop) {
    const props = _class_private_field_get(this, _saveQueue).size > 0 ? _class_private_field_get(this, _saveQueue).get(_class_private_method_get(this, _readSaveId, readSaveId).call(this, physicalRow)) : undefined;
    if (props?.has(prop)) {
        props.set(prop, detachValue(_class_private_method_get(this, _readSource, readSource).call(this, physicalRow, prop)));
    }
}
function saveLanded() {
    if (_class_private_field_get(this, _saveQueue).size === 0 || _class_private_method_get(this, _isGone, isGone).call(this)) {
        return;
    }
    const queued = [
        ..._class_private_field_get(this, _saveQueue)
    ];
    const rows = [];
    _class_private_field_get(this, _saveQueue).clear();
    // The option can be switched off, or DataProvider disabled, between the landing and the save.
    if (!this.getSetting('saveToDataProvider') || !_class_private_method_get(this, _canSave, canSave).call(this)) {
        return;
    }
    queued.forEach(([id, props])=>{
        const physicalRow = this.hot.getPhysicalRowById(id);
        if (physicalRow === null) {
            return;
        }
        const changes = {};
        // A cell that no longer holds the landed value was written by someone else (a user edit still
        // waiting for its validator, say), and DataProvider saves that write on its own.
        props.forEach((landed, prop)=>{
            const current = _class_private_method_get(this, _readSource, readSource).call(this, physicalRow, prop);
            if (isObjectEqual(current, landed)) {
                changes[String(prop)] = current;
            }
        });
        if (Object.keys(changes).length === 0) {
            return;
        }
        // `updateRows()` builds `rowData` from the visible rows only, so a row without a visual index needs it here.
        rows.push({
            id,
            changes,
            rowData: this.hot.getSourceDataAtRow(physicalRow)
        });
    });
    if (rows.length > 0) {
        // DataProvider reports a failed save or refetch itself. What can still reject is a throwing
        // `beforeRowsMutation` listener, or a payload that cannot be built.
        this.hot.getPlugin('dataProvider').updateRows(rows).catch((reason)=>{
            logError('The AsyncValues plugin: saving the resolved values failed.', reason);
        });
    }
}
function landWrite(state, prop, write) {
    const { run } = write;
    const { meta, undo } = run.options;
    const row = _class_private_method_get(this, _visualRowOf, visualRowOf).call(this, state.physicalRow);
    const column = this.hot.propToCol(prop);
    write.landed = true;
    write.landedValue = _class_private_method_get(this, _readSource, readSource).call(this, state.physicalRow, prop);
    run.unlanded -= 1;
    _class_private_method_get(this, _dropSuperseded, dropSuperseded).call(this, write);
    if (meta && row !== null && typeof column === 'number' && column >= 0) {
        this.hot._getOperationScope().suppress(()=>{
            Object.keys(meta).forEach((key)=>this.hot.setCellMeta(row, column, key, meta[key]));
        });
    }
    if (undo !== 'record') {
        state.writes.delete(prop);
        _class_private_method_get(this, _releaseRowState, releaseRowState).call(this, state);
    }
    _class_private_method_get(this, _maybeFinalize, maybeFinalize).call(this, run);
}
function dropWrite(state, prop) {
    const head = state.writes.get(prop);
    if (!head) {
        return;
    }
    const dropped = [];
    for(let write = head; write; write = write.supersedes){
        dropped.push(write);
    }
    state.writes.delete(prop);
    dropped.forEach((write)=>{
        write.supersedes = null;
        write.run.unlanded -= write.landed ? 0 : 1;
    });
    _class_private_method_get(this, _releaseRowState, releaseRowState).call(this, state);
    dropped.forEach((write)=>_class_private_method_get(this, _maybeFinalize, maybeFinalize).call(this, write.run));
}
function dropSuperseded(write) {
    const dropped = [];
    for(let older = write.supersedes; older; older = older.supersedes){
        dropped.push(older);
    }
    write.supersedes = null;
    dropped.forEach((older)=>{
        older.supersedes = null;
        older.run.unlanded -= older.landed ? 0 : 1;
    });
    dropped.forEach((older)=>_class_private_method_get(this, _maybeFinalize, maybeFinalize).call(this, older.run));
}
function removeWrite(state, prop, write) {
    const head = state.writes.get(prop);
    let above = head === write ? null : head ?? null;
    while(above && above.supersedes !== write){
        above = above.supersedes;
    }
    if (head !== write && !above) {
        _class_private_method_get(this, _releaseRowState, releaseRowState).call(this, state);
        return;
    }
    if (above) {
        above.supersedes = write.supersedes;
    } else if (write.supersedes) {
        state.writes.set(prop, write.supersedes);
    } else {
        state.writes.delete(prop);
    }
    write.supersedes = null;
    write.run.unlanded -= write.landed ? 0 : 1;
    const revealed = state.writes.get(prop);
    if (revealed && !revealed.landed && !_class_private_method_get(this, _findQueuedFlight, findQueuedFlight).call(this, state, prop, revealed)) {
        _class_private_method_get(this, _removeWrite, removeWrite).call(this, state, prop, revealed);
    }
    _class_private_method_get(this, _releaseRowState, releaseRowState).call(this, state);
    _class_private_method_get(this, _maybeFinalize, maybeFinalize).call(this, write.run);
}
function findQueuedFlight(state, prop, write) {
    return state.flights.get(prop)?.find((flight)=>flight.write === write);
}
function forgetWrites(state) {
    const writes = [];
    state.writes.forEach((head)=>{
        for(let write = head; write; write = write.supersedes){
            writes.push(write);
        }
    });
    state.writes.clear();
    writes.forEach((write)=>{
        write.supersedes = null;
        if (!write.landed) {
            write.run.unlanded -= 1;
        }
        _class_private_method_get(this, _maybeFinalize, maybeFinalize).call(this, write.run);
    });
}
function stampForeignWrite(change) {
    const physicalRow = this.hot.toPhysicalRow(change[0]);
    const state = physicalRow === null ? null : _class_private_field_get(this, _rowsMap)?.getValueAtIndex(physicalRow);
    let newest = 0;
    // Only a flight whose cell validator started was handed to the grid, which orders its write.
    state?.flights.get(change[1])?.forEach((flight)=>{
        newest = flight.validated ? flight.sequence : newest;
    });
    if (newest > 0) {
        _class_private_field_get(this, _foreignWrites).set(change, newest);
    }
}
function findFlight(row, prop, test) {
    const physicalRow = _class_private_field_get(this, _states).size === 0 ? null : this.hot.toPhysicalRow(row);
    const state = physicalRow === null ? null : _class_private_field_get(this, _rowsMap)?.getValueAtIndex(physicalRow);
    const flight = state?.flights.get(prop)?.find(test);
    return state && flight ? {
        state,
        flight
    } : null;
}
function endFlight(state, prop, flight, failed) {
    const flights = state.flights.get(prop);
    const index = flights ? flights.indexOf(flight) : -1;
    if (index === -1) {
        return;
    }
    flights.splice(index, 1);
    if (flights.length === 0) {
        state.flights.delete(prop);
    }
    if (failed && flight.write) {
        _class_private_method_get(this, _removeWrite, removeWrite).call(this, state, prop, flight.write);
    } else {
        _class_private_method_get(this, _releaseRowState, releaseRowState).call(this, state);
    }
}
function refreshRowId(physicalRow) {
    const state = _class_private_field_get(this, _rowsMap)?.getValueAtIndex(physicalRow);
    if (state) {
        state.rowId = _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, physicalRow);
    }
}
function onCellsChanged(changes, source) {
    const cleared = [];
    const landedGroups = new Set();
    const refreshedRows = new Set();
    // Every cell is detached before any hook runs, so a throwing cancel listener cannot leave a later cell
    // of the change with a stale request.
    changes.forEach(([physicalRow, prop, change])=>{
        if (physicalRow !== null && isProp(prop)) {
            // An edit can change the row's id, which the row's state keeps for the cancel hook and `#followRows()`.
            if (!refreshedRows.has(physicalRow)) {
                refreshedRows.add(physicalRow);
                _class_private_method_get(this, _refreshRowId, refreshRowId).call(this, physicalRow);
            }
            _class_private_method_get(this, _onCellChanged, onCellChanged).call(this, physicalRow, prop, source, cleared, landedGroups, change);
        }
    });
    // The grid applies a write group in one change, so a flight of a landed group still queued was taken
    // out of it (a `beforeChange` veto) and never lands.
    landedGroups.forEach((group)=>{
        group.forEach((flight)=>{
            if (flight.state.flights.get(flight.prop)?.includes(flight)) {
                _class_private_method_get(this, _endFlight, endFlight).call(this, flight.state, flight.prop, flight, true);
            }
        });
    });
    if (cleared.length > 0) {
        try {
            _class_private_method_get(this, _notifyCleared, notifyCleared).call(this, cleared);
        } finally{
            this.hot.render();
        }
    }
}
function onColumnsShifted(firstShifted) {
    // A kept write keyed by a shifted index would journal its old value against another column.
    [
        ..._class_private_field_get(this, _states)
    ].forEach((state)=>{
        [
            ...state.writes.keys()
        ].forEach((prop)=>{
            if (typeof prop === 'number' && prop >= firstShifted) {
                _class_private_method_get(this, _dropWrite, dropWrite).call(this, state, prop);
            }
        });
    });
    if (_class_private_field_get(this, _entries).size === 0) {
        return;
    }
    const shifted = [
        ..._class_private_field_get(this, _entries)
    ].filter((entry)=>typeof entry.prop === 'number' && entry.prop >= firstShifted);
    if (shifted.length > 0) {
        shifted.forEach((entry)=>_class_private_method_get(this, _detach, detach).call(this, entry));
        _class_private_method_get(this, _notifyCleared, notifyCleared).call(this, shifted.map((entry)=>[
                entry,
                'columnsChanged'
            ]));
        this.hot.render();
    }
}
function onBeforeDataReplaced(isLoad) {
    _class_private_field_set(this, _replacingData, true);
    _class_private_field_set(this, _replacingIsLoad, isLoad);
    _class_private_field_set(this, _replacedRows, [
        ..._class_private_field_get(this, _states)
    ].map((state)=>({
            state,
            rowId: _class_private_method_get(this, _rowIdOf, rowIdOf).call(this, state.physicalRow),
            rowObject: _class_private_method_get(this, _readRowObject, readRowObject).call(this, state.physicalRow)
        })));
    // A load that throws never reaches `after*Data`, so the flag is cleared and the states it orphaned
    // are dropped once the load's task ends.
    this.hot.rootWindow.queueMicrotask(()=>{
        if (_class_private_field_get(this, _replacingData) && this.enabled) {
            _class_private_method_get(this, _onDataReplaced, onDataReplaced).call(this, _class_private_field_get(this, _replacingIsLoad));
        }
    });
}
function onDataReplaced(isLoad) {
    const rowsMap = _class_private_field_get(this, _rowsMap);
    const replaced = _class_private_field_get(this, _replacedRows);
    _class_private_field_set(this, _replacingData, false);
    _class_private_field_set(this, _replacedRows, []);
    if (!rowsMap || replaced.length === 0) {
        return;
    }
    const length = rowsMap.getLength();
    const kept = new Set();
    const lostReasons = new Map();
    const locate = createIndexedLocator({
        countPhysicalRows: ()=>this.hot.rowIndexMapper.getNumberOfIndexes(),
        readRowObject: (physicalRow)=>_class_private_method_get(this, _readRowObject, readRowObject).call(this, physicalRow)
    });
    const targets = replaced.map((row)=>_class_private_method_get(this, _targetRowOf, targetRowOf).call(this, row, isLoad, locate));
    // A state that stays on its row is left alone: the React wrapper runs `updateData()` on every commit,
    // and rewriting every state then cost tens of milliseconds per commit with many requests pending.
    replaced.forEach(({ state }, index)=>{
        if (targets[index] === state.physicalRow && targets[index] < length && rowsMap.getValueAtIndex(state.physicalRow) === state) {
            kept.add(state);
        } else if (rowsMap.getValueAtIndex(state.physicalRow) === state) {
            rowsMap.setValueAtIndex(state.physicalRow, null);
        }
    });
    if (kept.size === replaced.length) {
        return;
    }
    replaced.forEach((row, index)=>{
        const target = targets[index];
        if (kept.has(row.state)) {
            return;
        }
        if (target === null || target >= length || rowsMap.getValueAtIndex(target) !== null) {
            // The new data has replaced the row's record, so the id captured before is the one to report.
            row.state.rowId = row.rowId;
            lostReasons.set(row.state, isLoad && !_class_private_method_get(this, _hasId, hasId).call(this, row) ? 'dataReplaced' : 'rowRemoved');
            return;
        }
        rowsMap.setValueAtIndex(target, row.state);
        row.state.physicalRow = target;
        row.state.rowId = row.rowId;
        kept.add(row.state);
    });
    _class_private_method_get(this, _dropReplacedRowStates, dropReplacedRowStates).call(this, kept, lostReasons);
    this.hot.markAllCellsChanged();
}
function followRowIds(rowsMap) {
    const lost = new Map();
    const placements = new Map();
    let changed = false;
    _class_private_field_get(this, _states).forEach((state)=>{
        if (state.rowId === null || state.rowId === undefined) {
            return;
        }
        const target = _class_private_method_get(this, _physicalRowOfId, physicalRowOfId).call(this, state.rowId);
        // A row spliced out of the middle: its index now holds the next record.
        if (target === null) {
            lost.set(state, 'rowRemoved');
        } else {
            placements.set(state, target);
            changed = changed || target !== state.physicalRow;
        }
    });
    if (!changed && lost.size === 0) {
        return false;
    }
    _class_private_method_get(this, _placeRowStates, placeRowStates).call(this, rowsMap, placements, lost);
    _class_private_method_get(this, _dropReplacedRowStates, dropReplacedRowStates).call(this, new Set(), lost);
    return true;
}
function placeRowStates(rowsMap, placements, lost) {
    rowsMap.getValues().forEach((state, physicalRow)=>{
        if (state && (placements.has(state) || lost.has(state) || !_class_private_field_get(this, _states).has(state))) {
            rowsMap.setValueAtIndex(physicalRow, null);
        }
    });
    placements.forEach((target, state)=>{
        if (target >= rowsMap.getLength() || rowsMap.getValueAtIndex(target) !== null) {
            lost.set(state, 'rowRemoved');
            return;
        }
        rowsMap.setValueAtIndex(target, state);
        state.physicalRow = target;
    });
}
function hasId(row) {
    return row.rowId !== null && row.rowId !== undefined;
}
function targetRowOf(row, isLoad, locate) {
    if (_class_private_method_get(this, _hasId, hasId).call(this, row)) {
        return this.hot.getPhysicalRowById(row.rowId);
    }
    if (isLoad) {
        return null;
    }
    const { rowObject, state } = row;
    if (!isRowObject(rowObject) || _class_private_method_get(this, _readRowObject, readRowObject).call(this, state.physicalRow) === rowObject) {
        return state.physicalRow;
    }
    const located = locate(rowObject);
    return located === undefined ? state.physicalRow : located;
}
function readRowObject(physicalRow) {
    if (physicalRow >= this.hot.rowIndexMapper.getNumberOfIndexes()) {
        return undefined;
    }
    return this.hot._getDataSource().modifyRowData(physicalRow);
}
function dropReplacedRowStates(kept, reasons) {
    const lost = [];
    reasons.forEach((reason, state)=>{
        if (!kept.has(state)) {
            _class_private_field_get(this, _states).delete(state);
            state.dropped = true;
            _class_private_method_get(this, _forgetWrites, forgetWrites).call(this, state);
            state.entries.forEach((entry)=>{
                _class_private_field_get(this, _entries).delete(entry);
                lost.push([
                    entry,
                    reason
                ]);
            });
        }
    });
    _class_private_method_get(this, _notifyCleared, notifyCleared).call(this, lost);
}
