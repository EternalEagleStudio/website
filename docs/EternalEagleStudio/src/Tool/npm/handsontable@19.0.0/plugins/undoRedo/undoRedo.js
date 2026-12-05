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
    get PLUGIN_KEY () {
        return PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return PLUGIN_PRIORITY;
    },
    get UndoRedo () {
        return UndoRedo;
    }
});
const _base = require("../base");
const _hooks = require("../../core/hooks");
const _object = require("../../helpers/object");
const _console = require("../../helpers/console");
const _gridState = require("./snapshot/gridState");
const _entry = require("./entry");
const _restore = require("./restore");
const _restoredCells = require("./restoredCells");
const _stepColumns = require("./stepColumns");
const _sameRows = require("./sameRows");
const _indexMapperSnapshot = require("../../translations/indexMapperSnapshot");
const _featuregenerated = require("./feature.generated");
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
const SHORTCUTS_GROUP = 'undoRedo';
const PLUGIN_KEY = 'undoRedo';
const PLUGIN_PRIORITY = 1000;
/**
 * The change sources that never record an undo step: the undo and redo replays themselves, and the
 * rows and columns the grid adds on its own (`minSpareRows` and the like).
 */ const BLOCKED_SOURCES = new Set([
    'UndoRedo.undo',
    'UndoRedo.redo',
    'auto'
]);
_hooks.Hooks.getSingleton().register('beforeUndo');
_hooks.Hooks.getSingleton().register('afterUndo');
_hooks.Hooks.getSingleton().register('beforeRedo');
_hooks.Hooks.getSingleton().register('afterRedo');
/**
 * Tells whether a value is a non-null object.
 *
 * @param {*} value The value to test.
 * @returns {boolean}
 */ function isRecord(value) {
    return typeof value === 'object' && value !== null;
}
/**
 * Tells whether a value is an action registered through `done()`.
 *
 * @param {*} value The value to test.
 * @returns {boolean}
 */ function isCustomAction(value) {
    return isRecord(value) && typeof value.undo === 'function' && typeof value.redo === 'function';
}
/**
 * Tells whether a journal adds or removes rows and columns only at the end of each axis, the way the
 * grid's own `auto` rows do. Any other row or column change renumbers the rows and columns the
 * recorded steps address.
 *
 * Each entry tells it for itself (`atAxisEnd`, read when it was recorded): the axis lengths at settle
 * time also count what other steps changed while this journal's transaction waited for a validator.
 *
 * @param {JournalOp[]} journal The journal.
 * @returns {boolean}
 */ function changesOnlyAxisEnds(journal) {
    return journal.every((op)=>op.type !== 'insertRows' && op.type !== 'insertColumns' && op.type !== 'removeRows' && op.type !== 'removeColumns' || op.atAxisEnd);
}
/**
 * Tells whether a value is a valid `maxHistory`.
 *
 * @param {*} value The value to test.
 * @returns {boolean}
 */ function isValidMaxHistory(value) {
    return value === Infinity || Number.isInteger(value) && value >= 0;
}
var /**
   * Set while new actions must not be recorded.
   */ _ignoreNewActions = /*#__PURE__*/ new WeakMap(), /**
   * Captures and restores the grid state. Exists while the plugin is enabled.
   */ _tracker = /*#__PURE__*/ new WeakMap(), /**
   * The grid state after the last recorded (or restored) change – the state the next step starts from.
   */ _lastState = /*#__PURE__*/ new WeakMap(), /**
   * The dataset array the history was recorded on, as the last data load or update installed it.
   */ _datasetArray = /*#__PURE__*/ new WeakMap(), /**
   * A copy of the dataset array the history was recorded on: the rows the last data load or update, or the
   * last step that added or removed rows, left. A copy, because the application can reorder or replace the
   * rows of the live array in place, and the live array then no longer tells what the history was made on.
   * An `updateData()` call that brings the same rows keeps the history; one that brings other rows drops it.
   * It exists only while there is a history to protect: it is taken when a transaction opens, and dropped with
   * the history, so a wrapper that passes `data` on every render pays nothing for it.
   */ _datasetRows = /*#__PURE__*/ new WeakMap(), /**
   * What the plugin keeps for each recorded step, keyed by the step object the stacks hold.
   */ _records = /*#__PURE__*/ new WeakMap(), /**
   * The transactions that opened while new actions were ignored. Decided when a transaction opens, not
   * when it settles: a change waiting for a validator settles after the caller that asked to ignore it
   * has already returned.
   */ _ignoredTransactions = /*#__PURE__*/ new WeakMap(), /**
   * The structure epoch each transaction opened in. A transaction that outlives its epoch – a `batch()`
   * that calls `updateData()` – journaled changes to a dataset that is gone, so it is not recorded.
   */ _openEpochs = /*#__PURE__*/ new WeakMap(), /**
   * The selection each open transaction started with.
   */ _selectionsBefore = /*#__PURE__*/ new WeakMap(), /**
   * The structure epoch. A step is only ever restored in the epoch it was recorded in.
   */ _epoch = /*#__PURE__*/ new WeakMap(), /**
   * The transactions that opened and have not settled yet – most often a change waiting for its
   * validator.
   */ _pending = /*#__PURE__*/ new WeakMap(), /**
   * The transactions that settled while another one was held after it had already changed the grid,
   * listed under that one (the host). They are recorded in the host's step.
   */ _joined = /*#__PURE__*/ new WeakMap(), /**
   * The largest number of steps the undo stack keeps (`undo: { maxHistory }`).
   */ _maxHistory = /*#__PURE__*/ new WeakMap(), /**
   * The field each physical column showed when the recorded steps were made – what a `columns`
   * settings update is compared against. `null` while no recorded step is kept.
   */ _columnProps = /*#__PURE__*/ new WeakMap(), /**
   * Set when a `columns` settings update came while a transaction was pending, so its check could not
   * run. It runs once the last pending transaction settles.
   */ _owesColumnsCheck = /*#__PURE__*/ new WeakMap(), /**
   * Checks the history against a settings update right away, so the stacks and their hooks never
   * report steps that can no longer be restored. Settings that change the row count or the set of
   * index maps drop the whole history. A `columns` update that changes which field a column shows
   * drops only the steps that address such a column, with every step older than them, and keeps
   * the rest: a cell write is recorded by field, so it survives any reshape.
   *
   * It runs only while no transaction is pending. While one is, the next transaction to open checks
   * the row count and the index maps, and the `columns` check is owed: it runs once the last pending
   * transaction settles (`#owesColumnsCheck`).
   *
   * @param {boolean} namesColumns `true` when the update names `columns`.
   */ _checkSettingsUpdate = /*#__PURE__*/ new WeakSet(), /**
   * Reads the field each physical column shows now. A column with no visual index gets a value of
   * its own, so it never compares equal.
   *
   * @returns {Array}
   */ _readColumnProps = /*#__PURE__*/ new WeakSet(), /**
   * Drops every recorded step that fails the test, together with every step that can only be undone
   * or redone after it – so the stacks keep no hole. Legacy `done()` actions are kept unless such a
   * step sits above them.
   *
   * @param {Function} fails Tells whether a step cannot be restored anymore.
   */ _dropStepsWhere = /*#__PURE__*/ new WeakSet(), /**
   * Pops the step at the top of a stack, announcing the change through the stack's two hooks.
   *
   * @param {Array} stack The stack.
   * @param {string} beforeHook The hook fired before the change.
   * @param {string} afterHook The hook fired after the change.
   */ _takeStep = /*#__PURE__*/ new WeakSet(), /**
   * Puts a step that could not be restored back on the stack `#takeStep()` took it from, announced
   * through the same two hooks, so a listener of the stack hooks is never told the step left for good.
   *
   * @param {Array} stack The stack.
   * @param {*} step The step.
   * @param {string} beforeHook The hook fired before the change.
   * @param {string} afterHook The hook fired after the change.
   */ _putBackStep = /*#__PURE__*/ new WeakSet(), /**
   * Puts a step on the undo stack and clears the redo stack, announcing both changes. A
   * `beforeUndoStackChange` listener returning `false` keeps the step off the stack.
   *
   * @param {*} step The step.
   * @param {string} [source] The source of the change the step records.
   * @returns {boolean} `true` when the step was stacked.
   */ _pushStep = /*#__PURE__*/ new WeakSet(), /**
   * Drops the oldest steps past `maxHistory`. Runs inside the stack-change hook pair of whoever pushed
   * onto the undo stack. The dropped steps' records go with them (they are weakly held).
   */ _trimUndoStack = /*#__PURE__*/ new WeakSet(), /**
   * Reads `maxHistory` from the `undo` option. A value that is not a whole number from `0` up (or
   * `Infinity`) is ignored with a warning, the way the plugins' own option validators do it.
   *
   * @param {number} fallback The limit to keep when the value is not valid.
   * @returns {number}
   */ _readMaxHistory = /*#__PURE__*/ new WeakSet(), /**
   * Drops the oldest `undoCount` steps of the undo stack and the bottom `redoCount` steps of the redo
   * stack – the ones that can only be redone after every other – announcing each stack that changes.
   * A drop is not a user action, so it cannot be vetoed.
   *
   * @param {number} undoCount How many steps to drop from the undo stack.
   * @param {number} redoCount How many steps to drop from the redo stack.
   */ _dropSteps = /*#__PURE__*/ new WeakSet(), /**
   * Drops the first `count` steps of a stack, announcing the change through the stack's two hooks.
   *
   * @param {Array} stack The stack.
   * @param {number} count How many steps to drop.
   * @param {string} beforeHook The hook fired before the change.
   * @param {string} afterHook The hook fired after the change.
   */ _dropFromStack = /*#__PURE__*/ new WeakSet(), /**
   * Returns the pending recorded transaction that already changed the grid and still waits for a
   * validator - the host a transaction that settles meanwhile joins. Its changes were made before the
   * other transaction's and it makes more after them, so the two can only be undone together: undone
   * apart, one of them replays at addresses the other has renumbered. An unrecorded transaction is
   * never a host: it records no step, so whatever joined it would be lost with it.
   *
   * @returns {OperationTransaction|undefined}
   */ _findHost = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a pending transaction, recorded or not, already changed the grid and still waits
   * for a validator. While one does, undo and redo wait: a restore would work around a half-made
   * change, and an undone row change would move what it already wrote away from the rows its journal
   * names.
   *
   * @returns {boolean}
   */ _hasHeldChange = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a transaction records no step: one opened while `ignoreNewActions` was set, or one
   * whose root source is blocked.
   *
   * @param {OperationTransaction} transaction The transaction.
   * @returns {boolean}
   */ _isUnrecorded = /*#__PURE__*/ new WeakSet(), /**
   * Lists a transaction and the ones that joined it, with their journals merged in the order the
   * entries were recorded.
   *
   * @param {OperationTransaction} transaction The transaction that settled.
   * @param {OperationTransaction[]} joined The transactions that joined it.
   * @returns {OperationTransaction} The transaction itself, or a view of the whole group.
   */ _mergeJoined = /*#__PURE__*/ new WeakSet(), /**
   * Drops the whole history when the grid changed shape outside any recorded step – `updateData`, or
   * settings that reshape the data – since the step was recorded. Its snapshots are sized for a
   * dataset that is gone, so restoring one could only corrupt the grid.
   *
   * @param {StepRecord} record The step about to be restored.
   * @returns {boolean} `true` when the history was dropped.
   */ _dropIfStale = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the state a step goes back to can be restored now. A step whose source shape was
   * recorded by a plugin that is disabled since (NestedRows) cannot, and it stays on its stack with
   * no hook fired.
   *
   * @param {GridStateSnapshot} target The state the step goes back to.
   * @returns {boolean}
   */ _canRestore = /*#__PURE__*/ new WeakSet(), /**
   * Starts a new structure epoch when, since the last recorded state and without any step recording
   * the change, the row or column count changed, or a plugin that owns an index map was turned on or
   * off (the set of map names changed). Every step recorded before is dropped. A plugin that a
   * settings update disables and enables again keeps its map names, so it drops nothing.
   *
   * @param {GridStateSnapshot} [current] The grid state now, when the caller captured it already.
   */ _detectStructureChange = /*#__PURE__*/ new WeakSet(), /**
   * Drops the whole history and starts a new structure epoch. The stack hooks announce it, so a toolbar
   * that follows them disables its buttons (the public `clear()` stays silent, as it always was).
   */ _resetHistory = /*#__PURE__*/ new WeakSet(), /**
   * Restores a recorded step and brings the viewport back to where the step happened.
   *
   * @param {StepRecord} record The step.
   * @param {string} direction `undo` or `redo`.
   * @returns {boolean} `false` when a listener vetoed the replay and the grid was left as it was.
   */ _restore1 = /*#__PURE__*/ new WeakSet(), /**
   * Puts back the selection a step recorded for the direction, when it recorded one.
   *
   * @param {object|null} target The selection to put back.
   * @param {string} direction `undo` or `redo`.
   */ _restoreSelection = /*#__PURE__*/ new WeakSet(), /**
   * Validates the visible cells a restore wrote, so their `valid` flag describes the restored values.
   * The restore writes the source directly, which the validation of a change never sees, and the
   * journal does not carry `valid` – a recorded flag would be the verdict on another value.
   *
   * @param {RestoredCell[]} restoredCells The cells the restore wrote.
   * @param {boolean} structural `true` when the restore inserted or removed rows or columns.
   */ _revalidateChangedCells = /*#__PURE__*/ new WeakSet(), /**
   * Undoes an action registered through `done()`, the way such actions have always been undone: the
   * action reverses itself and reports back through a callback.
   */ _undoCustomAction = /*#__PURE__*/ new WeakSet(), /**
   * Redoes an action registered through `done()`.
   */ _redoCustomAction = /*#__PURE__*/ new WeakSet(), /**
   * Stops listening to the operation scope and drops the grid state tracker.
   */ _stopRecording = /*#__PURE__*/ new WeakSet(), /**
   * Starts a step: remembers the selection and whether the step is to be recorded at all, and brings
   * the base state up to date, so a change made outside any operation (a plugin reacting to a
   * setting) belongs to no step.
   *
   * While a held recorded transaction that already changed the grid is pending, the base state stays
   * where it was: those changes are that transaction's, not changes made outside any step, and the
   * step it records – which this transaction joins – starts before them. A held unrecorded one does
   * not keep it: this transaction records a step of its own, which starts after those changes.
   *
   * @param {OperationTransaction} transaction The transaction that opened.
   */ _onTransactionOpen = /*#__PURE__*/ new WeakMap(), /**
   * Follows the rows the grid itself added to or removed from the dataset array (a step, or the filler rows
   * of `minSpareRows`), so that a later `updateData()` with that array still reads as the same rows. The
   * copy is taken only when the row count moved, or while a plugin reshapes the source (NestedRows); an
   * application that changed the array in place without a step is not followed, so its change drops the history.
   */ _followGridRows = /*#__PURE__*/ new WeakSet(), /**
   * Remembers the dataset array a data load or update installed. The copy of its rows is taken when a
   * transaction opens (`#ensureDatasetRows()`), or kept up when a history survives an update.
   *
   * @param {Array|undefined|null} array The dataset array.
   */ _setDatasetArray = /*#__PURE__*/ new WeakSet(), /**
   * Copies the rows of the dataset array once a step may be recorded on them.
   */ _ensureDatasetRows = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a step is recorded or being recorded.
   *
   * @returns {boolean}
   */ _holdsHistory = /*#__PURE__*/ new WeakSet(), /**
   * Records a finished step, then runs the `columns` check a settings update made while a transaction
   * was pending owes, once none is pending anymore.
   *
   * @param {OperationTransaction} transaction The settled transaction.
   */ _onTransactionSettle = /*#__PURE__*/ new WeakMap(), /**
   * Records a finished step. The state before it is the state the previous step ended in – read now,
   * not when the transaction opened, so a step that committed while this one waited for a validator
   * is not undone together with it.
   *
   * The exception is a transaction that settles while a recorded one is held after it already changed
   * the grid (`#findHost()`): it joins that one's step, and the two are undone together.
   *
   * @param {OperationTransaction} transaction The settled transaction.
   */ _recordSettled = /*#__PURE__*/ new WeakSet(), /**
   * Listens to the data change and if the source is `loadData` then clears the undo and redo history.
   *
   * @param {Array} changes The data changes.
   * @param {string} source The source of the change.
   */ _onAfterChange = /*#__PURE__*/ new WeakMap(), /**
   * Remembers the dataset array a data load installed. The history is dropped by `#onAfterChange`.
   *
   * @param {Array} sourceData The loaded data.
   */ _onAfterLoadData = /*#__PURE__*/ new WeakMap(), /**
   * Drops the history after `updateData()` brings other rows: the recorded steps describe the dataset
   * it replaced. A call that brings the same rows, in the same array or in a copy of it, or rows that hold the
   * values the grid shows (an immutable row update), replaces nothing, so the steps stay valid. A wrapper
   * passes `data` again on every render, so this is the common case.
   *
   * @param {Array} sourceData The data the call installed.
   */ _onAfterUpdateData = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether the history describes the data an `updateData()` call installed.
   *
   * @param {Array|null} previousArray The dataset array the history was recorded on.
   * @param {Array|null} previousRows A copy of its rows.
   * @param {Array} sourceData The data the call installed.
   * @returns {boolean}
   */ _keepsHistory = /*#__PURE__*/ new WeakSet();
class UndoRedo extends _base.BasePlugin {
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
        return _featuregenerated.LICENSE;
    }
    /**
   * Returns whether the plugin handles its own settings keys without a dedicated key list.
   */ static get SETTING_KEYS() {
        return true;
    }
    /**
   * The flag that determines if new actions should be ignored.
   *
   * @private
   * @type {boolean}
   */ get ignoreNewActions() {
        return _class_private_field_get(this, _ignoreNewActions);
    }
    /**
   * Sets the flag that determines if new actions should be ignored.
   *
   * @private
   */ set ignoreNewActions(value) {
        _class_private_field_set(this, _ignoreNewActions, value);
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link UndoRedo#enablePlugin} method is called.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings().undo;
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        const scope = this.hot._getOperationScope();
        _class_private_field_set(this, _maxHistory, _class_private_method_get(this, _readMaxHistory, readMaxHistory).call(this, Infinity));
        _class_private_field_set(this, _tracker, new _gridState.GridStateTracker(this.hot));
        _class_private_field_set(this, _lastState, null);
        scope.setJournaling(true);
        scope.addOpenListener(_class_private_field_get(this, _onTransactionOpen));
        scope.addSettleListener(_class_private_field_get(this, _onTransactionSettle));
        _class_private_method_get(this, _setDatasetArray, setDatasetArray).call(this, this.hot.getSettings().data);
        this.addHook('afterChange', _class_private_field_get(this, _onAfterChange));
        this.addHook('afterLoadData', _class_private_field_get(this, _onAfterLoadData));
        this.addHook('afterUpdateData', _class_private_field_get(this, _onAfterUpdateData));
        this.registerShortcuts();
        super.enablePlugin();
    }
    /**
   * Applies a settings update. Runs for every `updateSettings()` call (`SETTING_KEYS` is `true`), so it
   * must not disable and enable the plugin: `disablePlugin()` clears the history.
   *
   * @param {object} [newSettings] The settings passed to `updateSettings()`.
   */ updatePlugin(newSettings) {
        if (newSettings !== undefined && 'undo' in newSettings) {
            _class_private_field_set(this, _maxHistory, _class_private_method_get(this, _readMaxHistory, readMaxHistory).call(this, _class_private_field_get(this, _maxHistory)));
        }
        // A lowered limit drops the oldest steps now, not only when the next one is recorded.
        _class_private_method_get(this, _dropSteps, dropSteps).call(this, Math.max(0, this.doneActions.length - _class_private_field_get(this, _maxHistory)), 0);
        _class_private_method_get(this, _checkSettingsUpdate, checkSettingsUpdate).call(this, newSettings !== undefined && 'columns' in newSettings);
        super.updatePlugin(newSettings);
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        super.disablePlugin();
        this.clear();
        this.unregisterShortcuts();
        _class_private_method_get(this, _stopRecording, stopRecording).call(this);
    }
    /**
   * Registers shortcuts responsible for performing undo/redo.
   *
   * @private
   */ registerShortcuts() {
        const shortcutManager = this.hot.getShortcutManager();
        const gridContext = shortcutManager.getContext('grid');
        const runOnlyIf = (event)=>{
            return !event?.altKey; // right ALT in some systems triggers ALT+CTR
        };
        const config = {
            runOnlyIf,
            group: SHORTCUTS_GROUP
        };
        gridContext?.addShortcuts([
            {
                keys: [
                    [
                        'Control/Meta',
                        'z'
                    ]
                ],
                callback: ()=>{
                    this.undo();
                }
            },
            {
                keys: [
                    [
                        'Control/Meta',
                        'y'
                    ],
                    [
                        'Control/Meta',
                        'Shift',
                        'z'
                    ]
                ],
                callback: ()=>{
                    this.redo();
                }
            }
        ], {
            ...config
        });
    }
    /**
   * Unregister shortcuts responsible for performing undo/redo.
   *
   * @private
   */ unregisterShortcuts() {
        const shortcutManager = this.hot.getShortcutManager();
        const gridContext = shortcutManager.getContext('grid');
        gridContext?.removeShortcutsByGroup(SHORTCUTS_GROUP);
    }
    /**
   * Stash information about performed actions.
   *
   * Every change made through the grid's API is recorded automatically. Use this method for a change
   * the grid cannot see – for example, state your own code keeps outside the grid – by registering an
   * action that knows how to reverse and replay itself.
   *
   * @example
   * ```js
   * // Register a custom action for state kept outside the grid.
   * function setUnits(units) {
   *   const undoRedo = hot.getPlugin('undoRedo');
   *   const previousUnits = currentUnits;
   *
   *   undoRedo.done(() => ({
   *     actionType: 'units',
   *     undo(instance, callback) {
   *       currentUnits = previousUnits;
   *       instance.render();
   *       callback();
   *     },
   *     redo(instance, callback) {
   *       currentUnits = units;
   *       instance.render();
   *       callback();
   *     },
   *   }), 'units');
   *
   *   currentUnits = units;
   *   hot.render();
   * }
   * ```
   * @fires Hooks#beforeUndoStackChange
   * @fires Hooks#afterUndoStackChange
   * @fires Hooks#beforeRedoStackChange
   * @fires Hooks#afterRedoStackChange
   * @param {Function} wrappedAction The action descriptor wrapped in a closure.
   * @param {string} [source] Source of the action. It is defined just for more general actions (not related to plugins).
   */ done(wrappedAction, source) {
        if (_class_private_field_get(this, _ignoreNewActions) || BLOCKED_SOURCES.has(source)) {
            return;
        }
        // A wrappedAction returns `null` when the operation changed nothing. A no-op must not stack an
        // action, clear the redo stack, or fire any stack-change hook.
        const newAction = wrappedAction();
        if (newAction === null) {
            return;
        }
        _class_private_method_get(this, _pushStep, pushStep).call(this, newAction, source);
    }
    /**
   * Undo the last action performed to the table.
   *
   * @fires Hooks#beforeUndoStackChange
   * @fires Hooks#afterUndoStackChange
   * @fires Hooks#beforeRedoStackChange
   * @fires Hooks#afterRedoStackChange
   * @fires Hooks#beforeUndo
   * @fires Hooks#afterUndo
   */ undo() {
        if (!this.isUndoAvailable()) {
            return;
        }
        const step = this.doneActions[this.doneActions.length - 1];
        const record = isRecord(step) ? _class_private_field_get(this, _records).get(step) : undefined;
        if (record === undefined) {
            _class_private_method_get(this, _undoCustomAction, undoCustomAction).call(this);
            return;
        }
        if (_class_private_method_get(this, _dropIfStale, dropIfStale).call(this, record) || !_class_private_method_get(this, _canRestore, canRestore).call(this, record.before)) {
            return;
        }
        // As for a redo, the stack changes only once every `beforeUndo` listener accepts the step: a
        // vetoed undo stays available.
        // A listener of any hook below can destroy the grid, which clears `this.hot` and the stacks.
        if (this.hot.runHooks('beforeUndo', step) === false || !this.hot) {
            return;
        }
        _class_private_method_get(this, _takeStep, takeStep).call(this, this.doneActions, 'beforeUndoStackChange', 'afterUndoStackChange');
        if (!this.hot) {
            return;
        }
        const undoneActionsCopy = this.undoneActions.slice();
        this.hot.runHooks('beforeRedoStackChange', undoneActionsCopy);
        // A listener that vetoes a row or column change of the replay leaves the grid as it was, and the
        // step goes back where it came from.
        const wasUndone = _class_private_method_get(this, _restore1, restore).call(this, record, 'undo');
        if (!this.hot) {
            return;
        }
        if (wasUndone) {
            this.undoneActions.push(step);
        } else {
            _class_private_method_get(this, _putBackStep, putBackStep).call(this, this.doneActions, step, 'beforeUndoStackChange', 'afterUndoStackChange');
        }
        if (!this.hot) {
            return;
        }
        this.hot.runHooks('afterRedoStackChange', undoneActionsCopy, this.undoneActions.slice());
        if (wasUndone && this.hot) {
            this.hot.runHooks('afterUndo', step);
        }
    }
    /**
   * Redo the previous action performed to the table (used to reverse an undo).
   *
   * @fires Hooks#beforeUndoStackChange
   * @fires Hooks#afterUndoStackChange
   * @fires Hooks#beforeRedoStackChange
   * @fires Hooks#afterRedoStackChange
   * @fires Hooks#beforeRedo
   * @fires Hooks#afterRedo
   */ redo() {
        if (!this.isRedoAvailable()) {
            return;
        }
        const step = this.undoneActions[this.undoneActions.length - 1];
        const record = isRecord(step) ? _class_private_field_get(this, _records).get(step) : undefined;
        if (record === undefined) {
            _class_private_method_get(this, _redoCustomAction, redoCustomAction).call(this);
            return;
        }
        if (_class_private_method_get(this, _dropIfStale, dropIfStale).call(this, record) || !_class_private_method_get(this, _canRestore, canRestore).call(this, record.after)) {
            return;
        }
        // The stack changes only once every `beforeRedo` listener accepts the step: a vetoed redo stays
        // available, to be retried once the condition that vetoed it no longer applies.
        // A listener of any hook below can destroy the grid, which clears `this.hot` and the stacks.
        if (this.hot.runHooks('beforeRedo', step) === false || !this.hot) {
            return;
        }
        _class_private_method_get(this, _takeStep, takeStep).call(this, this.undoneActions, 'beforeRedoStackChange', 'afterRedoStackChange');
        if (!this.hot) {
            return;
        }
        const doneActionsCopy = this.doneActions.slice();
        this.hot.runHooks('beforeUndoStackChange', doneActionsCopy);
        const wasRedone = _class_private_method_get(this, _restore1, restore).call(this, record, 'redo');
        if (!this.hot) {
            return;
        }
        if (wasRedone) {
            this.doneActions.push(step);
            _class_private_method_get(this, _trimUndoStack, trimUndoStack).call(this);
        } else {
            _class_private_method_get(this, _putBackStep, putBackStep).call(this, this.undoneActions, step, 'beforeRedoStackChange', 'afterRedoStackChange');
        }
        if (!this.hot) {
            return;
        }
        this.hot.runHooks('afterUndoStackChange', doneActionsCopy, this.doneActions.slice());
        if (wasRedone && this.hot) {
            this.hot.runHooks('afterRedo', step);
        }
    }
    /**
   * Checks if undo action is available. It is not while an action that already changed the grid
   * waits for an asynchronous validator: the grid then holds half of a step no recorded state
   * describes.
   *
   * @returns {boolean} Return `true` if undo can be performed, `false` otherwise.
   */ isUndoAvailable() {
        return this.doneActions.length > 0 && !_class_private_method_get(this, _hasHeldChange, hasHeldChange).call(this);
    }
    /**
   * Checks if redo action is available. It is not while an action that already changed the grid
   * waits for an asynchronous validator: the grid then holds half of a step no recorded state
   * describes.
   *
   * @returns {boolean} Return `true` if redo can be performed, `false` otherwise.
   */ isRedoAvailable() {
        return this.undoneActions.length > 0 && !_class_private_method_get(this, _hasHeldChange, hasHeldChange).call(this);
    }
    /**
   * Clears undo and redo history.
   */ clear() {
        this.doneActions.length = 0;
        this.undoneActions.length = 0;
        _class_private_field_set(this, _columnProps, null);
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        this.clear();
        _class_private_method_get(this, _stopRecording, stopRecording).call(this);
        this.doneActions = [];
        this.undoneActions = [];
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _checkSettingsUpdate), _class_private_method_init(this, _readColumnProps), _class_private_method_init(this, _dropStepsWhere), _class_private_method_init(this, _takeStep), _class_private_method_init(this, _putBackStep), _class_private_method_init(this, _pushStep), _class_private_method_init(this, _trimUndoStack), _class_private_method_init(this, _readMaxHistory), _class_private_method_init(this, _dropSteps), _class_private_method_init(this, _dropFromStack), _class_private_method_init(this, _findHost), _class_private_method_init(this, _hasHeldChange), _class_private_method_init(this, _isUnrecorded), _class_private_method_init(this, _mergeJoined), _class_private_method_init(this, _dropIfStale), _class_private_method_init(this, _canRestore), _class_private_method_init(this, _detectStructureChange), _class_private_method_init(this, _resetHistory), _class_private_method_init(this, _restore1), _class_private_method_init(this, _restoreSelection), _class_private_method_init(this, _revalidateChangedCells), _class_private_method_init(this, _undoCustomAction), _class_private_method_init(this, _redoCustomAction), _class_private_method_init(this, _stopRecording), _class_private_method_init(this, _followGridRows), _class_private_method_init(this, _setDatasetArray), _class_private_method_init(this, _ensureDatasetRows), _class_private_method_init(this, _holdsHistory), _class_private_method_init(this, _recordSettled), _class_private_method_init(this, _keepsHistory), _class_private_field_init(this, _ignoreNewActions, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _tracker, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastState, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _datasetArray, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _datasetRows, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _records, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _ignoredTransactions, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _openEpochs, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _selectionsBefore, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _epoch, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pending, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _joined, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _maxHistory, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _columnProps, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _owesColumnsCheck, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onTransactionOpen, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onTransactionSettle, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterUpdateData, {
            writable: true,
            value: void 0
        }), /**
   * The list of registered action do undo.
   *
   * @private
   * @type {Array}
   */ this.doneActions = [], /**
   * The list of registered action do redo.
   *
   * @private
   * @type {Array}
   */ this.undoneActions = [], _class_private_field_set(this, _ignoreNewActions, false), _class_private_field_set(this, _tracker, null), _class_private_field_set(this, _lastState, null), _class_private_field_set(this, _datasetArray, null), _class_private_field_set(this, _datasetRows, null), _class_private_field_set(this, _records, new WeakMap()), _class_private_field_set(this, _ignoredTransactions, new WeakSet()), _class_private_field_set(this, _openEpochs, new WeakMap()), _class_private_field_set(this, _selectionsBefore, new WeakMap()), _class_private_field_set(this, _epoch, 0), _class_private_field_set(this, _pending, new Set()), _class_private_field_set(this, _joined, new Map()), _class_private_field_set(this, _maxHistory, Infinity), _class_private_field_set(this, _columnProps, null), _class_private_field_set(this, _owesColumnsCheck, false), _class_private_field_set(this, _onTransactionOpen, (transaction)=>{
            if (_class_private_field_get(this, _ignoreNewActions)) {
                _class_private_field_get(this, _ignoredTransactions).add(transaction);
            }
            if (_class_private_method_get(this, _findHost, findHost).call(this) === undefined) {
                const current = _class_private_field_get(this, _tracker)?.capture() ?? null;
                // A held unrecorded change made its rows and columns inside its own transaction, which its
                // settle judges against its journal – they are not changes made outside any step.
                if (!_class_private_method_get(this, _hasHeldChange, hasHeldChange).call(this)) {
                    _class_private_method_get(this, _detectStructureChange, detectStructureChange).call(this, current);
                }
                _class_private_field_set(this, _lastState, current);
            }
            _class_private_method_get(this, _ensureDatasetRows, ensureDatasetRows).call(this);
            _class_private_field_get(this, _openEpochs).set(transaction, _class_private_field_get(this, _epoch));
            _class_private_field_get(this, _selectionsBefore).set(transaction, this.hot.getSelected());
            // Added last, so a capture that throws leaves nothing pending.
            _class_private_field_get(this, _pending).add(transaction);
        }), _class_private_field_set(this, _onTransactionSettle, (transaction)=>{
            _class_private_method_get(this, _recordSettled, recordSettled).call(this, transaction);
            _class_private_method_get(this, _followGridRows, followGridRows).call(this);
            if (_class_private_field_get(this, _owesColumnsCheck) && _class_private_field_get(this, _pending).size === 0) {
                _class_private_field_set(this, _owesColumnsCheck, false);
                _class_private_method_get(this, _checkSettingsUpdate, checkSettingsUpdate).call(this, true);
            }
        }), _class_private_field_set(this, _onAfterChange, (changes, source)=>{
            if (source === 'loadData') {
                _class_private_method_get(this, _resetHistory, resetHistory).call(this);
            }
        }), _class_private_field_set(this, _onAfterLoadData, (sourceData)=>{
            _class_private_method_get(this, _setDatasetArray, setDatasetArray).call(this, sourceData);
        }), _class_private_field_set(this, _onAfterUpdateData, (sourceData)=>{
            // The rows a step that has not settled yet added or removed are the grid's own.
            if (_class_private_field_get(this, _pending).size > 0) {
                _class_private_method_get(this, _followGridRows, followGridRows).call(this);
            }
            const previousArray = _class_private_field_get(this, _datasetArray);
            const previousRows = _class_private_field_get(this, _datasetRows);
            _class_private_method_get(this, _setDatasetArray, setDatasetArray).call(this, sourceData);
            if (!_class_private_method_get(this, _keepsHistory, keepsHistory).call(this, previousArray, previousRows, sourceData)) {
                _class_private_method_get(this, _resetHistory, resetHistory).call(this);
            }
            // A history that stays goes on with the rows it was kept on.
            _class_private_field_set(this, _datasetRows, _class_private_method_get(this, _holdsHistory, holdsHistory).call(this) ? (0, _sameRows.copyRows)(sourceData) : null);
        });
    }
}
function checkSettingsUpdate(namesColumns) {
    const tracker = _class_private_field_get(this, _tracker);
    const lastState = _class_private_field_get(this, _lastState);
    if (_class_private_field_get(this, _pending).size > 0) {
        _class_private_field_set(this, _owesColumnsCheck, _class_private_field_get(this, _owesColumnsCheck) || namesColumns);
        return;
    }
    // An empty history has nothing to protect, and the next transaction captures the state anyway.
    // `updateSettings()` runs on every render in the React wrapper, so this skips a capture there.
    if (tracker === null || lastState === null || this.doneActions.length === 0 && this.undoneActions.length === 0) {
        return;
    }
    const current = tracker.capture();
    if (current.rows.length !== lastState.rows.length || !(0, _indexMapperSnapshot.haveSameIndexMaps)(current.rows, lastState.rows) || !(0, _indexMapperSnapshot.haveSameIndexMaps)(current.columns, lastState.columns)) {
        _class_private_method_get(this, _resetHistory, resetHistory).call(this);
        return;
    }
    const columnCountChanged = current.columns.length !== lastState.columns.length;
    if (columnCountChanged || namesColumns) {
        const recordedProps = _class_private_field_get(this, _columnProps);
        const props = _class_private_method_get(this, _readColumnProps, readColumnProps).call(this);
        if (recordedProps === null) {
            // No recorded step says which fields it was made on, so a new column count cannot be checked.
            if (columnCountChanged) {
                _class_private_method_get(this, _resetHistory, resetHistory).call(this);
                return;
            }
        } else if (recordedProps.length !== props.length || recordedProps.some((prop, column)=>prop !== props[column])) {
            const isChanged = (physicalColumn)=>physicalColumn >= props.length || physicalColumn >= recordedProps.length || recordedProps[physicalColumn] !== props[physicalColumn];
            _class_private_method_get(this, _dropStepsWhere, dropStepsWhere).call(this, (record)=>(0, _stepColumns.addressesChangedColumn)(this.hot, record, isChanged));
        } else if (!this.hot.isColumnModificationAllowed()) {
            // Every column shows the field it showed, but with `columns` set a column insert or removal
            // cannot be replayed anymore: `alter()` refuses it.
            _class_private_method_get(this, _dropStepsWhere, dropStepsWhere).call(this, (record)=>record.journal.some((op)=>op.type === 'insertColumns' || op.type === 'removeColumns'));
        }
        _class_private_field_set(this, _columnProps, this.doneActions.length > 0 || this.undoneActions.length > 0 ? props : null);
    }
    // The update is a change made outside any step: the next step starts from it, and the check a
    // transaction runs when it opens compares against it.
    _class_private_field_set(this, _lastState, current);
}
function readColumnProps() {
    const count = this.hot.columnIndexMapper.getNumberOfIndexes();
    const props = new Array(count);
    for(let physicalColumn = 0; physicalColumn < count; physicalColumn += 1){
        const visualColumn = this.hot.toVisualColumn(physicalColumn);
        props[physicalColumn] = visualColumn === null ? Symbol('trimmed column') : this.hot.colToProp(visualColumn);
    }
    return props;
}
function dropStepsWhere(fails) {
    const lastFailing = (stack)=>{
        for(let index = stack.length - 1; index >= 0; index -= 1){
            const step = stack[index];
            const record = isRecord(step) ? _class_private_field_get(this, _records).get(step) : undefined;
            if (record !== undefined && fails(record)) {
                return index;
            }
        }
        return -1;
    };
    _class_private_method_get(this, _dropSteps, dropSteps).call(this, lastFailing(this.doneActions) + 1, lastFailing(this.undoneActions) + 1);
}
function takeStep(stack, beforeHook, afterHook) {
    const stackCopy = stack.slice();
    this.hot.runHooks(beforeHook, stackCopy);
    // A listener of the hook can destroy the grid, which clears `this.hot`.
    if (!this.hot) {
        return;
    }
    stack.pop();
    this.hot.runHooks(afterHook, stackCopy, stack.slice());
}
function putBackStep(stack, step, beforeHook, afterHook) {
    const stackCopy = stack.slice();
    this.hot.runHooks(beforeHook, stackCopy);
    // A listener of the hook can destroy the grid, which clears `this.hot`.
    if (!this.hot) {
        return;
    }
    stack.push(step);
    this.hot.runHooks(afterHook, stackCopy, stack.slice());
}
function pushStep(step, source) {
    const doneActionsCopy = this.doneActions.slice();
    // A listener of any hook below can destroy the grid, which clears `this.hot` and the stacks.
    if (this.hot.runHooks('beforeUndoStackChange', doneActionsCopy, source) === false || !this.hot) {
        return false;
    }
    const undoneActionsCopy = this.undoneActions.slice();
    this.doneActions.push(step);
    // A step of the legacy `done()` opens no transaction, so the rows are copied here.
    _class_private_method_get(this, _ensureDatasetRows, ensureDatasetRows).call(this);
    _class_private_method_get(this, _trimUndoStack, trimUndoStack).call(this);
    this.hot.runHooks('afterUndoStackChange', doneActionsCopy, this.doneActions.slice());
    if (!this.hot) {
        return false;
    }
    this.hot.runHooks('beforeRedoStackChange', undoneActionsCopy);
    if (!this.hot) {
        return false;
    }
    this.undoneActions.length = 0;
    this.hot.runHooks('afterRedoStackChange', undoneActionsCopy, this.undoneActions.slice());
    return true;
}
function trimUndoStack() {
    if (this.doneActions.length > _class_private_field_get(this, _maxHistory)) {
        this.doneActions.splice(0, this.doneActions.length - _class_private_field_get(this, _maxHistory));
    }
}
function readMaxHistory(fallback) {
    const { undo } = this.hot.getSettings();
    if (!isRecord(undo) || !('maxHistory' in undo) || undo.maxHistory === undefined) {
        return Infinity;
    }
    if (isValidMaxHistory(undo.maxHistory)) {
        return undo.maxHistory;
    }
    (0, _console.warnOnce)(this.hot, `undo.maxHistory.${String(undo.maxHistory)}`, `${this.pluginName} Plugin: "maxHistory" option is not valid and it will be ignored.`);
    return fallback;
}
function dropSteps(undoCount, redoCount) {
    _class_private_method_get(this, _dropFromStack, dropFromStack).call(this, this.doneActions, undoCount, 'beforeUndoStackChange', 'afterUndoStackChange');
    // A stack-change listener can destroy the grid, which clears `this.hot` and the stacks.
    if (!this.hot) {
        return;
    }
    _class_private_method_get(this, _dropFromStack, dropFromStack).call(this, this.undoneActions, redoCount, 'beforeRedoStackChange', 'afterRedoStackChange');
    if (!this.hot) {
        return;
    }
    if (this.doneActions.length === 0 && this.undoneActions.length === 0) {
        _class_private_field_set(this, _columnProps, null);
    }
}
function dropFromStack(stack, count, beforeHook, afterHook) {
    if (count <= 0 || stack.length === 0) {
        return;
    }
    const stackCopy = stack.slice();
    this.hot.runHooks(beforeHook, stackCopy);
    if (!this.hot) {
        return;
    }
    stack.splice(0, count);
    this.hot.runHooks(afterHook, stackCopy, stack.slice());
}
function findHost() {
    for (const transaction of _class_private_field_get(this, _pending)){
        if (transaction.holds > 0 && transaction.journal.length > 0 && !_class_private_method_get(this, _isUnrecorded, isUnrecorded).call(this, transaction)) {
            return transaction;
        }
    }
    return undefined;
}
function hasHeldChange() {
    for (const transaction of _class_private_field_get(this, _pending)){
        if (transaction.holds > 0 && transaction.journal.length > 0) {
            return true;
        }
    }
    return false;
}
function isUnrecorded(transaction) {
    return _class_private_field_get(this, _ignoredTransactions).has(transaction) || BLOCKED_SOURCES.has(transaction.source);
}
function mergeJoined(transaction, joined) {
    if (joined.length === 0) {
        return transaction;
    }
    const scope = this.hot._getOperationScope();
    const group = [
        transaction,
        ...joined
    ];
    return {
        ...transaction,
        journal: group.flatMap((member)=>member.journal).sort((left, right)=>scope.getEntryOrder(left) - scope.getEntryOrder(right)),
        operations: group.flatMap((member)=>member.operations),
        sources: group.flatMap((member)=>member.sources)
    };
}
function dropIfStale(record) {
    _class_private_method_get(this, _detectStructureChange, detectStructureChange).call(this);
    return record.epoch !== _class_private_field_get(this, _epoch);
}
function canRestore(target) {
    return _class_private_field_get(this, _tracker) !== null && _class_private_field_get(this, _tracker).canRestoreSourceStructures(target);
}
function detectStructureChange(current = _class_private_field_get(this, _tracker)?.capture() ?? null) {
    const lastState = _class_private_field_get(this, _lastState);
    if (current === null || lastState === null) {
        return;
    }
    if (current.rows.length !== lastState.rows.length || current.columns.length !== lastState.columns.length || !(0, _indexMapperSnapshot.haveSameIndexMaps)(current.rows, lastState.rows) || !(0, _indexMapperSnapshot.haveSameIndexMaps)(current.columns, lastState.columns)) {
        _class_private_method_get(this, _resetHistory, resetHistory).call(this);
    }
}
function resetHistory() {
    _class_private_method_get(this, _dropSteps, dropSteps).call(this, this.doneActions.length, this.undoneActions.length);
    _class_private_field_set(this, _epoch, _class_private_field_get(this, _epoch) + 1);
    _class_private_field_set(this, _lastState, null);
    _class_private_field_set(this, _datasetRows, null);
    _class_private_field_get(this, _pending).clear();
    _class_private_field_get(this, _joined).clear();
    _class_private_field_set(this, _owesColumnsCheck, false);
}
function restore(record, direction) {
    const tracker = _class_private_field_get(this, _tracker);
    if (tracker === null) {
        return false;
    }
    const source = direction === 'undo' ? 'UndoRedo.undo' : 'UndoRedo.redo';
    let restoredCells = [];
    const wasRestored = this.hot._getOperationScope().suppress(()=>{
        if (!(0, _restore.restoreStep)(this.hot, tracker, record, direction)) {
            return false;
        }
        // The render the restore ends with runs listeners, and one of them can destroy the grid.
        if (!this.hot) {
            return false;
        }
        restoredCells = (0, _restoredCells.collectRestoredCells)(this.hot, record, direction);
        const changes = (0, _restoredCells.toCellChanges)(this.hot, restoredCells);
        // The restore writes the source directly, which fires no `afterChange`. Listeners that follow
        // the data (column summaries, filters, formulas, the host) hear about the restored cells once.
        // Still inside the suppressed scope, so what a listener writes in reply is not recorded.
        if (changes.length > 0) {
            this.hot.runHooks('afterChange', changes, source);
        }
        return true;
    });
    // Same for the `afterChange` listeners above: the grid is gone, so there is no state to capture.
    if (!this.hot) {
        return false;
    }
    _class_private_field_set(this, _lastState, tracker.capture());
    if (!wasRestored) {
        return false;
    }
    // Suppressed, so what the validators and their `afterValidate` listeners write in reply is not
    // recorded – a recorded step would empty the redo stack. They answer in a microtask, and the hold
    // `validateCell()` takes keeps them suppressed then too. The same goes for what a selection
    // listener writes when the selection is put back.
    this.hot._getOperationScope().suppress(()=>{
        _class_private_method_get(this, _revalidateChangedCells, revalidateChangedCells).call(this, restoredCells, record.journal.some(_restore.isStructural));
        // The render of the re-validation runs listeners too.
        if (!this.hot) {
            return;
        }
        _class_private_method_get(this, _restoreSelection, restoreSelection).call(this, record.selection[direction], direction);
    });
    return true;
}
function restoreSelection(target, direction) {
    if (target === null) {
        return;
    }
    if (target.kind === 'cells') {
        if (direction === 'undo') {
            // The viewport follows the focused cell first and the ranges are put back without
            // scrolling, so an undo made from another cell does not jump the view to the restored range.
            this.hot.scrollToFocusedCell();
        }
        this.hot.selectCells(target.ranges, false, false);
        return;
    }
    this.hot.deselectCell();
    // An `afterDeselect` listener can destroy the grid.
    if (!this.hot) {
        return;
    }
    if (target.kind === 'rows') {
        this.hot.selectRows(target.from, target.to);
    } else {
        this.hot.selectColumns(target.from, target.to);
    }
}
function revalidateChangedCells(restoredCells, structural) {
    const cells = (0, _restoredCells.toVisibleCells)(this.hot, restoredCells);
    if (cells.length === 0) {
        return;
    }
    const validated = cells.filter(([row, column])=>this.hot.getCellValidator(this.hot.getCellMetaTransient(row, column)));
    // The restore rendered already. A validation changes what a cell shows (its `valid` class), and a
    // restored row or column changes which columns are on screen – AutoColumnSize measures only what the
    // previous draw showed, so it sizes a column the restore brought back on the next render. An undo
    // of an edit needs neither, and skips the second render.
    if (validated.length === 0) {
        if (structural) {
            this.hot.render();
        }
        return;
    }
    let pending = validated.length;
    const onValidated = ()=>{
        pending -= 1;
        if (pending === 0 && this.hot && !this.hot.isDestroyed) {
            this.hot.render();
        }
    };
    // The value an edit of the cell would validate: for a key/value or multiselect cell that is the stored
    // value, and its `valueGetter` output fails its own validator.
    for(let index = 0; index < validated.length; index++){
        // A `beforeValidate` listener runs inside `validateCell()` and can destroy the grid, which clears
        // `this.hot` for the cells that follow.
        if (!this.hot) {
            return;
        }
        const [row, column] = validated[index];
        this.hot.validateCell(this.hot._getValueToValidate(row, column), this.hot.getCellMeta(row, column), onValidated, 'UndoRedo.revalidate');
    }
}
function undoCustomAction() {
    const pendingAction = this.doneActions[this.doneActions.length - 1];
    if (!isCustomAction(pendingAction) || pendingAction.canUndo?.(this.hot) === false) {
        return;
    }
    const actionClone = (0, _object.deepClone)(pendingAction);
    // As for a recorded step, a vetoed undo leaves the stack alone. A listener of any hook below can
    // destroy the grid, which clears `this.hot` and both stacks.
    if (this.hot.runHooks('beforeUndo', actionClone) === false || !this.hot) {
        return;
    }
    _class_private_method_get(this, _takeStep, takeStep).call(this, this.doneActions, 'beforeUndoStackChange', 'afterUndoStackChange');
    if (!this.hot) {
        return;
    }
    _class_private_field_set(this, _ignoreNewActions, true);
    const undoneActionsCopy = this.undoneActions.slice();
    this.hot.runHooks('beforeRedoStackChange', undoneActionsCopy);
    if (!this.hot) {
        return;
    }
    let wasUndone = true;
    try {
        pendingAction.undo(this.hot, (result)=>{
            _class_private_field_set(this, _ignoreNewActions, false);
            wasUndone = result?.wasUndone !== false;
            if (wasUndone) {
                this.undoneActions.push(pendingAction);
            } else {
                _class_private_method_get(this, _putBackStep, putBackStep).call(this, this.doneActions, pendingAction, 'beforeUndoStackChange', 'afterUndoStackChange');
            }
        });
    } catch (error) {
        // An action that throws never reaches its settle callback. The flag is reset so later actions
        // are still recorded, and the partially applied action is discarded.
        _class_private_field_set(this, _ignoreNewActions, false);
        throw error;
    } finally{
        _class_private_field_set(this, _lastState, this.hot ? _class_private_field_get(this, _tracker)?.capture() ?? null : null);
    }
    if (!this.hot) {
        return;
    }
    this.hot.runHooks('afterRedoStackChange', undoneActionsCopy, this.undoneActions.slice());
    if (wasUndone && this.hot) {
        this.hot.runHooks('afterUndo', actionClone);
    }
}
function redoCustomAction() {
    const pendingAction = this.undoneActions[this.undoneActions.length - 1];
    if (!isCustomAction(pendingAction) || pendingAction.canRedo?.(this.hot) === false) {
        return;
    }
    const actionClone = (0, _object.deepClone)(pendingAction);
    // As for a recorded step, a vetoed redo leaves the stack alone. A listener of any hook below can
    // destroy the grid, which clears `this.hot` and both stacks.
    if (this.hot.runHooks('beforeRedo', actionClone) === false || !this.hot) {
        return;
    }
    _class_private_method_get(this, _takeStep, takeStep).call(this, this.undoneActions, 'beforeRedoStackChange', 'afterRedoStackChange');
    if (!this.hot) {
        return;
    }
    _class_private_field_set(this, _ignoreNewActions, true);
    const doneActionsCopy = this.doneActions.slice();
    this.hot.runHooks('beforeUndoStackChange', doneActionsCopy);
    if (!this.hot) {
        return;
    }
    let wasRedone = true;
    try {
        pendingAction.redo(this.hot, (result)=>{
            _class_private_field_set(this, _ignoreNewActions, false);
            wasRedone = result?.wasRedone !== false;
            if (wasRedone) {
                this.doneActions.push(pendingAction);
                _class_private_method_get(this, _trimUndoStack, trimUndoStack).call(this);
            } else {
                _class_private_method_get(this, _putBackStep, putBackStep).call(this, this.undoneActions, pendingAction, 'beforeRedoStackChange', 'afterRedoStackChange');
            }
        });
    } catch (error) {
        _class_private_field_set(this, _ignoreNewActions, false);
        throw error;
    } finally{
        _class_private_field_set(this, _lastState, this.hot ? _class_private_field_get(this, _tracker)?.capture() ?? null : null);
    }
    if (!this.hot) {
        return;
    }
    this.hot.runHooks('afterUndoStackChange', doneActionsCopy, this.doneActions.slice());
    // As for an undo, an action that reports it could not redo is not announced as redone.
    if (wasRedone && this.hot) {
        this.hot.runHooks('afterRedo', actionClone);
    }
}
function stopRecording() {
    const scope = this.hot._getOperationScope();
    scope.removeOpenListener(_class_private_field_get(this, _onTransactionOpen));
    scope.removeSettleListener(_class_private_field_get(this, _onTransactionSettle));
    scope.setJournaling(false);
    _class_private_field_get(this, _tracker)?.destroy();
    _class_private_field_set(this, _tracker, null);
    _class_private_field_set(this, _lastState, null);
    _class_private_field_set(this, _datasetRows, null);
    _class_private_field_set(this, _datasetArray, null);
    _class_private_field_get(this, _pending).clear();
    _class_private_field_get(this, _joined).clear();
    _class_private_field_set(this, _owesColumnsCheck, false);
}
function followGridRows() {
    const rows = _class_private_field_get(this, _datasetRows);
    const live = _class_private_field_get(this, _datasetArray);
    if (rows === null || live === null) {
        return;
    }
    if (rows.length !== live.length || (_class_private_field_get(this, _lastState)?.sourceStructures.size ?? 0) > 0) {
        _class_private_field_set(this, _datasetRows, (0, _sameRows.copyRows)(live));
    }
}
function setDatasetArray(array) {
    _class_private_field_set(this, _datasetArray, Array.isArray(array) ? array : null);
    _class_private_field_set(this, _datasetRows, null);
}
function ensureDatasetRows() {
    if (_class_private_field_get(this, _datasetRows) === null) {
        _class_private_field_set(this, _datasetRows, (0, _sameRows.copyRows)(_class_private_field_get(this, _datasetArray)));
    }
}
function holdsHistory() {
    return this.doneActions.length > 0 || this.undoneActions.length > 0 || _class_private_field_get(this, _pending).size > 0;
}
function recordSettled(transaction) {
    const tracker = _class_private_field_get(this, _tracker);
    const joined = _class_private_field_get(this, _joined).get(transaction) ?? [];
    const isUnrecorded1 = _class_private_method_get(this, _isUnrecorded, isUnrecorded).call(this, transaction);
    _class_private_field_get(this, _pending).delete(transaction);
    _class_private_field_get(this, _joined).delete(transaction);
    if (tracker === null) {
        return;
    }
    const host = _class_private_method_get(this, _findHost, findHost).call(this);
    if (host !== undefined) {
        const hostJoined = _class_private_field_get(this, _joined).get(host) ?? [];
        // An unrecorded transaction stays unrecorded, and is judged the way it is below.
        if (isUnrecorded1 && !changesOnlyAxisEnds(transaction.journal)) {
            _class_private_method_get(this, _resetHistory, resetHistory).call(this);
            return;
        }
        // The ones that joined an unrecorded transaction go on to the host.
        _class_private_field_get(this, _joined).set(host, hostJoined.concat(isUnrecorded1 ? joined : [
            transaction,
            ...joined
        ]));
        return;
    }
    const after = tracker.capture();
    const before = _class_private_field_get(this, _lastState) ?? after;
    const group = _class_private_method_get(this, _mergeJoined, mergeJoined).call(this, transaction, joined);
    _class_private_field_set(this, _lastState, after);
    if (isUnrecorded1) {
        // Rows or columns an unrecorded change added or removed anywhere but at the end renumber the ones
        // every recorded step addresses, so the history is dropped. At the end they are harmless: a
        // restore fits the axis to them.
        if (!changesOnlyAxisEnds(group.journal)) {
            _class_private_method_get(this, _resetHistory, resetHistory).call(this);
        }
        return;
    }
    if (group.journal.length === 0 && after === before || _class_private_field_get(this, _openEpochs).get(transaction) !== _class_private_field_get(this, _epoch)) {
        return;
    }
    const { step, selection } = (0, _entry.createStep)(this.hot, group, before, _class_private_field_get(this, _selectionsBefore).get(transaction));
    _class_private_field_get(this, _records).set(step, {
        epoch: _class_private_field_get(this, _epoch),
        before,
        after,
        journal: group.journal,
        selection
    });
    if (!_class_private_method_get(this, _pushStep, pushStep).call(this, step, transaction.source) || !this.hot) {
        return;
    }
    // The fields the kept steps were made on. A step that inserted or removed columns renumbers them,
    // and it drops with every older step on any `columns` change, so the latest numbering is the one
    // every kept step shares. An owed check still needs the fields from before the update.
    if (!_class_private_field_get(this, _owesColumnsCheck) && (_class_private_field_get(this, _columnProps) === null || _class_private_field_get(this, _columnProps).length !== this.hot.columnIndexMapper.getNumberOfIndexes())) {
        _class_private_field_set(this, _columnProps, _class_private_method_get(this, _readColumnProps, readColumnProps).call(this));
    }
}
function keepsHistory(previousArray, previousRows, sourceData) {
    // Nothing to protect, so nothing is compared and the state is not captured: a wrapper passes `data` on
    // every render.
    if (!_class_private_method_get(this, _holdsHistory, holdsHistory).call(this)) {
        return true;
    }
    // A step that is still pending is history too: its edit is already in the rows, and its handler can pass
    // them again.
    if (!(0, _sameRows.hasSameRows)(previousRows, sourceData, true)) {
        return false;
    }
    // A recorded source shape (NestedRows) names the array it was captured on, and a copy is another one.
    if (previousArray !== sourceData && (_class_private_field_get(this, _lastState)?.sourceStructures.size ?? 0) > 0) {
        return false;
    }
    // While a transaction is pending its partial changes are its own, as in `#checkSettingsUpdate()`.
    if (_class_private_field_get(this, _pending).size > 0) {
        return true;
    }
    // Rows added or removed in the array in place still change the row count the history was recorded on.
    // The columns are left to `#checkSettingsUpdate()`, which keeps the steps that address no changed column.
    const current = _class_private_field_get(this, _tracker)?.capture() ?? null;
    const lastState = _class_private_field_get(this, _lastState);
    return current === null || lastState === null || current.rows.length === lastState.rows.length && (0, _indexMapperSnapshot.haveSameIndexMaps)(current.rows, lastState.rows);
}
