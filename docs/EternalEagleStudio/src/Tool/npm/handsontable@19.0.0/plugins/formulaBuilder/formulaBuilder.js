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
    get FormulaBuilder () {
        return FormulaBuilder;
    },
    get PLUGIN_KEY () {
        return PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return PLUGIN_PRIORITY;
    },
    get toSpokenErrorMessage () {
        return toSpokenErrorMessage;
    }
});
const _base = require("../base");
const _console = require("../../helpers/console");
const _object = require("../../helpers/object");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../i18n/constants"));
const _rootInstance = require("../../utils/rootInstance");
const _a11y = require("../../helpers/a11y");
const _element = require("../../helpers/dom/element");
const _constants1 = require("../../shortcuts/contexts/constants");
const _browser = require("../../helpers/browser");
const _cellPickController = require("./cellPickController");
const _formulaCellEditor = require("./formulaCellEditor");
const _handsontableAdapter = require("./handsontableAdapter");
const _internalTypes = require("./internalTypes");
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
function _getRequireWildcardCache(nodeInterop) {
    if (typeof WeakMap !== "function") return null;
    var cacheBabelInterop = new WeakMap();
    var cacheNodeInterop = new WeakMap();
    return (_getRequireWildcardCache = function(nodeInterop) {
        return nodeInterop ? cacheNodeInterop : cacheBabelInterop;
    })(nodeInterop);
}
function _interop_require_wildcard(obj, nodeInterop) {
    if (!nodeInterop && obj && obj.__esModule) {
        return obj;
    }
    if (obj === null || typeof obj !== "object" && typeof obj !== "function") {
        return {
            default: obj
        };
    }
    var cache = _getRequireWildcardCache(nodeInterop);
    if (cache && cache.has(obj)) {
        return cache.get(obj);
    }
    var newObj = {
        __proto__: null
    };
    var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor;
    for(var key in obj){
        if (key !== "default" && Object.prototype.hasOwnProperty.call(obj, key)) {
            var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null;
            if (desc && (desc.get || desc.set)) {
                Object.defineProperty(newObj, key, desc);
            } else {
                newObj[key] = obj[key];
            }
        }
    }
    newObj.default = obj;
    if (cache) {
        cache.set(obj, newObj);
    }
    return newObj;
}
const PLUGIN_KEY = 'formulaBuilder';
const PLUGIN_PRIORITY = 265;
const FORMULA_BAR_SLOT_KEY = 'formulaBuilder';
const FALLBACK_SCAN_CELL_CAP = 10000;
const FORMULA_BAR_SLOT_WEIGHT = 100;
const FORMULA_BAR_CLASS = 'ht-formula-builder__formula-bar';
/**
 * The order index of the plugin's cell mouse listeners. A reference pick has to see a mousedown
 * before every other listener (NestedHeaders, ColumnSorting, DragToScroll, ...), because it
 * claims the gesture by stopping the event. Plugin priority orders only the FIRST enable: a
 * later `updatePlugin()` re-registers the hooks at the tail of each list, which is how the pick
 * used to lose to NestedHeaders after a theme switch. An order index survives re-registration.
 */ const CELL_MOUSE_HOOK_ORDER = -1;
/**
 * The attribute `hyperformula-ui` writes on a cell it marks as an error.
 */ const CELL_ERROR_ATTRIBUTE = 'data-hfe-error';
/**
 * The longest error message, in characters, the plugin puts in a cell's description or an
 * announcement. A screen reader reads a description in full each time the cell gets the focus, and a
 * HyperFormula parse error lists every token it expected (about 300 characters over 14 lines). 120
 * keeps the error code and a sentence of explanation, about one line of speech.
 */ const MAX_SPOKEN_ERROR_LENGTH = 120;
/**
 * The separator `hyperformula-ui` puts between an error code and its message (`#ERROR! — Parsing error.`).
 */ const ERROR_CODE_SEPARATOR = ' — ';
/**
 * The class of the text field `hyperformula-ui` edits a formula in.
 */ const EDITOR_INPUT_SELECTOR = '.hfe-editor__input';
/**
 * The events that tell a pending bar commit the user moved out of the grid (`#watchMoveAway()`).
 */ const MOVE_AWAY_EVENTS = [
    'mousedown',
    'pointerdown',
    'touchstart',
    'focusin'
];
/**
 * The selection sources the grid marks when it lays an existing selection again on its own (an
 * `alter()` shift, a refresh, a data load), as opposed to a selection the user or the application made.
 */ const GRID_SELECTION_SOURCES = [
    'shift',
    'refresh',
    'loadData',
    'updateData'
];
/**
 * The class of the formula bar's address box input `hyperformula-ui` renders.
 */ const ADDRESS_INPUT_SELECTOR = '.hfe-formula-bar__address-input';
/**
 * The attribute that carries a cell's error message to assistive technology.
 */ const CELL_DESCRIPTION_ATTRIBUTE = (0, _a11y.A11Y_DESCRIPTION)('')[0];
var _listeners = /*#__PURE__*/ new WeakMap();
/**
 * A minimal listener registry with unsubscribe semantics.
 */ class ListenerSet {
    /**
   * Registers a listener.
   *
   * @param {Function} listener The listener to add.
   * @returns {Function} Unsubscribe function.
   */ add(listener) {
        _class_private_field_get(this, _listeners).add(listener);
        return ()=>{
            _class_private_field_get(this, _listeners).delete(listener);
        };
    }
    /**
   * Invokes every registered listener.
   *
   * @param {...unknown} args The listener arguments.
   */ emit(...args) {
        for (const listener of [
            ..._class_private_field_get(this, _listeners)
        ]){
            listener(...args);
        }
    }
    /**
   * Removes every registered listener.
   */ clear() {
        _class_private_field_get(this, _listeners).clear();
    }
    constructor(){
        /**
   * The registered listeners.
   */ _class_private_field_init(this, _listeners, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _listeners, new Set());
    }
}
/**
 * Compares two settings values: plain objects and arrays by content, everything else (an
 * element, a function, a module namespace) by identity.
 *
 * @param {unknown} first The first value.
 * @param {unknown} second The second value.
 * @returns {boolean}
 */ function isSameSettingValue(first, second) {
    if (first === second) {
        return true;
    }
    if (Array.isArray(first) && Array.isArray(second)) {
        return first.length === second.length && first.every((item, index)=>isSameSettingValue(item, second[index]));
    }
    if (!(0, _object.isObject)(first) || !(0, _object.isObject)(second) || Array.isArray(first) || Array.isArray(second)) {
        return false;
    }
    const firstObject = first;
    const secondObject = second;
    const keys = Object.keys(firstObject);
    return keys.length === Object.keys(secondObject).length && keys.every((key)=>isSameSettingValue(firstObject[key], secondObject[key]));
}
/**
 * Copies a settings value: plain objects and arrays are copied level by level, and everything else (an
 * element in `container`, a function) is kept by reference. The copy is what the plugin compares a
 * later update against, so an object the application changes in place still reads as a change.
 *
 * @param {unknown} value The value to copy.
 * @returns {unknown}
 */ function copySettingValue(value) {
    if (Array.isArray(value)) {
        return value.map((item)=>copySettingValue(item));
    }
    if (!(0, _object.isObject)(value)) {
        return value;
    }
    const copy = {};
    Object.entries(value).forEach(([key, item])=>{
        copy[key] = copySettingValue(item);
    });
    return copy;
}
function toSpokenErrorMessage(message) {
    const firstLine = message.split('\n', 1)[0].trim();
    const separatorIndex = firstLine.indexOf(ERROR_CODE_SEPARATOR);
    // The sentence search starts after the code, which itself ends in `!` (`#ERROR!`, `#DIV/0!`).
    const bodyStart = separatorIndex === -1 ? 0 : separatorIndex + ERROR_CODE_SEPARATOR.length;
    const sentenceEnd = /[.!?](?=\s|$)/.exec(firstLine.slice(bodyStart));
    const sentence = sentenceEnd ? firstLine.slice(0, bodyStart + sentenceEnd.index + 1) : firstLine;
    if (sentence.length <= MAX_SPOKEN_ERROR_LENGTH) {
        return sentence;
    }
    const cut = sentence.slice(0, MAX_SPOKEN_ERROR_LENGTH);
    const lastSpace = cut.lastIndexOf(' ');
    // A space inside the code prefix is no word boundary of the message: a long run without spaces (CJK
    // text) is cut at the limit instead.
    return `${(lastSpace > bodyStart ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
/**
 * Lists the module members the plugin needs that the given `builder` value does not provide.
 *
 * @param {unknown} core The `builder` setting value.
 * @returns {string[]}
 */ function findMissingCoreMembers(core) {
    // A module namespace (`import * as`) is not a plain object, so `isObject()` would reject it.
    if (typeof core !== 'object' || core === null) {
        return [
            ..._internalTypes.REQUIRED_CORE_MEMBERS
        ];
    }
    const members = core;
    return _internalTypes.REQUIRED_CORE_MEMBERS.filter((name)=>typeof members[name] !== 'function');
}
var /**
   * The injected `hyperformula-ui` module namespace (set while enabled).
   */ _core = /*#__PURE__*/ new WeakMap(), /**
   * The grid adapter (created on enable, destroyed on disable).
   */ _adapter = /*#__PURE__*/ new WeakMap(), /**
   * The `hyperformula-ui` `FormulaBuilder` instance (set while enabled).
   */ _builder = /*#__PURE__*/ new WeakMap(), /**
   * The Formulas plugin instance. It is stable for the instance's lifetime; its engine, sheet id,
   * and axis syncers are read per call, so a Formulas re-enable never leaves stale references.
   */ _formulas = /*#__PURE__*/ new WeakMap(), /**
   * The settings the enabled plugin was built from (see `AppliedConfig`).
   */ _appliedConfig = /*#__PURE__*/ new WeakMap(), /**
   * The engine sheet id the builder was constructed with. The builder cannot be re-pointed at
   * another sheet, so it is rebuilt when the Formulas plugin binds the grid to a different one.
   */ _builtSheetId = /*#__PURE__*/ new WeakMap(), /**
   * The formula bar host element registered in the top layout slot, or `null`.
   */ _formulaBarHost = /*#__PURE__*/ new WeakMap(), /**
   * Stops the watch a pending bar commit runs for a move out of the grid (see `#watchMoveAway()`).
   */ _stopMoveAwayWatch = /*#__PURE__*/ new WeakMap(), /**
   * The live formula editor, or `null` when not editing.
   */ _activeEditor = /*#__PURE__*/ new WeakMap(), /**
   * The active cell the formula bar edits, in visual coordinates.
   */ _barSelected = /*#__PURE__*/ new WeakMap(), /**
   * The active cell, its raw text, and whether it uses the formula editor, as the bar last showed them,
   * for `#resyncBarCell()`. A settings change can move the cell to or from the formula editor with
   * the same text.
   */ _lastBarCell = /*#__PURE__*/ new WeakMap(), /**
   * The physical coordinates of the cell the grid focused last. Not cleared on deselect: Shift+Tab from
   * the first column drops the selection and moves the focus onto the bar, and the bar then asks
   * for a cell to edit - the one that was left. Physical, so the record survives with no selection, and
   * shifted when an insert or a removal renumbers the physical indexes after it
   * (`#onRowIndexesInserted`, `#onRowIndexesRemoved`); every read still checks range, visibility and the
   * editor again.
   */ _lastFocusedCoords = /*#__PURE__*/ new WeakMap(), /**
   * Set by a data load and kept until a new selection (`#rememberNewSelection()`): until then nothing
   * records the selection the load kept, which points at a record of the data set it replaced.
   */ _dataReplaced = /*#__PURE__*/ new WeakMap(), /**
   * Dedupe key for bar selection emits (anchor + focus + active together).
   */ _lastEmittedSelectionCoords = /*#__PURE__*/ new WeakMap(), /**
   * Click/drag reference picking controller (created on enable).
   */ _cellPick = /*#__PURE__*/ new WeakMap(), _barSelectionListeners = /*#__PURE__*/ new WeakMap(), _editorStartListeners = /*#__PURE__*/ new WeakMap(), _editorCloseListeners = /*#__PURE__*/ new WeakMap(), _switchToInlineListeners = /*#__PURE__*/ new WeakMap(), /**
   * Removes the scroll listener that re-anchors the inline editor during an edit session.
   */ _removeInlineScrollListener = /*#__PURE__*/ new WeakMap(), /**
   * Whether a scroll re-anchor of the inline editor is queued for the next animation frame.
   */ _reanchorQueued = /*#__PURE__*/ new WeakMap(), /**
   * The theme class name the builder was constructed with (compared in `afterSetTheme`).
   */ _currentThemeClassName = /*#__PURE__*/ new WeakMap(), /**
   * The language code the current builder took its phrases from, or `null` before the first build.
   */ _builtLanguageCode = /*#__PURE__*/ new WeakMap(), /**
   * The popup host elements the current builder was docked into, with the selector each was found by
   * (`undefined` for an element passed in the settings). A rebuild is due once one is gone or replaced.
   */ _dockedPopupHosts = /*#__PURE__*/ new WeakMap(), /**
   * The suggestions host set through `attachSuggestionsHost()`, re-applied to every rebuilt builder.
   */ _suggestionsHost = /*#__PURE__*/ new WeakMap(), /**
   * The function help host set through `attachFnHelpHost()`, re-applied to every rebuilt builder.
   */ _fnHelpHost = /*#__PURE__*/ new WeakMap(), /**
   * Removes the listener the Formulas plugin calls before it detaches its engine.
   */ _removeEngineDetachListener = /*#__PURE__*/ new WeakMap(), _describedCells = /*#__PURE__*/ new WeakMap(), /**
   * Whether the grid's init has finished (`afterInit` ran).
   */ _initDone = /*#__PURE__*/ new WeakMap(), /**
   * Whether the last enable attempt failed because the Formulas plugin was off, during the init.
   */ _formulasWarningPending = /*#__PURE__*/ new WeakMap(), /**
   * Whether a theme or language change arrived during an edit, so the builder is rebuilt when it closes.
   */ _rebuildAfterEdit = /*#__PURE__*/ new WeakMap(), /**
   * Whether the Formulas plugin detached its engine under the enabled plugin, so the builder is built
   * again once an engine is back (`Formulas#enablePlugin()` called directly fires no hook).
   */ _engineDetached = /*#__PURE__*/ new WeakMap(), /**
   * Whether an index change may have put another record under the bar's cell since the bar last read
   * it (`#onIndexCacheUpdated`).
   */ _barCellStale = /*#__PURE__*/ new WeakMap(), /**
   * Whether `#resyncBarCell()` left its read for `afterResumeExecution`: the Formulas plugin holds writes
   * (`batchEvaluation`), and the read would recalculate them once per write.
   */ _barResyncDeferred = /*#__PURE__*/ new WeakMap(), /**
   * Recalculates the engine after a commit's write, before the package reads it to announce the dependent errors.
   * The write takes the Formulas plugin's hold lazily, so a flush before the commit is undone by the write.
   */ _flushAfterCommitWrite = /*#__PURE__*/ new WeakSet(), /**
   * Selects the cell the grid focused last, when it can still be edited by the formula editor.
   *
   * @returns {boolean} `true` when the cell was selected.
   */ _selectLastFocusedFormulaCell = /*#__PURE__*/ new WeakSet(), /**
   * Records the physical coordinates of the cell the active selection layer focuses. Nothing is
   * recorded after a data load until a new selection (`#dataReplaced`).
   */ _rememberFocusedCell = /*#__PURE__*/ new WeakSet(), /**
   * The visual coordinates of the cell the active selection layer focuses.
   *
   * @returns {{ row: number, col: number } | null} `null` with no selection, or with the focus on a header.
   */ _focusedCell = /*#__PURE__*/ new WeakSet(), /**
   * Records the focused cell of a selection that ended a gesture or moved the focus inside a range. A
   * selection the user or the application made ends the forgetting a data load started; one the grid
   * laid again itself (an insert's or a removal's shift, a refresh, the load's own) does not.
   */ _rememberNewSelection = /*#__PURE__*/ new WeakSet(), /**
   * Shifts the remembered cell past the physical indexes an insert added before it.
   *
   * @param {'row' | 'col'} axis The axis the indexes were inserted on.
   * @param {number[]} insertedIndexes The physical indexes the inserted tracks took, in order.
   */ _shiftRememberedCellOnCreate = /*#__PURE__*/ new WeakSet(), /**
   * Forgets the remembered cell when its track was removed, and shifts it back past the removed
   * physical indexes before it otherwise.
   *
   * @param {'row' | 'col'} axis The axis the tracks were removed from.
   * @param {number[]} physicalIndexes The physical indexes the tracks had before the removal.
   */ _shiftRememberedCellOnRemove = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the grid's last selection holds the whole requested range. A merged cell widens
   * the selection, so it holds more; `selectionMode: 'single'` collapses a range, so it holds less.
   *
   * @param {number} startRow The visual start row index.
   * @param {number} startCol The visual start column index.
   * @param {number} endRow The visual end row index.
   * @param {number} endCol The visual end column index.
   * @returns {boolean}
   */ _selectionCovers = /*#__PURE__*/ new WeakSet(), /**
   * `afterRenderer` hook listener - marks the edited cell and renders error indicators. Reads
   * the editor from the `cellProperties` the hook already passes: this runs for every rendered
   * cell on every draw, and resolving the meta again would double its cost.
   *
   * @param {HTMLTableCellElement} cellEl The rendered cell element.
   * @param {number} row The visual row index.
   * @param {number} col The visual column index.
   * @param {string|number} prop The column property.
   * @param {unknown} value The rendered value.
   * @param {CellProperties} cellProperties The cell meta.
   */ _onAfterRenderer = /*#__PURE__*/ new WeakMap(), /**
   * Marks a cell element with the error state of its value. With no builder (the Formulas engine
   * detached, or a rebuild failed) the mark is only taken off: the grid recycles cell elements, and a
   * mark left on one would be described on whatever cell it shows next.
   *
   * @param {HTMLTableCellElement} cellEl The cell element.
   * @param {unknown} cellValue The engine value of the cell, or `null` to clear the mark.
   */ _markCell = /*#__PURE__*/ new WeakSet(), /**
   * Puts back the `aria-invalid` the base renderer wrote for a cell a validator rejected. Clearing an
   * error mark removes `aria-invalid` whoever wrote it, so without this a rejected cell kept its
   * `htInvalid` look while a screen reader reported it as valid.
   *
   * @param {HTMLTableCellElement} cellEl The rendered cell element.
   * @param {CellProperties} cellProperties The cell meta.
   */ _keepValidatorInvalid = /*#__PURE__*/ new WeakSet(), /**
   * Gives an error cell its message as an accessible description, and removes the one the plugin gave
   * a recycled cell that no longer shows an error. The error popup also points the cell at its message
   * (`aria-errormessage`), but only while the popup is open, and screen reader support for that
   * attribute is uneven, so a user who lands on the cell would otherwise hear only the error code.
   *
   * @param {HTMLTableCellElement} cellEl The rendered cell element.
   */ _describeCellError = /*#__PURE__*/ new WeakSet(), /**
   * `afterSelectionEnd` hook listener - moves the tracked selection after a
   * completed selection gesture.
   *
   * @param {number} anchorRow The anchor visual row index.
   * @param {number} anchorCol The anchor visual column index.
   * @param {number} focusRow The focus visual row index.
   * @param {number} focusCol The focus visual column index.
   */ _onAfterSelectionEnd = /*#__PURE__*/ new WeakMap(), /**
   * `afterDeselect` hook listener - clears the bar selection (and the dedupe key).
   */ _onAfterDeselect = /*#__PURE__*/ new WeakMap(), /**
   * `beforeColumnSort` hook listener - blocks the sort caused by the mousedown
   * that began a header pick.
   *
   * @returns {boolean | undefined}
   */ _onBeforeColumnSort = /*#__PURE__*/ new WeakMap(), /**
   * Warns that the plugin cannot enable without the Formulas plugin, once per grid.
   */ _warnFormulasMissing = /*#__PURE__*/ new WeakSet(), /**
   * `afterInit` hook listener - shows the Formulas warning an enable attempt held back during the
   * init, if the plugin is still off now that the init applied every setting.
   */ _onAfterInit = /*#__PURE__*/ new WeakMap(), /**
   * Index mapper `cacheUpdated` listener - marks the bar's cell stale. Every change of which record
   * sits under a visual cell rebuilds a cache (an insert or removal, a sort, a move, hiding, trimming:
   * Filters, TrimRows, a NestedRows collapse), and it can run in the middle of an operation, before
   * `alter()` shifts the selection, so the bar re-reads before the next draw (`#onBeforeViewRender`).
   */ _onIndexCacheUpdated = /*#__PURE__*/ new WeakMap(), /**
   * `beforeViewRender` hook listener - re-reads the bar's cell after an index change, once the
   * operation that made it has finished and before the grid draws it. The remembered cell is
   * recorded again too: a sort, a move, or a filter keeps the selection on its visual cell while
   * the physical record under it changes, so the record remembered before would no longer be the
   * focused cell. With no selection nothing is recorded, and the insert and remove shifts keep the
   * remembered record.
   *
   * A draw inside `alter()` (an `afterCreateRow` listener that writes into the new row) runs before
   * the selection shift, so the record it reads can be the wrong one. `#onAfterSelection` records
   * the cell again when the shift lands.
   */ _onBeforeViewRender = /*#__PURE__*/ new WeakMap(), /**
   * `afterResumeExecution` hook listener - re-reads the bar's cell that `#resyncBarCell()` left for the
   * resume (`#barResyncDeferred`, set only while a held engine would recalculate for the read). It runs after
   * the Formulas plugin released its hold (order -1), so the read needs no recalculation.
   */ _onAfterResumeExecution = /*#__PURE__*/ new WeakMap(), /**
   * Re-reads the active cell into the bar. The source-data and load hooks register it directly and
   * ignore their arguments, and an index change runs it through `#onBeforeViewRender`: none of them
   * has to move the selection, and a change that keeps the coordinates (a sort, a data replace, a trim
   * above the cell) left the previous cell's formula in the bar. It runs after the Formulas plugin
   * resynced the engine (it enables first, at a lower priority value, and its load listeners carry
   * order -1). An open edit is left alone: its close re-reads.
   */ _resyncBarCell = /*#__PURE__*/ new WeakMap(), /**
   * Reads the active cell, its raw text, and whether it uses the formula editor.
   *
   * @returns {{ row: number, col: number, text: string, isFormula: boolean } | null} `null` without an
   * active cell.
   */ _readActiveCell = /*#__PURE__*/ new WeakSet(), /**
   * `afterChange` hook listener - re-syncs the bar when the selected cell's content changed without
   * a selection move (Delete, paste, undo, or `setDataAtCell()`). The bar learns about a cell through
   * the selection hooks only, and their emit is deduped on the coordinates. An open edit is left
   * alone: its close re-reads the selection.
   *
   * @param {Array | null} changes The changes, `[visualRow, prop, oldValue, newValue]` each.
   */ _onAfterChange = /*#__PURE__*/ new WeakMap(), /**
   * `afterSetTheme` hook listener - rebuilds the builder when the theme class actually
   * changed, because the builder applies its theming class once, at construction.
   */ _onAfterSetTheme = /*#__PURE__*/ new WeakMap(), /**
   * `afterLanguageChange` hook listener - rebuilds the builder when the language code actually changed,
   * because it takes its phrases once, at construction.
   *
   * @param {string} languageCode The normalized language code the grid now uses.
   */ _onAfterLanguageChange = /*#__PURE__*/ new WeakMap(), /**
   * Runs the rebuild a theme or language change held back during an edit.
   */ _rebuildDeferred = /*#__PURE__*/ new WeakMap(), /**
   * Rebuilds the builder for a new theme or language, or, while an edit is open, once it closes.
   * A rebuild cancels the open edit, and an application that follows `prefers-color-scheme` can swap
   * the theme while the user types, so the typed formula would be lost.
   */ _rebuildOrDefer = /*#__PURE__*/ new WeakSet(), /**
   * Called by the Formulas plugin right before it detaches its engine (it is turned off, its engine
   * is replaced, or the grid is destroyed). The builder subscribes to the engine's events, so it is
   * destroyed here, while the engine still works: when the Formulas plugin built the engine itself it
   * destroys it right after, and a builder torn down later throws from its engine unsubscribe and
   * leaks its popup portal and live region. The plugin stays enabled without a builder until its
   * next update rebuilds or disables it; the `formula` editor opens a plain textarea meanwhile.
   */ _onEngineDetach = /*#__PURE__*/ new WeakMap(), /**
   * `afterLoadData`/`afterUpdateData` hook listener - rebuilds the builder when the data load
   * bound the grid to another engine sheet, then re-reads the active cell into the bar when its text
   * changed. The plugin enables before the first data load, while the Formulas plugin has no sheet id
   * yet, and `Formulas#switchSheet()` reloads the data too. It also forgets the cell the grid focused
   * last, so the bar never opens an edit on a cell of the data that was replaced.
   */ _onAfterDataLoad = /*#__PURE__*/ new WeakMap(), /**
   * Builds the builder again when the Formulas plugin detached its engine and has one again. The
   * Formulas plugin re-enabled through its own API (`getPlugin('formulas').enablePlugin()`) runs no
   * `updatePlugin()` here and fires no hook, so the selection and edit-start paths ask.
   */ _followEngineReattach = /*#__PURE__*/ new WeakSet(), /**
   * Rebuilds the builder when the grid is bound to another engine sheet than the one it was built
   * for, outside an edit. A data load reports most rebindings, but `Formulas#switchSheet()` loads
   * nothing when the target sheet is empty, so the selection and edit-start paths ask too: without
   * that, references, own-sheet checks and sheet-scoped named expressions kept resolving against the
   * previous sheet. An open edit is left alone here; `handleInlineEditClose()` rebuilds once it closes.
   */ _followSheetBinding = /*#__PURE__*/ new WeakSet(), /**
   * `afterSelection` hook listener - mirrors the bar live during a drag or
   * keyboard step without moving the tracked selection.
   *
   * @param {number} anchorRow The anchor visual row index.
   * @param {number} anchorCol The anchor visual column index.
   * @param {number} focusRow The focus visual row index.
   * @param {number} focusCol The focus visual column index.
   */ _onAfterSelection = /*#__PURE__*/ new WeakMap(), /**
   * Row index mapper `indexesInserted` listener - keeps the remembered cell on its record
   * (`#lastFocusedCoords`). The mapper runs it at the moment it renumbers, batched or not, so the
   * cell shifts once and before any hook or draw of the insert can record it in the new numbering.
   *
   * @param {number[]} insertedIndexes The physical indexes the inserted rows took.
   */ _onRowIndexesInserted = /*#__PURE__*/ new WeakMap(), /**
   * Column index mapper `indexesInserted` listener - see `#onRowIndexesInserted`.
   *
   * @param {number[]} insertedIndexes The physical indexes the inserted columns took.
   */ _onColumnIndexesInserted = /*#__PURE__*/ new WeakMap(), /**
   * Row index mapper `indexesRemoved` listener - keeps the remembered cell on its record
   * (`#lastFocusedCoords`), at the moment the mapper renumbers (see `#onRowIndexesInserted`).
   *
   * @param {number[]} removedIndexes The physical indexes the removed rows had.
   */ _onRowIndexesRemoved = /*#__PURE__*/ new WeakMap(), /**
   * Column index mapper `indexesRemoved` listener - see `#onRowIndexesRemoved`.
   *
   * @param {number[]} removedIndexes The physical indexes the removed columns had.
   */ _onColumnIndexesRemoved = /*#__PURE__*/ new WeakMap(), /**
   * `afterSelectionFocusSet` hook listener - re-emits the bar selection when only
   * the highlight moved (Tab/Shift+Tab within a range).
   */ _onAfterSelectionFocusSet = /*#__PURE__*/ new WeakMap(), /**
   * `afterColumnResize`/`afterRowResize` hook listener - re-anchors the inline
   * editor overlay after a manual resize relayouts the grid mid-session (scroll
   * and window-resize already re-anchor; header-handle resizes do not emit either).
   */ _onAfterSizeChange = /*#__PURE__*/ new WeakMap(), /**
   * Moves the bar selection with the edited cell when the grid shifts the selection during an edit:
   * an `alter()` the application makes inserts or removes rows or columns before the cell, and the
   * grid moves its selection under the `shift` source. Nothing is emitted, because the edit is still
   * open; `handleInlineEditClose()` reads the selection again and reports it once the edit closes.
   * Without this, the pick controller compares a press with the cell's old coordinates. Only the
   * active cell follows: the range is read from the grid when the bar selection is emitted, and
   * under a header selection the grid keeps `from` and moves only `to`, so moving a stored range by
   * the highlight's offset would describe a range the grid does not hold.
   */ _followStructuralShift = /*#__PURE__*/ new WeakSet(), /**
   * Clears the bar selection (and the dedupe key) and tells the listeners.
   */ _clearBarSelection = /*#__PURE__*/ new WeakSet(), /**
   * Emits the bar selection from the grid's ACTIVE selection layer (deduped on anchor + focus +
   * active together). The focused cell is not always on the last layer (Tab and Enter wrap between
   * layers with `autoWrapRow`/`autoWrapCol`), and in a range it is not always the anchor, so the
   * layer comes from `getSelectedRangeActive()` and whether the bar edits a formula is decided by
   * the highlighted cell. Nothing is selected: the bar is cleared.
   */ _emitBarSelection = /*#__PURE__*/ new WeakSet(), /**
   * Moves the selection after a commit in a direction, through the same code the grid runs for the
   * key: `EditorManager#moveSelectionAfterEnter()` for Enter and Shift+Enter, and the Tab commands for
   * Tab and Shift+Tab. A synthetic keyboard event carries the key, because `enterMoves` and
   * `tabMoves` may be functions of the event.
   *
   * @param {FormulaBuilderStepDirection} direction The step direction.
   */ _moveSelectionAfterCommit = /*#__PURE__*/ new WeakSet(), /**
   * Marks the formula editor's text field as one of the grid's own inputs (`data-hot-input`), the way
   * the text editor marks its `TEXTAREA`. After a selection change the focus manager moves the focus to
   * the selected cell unless the focused element is a grid input, so without the mark a row inserted or
   * removed while a formula is edited took the focus out of the open editor. The editor is shared, and
   * mounted in the cell or in the formula bar, so both places are looked in.
   *
   * @param {HTMLElement} mount The inline editor mount.
   */ _markEditorInputAsGridInput = /*#__PURE__*/ new WeakSet(), /**
   * Returns the first visible track of an axis. A frozen band is always on screen, so its first shown
   * track (index 0, or the next one a hiding map leaves) is the first visible one; otherwise it is the
   * first fully visible index, or the first rendered one when the viewport shows none in full (`-1`).
   *
   * @param {'row' | 'col'} axis The axis.
   * @param {number | undefined} frozen The number of frozen tracks the grid draws on the axis (the drawn
   * band, which `limitFixedToViewport` can make smaller than the option).
   * @param {number | null} fullyVisible The first fully visible index.
   * @param {number | null} rendered The first rendered visible index.
   * @returns {number}
   */ _firstVisible = /*#__PURE__*/ new WeakSet(), /**
   * Returns the visual columns a column header covers: a nested-header group spans several, every
   * other header one. Read through the NestedHeaders plugin, the way its own click selects the span.
   *
   * @param {{ row: number, col: number }} coords The header coordinates (a negative row).
   * @returns {{ start: number, end: number }}
   */ _columnHeaderSpan = /*#__PURE__*/ new WeakSet(), /**
   * Returns Handsontable's active editor.
   *
   * @returns {FormulaHostEditor | undefined}
   */ _hostEditor = /*#__PURE__*/ new WeakSet(), _formulasPlugin = /*#__PURE__*/ new WeakMap(), _engine = /*#__PURE__*/ new WeakMap(), _sheetId = /*#__PURE__*/ new WeakMap(), /**
   * The engine sheet id the plugin may read from, or `null` while no sheet is bound or after an
   * application removed the bound sheet from a shared engine. The Formulas plugin keeps the old id
   * then, and the engine throws `NoSheetWithIdError` for every read through it.
   *
   * @returns {number | null}
   */ _readableSheetId = /*#__PURE__*/ new WeakSet(), /**
   * Maps a visual row index to its HyperFormula row index.
   *
   * @param {number} visualRow The visual row index.
   * @returns {number}
   */ _visualToHfRow = /*#__PURE__*/ new WeakSet(), /**
   * Maps a visual column index to its HyperFormula column index.
   *
   * @param {number} visualCol The visual column index.
   * @returns {number}
   */ _visualToHfCol = /*#__PURE__*/ new WeakSet(), /**
   * Maps a HyperFormula row index to its visual row index.
   *
   * @param {number} hfRow The HyperFormula row index.
   * @returns {number}
   */ _hfToVisualRow = /*#__PURE__*/ new WeakSet(), /**
   * Maps a HyperFormula column index to its visual column index.
   *
   * @param {number} hfCol The HyperFormula column index.
   * @returns {number}
   */ _hfToVisualCol = /*#__PURE__*/ new WeakSet(), /**
   * Reads the raw cell text at HyperFormula coordinates (`''` for an unresolvable cell).
   *
   * @param {number} hfRow The HyperFormula row index.
   * @param {number} hfCol The HyperFormula column index.
   * @returns {string}
   */ _readCellText = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the grid's current theme class name. `themeManager` exists only when a
   * `ThemeBuilder` object drives the grid; string themes (`themeName: 'ht-theme-main'`
   * or a root-element class) leave it `null`, so fall back to the styles-handler name.
   * Without this class the body-mounted popup portal cannot inherit the grid's
   * `color-scheme` and `light-dark()` tokens resolve against the OS scheme instead.
   *
   * @returns {string | undefined}
   */ _themeClassName = /*#__PURE__*/ new WeakSet(), /**
   * Whether the cell at visual coordinates uses the formula editor. Reads the cell
   * meta transiently so scan loops (e.g. `selectFirstFormulaCell`) never materialize
   * a stored meta object per visited cell.
   *
   * @param {number} row The visual row index.
   * @param {number} col The visual column index.
   * @returns {boolean}
   */ _isFormulaCell = /*#__PURE__*/ new WeakSet(), /**
   * Whether an inline edit session is active.
   *
   * @returns {boolean}
   */ _isEditing = /*#__PURE__*/ new WeakSet(), /**
   * Reads the settings the plugin is built from, warning about and dropping invalid values.
   *
   * @returns {AppliedConfig}
   */ _readConfig = /*#__PURE__*/ new WeakSet(), /**
   * Whether the current settings match the ones the enabled plugin was built from.
   *
   * @returns {boolean}
   */ _isConfigUnchanged = /*#__PURE__*/ new WeakSet(), /**
   * Whether every popup host the builder was docked into is still in a document and, for one named by
   * a selector, is still the element that selector finds. A framework can unmount a host and mount
   * another one under the same selector, which equal settings do not show.
   *
   * @returns {boolean}
   */ _dockedPopupHostsStillValid = /*#__PURE__*/ new WeakSet(), /**
   * Records the hosts the `popups` options dock the builder into.
   *
   * @param {FormulaBuilderPopupsOptions | undefined} popups The resolved `popups` options.
   */ _recordDockedPopupHosts = /*#__PURE__*/ new WeakSet(), /**
   * Validates dependencies and builds the enable-time object graph.
   *
   * @returns {boolean} Whether the plugin set up successfully.
   */ _setUpPlugin = /*#__PURE__*/ new WeakSet(), /**
   * Creates the grid adapter the builder drives.
   *
   * @param {CoreModule} core The `hyperformula-ui` module namespace.
   * @returns {HandsontableAdapter}
   */ _createAdapter = /*#__PURE__*/ new WeakSet(), /**
   * Constructs the `hyperformula-ui` builder against the current theme and engine sheet.
   */ _createBuilder = /*#__PURE__*/ new WeakSet(), /**
   * Returns the formula editor's accessible names, hints and announcements in the grid's language.
   *
   * @returns {object}
   */ _phrases = /*#__PURE__*/ new WeakSet(), /**
   * Returns the shadow root the grid is rendered in, or `null` when it is in a document.
   *
   * @returns {ShadowRoot | null}
   */ _gridShadowRoot = /*#__PURE__*/ new WeakSet(), /**
   * Returns the `popups` options with every `container` selector that matches no element dropped, so
   * that popup floats instead. `hyperformula-ui` throws from its constructor for such a selector, and a
   * framework can unmount the container between two renders.
   *
   * @param {FormulaBuilderPopupsOptions | undefined} popups The `popups` setting.
   * @returns {FormulaBuilderPopupsOptions | undefined}
   */ _resolvePopupContainers = /*#__PURE__*/ new WeakSet(), /**
   * Whether a popup `container` value (an element or a CSS selector, looked up in the grid's shadow root
   * and in its document) can be mounted into. An omitted container is available: the popup floats.
   *
   * @param {HTMLElement | string | null | undefined} container The container value.
   * @returns {boolean}
   */ _isContainerAvailable = /*#__PURE__*/ new WeakSet(), /**
   * Looks a popup `container` selector up the way the package does: in the grid's shadow root first, then
   * in the document.
   *
   * @param {string} selector The CSS selector.
   * @returns {Element | null} The element, or `null` for no match or an invalid selector.
   */ _findContainerBySelector = /*#__PURE__*/ new WeakSet(), /**
   * Whether a host passed to `attachSuggestionsHost()` or `attachFnHelpHost()` names an element the popup
   * can be mounted into now. The package throws for one that does not, so the call warns instead, as the
   * `popups.*.container` option does, and leaves the popup where it is. The caller still keeps the host,
   * so a host that mounts later (a framework effect that runs first) is docked by the next rebuild.
   *
   * @param {string} methodName The public method the host was passed to.
   * @param {HTMLElement | string} container The host element or a CSS selector.
   * @returns {boolean}
   */ _isPopupHostUsable = /*#__PURE__*/ new WeakSet(), /**
   * Re-applies the hosts set through `attachSuggestionsHost()` and `attachFnHelpHost()` to a newly
   * built builder, so a theme change or a sheet change keeps them.
   */ _reattachPopupHosts = /*#__PURE__*/ new WeakSet(), /**
   * Replaces the builder with a new one (a theme change or another engine sheet). An open edit
   * is cancelled first, while the old builder still exists - see `#teardownPluginState()`.
   */ _rebuildBuilder = /*#__PURE__*/ new WeakSet(), /**
   * Reads the formula bar's address box while it has the focus: a rebuild replaces the whole bar, and
   * the focus would fall to the document body with the address the user was typing.
   *
   * @returns {{ value: string, start: number | null, end: number | null } | null} `null` when the
   * address box does not have the focus.
   */ _captureFocusedAddressBox = /*#__PURE__*/ new WeakSet(), /**
   * Gives the rebuilt formula bar's address box the focus, the text and the caret it had before.
   *
   * @param {{ value: string, start: number | null, end: number | null } | null} state What
   * `#captureFocusedAddressBox()` read, or `null` to do nothing.
   */ _restoreAddressBox = /*#__PURE__*/ new WeakSet(), /**
   * Cancels an open edit and destroys the builder, if there is one.
   */ _destroyBuilder = /*#__PURE__*/ new WeakSet(), /**
   * Cancels an open inline edit through Handsontable's editor, which closes the formula editor.
   */ _cancelOpenEdit = /*#__PURE__*/ new WeakSet(), /**
   * Focusing the bar makes the focus scope manager `unlisten()` the grid, so every path that hands
   * the keyboard back (commit, cancel, teardown under an open edit) listens again.
   */ _relistenAfterBarExit = /*#__PURE__*/ new WeakSet(), /**
   * Gives the keyboard back after a bar-hosted commit closed the edit; an in-cell edit never took it.
   * A rejected save (a validator with `allowInvalid: false`) keeps the edit open in the bar, but core's
   * `discardEditor()` reselects the cell, which listens and prepares the editor again (the shim's
   * `beforeOpen` clears `_hiddenByFormulaBar`). So the edit is marked bar-hosted again and the grid
   * unlistened. An async validator answers late: when the user pressed or focused something outside
   * this grid and its bar in the meantime (for example, another grid), the keyboard stays where it went.
   *
   * @param {boolean} wasBarHosted Whether the edit was bar-hosted before the commit.
   * @param {boolean} [dataSaved] The editor manager's save result.
   * @param {boolean} [movedAway] Whether the user moved out of this grid while the save was pending.
   */ _relistenAfterSavedBarEdit = /*#__PURE__*/ new WeakSet(), /**
   * Watches, from a bar commit until its save answers, for a press or a focus outside this grid and
   * its formula bar. The page focus cannot tell: a press another grid claims with `preventDefault()`
   * leaves the focus in this grid's bar while that grid listens. The event path (`composedPath()`)
   * also sees through shadow roots, where `document.activeElement` names the host. A synchronous save
   * answers before any event, so it always counts as staying.
   *
   * @param {boolean} enabled Whether to watch (only a bar-hosted edit gives the keyboard back).
   * @returns {Function} Stops the watch and returns whether the user moved away.
   */ _watchMoveAway = /*#__PURE__*/ new WeakSet(), /**
   * Whether the open edit is hosted by the formula bar (the in-cell editor is hidden).
   *
   * @returns {boolean}
   */ _isBarHostedEdit = /*#__PURE__*/ new WeakSet(), /**
   * Takes the keyboard from the grid while a bar-hosted edit is still open, so the keys typed in the
   * bar never reach the grid's shortcuts.
   */ _unlistenUnderBarEdit = /*#__PURE__*/ new WeakSet(), /**
   * Releases every enable-time resource.
   */ _teardownPluginState = /*#__PURE__*/ new WeakSet(), /**
   * Takes the error marks and the descriptions the plugin wrote off every rendered cell. The grid's
   * render resets classes and ARIA attributes but not `data-*`, and once the plugin is off no
   * `afterRenderer` clears the mark, so a cell element reused on scroll would carry it to other cells.
   */ _clearCellErrorMarks = /*#__PURE__*/ new WeakSet(), /**
   * Re-anchors the inline editor on scroll for the duration of an edit session, once per
   * animation frame: a scroll fires many events per frame, and each re-anchor measures layout.
   */ _bindInlineScrollReanchor = /*#__PURE__*/ new WeakSet(), /**
   * Removes the editing-cell mark from every cell carrying it.
   */ _clearEditingCellMark = /*#__PURE__*/ new WeakSet();
class FormulaBuilder extends _base.BasePlugin {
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
   * The editor aliases the plugin provides. `validateSettings()` accepts them for a registered
   * plugin before any grid exists, while the editor registry learns them from the first instance.
   */ static get EDITORS() {
        return [
            _formulaCellEditor.FORMULA_EDITOR_ALIAS
        ];
    }
    /**
   * Returns the setting keys that, when present in an `updateSettings` config object, trigger
   * the plugin update. `formulas` is included because the plugin borrows the engine from the
   * Formulas plugin at enable time - a Formulas reconfiguration must re-run the enable cycle
   * so the plugin never keeps a stale engine reference.
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY,
            'formulas'
        ];
    }
    /**
   * Returns the list of plugin dependencies required before this plugin can be initialized.
   */ static get PLUGIN_DEPS() {
        return [
            ..._featuregenerated.PLUGIN_DEPS
        ];
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return _featuregenerated.LICENSE;
    }
    /**
   * Check if the plugin is enabled in the handsontable settings.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enable plugin for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        if ((0, _formulaCellEditor.isFormulaAliasForeign)()) {
            (0, _console.warnOnce)(this.hot, 'formulaBuilder.editorAlias', 'An editor is already registered under the "formula"' + ' alias, so cells with `editor: \'formula\'` use that editor and not the one of the FormulaBuilder' + ' plugin. Register your own editor under another name to use the formula editor.');
        }
        let setUpSucceeded = false;
        try {
            setUpSucceeded = _class_private_method_get(this, _setUpPlugin, setUpPlugin).call(this);
        } finally{
            if (!setUpSucceeded) {
                _class_private_method_get(this, _teardownPluginState, teardownPluginState).call(this);
            }
        }
        if (setUpSucceeded) {
            super.enablePlugin();
            // The teardown of an `updatePlugin()` cleared the bar selection, and no selection hook runs
            // until the selection moves, so a formula cell selected now would leave the new bar empty.
            // The dedupe key goes first: while the plugin was off, the editor shim's close still reached
            // `handleInlineEditClose()` and wrote it, and a matching key would skip this emit.
            _class_private_field_set(this, _lastEmittedSelectionCoords, null);
            _class_private_method_get(this, _emitBarSelection, emitBarSelection).call(this);
        }
    }
    /**
   * Disable plugin for this Handsontable instance.
   */ disablePlugin() {
        super.disablePlugin();
        _class_private_method_get(this, _teardownPluginState, teardownPluginState).call(this);
    }
    /**
   * Update plugin state after Handsontable settings update. A settings update that changes
   * nothing the plugin was built from keeps the built plugin (see `AppliedConfig` in the source).
   */ updatePlugin() {
        if (this.enabled && _class_private_field_get(this, _builder) !== null && _class_private_method_get(this, _isConfigUnchanged, isConfigUnchanged).call(this)) {
            // A framework can remount a popup host under the same selector while equal settings arrive. Only
            // the builder needs the new host, and its rebuild waits for an open edit to close.
            if (!_class_private_method_get(this, _dockedPopupHostsStillValid, dockedPopupHostsStillValid).call(this)) {
                _class_private_method_get(this, _rebuildOrDefer, rebuildOrDefer).call(this);
            }
            super.updatePlugin();
            return;
        }
        const addressBox = _class_private_method_get(this, _captureFocusedAddressBox, captureFocusedAddressBox).call(this);
        this.disablePlugin();
        this.enablePlugin();
        _class_private_method_get(this, _restoreAddressBox, restoreAddressBox).call(this, addressBox);
        super.updatePlugin();
    }
    /**
   * Destroy plugin instance.
   */ destroy() {
        if (this.enabled) {
            this.disablePlugin();
        }
        _class_private_field_get(this, _barSelectionListeners).clear();
        _class_private_field_get(this, _editorStartListeners).clear();
        _class_private_field_get(this, _editorCloseListeners).clear();
        _class_private_field_get(this, _switchToInlineListeners).clear();
        _class_private_field_set(this, _suggestionsHost, null);
        _class_private_field_set(this, _fnHelpHost, null);
        super.destroy();
    }
    /**
   * Re-parents the suggestions popup into a custom host element.
   *
   * @param {HTMLElement | string} container The host element or a CSS selector.
   */ attachSuggestionsHost(container) {
        if (_class_private_method_get(this, _isPopupHostUsable, isPopupHostUsable).call(this, 'attachSuggestionsHost', container)) {
            _class_private_field_get(this, _builder)?.attachSuggestionsHost(container);
        }
        if (container !== null && container !== undefined) {
            _class_private_field_set(this, _suggestionsHost, container);
        }
    }
    /**
   * Restores the suggestions popup to its default anchored placement.
   */ detachSuggestionsHost() {
        _class_private_field_get(this, _builder)?.detachSuggestionsHost();
        _class_private_field_set(this, _suggestionsHost, null);
    }
    /**
   * Re-parents the function help popup into a custom host element.
   *
   * @param {HTMLElement | string} container The host element or a CSS selector.
   */ attachFnHelpHost(container) {
        if (_class_private_method_get(this, _isPopupHostUsable, isPopupHostUsable).call(this, 'attachFnHelpHost', container)) {
            _class_private_field_get(this, _builder)?.attachFnHelpHost(container);
        }
        if (container !== null && container !== undefined) {
            _class_private_field_set(this, _fnHelpHost, container);
        }
    }
    /**
   * Restores the function help popup to its default anchored placement.
   */ detachFnHelpHost() {
        _class_private_field_get(this, _builder)?.detachFnHelpHost();
        _class_private_field_set(this, _fnHelpHost, null);
    }
    /**
   * Mounts the formula editor into the inline wrapper (called by the editor shim).
   *
   * @private
   * @param {HTMLElement} mount The wrapper element.
   * @param {string} seed The initial editor content.
   * @returns {boolean} Whether the formula editor was mounted. Without a builder (its creation failed,
   * or the Formulas plugin detached the engine) the shim mounts a plain textarea instead.
   */ handleInlineEditStart(mount, seed) {
        _class_private_method_get(this, _followEngineReattach, followEngineReattach).call(this);
        _class_private_method_get(this, _followSheetBinding, followSheetBinding).call(this);
        if (_class_private_field_get(this, _builder) === null) {
            return false;
        }
        _class_private_field_get(this, _editorStartListeners).emit({
            mount,
            seed
        });
        _class_private_method_get(this, _markEditorInputAsGridInput, markEditorInputAsGridInput).call(this, mount);
        if (!_class_private_field_get(this, _activeEditor)) {
            if (!_class_private_field_get(this, _builder).hasFormulaBar) {
                this.setInlineEditorVisible(true);
            }
            _class_private_field_set(this, _activeEditor, _class_private_field_get(this, _builder).editor);
        }
        _class_private_method_get(this, _bindInlineScrollReanchor, bindInlineScrollReanchor).call(this);
        return true;
    }
    /**
   * Saves the given value through Handsontable's editor manager and, with a direction, moves the
   * selection the way the grid's own editors do: Enter and Shift+Enter (`down`, `up`) follow
   * `enterMoves`, Tab and Shift+Tab (`right`, `left`) follow `tabMoves`, and both move within a
   * selected range instead of collapsing it. Nothing moves when the save was rejected (a validator
   * with `allowInvalid: false`), because the editor then stays open on the invalid value.
   *
   * @private
   * @param {string} value The value to save.
   * @param {string} [direction] Optional post-commit selection step direction.
   */ commitInlineEdit(value, direction) {
        const editor = _class_private_method_get(this, _hostEditor, hostEditor).call(this);
        if (!editor) {
            return;
        }
        const wasBarHosted = _class_private_method_get(this, _isBarHostedEdit, isBarHostedEdit).call(this);
        const movedAway = _class_private_method_get(this, _watchMoveAway, watchMoveAway).call(this, wasBarHosted);
        editor.setValue?.((0, _formulaCellEditor.resolveCommitValue)(editor, value));
        editor.finishEditing?.(false, false, (dataSaved)=>{
            _class_private_method_get(this, _relistenAfterSavedBarEdit, relistenAfterSavedBarEdit).call(this, wasBarHosted, dataSaved, movedAway());
            if (!direction || dataSaved === false || this.hot.isDestroyed) {
                return;
            }
            _class_private_method_get(this, _moveSelectionAfterCommit, moveSelectionAfterCommit).call(this, direction);
        });
        _class_private_method_get(this, _flushAfterCommitWrite, flushAfterCommitWrite).call(this);
    }
    /**
   * Saves the given value into every cell of the selected ranges through Handsontable's editor, the
   * way Ctrl/Cmd+Enter does in the grid's own editors. The ranges stay selected, and after a successful
   * save the focus moves within them by `enterMoves`, as it does there.
   *
   * @private
   * @param {string} value The value to save.
   */ commitInlineEditToSelection(value) {
        const editor = _class_private_method_get(this, _hostEditor, hostEditor).call(this);
        if (!editor) {
            return;
        }
        const wasBarHosted = _class_private_method_get(this, _isBarHostedEdit, isBarHostedEdit).call(this);
        const movedAway = _class_private_method_get(this, _watchMoveAway, watchMoveAway).call(this, wasBarHosted);
        editor.setValue?.((0, _formulaCellEditor.resolveCommitValue)(editor, value));
        editor.finishEditing?.(false, true, (dataSaved)=>{
            _class_private_method_get(this, _relistenAfterSavedBarEdit, relistenAfterSavedBarEdit).call(this, wasBarHosted, dataSaved, movedAway());
            if (dataSaved === false || this.hot.isDestroyed) {
                return;
            }
            // `editorCloseAndSaveByEnter` moves the focus within the filled range by `enterMoves`, with the
            // chord's event, which `enterMoves` may read.
            const KeyboardEventClass = this.hot.rootWindow.KeyboardEvent;
            const isMac = (0, _browser.isMacOS)();
            const event = new KeyboardEventClass('keydown', {
                key: 'Enter',
                ctrlKey: !isMac,
                metaKey: isMac
            });
            // The shortcut recorder still holds the chord's modifier, and `setRangeStart()` reads it to add a
            // layer. The grid's own command runs under `captureCtrl`, which this plugin cannot set. The
            // recorder re-syncs from the next key event, so releasing the held keys is safe.
            this.hot.getShortcutManager().releasePressedKeys();
            this.hot._getEditorManager().moveSelectionAfterEnter(event);
        });
        _class_private_method_get(this, _flushAfterCommitWrite, flushAfterCommitWrite).call(this);
    }
    /**
   * Cancels the edit and restores the original value. The selection is left as it is, ranges and
   * layers included, the way Escape leaves it in the grid's own editors; only the focus goes back
   * to the grid.
   *
   * @private
   */ cancelInlineEdit() {
        _class_private_method_get(this, _hostEditor, hostEditor).call(this)?.finishEditing?.(true);
        if (this.hot.isDestroyed) {
            return;
        }
        const focusManager = this.hot.getFocusManager();
        _class_private_method_get(this, _relistenAfterBarExit, relistenAfterBarExit).call(this);
        focusManager.focusOnHighlightedCell();
        focusManager.refocusToEditorTextarea();
    }
    /**
   * Tears the inline edit session down (called by the editor shim on close).
   *
   * @private
   */ handleInlineEditClose() {
        var _this, _this1, _ref;
        (_this = _class_private_field_get(_ref = _this1 = this, _removeInlineScrollListener)) === null || _this === void 0 ? void 0 : _this.call(_this1);
        _class_private_field_set(this, _removeInlineScrollListener, null);
        _class_private_field_get(this, _builder)?.closeEditor();
        _class_private_field_set(this, _activeEditor, null);
        _class_private_field_get(this, _cellPick)?.reset();
        _class_private_method_get(this, _clearEditingCellMark, clearEditingCellMark).call(this);
        _class_private_field_get(this, _editorCloseListeners).emit();
        // The selection hooks are ignored while an edit is open, and an edit with a validator closes a
        // microtask after the deselect or the `selectCell()` that ended it, so the bar would keep
        // showing the old cell. Re-read the selection now that the edit is over. Always emitted: the
        // package's own close resets the address box to the active cell alone, and an unchanged range
        // would otherwise be deduped, leaving a selected range shown as one cell.
        _class_private_field_set(this, _lastEmittedSelectionCoords, null);
        _class_private_method_get(this, _emitBarSelection, emitBarSelection).call(this);
        // The grid was bound to another sheet without a data load while the edit was open
        // (`Formulas#switchSheet()` to an empty sheet), which `#followSheetBinding()` leaves to this close.
        if (_class_private_field_get(this, _builder) !== null && _class_private_field_get(this, _sheetId) !== _class_private_field_get(this, _builtSheetId)) {
            _class_private_field_set(this, _rebuildAfterEdit, true);
        }
        if (_class_private_field_get(this, _rebuildAfterEdit)) {
            // A task later: the close runs inside the builder's own commit handler, which is still on the
            // stack, and destroying the builder under it would leave that handler working on a torn-down
            // editor. A new edit opened by then defers the rebuild again.
            this.hot._registerTimeout(_class_private_field_get(this, _rebuildDeferred), 0);
        }
    }
    /**
   * Returns the live formula editor, or `null` when not editing.
   *
   * @private
   * @returns {FormulaEditorHandle | null}
   */ getActiveEditor() {
        return _class_private_field_get(this, _activeEditor);
    }
    /**
   * Subscribes to inline edit session starts.
   *
   * @private
   * @param {Function} callback Receives the editor mount element and the typed seed.
   * @returns {Function} Unsubscribe function.
   */ onInlineEditStart(callback) {
        return _class_private_field_get(this, _editorStartListeners).add(callback);
    }
    /**
   * Subscribes to bar-to-inline handoff requests.
   *
   * @private
   * @param {Function} callback Invoked when editing should switch to the inline editor.
   * @returns {Function} Unsubscribe function.
   */ onSwitchToInline(callback) {
        return _class_private_field_get(this, _switchToInlineListeners).add(callback);
    }
    /**
   * Returns the active formula cell in visual coordinates, or `null`.
   *
   * @private
   * @returns {{ row: number, col: number } | null}
   */ getActiveFormulaCell() {
        return _class_private_field_get(this, _barSelected) ? {
            ..._class_private_field_get(this, _barSelected)
        } : null;
    }
    /**
   * Subscribes to formula-cell selection changes in visual coordinates.
   *
   * @private
   * @param {Function} callback Receives the selection or `null` on deselect.
   * @returns {Function} Unsubscribe function.
   */ onFormulaCellSelection(callback) {
        return _class_private_field_get(this, _barSelectionListeners).add(callback);
    }
    /**
   * Selects a cell using the formula editor. The cell the grid focused last comes first, when it
   * is still in range, shown, and uses the formula editor. Otherwise the rendered viewport is
   * scanned first, then the rest of the grid up to a fixed cell budget - an
   * uncapped scan would resolve cell meta for every cell of a large grid on the
   * UI thread before giving up.
   *
   * @private
   */ selectFirstFormulaCell() {
        if (_class_private_method_get(this, _selectLastFocusedFormulaCell, selectLastFocusedFormulaCell).call(this)) {
            return;
        }
        const firstRow = Math.max(this.hot.getFirstRenderedVisibleRow(), 0);
        const lastRow = this.hot.getLastRenderedVisibleRow();
        const firstCol = Math.max(this.hot.getFirstRenderedVisibleColumn(), 0);
        const lastCol = this.hot.getLastRenderedVisibleColumn();
        for(let row = firstRow; row <= lastRow; row++){
            for(let col = firstCol; col <= lastCol; col++){
                if (_class_private_method_get(this, _isFormulaCell, isFormulaCell).call(this, row, col)) {
                    this.hot.selectCell(row, col);
                    return;
                }
            }
        }
        const rows = this.hot.countRows();
        const cols = this.hot.countCols();
        let scanBudget = FALLBACK_SCAN_CELL_CAP;
        for(let row = 0; row < rows; row++){
            for(let col = 0; col < cols; col++){
                if (scanBudget <= 0) {
                    return;
                }
                scanBudget -= 1;
                if (_class_private_method_get(this, _isFormulaCell, isFormulaCell).call(this, row, col)) {
                    this.hot.selectCell(row, col);
                    return;
                }
            }
        }
    }
    /**
   * Selects a single cell in visual coordinates.
   *
   * @private
   * @param {number} row The visual row index.
   * @param {number} col The visual column index.
   * @returns {boolean} `false` when the grid did not select the cell.
   */ selectFormulaCell(row, col) {
        return this.hot.selectCell(row, col) && _class_private_method_get(this, _selectionCovers, selectionCovers).call(this, row, col, row, col);
    }
    /**
   * Selects a cell range in visual coordinates.
   *
   * @private
   * @param {number} startRow The visual start row index.
   * @param {number} startCol The visual start column index.
   * @param {number} endRow The visual end row index.
   * @param {number} endCol The visual end column index.
   * @returns {boolean} `false` when the grid did not select the range.
   */ selectFormulaCells(startRow, startCol, endRow, endCol) {
        return this.hot.selectCells([
            [
                startRow,
                startCol,
                endRow,
                endCol
            ]
        ]) && _class_private_method_get(this, _selectionCovers, selectionCovers).call(this, startRow, startCol, endRow, endCol);
    }
    /**
   * Subscribes to editor close events.
   *
   * @private
   * @param {Function} callback Invoked when the inline editor closes.
   * @returns {Function} Unsubscribe function.
   */ onEditorClose(callback) {
        return _class_private_field_get(this, _editorCloseListeners).add(callback);
    }
    /**
   * Returns the raw cell text: the formula source of a formula cell, or the stringified value.
   *
   * @param {number} row The visual row index.
   * @param {number} col The visual column index.
   * @returns {string}
   */ getRawCellText(row, col) {
        return _class_private_method_get(this, _readCellText, readCellText).call(this, _class_private_method_get(this, _visualToHfRow, visualToHfRow).call(this, row), _class_private_method_get(this, _visualToHfCol, visualToHfCol).call(this, col));
    }
    /**
   * Shows or hides the inline editor overlay (formula bar handoff).
   *
   * @private
   * @param {boolean} visible Whether the editor should be visible.
   */ setInlineEditorVisible(visible) {
        const editor = _class_private_method_get(this, _hostEditor, hostEditor).call(this);
        if (!editor) {
            return;
        }
        editor._hiddenByFormulaBar = !visible;
        editor.refreshDimensions?.();
        if (!visible) {
            _class_private_method_get(this, _clearEditingCellMark, clearEditingCellMark).call(this);
        }
    }
    /**
   * @param {HotInstance} hotInstance The Handsontable instance.
   */ constructor(hotInstance){
        super(hotInstance), _class_private_method_init(this, _flushAfterCommitWrite), _class_private_method_init(this, _selectLastFocusedFormulaCell), _class_private_method_init(this, _rememberFocusedCell), _class_private_method_init(this, _focusedCell), _class_private_method_init(this, _rememberNewSelection), _class_private_method_init(this, _shiftRememberedCellOnCreate), _class_private_method_init(this, _shiftRememberedCellOnRemove), _class_private_method_init(this, _selectionCovers), _class_private_method_init(this, _markCell), _class_private_method_init(this, _keepValidatorInvalid), _class_private_method_init(this, _describeCellError), _class_private_method_init(this, _warnFormulasMissing), _class_private_method_init(this, _readActiveCell), _class_private_method_init(this, _rebuildOrDefer), _class_private_method_init(this, _followEngineReattach), _class_private_method_init(this, _followSheetBinding), _class_private_method_init(this, _followStructuralShift), _class_private_method_init(this, _clearBarSelection), _class_private_method_init(this, _emitBarSelection), _class_private_method_init(this, _moveSelectionAfterCommit), _class_private_method_init(this, _markEditorInputAsGridInput), _class_private_method_init(this, _firstVisible), _class_private_method_init(this, _columnHeaderSpan), _class_private_method_init(this, _hostEditor), /**
   * The Formulas plugin instance, looked up once.
   *
   * @returns {Formulas | null}
   */ _class_private_field_init(this, _formulasPlugin, {
            get: get_formulasPlugin,
            set: void 0
        }), /**
   * The Formulas plugin's engine, or `null` when it has none.
   *
   * @returns {object | null}
   */ _class_private_field_init(this, _engine, {
            get: get_engine,
            set: void 0
        }), /**
   * The engine sheet id backing this grid (`0` before the Formulas plugin binds one).
   *
   * @returns {number}
   */ _class_private_field_init(this, _sheetId, {
            get: get_sheetId,
            set: void 0
        }), _class_private_method_init(this, _readableSheetId), _class_private_method_init(this, _visualToHfRow), _class_private_method_init(this, _visualToHfCol), _class_private_method_init(this, _hfToVisualRow), _class_private_method_init(this, _hfToVisualCol), _class_private_method_init(this, _readCellText), _class_private_method_init(this, _themeClassName), _class_private_method_init(this, _isFormulaCell), _class_private_method_init(this, _isEditing), _class_private_method_init(this, _readConfig), _class_private_method_init(this, _isConfigUnchanged), _class_private_method_init(this, _dockedPopupHostsStillValid), _class_private_method_init(this, _recordDockedPopupHosts), _class_private_method_init(this, _setUpPlugin), _class_private_method_init(this, _createAdapter), _class_private_method_init(this, _createBuilder), _class_private_method_init(this, _phrases), _class_private_method_init(this, _gridShadowRoot), _class_private_method_init(this, _resolvePopupContainers), _class_private_method_init(this, _isContainerAvailable), _class_private_method_init(this, _findContainerBySelector), _class_private_method_init(this, _isPopupHostUsable), _class_private_method_init(this, _reattachPopupHosts), _class_private_method_init(this, _rebuildBuilder), _class_private_method_init(this, _captureFocusedAddressBox), _class_private_method_init(this, _restoreAddressBox), _class_private_method_init(this, _destroyBuilder), _class_private_method_init(this, _cancelOpenEdit), _class_private_method_init(this, _relistenAfterBarExit), _class_private_method_init(this, _relistenAfterSavedBarEdit), _class_private_method_init(this, _watchMoveAway), _class_private_method_init(this, _isBarHostedEdit), _class_private_method_init(this, _unlistenUnderBarEdit), _class_private_method_init(this, _teardownPluginState), _class_private_method_init(this, _clearCellErrorMarks), _class_private_method_init(this, _bindInlineScrollReanchor), _class_private_method_init(this, _clearEditingCellMark), _class_private_field_init(this, _core, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _adapter, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _builder, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _formulas, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _appliedConfig, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _builtSheetId, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _formulaBarHost, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _stopMoveAwayWatch, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _activeEditor, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _barSelected, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastBarCell, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastFocusedCoords, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dataReplaced, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastEmittedSelectionCoords, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cellPick, {
            writable: true,
            value: void 0
        }), /**
   * Bar selection listeners.
   */ _class_private_field_init(this, _barSelectionListeners, {
            writable: true,
            value: void 0
        }), /**
   * Inline edit start listeners.
   */ _class_private_field_init(this, _editorStartListeners, {
            writable: true,
            value: void 0
        }), /**
   * Editor close listeners.
   */ _class_private_field_init(this, _editorCloseListeners, {
            writable: true,
            value: void 0
        }), /**
   * Bar-to-inline handoff listeners.
   */ _class_private_field_init(this, _switchToInlineListeners, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _removeInlineScrollListener, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _reanchorQueued, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _currentThemeClassName, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _builtLanguageCode, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dockedPopupHosts, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _suggestionsHost, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _fnHelpHost, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _removeEngineDetachListener, {
            writable: true,
            value: void 0
        }), /**
   * The error description the plugin wrote on each cell element. The grid recycles cell elements, and
   * a renderer may describe a recycled one before the plugin runs, so a description is removed only
   * while it is still the text the plugin wrote, never an application's.
   */ _class_private_field_init(this, _describedCells, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _initDone, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _formulasWarningPending, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rebuildAfterEdit, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _engineDetached, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _barCellStale, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _barResyncDeferred, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRenderer, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSelectionEnd, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDeselect, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeColumnSort, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterInit, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onIndexCacheUpdated, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeViewRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterResumeExecution, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _resyncBarCell, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSetTheme, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLanguageChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rebuildDeferred, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onEngineDetach, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDataLoad, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSelection, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRowIndexesInserted, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onColumnIndexesInserted, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRowIndexesRemoved, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onColumnIndexesRemoved, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSelectionFocusSet, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSizeChange, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _core, null), _class_private_field_set(this, _adapter, null), _class_private_field_set(this, _builder, null), _class_private_field_set(this, _formulas, null), _class_private_field_set(this, _appliedConfig, null), _class_private_field_set(this, _builtSheetId, null), _class_private_field_set(this, _formulaBarHost, null), _class_private_field_set(this, _stopMoveAwayWatch, null), _class_private_field_set(this, _activeEditor, null), _class_private_field_set(this, _barSelected, null), _class_private_field_set(this, _lastBarCell, null), _class_private_field_set(this, _lastFocusedCoords, null), _class_private_field_set(this, _dataReplaced, false), _class_private_field_set(this, _lastEmittedSelectionCoords, null), _class_private_field_set(this, _cellPick, null), _class_private_field_set(this, _barSelectionListeners, new ListenerSet()), _class_private_field_set(this, _editorStartListeners, new ListenerSet()), _class_private_field_set(this, _editorCloseListeners, new ListenerSet()), _class_private_field_set(this, _switchToInlineListeners, new ListenerSet()), _class_private_field_set(this, _removeInlineScrollListener, null), _class_private_field_set(this, _reanchorQueued, false), _class_private_field_set(this, _builtLanguageCode, null), _class_private_field_set(this, _dockedPopupHosts, []), _class_private_field_set(this, _suggestionsHost, null), _class_private_field_set(this, _fnHelpHost, null), _class_private_field_set(this, _removeEngineDetachListener, null), _class_private_field_set(this, _describedCells, new WeakMap()), _class_private_field_set(this, _initDone, false), _class_private_field_set(this, _formulasWarningPending, false), _class_private_field_set(this, _rebuildAfterEdit, false), _class_private_field_set(this, _engineDetached, false), _class_private_field_set(this, _barCellStale, false), _class_private_field_set(this, _barResyncDeferred, false), _class_private_field_set(this, _onAfterRenderer, (cellEl, row, col, prop, value, cellProperties)=>{
            if (_class_private_field_get(this, _activeEditor)) {
                const hostEditor1 = _class_private_method_get(this, _hostEditor, hostEditor).call(this);
                if (hostEditor1 && !hostEditor1._hiddenByFormulaBar && hostEditor1.row === row && hostEditor1.col === col) {
                    cellEl.classList.add(_formulaCellEditor.EDITING_CELL_CLASS);
                }
            }
            const isFormulaCell = row >= 0 && col >= 0 && (0, _formulaCellEditor.isFormulaEditor)(cellProperties.editor);
            const hfRow = isFormulaCell ? _class_private_method_get(this, _visualToHfRow, visualToHfRow).call(this, row) : -1;
            const hfCol = isFormulaCell ? _class_private_method_get(this, _visualToHfCol, visualToHfCol).call(this, col) : -1;
            const sheetId = isFormulaCell ? _class_private_method_get(this, _readableSheetId, readableSheetId).call(this) : null;
            if (hfRow < 0 || hfCol < 0 || sheetId === null) {
                // The grid recycles cell elements, so one that showed an error for another cell keeps the
                // mark until something clears it.
                if (cellEl.hasAttribute(CELL_ERROR_ATTRIBUTE)) {
                    _class_private_method_get(this, _markCell, markCell).call(this, cellEl, null);
                    _class_private_method_get(this, _keepValidatorInvalid, keepValidatorInvalid).call(this, cellEl, cellProperties);
                }
                _class_private_method_get(this, _describeCellError, describeCellError).call(this, cellEl);
                return;
            }
            // The Formulas plugin can hold the engine's recalculation (`batchEvaluation`), and the engine refuses
            // value reads until it is recalculated.
            _class_private_field_get(this, _formulasPlugin)?.flushEngineEvaluation();
            const cellValue = _class_private_field_get(this, _engine)?.getCellValue({
                sheet: sheetId,
                row: hfRow,
                col: hfCol
            });
            _class_private_method_get(this, _markCell, markCell).call(this, cellEl, cellValue);
            // The grid writes its ARIA attributes only under `ariaTags`, and so does the plugin.
            if (!this.hot.getSettings().ariaTags) {
                cellEl.removeAttribute('aria-invalid');
            }
            _class_private_method_get(this, _keepValidatorInvalid, keepValidatorInvalid).call(this, cellEl, cellProperties);
            _class_private_method_get(this, _describeCellError, describeCellError).call(this, cellEl);
        }), _class_private_field_set(this, _onAfterSelectionEnd, ()=>{
            _class_private_method_get(this, _rememberNewSelection, rememberNewSelection).call(this);
            if (_class_private_method_get(this, _isEditing, isEditing).call(this)) {
                return;
            }
            _class_private_method_get(this, _emitBarSelection, emitBarSelection).call(this);
        }), _class_private_field_set(this, _onAfterDeselect, ()=>{
            if (_class_private_method_get(this, _isEditing, isEditing).call(this)) {
                return;
            }
            _class_private_method_get(this, _clearBarSelection, clearBarSelection).call(this);
        }), _class_private_field_set(this, _onBeforeColumnSort, ()=>_class_private_field_get(this, _cellPick)?.isHeaderPickActive() ? false : undefined), _class_private_field_set(this, _onAfterInit, ()=>{
            _class_private_field_set(this, _initDone, true);
            if (_class_private_field_get(this, _formulasWarningPending) && !this.enabled) {
                _class_private_method_get(this, _warnFormulasMissing, warnFormulasMissing).call(this);
            }
            _class_private_field_set(this, _formulasWarningPending, false);
        }), _class_private_field_set(this, _onIndexCacheUpdated, ()=>{
            _class_private_field_set(this, _barCellStale, true);
        }), _class_private_field_set(this, _onBeforeViewRender, ()=>{
            if (_class_private_field_get(this, _barCellStale)) {
                _class_private_field_set(this, _barCellStale, false);
                _class_private_method_get(this, _rememberFocusedCell, rememberFocusedCell).call(this);
                _class_private_field_get(this, _resyncBarCell).call(this);
            }
            // A re-read left for the resume (`#barResyncDeferred`) goes ahead once a draw recalculated the held engine:
            // the read needs no recalculation then.
            if (_class_private_field_get(this, _barResyncDeferred) && _class_private_field_get(this, _formulasPlugin)?.isEngineHeld() !== true) {
                _class_private_field_set(this, _barResyncDeferred, false);
                _class_private_field_get(this, _resyncBarCell).call(this);
            }
        }), _class_private_field_set(this, _onAfterResumeExecution, ()=>{
            if (_class_private_field_get(this, _barResyncDeferred)) {
                _class_private_field_set(this, _barResyncDeferred, false);
                _class_private_field_get(this, _resyncBarCell).call(this);
            }
        }), _class_private_field_set(this, _resyncBarCell, ()=>{
            if (_class_private_field_get(this, _builder) === null || _class_private_method_get(this, _isEditing, isEditing).call(this)) {
                return;
            }
            // A read of the cell recalculates a held engine (`formulas.batchEvaluation`), so each write inside a
            // `batch()` would recalculate once more. The bar re-reads when the execution resumes
            // (`#onAfterResumeExecution`). A draw recalculates the held engine first, so a re-read from it is not held.
            // Only this grid's own suspension waits: another grid can hold the engine while this one never resumes.
            if (this.hot.isExecutionSuspended() && _class_private_field_get(this, _formulasPlugin)?.isEngineHeld() === true) {
                _class_private_field_set(this, _barResyncDeferred, true);
                return;
            }
            const current = _class_private_method_get(this, _readActiveCell, readActiveCell).call(this);
            const last = _class_private_field_get(this, _lastBarCell);
            // Nothing the bar shows changed (a re-render re-sending the settings or the same data): an emit
            // would make the package rewrite the address box and drop the text typed there.
            if (current?.row === last?.row && current?.col === last?.col && current?.text === last?.text && current?.isFormula === last?.isFormula) {
                return;
            }
            _class_private_field_set(this, _lastEmittedSelectionCoords, null);
            _class_private_method_get(this, _emitBarSelection, emitBarSelection).call(this);
        }), _class_private_field_set(this, _onAfterChange, (changes)=>{
            if (_class_private_field_get(this, _builder) === null || _class_private_method_get(this, _isEditing, isEditing).call(this)) {
                return;
            }
            const highlight = this.hot.getSelectedRangeActive()?.highlight;
            if (!highlight || highlight.row === null || highlight.col === null || highlight.row < 0 || highlight.col < 0) {
                return;
            }
            const activeProp = this.hot.colToProp(highlight.col);
            const touchesActiveCell = changes === null || changes.some(([row, prop])=>row === highlight.row && prop === activeProp);
            if (touchesActiveCell) {
                _class_private_field_get(this, _resyncBarCell).call(this);
            }
        }), _class_private_field_set(this, _onAfterSetTheme, ()=>{
            // Before the class check: a theme can change `--hfe-reference-border-width` under the same class
            // (a stylesheet swapped in place), and the adapter outlives the builder rebuild below.
            _class_private_field_get(this, _adapter)?.resetBorderWidth();
            if (_class_private_field_get(this, _builder) === null || _class_private_method_get(this, _themeClassName, themeClassName).call(this) === _class_private_field_get(this, _currentThemeClassName)) {
                return;
            }
            _class_private_method_get(this, _rebuildOrDefer, rebuildOrDefer).call(this);
        }), _class_private_field_set(this, _onAfterLanguageChange, (languageCode)=>{
            // `updateSettings({ language })` fires the hook for every payload that carries the key, also for the
            // code already in use, and the phrases of the same code are the ones the builder already has.
            if (_class_private_field_get(this, _builder) !== null && languageCode !== _class_private_field_get(this, _builtLanguageCode)) {
                _class_private_method_get(this, _rebuildOrDefer, rebuildOrDefer).call(this);
            }
        }), _class_private_field_set(this, _rebuildDeferred, ()=>{
            if (!_class_private_field_get(this, _rebuildAfterEdit) || _class_private_field_get(this, _activeEditor) || _class_private_field_get(this, _builder) === null) {
                return;
            }
            _class_private_field_set(this, _rebuildAfterEdit, false);
            _class_private_method_get(this, _rebuildBuilder, rebuildBuilder).call(this);
        }), _class_private_field_set(this, _onEngineDetach, ()=>{
            _class_private_method_get(this, _destroyBuilder, destroyBuilder).call(this);
            _class_private_field_set(this, _engineDetached, true);
            // No builder renders the marks from now on, so the ones on screen would stay until each element
            // is reused for a formula cell again.
            _class_private_method_get(this, _clearCellErrorMarks, clearCellErrorMarks).call(this);
        }), _class_private_field_set(this, _onAfterDataLoad, ()=>{
            // The remembered coordinates point into the data set the load replaced (or another sheet). The
            // load rebuilt the index maps too, and nothing may record the kept selection again until a new
            // selection: not the draw after the load, and not a later sort, move or shift of that selection.
            _class_private_field_set(this, _lastFocusedCoords, null);
            _class_private_field_set(this, _dataReplaced, true);
            // Even under an open edit: the load replaced the data the edit was made against, and the rebuild
            // cancels that edit.
            if (_class_private_field_get(this, _builder) !== null && _class_private_field_get(this, _sheetId) !== _class_private_field_get(this, _builtSheetId)) {
                _class_private_method_get(this, _rebuildBuilder, rebuildBuilder).call(this);
            }
            _class_private_field_get(this, _resyncBarCell).call(this);
        }), _class_private_field_set(this, _onAfterSelection, ()=>{
            // Every selection write, the shift `alter()` makes after its index change included: a draw
            // inside that `alter()` may have recorded the cell before the shift (`#onBeforeViewRender`).
            _class_private_method_get(this, _rememberFocusedCell, rememberFocusedCell).call(this);
            if (_class_private_method_get(this, _isEditing, isEditing).call(this)) {
                _class_private_method_get(this, _followStructuralShift, followStructuralShift).call(this);
                return;
            }
            _class_private_method_get(this, _followEngineReattach, followEngineReattach).call(this);
            _class_private_method_get(this, _followSheetBinding, followSheetBinding).call(this);
            _class_private_method_get(this, _emitBarSelection, emitBarSelection).call(this);
        }), _class_private_field_set(this, _onRowIndexesInserted, (insertedIndexes)=>{
            _class_private_method_get(this, _shiftRememberedCellOnCreate, shiftRememberedCellOnCreate).call(this, 'row', insertedIndexes);
        }), _class_private_field_set(this, _onColumnIndexesInserted, (insertedIndexes)=>{
            _class_private_method_get(this, _shiftRememberedCellOnCreate, shiftRememberedCellOnCreate).call(this, 'col', insertedIndexes);
        }), _class_private_field_set(this, _onRowIndexesRemoved, (removedIndexes)=>{
            _class_private_method_get(this, _shiftRememberedCellOnRemove, shiftRememberedCellOnRemove).call(this, 'row', removedIndexes);
        }), _class_private_field_set(this, _onColumnIndexesRemoved, (removedIndexes)=>{
            _class_private_method_get(this, _shiftRememberedCellOnRemove, shiftRememberedCellOnRemove).call(this, 'col', removedIndexes);
        }), _class_private_field_set(this, _onAfterSelectionFocusSet, ()=>{
            // Tab and Enter move the focus inside a selected range without ending a selection gesture.
            _class_private_method_get(this, _rememberNewSelection, rememberNewSelection).call(this);
            if (_class_private_method_get(this, _isEditing, isEditing).call(this)) {
                return;
            }
            _class_private_method_get(this, _emitBarSelection, emitBarSelection).call(this);
        }), _class_private_field_set(this, _onAfterSizeChange, ()=>{
            if (_class_private_field_get(this, _activeEditor) !== null) {
                _class_private_method_get(this, _hostEditor, hostEditor).call(this)?.refreshDimensions?.(true);
            }
        });
        // A cell configured with `editor: 'formula'` must resolve whether or not the plugin enables, so
        // the alias is registered when the instance is built, not in `enablePlugin()`. Not when the
        // module loads: importing the plugin registry must register plugins only (pinned by the
        // `registerAll*` registry tests).
        (0, _formulaCellEditor.registerFormulaEditor)();
        this.hot.addHookOnce('afterInit', _class_private_field_get(this, _onAfterInit));
    }
}
function flushAfterCommitWrite() {
    _class_private_field_get(this, _formulasPlugin)?.flushEngineEvaluation();
}
function selectLastFocusedFormulaCell() {
    const last = _class_private_field_get(this, _lastFocusedCoords);
    if (last === null) {
        return false;
    }
    const row = this.hot.toVisualRow(last.row);
    const col = this.hot.toVisualColumn(last.col);
    if (row === null || col === null || row >= this.hot.countRows() || col >= this.hot.countCols()) {
        return false;
    }
    if (this.hot.rowIndexMapper.isHidden(last.row) || this.hot.columnIndexMapper.isHidden(last.col) || !_class_private_method_get(this, _isFormulaCell, isFormulaCell).call(this, row, col)) {
        return false;
    }
    this.hot.selectCell(row, col);
    return true;
}
function rememberFocusedCell() {
    const focus = _class_private_method_get(this, _focusedCell, focusedCell).call(this);
    if (_class_private_field_get(this, _dataReplaced) || focus === null) {
        return;
    }
    const row = this.hot.toPhysicalRow(focus.row);
    const col = this.hot.toPhysicalColumn(focus.col);
    if (row !== null && col !== null) {
        _class_private_field_set(this, _lastFocusedCoords, {
            row,
            col
        });
    }
}
function focusedCell() {
    const focus = this.hot.getSelectedRangeActive()?.highlight;
    if (!focus || typeof focus.row !== 'number' || typeof focus.col !== 'number' || focus.row < 0 || focus.col < 0) {
        return null;
    }
    return {
        row: focus.row,
        col: focus.col
    };
}
function rememberNewSelection() {
    if (!GRID_SELECTION_SOURCES.includes(this.hot.selection.getSelectionSource())) {
        _class_private_field_set(this, _dataReplaced, false);
    }
    _class_private_method_get(this, _rememberFocusedCell, rememberFocusedCell).call(this);
}
function shiftRememberedCellOnCreate(axis, insertedIndexes) {
    const last = _class_private_field_get(this, _lastFocusedCoords);
    if (last !== null && insertedIndexes.length > 0 && last[axis] >= insertedIndexes[0]) {
        _class_private_field_set(this, _lastFocusedCoords, {
            ...last,
            [axis]: last[axis] + insertedIndexes.length
        });
    }
}
function shiftRememberedCellOnRemove(axis, physicalIndexes) {
    const last = _class_private_field_get(this, _lastFocusedCoords);
    if (last === null) {
        return;
    }
    if (physicalIndexes.includes(last[axis])) {
        _class_private_field_set(this, _lastFocusedCoords, null);
        return;
    }
    const removedBefore = physicalIndexes.filter((physicalIndex)=>physicalIndex < last[axis]).length;
    _class_private_field_set(this, _lastFocusedCoords, {
        ...last,
        [axis]: last[axis] - removedBefore
    });
}
function selectionCovers(startRow, startCol, endRow, endCol) {
    const selected = this.hot.getSelectedLast();
    if (!selected) {
        return false;
    }
    const [row1, col1, row2, col2] = selected;
    return Math.min(row1, row2) <= Math.min(startRow, endRow) && Math.max(row1, row2) >= Math.max(startRow, endRow) && Math.min(col1, col2) <= Math.min(startCol, endCol) && Math.max(col1, col2) >= Math.max(startCol, endCol);
}
function markCell(cellEl, cellValue) {
    if (_class_private_field_get(this, _builder)) {
        _class_private_field_get(this, _builder).markCell(cellEl, cellValue);
    } else {
        cellEl.removeAttribute(CELL_ERROR_ATTRIBUTE);
    }
}
function keepValidatorInvalid(cellEl, cellProperties) {
    if (cellProperties.valid === false && this.hot.getSettings().ariaTags) {
        (0, _element.setAttribute)(cellEl, [
            (0, _a11y.A11Y_INVALID)()
        ]);
    }
}
function describeCellError(cellEl) {
    const message = cellEl.getAttribute(CELL_ERROR_ATTRIBUTE);
    if (message && this.hot.getSettings().ariaTags) {
        const description = toSpokenErrorMessage(message);
        (0, _element.setAttribute)(cellEl, [
            (0, _a11y.A11Y_DESCRIPTION)(description)
        ]);
        _class_private_field_get(this, _describedCells).set(cellEl, description);
        return;
    }
    const written = _class_private_field_get(this, _describedCells).get(cellEl);
    if (written === undefined) {
        return;
    }
    if (cellEl.getAttribute(CELL_DESCRIPTION_ATTRIBUTE) === written) {
        (0, _element.removeAttribute)(cellEl, CELL_DESCRIPTION_ATTRIBUTE);
    }
    _class_private_field_get(this, _describedCells).delete(cellEl);
}
function warnFormulasMissing() {
    (0, _console.warnOnce)(this.hot, 'formulaBuilder.formulas', 'The FormulaBuilder plugin requires the Formulas' + ' plugin to be enabled with a configured engine.');
}
function readActiveCell() {
    const highlight = this.hot.getSelectedRangeActive()?.highlight;
    if (!highlight || highlight.row === null || highlight.col === null || highlight.row < 0 || highlight.col < 0) {
        return null;
    }
    return {
        row: highlight.row,
        col: highlight.col,
        text: this.getRawCellText(highlight.row, highlight.col),
        isFormula: _class_private_method_get(this, _isFormulaCell, isFormulaCell).call(this, highlight.row, highlight.col)
    };
}
function rebuildOrDefer() {
    if (_class_private_field_get(this, _activeEditor)) {
        _class_private_field_set(this, _rebuildAfterEdit, true);
        return;
    }
    _class_private_method_get(this, _rebuildBuilder, rebuildBuilder).call(this);
}
function followEngineReattach() {
    if (_class_private_field_get(this, _engineDetached) && _class_private_field_get(this, _builder) === null && _class_private_field_get(this, _engine) !== null) {
        // Cleared first: a builder that fails to build is not retried on every selection.
        _class_private_field_set(this, _engineDetached, false);
        // The Formulas plugin built a new engine. Record it, or the next settings update finds the engine
        // changed and runs the full cycle, which cancels an open edit.
        if (_class_private_field_get(this, _appliedConfig) !== null) {
            _class_private_field_set(this, _appliedConfig, {
                ..._class_private_field_get(this, _appliedConfig),
                engine: _class_private_field_get(this, _engine)
            });
        }
        _class_private_method_get(this, _createBuilder, createBuilder).call(this);
        // The bar is new and empty, so the selection is emitted again even for the same cell.
        _class_private_field_set(this, _lastEmittedSelectionCoords, null);
    }
}
function followSheetBinding() {
    if (_class_private_field_get(this, _builder) !== null && !_class_private_method_get(this, _isEditing, isEditing).call(this) && _class_private_field_get(this, _sheetId) !== _class_private_field_get(this, _builtSheetId)) {
        _class_private_method_get(this, _rebuildBuilder, rebuildBuilder).call(this);
    }
}
function followStructuralShift() {
    const highlight = this.hot.getSelectedRangeActive()?.highlight;
    if (_class_private_field_get(this, _barSelected) === null || this.hot.selection.getSelectionSource() !== 'shift' || !highlight || highlight.row === null || highlight.col === null) {
        return;
    }
    _class_private_field_set(this, _barSelected, {
        row: highlight.row,
        col: highlight.col
    });
}
function clearBarSelection() {
    if (_class_private_field_get(this, _lastEmittedSelectionCoords) === null && _class_private_field_get(this, _barSelected) === null) {
        return;
    }
    _class_private_field_set(this, _lastEmittedSelectionCoords, null);
    _class_private_field_set(this, _lastBarCell, null);
    _class_private_field_set(this, _barSelected, null);
    _class_private_field_get(this, _barSelectionListeners).emit(null);
}
function emitBarSelection() {
    const range = this.hot.getSelectedRangeActive();
    const { from, to, highlight } = range ?? {};
    if (!range || from?.row === null || from?.col === null || to?.row === null || to?.col === null || highlight?.row === null || highlight?.col === null) {
        _class_private_method_get(this, _clearBarSelection, clearBarSelection).call(this);
        return;
    }
    // A row or column header selection starts the range on the header (-1); the bar reports cells.
    const anchorRow = Math.max(from.row, 0);
    const anchorCol = Math.max(from.col, 0);
    const focusRow = Math.max(to.row, 0);
    const focusCol = Math.max(to.col, 0);
    const activeRow = highlight.row;
    const activeCol = highlight.col;
    const formulaCell = _class_private_method_get(this, _isFormulaCell, isFormulaCell).call(this, activeRow, activeCol);
    const last = _class_private_field_get(this, _lastEmittedSelectionCoords);
    if (last && last.anchorRow === anchorRow && last.anchorCol === anchorCol && last.focusRow === focusRow && last.focusCol === focusCol && last.activeRow === activeRow && last.activeCol === activeCol) {
        return;
    }
    _class_private_field_set(this, _lastEmittedSelectionCoords, {
        anchorRow,
        anchorCol,
        focusRow,
        focusCol,
        activeRow,
        activeCol
    });
    _class_private_field_set(this, _lastBarCell, _class_private_method_get(this, _readActiveCell, readActiveCell).call(this));
    _class_private_field_set(this, _barSelected, formulaCell ? {
        row: activeRow,
        col: activeCol
    } : null);
    const barSelectedRange = formulaCell ? {
        startRow: Math.min(anchorRow, focusRow),
        startCol: Math.min(anchorCol, focusCol),
        endRow: Math.max(anchorRow, focusRow),
        endCol: Math.max(anchorCol, focusCol)
    } : null;
    _class_private_field_get(this, _barSelectionListeners).emit(_class_private_field_get(this, _barSelected) && barSelectedRange ? {
        active: _class_private_field_get(this, _barSelected),
        range: barSelectedRange
    } : null);
}
function moveSelectionAfterCommit(direction) {
    const KeyboardEventClass = this.hot.rootWindow.KeyboardEvent;
    if (direction === 'up' || direction === 'down') {
        const event = new KeyboardEventClass('keydown', {
            key: 'Enter',
            shiftKey: direction === 'up'
        });
        this.hot._getEditorManager().moveSelectionAfterEnter(event);
        return;
    }
    // The package commits `right` on Tab and `left` on Shift+Tab in either layout direction. The
    // grid's own editors forward Tab to the grid context, which runs the move (applying `tabMoves`)
    // between the two halves of its Tab-navigation pair; that pair drops the selection when Tab has
    // nowhere to go, so the next Tab leaves the grid. Running only the move kept the selection.
    const keys = direction === 'left' ? [
        'Shift',
        'Tab'
    ] : [
        'Tab'
    ];
    const event = new KeyboardEventClass('keydown', {
        key: 'Tab',
        shiftKey: direction === 'left'
    });
    const shortcuts = this.hot.getShortcutManager().getContext(_constants1.GRID_SCOPE)?.getShortcuts(keys) ?? [];
    for(let index = 0; index < shortcuts.length; index++){
        const { runOnlyIf, callback } = shortcuts[index];
        if (runOnlyIf?.(event) === true && callback(event, keys) === false) {
            break;
        }
    }
}
function markEditorInputAsGridInput(mount) {
    [
        mount,
        _class_private_field_get(this, _formulaBarHost)
    ].forEach((root)=>{
        root?.querySelectorAll(EDITOR_INPUT_SELECTOR).forEach((input)=>{
            input.setAttribute('data-hot-input', '');
        });
    });
}
function firstVisible(axis, frozen, fullyVisible, rendered) {
    if (frozen && frozen > 0) {
        const indexMapper = axis === 'row' ? this.hot.rowIndexMapper : this.hot.columnIndexMapper;
        return indexMapper.getNearestNotHiddenIndex(0, 1) ?? 0;
    }
    return fullyVisible !== null && fullyVisible >= 0 ? fullyVisible : Math.max(rendered ?? 0, 0);
}
function columnHeaderSpan(coords) {
    const nestedHeaders = this.hot.getPlugin('nestedHeaders');
    const node = nestedHeaders?.enabled ? nestedHeaders._getHeaderTreeNodeDataByCoords(coords) : null;
    if (!node || typeof node.columnIndex !== 'number' || typeof node.origColspan !== 'number') {
        return {
            start: coords.col,
            end: coords.col
        };
    }
    return {
        start: node.columnIndex,
        end: node.columnIndex + node.origColspan - 1
    };
}
function hostEditor() {
    return this.hot.getActiveEditor();
}
function get_formulasPlugin() {
    _class_private_field_set(this, _formulas, _class_private_field_get(this, _formulas) ?? this.hot.getPlugin('formulas') ?? null);
    return _class_private_field_get(this, _formulas);
}
function get_engine() {
    return _class_private_field_get(this, _formulasPlugin)?.engine ?? null;
}
function get_sheetId() {
    return _class_private_field_get(this, _formulasPlugin)?.sheetId ?? 0;
}
function readableSheetId() {
    const sheetId = _class_private_field_get(this, _formulasPlugin)?.sheetId ?? null;
    if (sheetId === null || _class_private_field_get(this, _engine)?.getSheetName(sheetId) === undefined) {
        return null;
    }
    return sheetId;
}
function visualToHfRow(visualRow) {
    return _class_private_field_get(this, _formulasPlugin)?.rowAxisSyncer?.getHfIndexFromVisualIndex(visualRow) ?? -1;
}
function visualToHfCol(visualCol) {
    return _class_private_field_get(this, _formulasPlugin)?.columnAxisSyncer?.getHfIndexFromVisualIndex(visualCol) ?? -1;
}
function hfToVisualRow(hfRow) {
    return _class_private_field_get(this, _formulasPlugin)?.rowAxisSyncer?.getVisualIndexFromHfIndex(hfRow) ?? -1;
}
function hfToVisualCol(hfCol) {
    return _class_private_field_get(this, _formulasPlugin)?.columnAxisSyncer?.getVisualIndexFromHfIndex(hfCol) ?? -1;
}
function readCellText(hfRow, hfCol) {
    const engine = _class_private_field_get(this, _engine);
    const sheetId = _class_private_method_get(this, _readableSheetId, readableSheetId).call(this);
    if (!engine || !_class_private_field_get(this, _core) || sheetId === null || hfRow < 0 || hfCol < 0) {
        return '';
    }
    _class_private_field_get(this, _formulasPlugin)?.flushEngineEvaluation();
    return _class_private_field_get(this, _core).readCellText(engine, {
        sheet: sheetId,
        row: hfRow,
        col: hfCol
    });
}
function themeClassName() {
    return this.hot.themeManager?.getClassName() ?? this.hot.getCurrentThemeName() ?? undefined;
}
function isFormulaCell(row, col) {
    if (row < 0 || col < 0) {
        return false;
    }
    return (0, _formulaCellEditor.isFormulaEditor)(this.hot.getCellMetaTransient(row, col).editor);
}
function isEditing() {
    return _class_private_field_get(this, _activeEditor) !== null;
}
function readConfig() {
    const settings = this.hot.getSettings()[PLUGIN_KEY];
    const object = typeof settings === 'object' && settings !== null ? settings : {};
    const { showFormulaBar, direction, popups } = object;
    if (showFormulaBar !== undefined && typeof showFormulaBar !== 'boolean') {
        (0, _console.warnOnce)(this.hot, 'formulaBuilder.showFormulaBar', 'The `showFormulaBar` option of the' + ' FormulaBuilder plugin takes a boolean. The formula bar is not shown.');
    }
    let validDirection;
    if (direction === 'ltr' || direction === 'rtl') {
        validDirection = direction;
    } else if (direction !== undefined) {
        (0, _console.warnOnce)(this.hot, 'formulaBuilder.direction', 'The `direction` option of the FormulaBuilder plugin' + ' takes `\'ltr\'` or `\'rtl\'`. The grid\'s layout direction is used instead.');
    }
    return {
        core: object.builder,
        showFormulaBar: showFormulaBar === true,
        direction: validDirection,
        popups: (0, _object.isObject)(popups) ? copySettingValue(popups) : undefined,
        engine: _class_private_field_get(this, _engine)
    };
}
function isConfigUnchanged() {
    const applied = _class_private_field_get(this, _appliedConfig);
    if (applied === null || !_class_private_field_get(this, _formulasPlugin)?.enabled) {
        return false;
    }
    const current = _class_private_method_get(this, _readConfig, readConfig).call(this);
    return applied.core === current.core && applied.engine === current.engine && _class_private_field_get(this, _builtSheetId) === _class_private_field_get(this, _sheetId) && applied.showFormulaBar === current.showFormulaBar && applied.direction === current.direction && isSameSettingValue(applied.popups, current.popups);
}
function dockedPopupHostsStillValid() {
    return _class_private_field_get(this, _dockedPopupHosts).every(({ element, selector })=>element.isConnected && (selector === undefined || _class_private_method_get(this, _findContainerBySelector, findContainerBySelector).call(this, selector) === element));
}
function recordDockedPopupHosts(popups) {
    _class_private_field_set(this, _dockedPopupHosts, []);
    [
        'suggestions',
        'fnHelp'
    ].forEach((popupName)=>{
        const container = popups?.[popupName]?.container;
        const element = typeof container === 'string' ? _class_private_method_get(this, _findContainerBySelector, findContainerBySelector).call(this, container) : container;
        if (element) {
            _class_private_field_get(this, _dockedPopupHosts).push({
                element,
                selector: typeof container === 'string' ? container : undefined
            });
        }
    });
}
function setUpPlugin() {
    const config = _class_private_method_get(this, _readConfig, readConfig).call(this);
    const missingMembers = findMissingCoreMembers(config.core);
    // `BasePlugin` calls `enablePlugin()` again on every settings update while the plugin stays
    // disabled, and the React and Angular wrappers update on every render, so each warning is shown
    // once per grid.
    if (missingMembers.length > 0) {
        (0, _console.warnOnce)(this.hot, 'formulaBuilder.builder', 'The `builder` key of the FormulaBuilder settings must' + ' be the `hyperformula-ui` module namespace (`import * as FormulaBuilderModule from' + ` 'hyperformula-ui'\`). It is missing ${missingMembers.map((name)=>`\`${name}\``).join(', ')}.` + ' The plugin stays disabled.');
        return false;
    }
    _class_private_field_set(this, _formulasWarningPending, false);
    if (!_class_private_field_get(this, _formulasPlugin)?.enabled || !_class_private_field_get(this, _engine)) {
        // During the init the Formulas plugin may still be enabled later, from settings a plugin applies
        // in `beforeInit` (SheetsBar's per-sheet `formulas`), so the warning waits for `afterInit`.
        if (_class_private_field_get(this, _initDone)) {
            _class_private_method_get(this, _warnFormulasMissing, warnFormulasMissing).call(this);
        } else {
            _class_private_field_set(this, _formulasWarningPending, true);
        }
        return false;
    }
    const core = config.core;
    _class_private_field_set(this, _core, core);
    _class_private_field_set(this, _appliedConfig, config);
    _class_private_field_set(this, _removeEngineDetachListener, _class_private_field_get(this, _formulasPlugin)?.addEngineDetachListener(_class_private_field_get(this, _onEngineDetach)) ?? null);
    _class_private_field_set(this, _adapter, _class_private_method_get(this, _createAdapter, createAdapter).call(this, core));
    (0, _handsontableAdapter.setFormulaBuilderAdapter)(this, _class_private_field_get(this, _adapter));
    if (config.showFormulaBar && (0, _rootInstance.isRootInstance)(this.hot)) {
        const barHost = this.hot.rootDocument.createElement('div');
        barHost.className = FORMULA_BAR_CLASS;
        this.hot.getLayoutManager().register(FORMULA_BAR_SLOT_KEY, barHost, {
            side: 'top',
            weight: FORMULA_BAR_SLOT_WEIGHT
        });
        _class_private_field_set(this, _formulaBarHost, barHost);
    }
    _class_private_method_get(this, _createBuilder, createBuilder).call(this);
    _class_private_field_set(this, _cellPick, new _cellPickController.CellPickController({
        core,
        getAdapter: ()=>_class_private_field_get(this, _adapter),
        getActiveEditor: ()=>_class_private_field_get(this, _activeEditor),
        getBarSelected: ()=>_class_private_field_get(this, _barSelected),
        toHfCoords: (coords)=>({
                row: _class_private_method_get(this, _visualToHfRow, visualToHfRow).call(this, coords.row),
                col: _class_private_method_get(this, _visualToHfCol, visualToHfCol).call(this, coords.col)
            }),
        emitSwitchToInline: ()=>_class_private_field_get(this, _switchToInlineListeners).emit(),
        getHostActiveEditor: ()=>this.hot.getActiveEditor(),
        // After the `click` that follows a release outside the grid: the focus scope manager's click
        // handler unlistens the grid there, so a synchronous `listen()` would be undone.
        relisten: ()=>this.hot._registerTimeout(()=>_class_private_method_get(this, _relistenAfterBarExit, relistenAfterBarExit).call(this), 0),
        // Deferred for the same `click`; the grid listened from its own cell `mousedown` handler.
        unlisten: ()=>this.hot._registerTimeout(()=>_class_private_method_get(this, _unlistenUnderBarEdit, unlistenUnderBarEdit).call(this), 0),
        isBarHostedEdit: ()=>_class_private_method_get(this, _isBarHostedEdit, isBarHostedEdit).call(this),
        getScrollHolder: ()=>_class_private_field_get(this, _adapter)?.getScrollHolder() ?? null,
        getRootDocument: ()=>this.hot.rootDocument,
        getColumnHeaderSpan: (coords)=>_class_private_method_get(this, _columnHeaderSpan, columnHeaderSpan).call(this, coords),
        firstVisibleRow: ()=>_class_private_method_get(this, _firstVisible, firstVisible).call(this, 'row', this.hot.view.countFixedRowsTop(), this.hot.getFirstFullyVisibleRow(), this.hot.getFirstRenderedVisibleRow()),
        firstVisibleCol: ()=>_class_private_method_get(this, _firstVisible, firstVisible).call(this, 'col', this.hot.view.countFixedColumnsStart(), this.hot.getFirstFullyVisibleColumn(), this.hot.getFirstRenderedVisibleColumn()),
        deferTask: (callback)=>this.hot._registerTimeout(callback, 0)
    }));
    this.addHook('afterRenderer', _class_private_field_get(this, _onAfterRenderer));
    this.addHook('afterChange', _class_private_field_get(this, _onAfterChange));
    // Order 2: the Formulas plugin pushes the new value into the engine from its own
    // `afterSetSourceDataAtCell` listener, which moves to the end of the list when it re-enables.
    this.addHook('afterSetSourceDataAtCell', _class_private_field_get(this, _resyncBarCell), 2);
    this.addHook('beforeViewRender', _class_private_field_get(this, _onBeforeViewRender));
    this.addHook('afterResumeExecution', _class_private_field_get(this, _onAfterResumeExecution));
    this.hot.rowIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdated));
    this.hot.columnIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdated));
    this.hot.rowIndexMapper.addLocalHook('indexesInserted', _class_private_field_get(this, _onRowIndexesInserted));
    this.hot.columnIndexMapper.addLocalHook('indexesInserted', _class_private_field_get(this, _onColumnIndexesInserted));
    this.hot.rowIndexMapper.addLocalHook('indexesRemoved', _class_private_field_get(this, _onRowIndexesRemoved));
    this.hot.columnIndexMapper.addLocalHook('indexesRemoved', _class_private_field_get(this, _onColumnIndexesRemoved));
    // Order 2: the Formulas plugin loads a settings-update's data into the engine from its own
    // `afterUpdateSettings` listener (order 1), after `afterUpdateData` already fired.
    this.addHook('afterUpdateSettings', _class_private_field_get(this, _resyncBarCell), 2);
    this.addHook('afterSelectionEnd', _class_private_field_get(this, _onAfterSelectionEnd));
    this.addHook('afterDeselect', _class_private_field_get(this, _onAfterDeselect));
    this.addHook('afterSetTheme', _class_private_field_get(this, _onAfterSetTheme));
    this.addHook('afterLanguageChange', _class_private_field_get(this, _onAfterLanguageChange));
    this.addHook('afterLoadData', _class_private_field_get(this, _onAfterDataLoad));
    this.addHook('afterUpdateData', _class_private_field_get(this, _onAfterDataLoad));
    this.addHook('afterSelection', _class_private_field_get(this, _onAfterSelection));
    this.addHook('afterSelectionFocusSet', _class_private_field_get(this, _onAfterSelectionFocusSet));
    this.addHook('beforeOnCellMouseDown', _class_private_field_get(this, _cellPick).onBeforeMouseDown, CELL_MOUSE_HOOK_ORDER);
    this.addHook('beforeOnCellMouseOver', _class_private_field_get(this, _cellPick).onBeforeMouseOver, CELL_MOUSE_HOOK_ORDER);
    this.addHook('beforeOnCellMouseOverOutside', _class_private_field_get(this, _cellPick).onBeforeMouseOver, CELL_MOUSE_HOOK_ORDER);
    this.addHook('beforeColumnSort', _class_private_field_get(this, _onBeforeColumnSort));
    this.addHook('afterColumnResize', _class_private_field_get(this, _onAfterSizeChange));
    this.addHook('afterRowResize', _class_private_field_get(this, _onAfterSizeChange));
    return true;
}
function createAdapter(core) {
    return new _handsontableAdapter.HandsontableAdapter({
        hot: this.hot,
        // The root wrapper already carries the theme class (core puts it there). The root element
        // must not: under the wrapper it matches the theme's own token block, which wins over the
        // `colorScheme` and `density` overrides the theme engine scopes to the wrapper, and keeps
        // the old theme's tokens after a theme change. A nested grid has no wrapper.
        overlayHost: this.hot.rootWrapperElement ?? this.hot.rootElement,
        sheetName: '',
        core,
        indexMapping: {
            visualToHfRow: (row)=>_class_private_method_get(this, _visualToHfRow, visualToHfRow).call(this, row),
            visualToHfCol: (col)=>_class_private_method_get(this, _visualToHfCol, visualToHfCol).call(this, col),
            hfToVisualRow: (row)=>_class_private_method_get(this, _hfToVisualRow, hfToVisualRow).call(this, row),
            hfToVisualCol: (col)=>_class_private_method_get(this, _hfToVisualCol, hfToVisualCol).call(this, col)
        },
        getSheetDimensions: ()=>{
            const sheetId = _class_private_method_get(this, _readableSheetId, readableSheetId).call(this);
            const dimensions = sheetId === null ? null : _class_private_field_get(this, _engine)?.getSheetDimensions(sheetId);
            return dimensions ? {
                rows: dimensions.height,
                cols: dimensions.width
            } : null;
        },
        readCellText: (hfRow, hfCol)=>_class_private_method_get(this, _readCellText, readCellText).call(this, hfRow, hfCol)
    }, this);
}
function createBuilder() {
    const core = _class_private_field_get(this, _core);
    const config = _class_private_field_get(this, _appliedConfig);
    if (!core || !config || !_class_private_field_get(this, _adapter) || !_class_private_field_get(this, _engine)) {
        return;
    }
    const themeClassName1 = _class_private_method_get(this, _themeClassName, themeClassName).call(this);
    const popups = _class_private_method_get(this, _resolvePopupContainers, resolvePopupContainers).call(this, config.popups);
    const shadowRoot = _class_private_method_get(this, _gridShadowRoot, gridShadowRoot).call(this);
    _class_private_method_get(this, _recordDockedPopupHosts, recordDockedPopupHosts).call(this, popups);
    _class_private_field_set(this, _currentThemeClassName, themeClassName1);
    _class_private_field_set(this, _builtLanguageCode, this.hot.getSettings().language ?? null);
    _class_private_field_set(this, _builtSheetId, _class_private_field_get(this, _sheetId));
    try {
        _class_private_field_set(this, _builder, new core.FormulaBuilder({
            rootEl: this.hot.rootElement,
            // The grid may live in an iframe: selectors resolve there and the styles go there.
            rootDocument: this.hot.rootDocument,
            // In a shadow root the popups and the live region stay in it, so the editor's ARIA
            // references resolve and the styles reach them.
            ...shadowRoot !== null && {
                portalParent: shadowRoot
            },
            ...themeClassName1 !== undefined && {
                className: themeClassName1
            },
            adapter: _class_private_field_get(this, _adapter),
            // The Formulas plugin types its engine structurally; it is the HyperFormula instance.
            hyperformula: _class_private_field_get(this, _engine),
            sheetId: _class_private_field_get(this, _builtSheetId),
            ...popups !== undefined && {
                popups
            },
            direction: config.direction ?? (this.hot.isRtl() ? 'rtl' : 'ltr'),
            ..._class_private_field_get(this, _formulaBarHost) !== null && {
                formulaBarContainer: _class_private_field_get(this, _formulaBarHost)
            },
            phrases: _class_private_method_get(this, _phrases, phrases).call(this)
        }));
    } catch (error) {
        // A rebuild runs from a hook (`afterSetTheme`, `afterLoadData`), where a throw would escape into
        // the application's call. The `formula` editor opens a plain textarea while there is no builder.
        (0, _console.warnOnce)(this.hot, 'formulaBuilder.create', 'The FormulaBuilder plugin could not create the formula' + ' editor, so formula cells open a plain text editor.', error);
        _class_private_field_set(this, _builder, null);
        return;
    }
    _class_private_method_get(this, _reattachPopupHosts, reattachPopupHosts).call(this);
}
function phrases() {
    const phrase = (key, args)=>this.hot.getTranslatedPhrase(key, args);
    return {
        formulaEditor: phrase(_constants.FORMULA_BUILDER_EDITOR),
        formulaInput: phrase(_constants.FORMULA_BUILDER_INPUT),
        cellAddress: phrase(_constants.FORMULA_BUILDER_CELL_ADDRESS),
        formulaSuggestions: phrase(_constants.FORMULA_BUILDER_SUGGESTIONS),
        acceptSuggestionHint: phrase(_constants.FORMULA_BUILDER_ACCEPT_HINT),
        navigateSuggestionsHint: phrase(_constants.FORMULA_BUILDER_NAVIGATE_HINT),
        functionHelp: phrase(_constants.FORMULA_BUILDER_FUNCTION_HELP),
        functionHelpFor: (name)=>phrase(_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR, {
                name
            }),
        functionExample: phrase(_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE),
        functionDescription: phrase(_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION),
        optionalArgument: phrase(_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT),
        repeatableArgument: phrase(_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT),
        learnMore: phrase(_constants.FORMULA_BUILDER_LEARN_MORE),
        close: phrase(_constants.FORMULA_BUILDER_CLOSE),
        invalidCellAddress: (text)=>phrase(_constants.FORMULA_BUILDER_INVALID_ADDRESS, {
                text
            }),
        cellUnavailable: (text)=>phrase(_constants.FORMULA_BUILDER_CELL_UNAVAILABLE, {
                text
            }),
        cellError: (cell, message)=>phrase(_constants.FORMULA_BUILDER_CELL_ERROR, {
                cell,
                message: toSpokenErrorMessage(message)
            }),
        // One key per form: the dictionary cannot pick a plural form and fill in a variable at once.
        dependentCellErrors: (count)=>phrase(count === 1 ? _constants.FORMULA_BUILDER_DEPENDENT_ERROR : _constants.FORMULA_BUILDER_DEPENDENT_ERRORS, {
                count
            })
    };
}
function gridShadowRoot() {
    const rootNode = this.hot.rootElement.getRootNode();
    return (0, _element.isShadowRoot)(rootNode) ? rootNode : null;
}
function resolvePopupContainers(popups) {
    if (popups === undefined) {
        return undefined;
    }
    const resolved = copySettingValue(popups);
    [
        'suggestions',
        'fnHelp'
    ].forEach((popupName)=>{
        const popup = resolved[popupName];
        // `null` (a framework that clears an option rather than omitting it) means "not configured",
        // the same as an omitted key. The package reads the entry's members and would throw.
        if (popup === null || popup === undefined) {
            delete resolved[popupName];
            return;
        }
        if (!_class_private_method_get(this, _isContainerAvailable, isContainerAvailable).call(this, popup.container)) {
            (0, _console.warnOnce)(this.hot, `formulaBuilder.popups.${popupName}.container`, `The \`popups.${popupName}` + '.container` option of the FormulaBuilder plugin names no element in the grid\'s document or' + ' shadow root, so the popup floats next to the editor instead.');
            delete popup.container;
        }
    });
    return resolved;
}
function isContainerAvailable(container) {
    if (container === undefined) {
        return true;
    }
    if (typeof container !== 'string') {
        // An element counts while it is in a document: a framework can unmount the one passed in
        // the settings, and a popup mounted into it would never show. `null` (a framework ref read
        // before mount, though the type does not allow it) is a missing element too.
        return container !== null && container.isConnected;
    }
    return _class_private_method_get(this, _findContainerBySelector, findContainerBySelector).call(this, container) !== null;
}
function findContainerBySelector(selector) {
    try {
        return _class_private_method_get(this, _gridShadowRoot, gridShadowRoot).call(this)?.querySelector(selector) ?? this.hot.rootDocument.querySelector(selector);
    } catch  {
        // An invalid selector.
        return null;
    }
}
function isPopupHostUsable(methodName, container) {
    // `undefined` means "float" for the option, but the method needs a host.
    if (container !== undefined && _class_private_method_get(this, _isContainerAvailable, isContainerAvailable).call(this, container)) {
        return true;
    }
    (0, _console.warnOnce)(this.hot, `formulaBuilder.${methodName}.missing`, `The host passed to \`${methodName}()\` names` + ' no element in the grid\'s document or shadow root yet, so the popup stays where it is until a' + ' rebuild of the formula builder finds it.');
    return false;
}
function reattachPopupHosts() {
    const builder = _class_private_field_get(this, _builder);
    if (builder === null) {
        return;
    }
    const reattach = (name, host, attach)=>{
        if (host === null) {
            return;
        }
        if (!_class_private_method_get(this, _isContainerAvailable, isContainerAvailable).call(this, host)) {
            (0, _console.warnOnce)(this.hot, `formulaBuilder.${name}`, `The host passed to \`${name}()\` names no element in` + ' the document anymore, so the popup floats next to the editor instead.');
            return;
        }
        attach(host);
    };
    reattach('attachSuggestionsHost', _class_private_field_get(this, _suggestionsHost), (host)=>builder.attachSuggestionsHost(host));
    reattach('attachFnHelpHost', _class_private_field_get(this, _fnHelpHost), (host)=>builder.attachFnHelpHost(host));
}
function rebuildBuilder() {
    const addressBox = _class_private_method_get(this, _captureFocusedAddressBox, captureFocusedAddressBox).call(this);
    _class_private_method_get(this, _destroyBuilder, destroyBuilder).call(this);
    _class_private_method_get(this, _createBuilder, createBuilder).call(this);
    _class_private_method_get(this, _restoreAddressBox, restoreAddressBox).call(this, addressBox);
    // Any rebuild takes the current theme, language and sheet, so one held back for an edit is
    // done too. Cleared after the build, not before: the destroy above cancels an open edit, and
    // that edit's close asks for a rebuild when it finds the sheet id still differs from the one
    // the old builder was built for. This rebuild is that rebuild.
    _class_private_field_set(this, _rebuildAfterEdit, false);
}
function captureFocusedAddressBox() {
    const input = _class_private_field_get(this, _formulaBarHost)?.querySelector(ADDRESS_INPUT_SELECTOR);
    if (!input || (0, _element.getDeepActiveElement)(this.hot.rootDocument) !== input) {
        return null;
    }
    return {
        value: input.value,
        start: input.selectionStart,
        end: input.selectionEnd
    };
}
function restoreAddressBox(state) {
    const input = state && _class_private_field_get(this, _formulaBarHost)?.querySelector(ADDRESS_INPUT_SELECTOR);
    if (!state || !input) {
        return;
    }
    input.value = state.value;
    input.focus();
    input.setSelectionRange(state.start ?? state.value.length, state.end ?? state.value.length);
}
function destroyBuilder() {
    _class_private_method_get(this, _cancelOpenEdit, cancelOpenEdit).call(this);
    _class_private_field_get(this, _builder)?.destroy();
    _class_private_field_set(this, _builder, null);
}
function cancelOpenEdit() {
    if (_class_private_field_get(this, _activeEditor)) {
        // Only a bar-hosted edit took the keyboard from the grid, so only it gives it back: an in-cell
        // edit leaves it where it is, which may be another grid.
        const wasBarHosted = _class_private_method_get(this, _isBarHostedEdit, isBarHostedEdit).call(this);
        // Destroying the builder under an open session would leave Handsontable's editor in the
        // EDITING state over a torn-down mount, and its eventual close would commit the stale
        // original.
        _class_private_method_get(this, _hostEditor, hostEditor).call(this)?.finishEditing?.(true);
        if (wasBarHosted) {
            _class_private_method_get(this, _relistenAfterBarExit, relistenAfterBarExit).call(this);
        }
    }
}
function relistenAfterBarExit() {
    if (!this.hot.isDestroyed) {
        this.hot.listen();
    }
}
function relistenAfterSavedBarEdit(wasBarHosted, dataSaved, movedAway = false) {
    if (!wasBarHosted || this.hot.isDestroyed) {
        return;
    }
    if (dataSaved === false) {
        this.setInlineEditorVisible(false);
        _class_private_method_get(this, _unlistenUnderBarEdit, unlistenUnderBarEdit).call(this);
    } else if (!movedAway) {
        _class_private_method_get(this, _relistenAfterBarExit, relistenAfterBarExit).call(this);
    }
}
function watchMoveAway(enabled) {
    var _this, _this1, _ref;
    (_this = _class_private_field_get(_ref = _this1 = this, _stopMoveAwayWatch)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    if (!enabled) {
        return ()=>false;
    }
    const doc = this.hot.rootDocument;
    let movedAway = false;
    const onEvent = (event)=>{
        const path = event.composedPath();
        const roots = [
            this.hot.rootWrapperElement,
            this.hot.rootPortalElement,
            _class_private_field_get(this, _formulaBarHost)
        ];
        if (!roots.some((root)=>root !== null && path.includes(root))) {
            movedAway = true;
        }
    };
    const stop = ()=>{
        MOVE_AWAY_EVENTS.forEach((type)=>doc.removeEventListener(type, onEvent, true));
        if (_class_private_field_get(this, _stopMoveAwayWatch) === stop) {
            _class_private_field_set(this, _stopMoveAwayWatch, null);
        }
    };
    MOVE_AWAY_EVENTS.forEach((type)=>doc.addEventListener(type, onEvent, true));
    _class_private_field_set(this, _stopMoveAwayWatch, stop);
    return ()=>{
        stop();
        return movedAway;
    };
}
function isBarHostedEdit() {
    return _class_private_field_get(this, _activeEditor) !== null && _class_private_method_get(this, _hostEditor, hostEditor).call(this)?._hiddenByFormulaBar === true;
}
function unlistenUnderBarEdit() {
    if (!this.hot.isDestroyed && _class_private_method_get(this, _isBarHostedEdit, isBarHostedEdit).call(this)) {
        this.hot.unlisten();
    }
}
function teardownPluginState() {
    var _this, _this1, _ref, _this2, _this3, _ref1, _this4, _this5, _ref2;
    (_this = _class_private_field_get(_ref = _this1 = this, _stopMoveAwayWatch)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    this.hot.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdated));
    this.hot.columnIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onIndexCacheUpdated));
    this.hot.rowIndexMapper.removeLocalHook('indexesInserted', _class_private_field_get(this, _onRowIndexesInserted));
    this.hot.columnIndexMapper.removeLocalHook('indexesInserted', _class_private_field_get(this, _onColumnIndexesInserted));
    this.hot.rowIndexMapper.removeLocalHook('indexesRemoved', _class_private_field_get(this, _onRowIndexesRemoved));
    this.hot.columnIndexMapper.removeLocalHook('indexesRemoved', _class_private_field_get(this, _onColumnIndexesRemoved));
    _class_private_field_set(this, _barCellStale, false);
    _class_private_field_set(this, _barResyncDeferred, false);
    _class_private_method_get(this, _clearCellErrorMarks, clearCellErrorMarks).call(this);
    (_this2 = _class_private_field_get(_ref1 = _this3 = this, _removeEngineDetachListener)) === null || _this2 === void 0 ? void 0 : _this2.call(_this3);
    _class_private_field_set(this, _removeEngineDetachListener, null);
    _class_private_method_get(this, _destroyBuilder, destroyBuilder).call(this);
    _class_private_field_set(this, _engineDetached, false);
    // After the destroy, not before: the edit cancel inside it runs `handleInlineEditClose()`, which can
    // ask for a deferred rebuild again (same order as `#rebuildBuilder()`).
    _class_private_field_set(this, _rebuildAfterEdit, false);
    (_this4 = _class_private_field_get(_ref2 = _this5 = this, _removeInlineScrollListener)) === null || _this4 === void 0 ? void 0 : _this4.call(_this5);
    _class_private_field_set(this, _removeInlineScrollListener, null);
    if (_class_private_field_get(this, _formulaBarHost)) {
        this.hot.getLayoutManager().unregister(FORMULA_BAR_SLOT_KEY, 'top');
        _class_private_field_set(this, _formulaBarHost, null);
    }
    _class_private_field_get(this, _adapter)?.destroy();
    _class_private_field_set(this, _adapter, null);
    (0, _handsontableAdapter.setFormulaBuilderAdapter)(this, null);
    _class_private_field_set(this, _core, null);
    _class_private_field_set(this, _appliedConfig, null);
    _class_private_field_set(this, _builtSheetId, null);
    _class_private_field_set(this, _activeEditor, null);
    _class_private_field_get(this, _cellPick)?.reset();
    _class_private_field_set(this, _cellPick, null);
    _class_private_field_set(this, _barSelected, null);
    _class_private_field_set(this, _lastEmittedSelectionCoords, null);
    _class_private_field_set(this, _lastBarCell, null);
    _class_private_field_set(this, _lastFocusedCoords, null);
    _class_private_field_set(this, _dataReplaced, false);
}
function clearCellErrorMarks() {
    this.hot.rootElement?.querySelectorAll(`td[${CELL_ERROR_ATTRIBUTE}]`).forEach((cellEl)=>{
        cellEl.removeAttribute(CELL_ERROR_ATTRIBUTE);
        _class_private_method_get(this, _describeCellError, describeCellError).call(this, cellEl);
    });
}
function bindInlineScrollReanchor() {
    var _this, _this1, _ref;
    (_this = _class_private_field_get(_ref = _this1 = this, _removeInlineScrollListener)) === null || _this === void 0 ? void 0 : _this.call(_this1);
    _class_private_field_set(this, _removeInlineScrollListener, null);
    const holder = _class_private_field_get(this, _adapter)?.getScrollHolder();
    if (!holder) {
        return;
    }
    const onScroll = ()=>{
        if (_class_private_field_get(this, _reanchorQueued)) {
            return;
        }
        _class_private_field_set(this, _reanchorQueued, true);
        this.hot.rootWindow.requestAnimationFrame(()=>{
            _class_private_field_set(this, _reanchorQueued, false);
            if (_class_private_field_get(this, _activeEditor) !== null && !this.hot.isDestroyed) {
                _class_private_method_get(this, _hostEditor, hostEditor).call(this)?.refreshDimensions?.(true);
            }
        });
    };
    holder.addEventListener('scroll', onScroll);
    _class_private_field_set(this, _removeInlineScrollListener, ()=>holder.removeEventListener('scroll', onScroll));
}
function clearEditingCellMark() {
    for (const markedCell of this.hot.rootElement.querySelectorAll(`.${_formulaCellEditor.EDITING_CELL_CLASS}`)){
        markedCell.classList.remove(_formulaCellEditor.EDITING_CELL_CLASS);
    }
}
