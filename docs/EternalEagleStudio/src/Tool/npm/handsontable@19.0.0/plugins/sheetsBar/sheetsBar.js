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
    get SOURCE_API () {
        return SOURCE_API;
    },
    get SOURCE_UI () {
        return SOURCE_UI;
    },
    get SheetsBar () {
        return SheetsBar;
    }
});
const _base = require("../base");
const _registry = require("../registry");
const _hooks = require("../../core/hooks");
const _sheetModel = require("./sheetModel");
const _bar = require("./ui/bar");
const _tabStrip = require("./ui/tabStrip");
const _switchTiming = require("./ui/switchTiming");
const _motionGate = require("./ui/motionGate");
const _animationSettings = require("./ui/animationSettings");
const _menus = require("./ui/menus");
const _overflow = require("./ui/overflow");
const _viewState = require("../../utils/viewState/viewState");
const _withoutUndoEntry = require("../../utils/viewState/withoutUndoEntry");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../i18n/constants"));
const _a11yAnnouncer = require("../../utils/a11yAnnouncer");
const _rootInstance = require("../../utils/rootInstance");
const _tabReentry = require("../../focusManager/tabReentry");
const _object = require("../../helpers/object");
const _fixedColumnsAlias = require("../../core/fixedColumnsAlias");
const _formulaReferences = require("../../utils/formulaReferences");
const _formulaSheetData = require("./formulaSheetData");
const _formulaReferences1 = require("./formulaReferences");
const _engineSheets = require("./engineSheets");
const _console = require("../../helpers/console");
const _element = require("../../helpers/dom/element");
const _a11y = require("../../helpers/a11y");
const _icons = require("../../themes/engine/icons");
const _engineElements = require("../formulas/indexSyncer/engineElements");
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
function _class_static_private_method_get(receiver, classConstructor, method) {
    _class_check_private_static_access(receiver, classConstructor);
    return method;
}
function _class_check_private_static_access(receiver, classConstructor) {
    if (receiver !== classConstructor) {
        throw new TypeError("Private static access of wrong provenance");
    }
}
const PLUGIN_KEY = 'sheetsBar';
const PLUGIN_PRIORITY = 910;
const LAYOUT_WEIGHT = 50;
const SHORTCUTS_CONTEXT_NAME = `plugin:${PLUGIN_KEY}`;
const SHORTCUTS_GROUP = PLUGIN_KEY;
const SOURCE_API = 'SheetsBar.api';
const SOURCE_UI = 'SheetsBar.ui';
/**
 * `warnOnce` key for the grid-level `dataProvider` that the sheets bar disables.
 */ const GRID_LEVEL_DATA_PROVIDER_WARN_KEY = 'sheetsBar.gridLevelDataProvider';
/**
 * `warnOnce` key prefix for an init-only option that a sheet declares after the grid was initialized.
 */ const INIT_ONLY_SHEET_SETTING_WARN_KEY = 'sheetsBar.initOnlySheetSetting';
/**
 * Builds the console message for an init-only option that a sheet declares after the grid was initialized.
 *
 * @param {string} option The name of the init-only option.
 * @returns {string}
 */ const initOnlySheetSettingWarning = (option)=>`The \`${option}\` option can only be set when the ` + 'grid is initialized, so a sheet that declares it after that does not apply it. Set it at the grid level.';
/**
 * Console message for the grid-level `dataProvider` that the sheets bar disables.
 */ const GRID_LEVEL_DATA_PROVIDER_WARNING = 'The grid-level `dataProvider` is disabled while `sheetsBar` is ' + 'enabled. Declare `dataProvider` in the `settings` of each sheet that loads from a server.';
/**
 * Console message for an `activeSheet` setting whose switch was refused: another switch is running (the
 * value came from a listener of that switch), a cell value still waits for its validator, or the cell
 * editor holds a value its validator rejected.
 */ const ACTIVE_SHEET_REFUSED_WARNING = 'The `activeSheet` setting was not applied because another sheet switch ' + 'is running, or a cell value is still being validated or was rejected. Send the same value again once the ' + 'switch has finished or the cell is saved.';
/**
 * The warning a rename, an add, a duplicate or a removal logs when it is refused, before anything changes,
 * because the `sheets` array or the sheet's entry is frozen.
 */ const SHEETS_NOT_WRITABLE_ERROR = 'The sheets bar writes renamed, added and removed sheets into the ' + '`sheetsBar.sheets` array, and that array or its entry is frozen. Pass a mutable array.';
/**
 * User-set cell meta keys a sheet does not keep when the user leaves it. `hidden` and `spanned` are
 * MergeCells' own bookkeeping, not options: the switch restores the merges, which writes them again, and a
 * kept copy would stay on the cells of a stored merge that no longer fits and is dropped. `valid` is read
 * from core's own list of the cells whose meta holds `valid: false` instead, whatever wrote it, so only a
 * `valid: false` is kept and a `valid: true` is dropped.
 */ const UNKEPT_META_KEYS = new Set([
    'valid',
    'hidden',
    'spanned'
]);
/**
 * The undo step types (and operation names) that insert, remove or move rows, columns or cells: the
 * steps whose undo or redo makes the formula engine rewrite references other sheets hold.
 */ const STRUCTURAL_STEPS = new Set([
    'insert_row',
    'insert_col',
    'remove_row',
    'remove_col',
    'row_move',
    'col_move',
    'move_cells',
    'nested_rows_detach'
]);
/**
 * Whether a row or column insert or removal with this source reached the formula engine as it happened:
 * the rows the minimum sizes add (`auto`) never do, and an undo or redo replays its rows before the engine
 * is put back.
 *
 * @param {string} [source] The operation source.
 * @returns {boolean}
 */ function isEngineChangingSource(source) {
    return source !== 'auto' && !source?.startsWith('UndoRedo.');
}
/**
 * Returns a lookup from a physical index to the engine index that holds it, for one axis of a stored engine
 * order, built the way the Formulas plugin's axis syncer orders the engine (`listEngineElements()`): an index
 * the order does not name, such as a row filled after the sort, sits after the named ones. With no order, the
 * engine holds the axis in physical order.
 *
 * @param {object|undefined} order The axis order (`sequence`, `fillSequence`), or `undefined`.
 * @param {number} length How many elements the axis has.
 * @returns {Function}
 */ function toEngineIndexes(order, length) {
    if (!order) {
        return (physicalIndex)=>physicalIndex;
    }
    const engineIndexOf = new Map();
    (0, _engineElements.listEngineElements)(order.sequence, order.fillSequence, length).forEach((physicalIndex, engineIndex)=>engineIndexOf.set(physicalIndex, engineIndex));
    return (physicalIndex)=>engineIndexOf.get(physicalIndex) ?? physicalIndex;
}
/**
 * Returns the map from a moved index to the physical one, for one axis of a sheet whose lines the engine holds at
 * `engineIndexOf(physical) - shiftOf(physical)` once the orders it was handed are undone: the place the moves
 * alone left each line at. `null` when the moves left every line in place, or when those places do not make an
 * order (the axis was moved while an order was on), where the references cannot be told apart.
 *
 * @param {number} length How many lines the axis has.
 * @param {Function} engineIndexOf Maps a physical index to the engine index that holds it.
 * @param {Function} shiftOf Maps a physical index to how far the engine's orders moved it.
 * @returns {Function|null}
 */ function toMovedToPhysical(length, engineIndexOf, shiftOf) {
    const physicalOf = new Array(length);
    let moved = false;
    for(let physicalIndex = 0; physicalIndex < length; physicalIndex += 1){
        const movedIndex = engineIndexOf(physicalIndex) - shiftOf(physicalIndex);
        if (movedIndex < 0 || movedIndex >= length || physicalOf[movedIndex] !== undefined) {
            return null;
        }
        physicalOf[movedIndex] = physicalIndex;
        moved = moved || movedIndex !== physicalIndex;
    }
    return moved ? (movedIndex)=>physicalOf[movedIndex] ?? movedIndex : null;
}
/**
 * Returns a lookup from a physical index to how far the orders the engine was handed moved that line, for one
 * axis of a stored engine order (`AxisSyncer#getOrderShift()`). With no order, nothing moved.
 *
 * @param {object|undefined} order The axis order (`orderShifts`), or `undefined`.
 * @returns {Function}
 */ function toOrderShifts(order) {
    const shifts = new Map(order?.orderShifts ?? []);
    return (physicalIndex)=>shifts.get(physicalIndex) ?? 0;
}
/**
 * Baseline keys a later grid-level `updateSettings()` does not refresh through the generic rule, because
 * each has a rule of its own: the bar blocks a grid-level `dataProvider`, and the grid-level `columnSummary`
 * and `cell` also drop the state each sheet stored for the previous value.
 */ const SELF_BASELINED_KEYS = new Set([
    'dataProvider',
    'columnSummary',
    'cell'
]);
/**
 * Keys the settings filter never takes off a payload, even when the visible sheet declares them: the bar
 * itself, `data` (`#keepDeclaredSheetRows` keeps the visible rows) and `dataProvider` (the bar's own gate
 * decides it).
 */ const UNFILTERED_SETTING_KEYS = new Set([
    PLUGIN_KEY,
    'data',
    'dataProvider'
]);
/**
 * The options a cell type supplies. For these, `undefined` is a value of its own: it unsets the option, and the
 * grid-level `type` supplies it again (core reads it that way in `updateSettings()`). So the filter takes an
 * `undefined` of the visible sheet's key into the baseline, and the baseline gives it back as `undefined`.
 */ const TYPE_OWNED_SETTING_KEYS = new Set([
    'editor',
    'renderer',
    'validator'
]);
/**
 * Tells what to write for a baseline value. `updateSettings()` reads `undefined` as "not provided" for most
 * keys, so those get `null`, the value that clears. A type-owned key keeps `undefined` (see
 * `TYPE_OWNED_SETTING_KEYS`): `null` names no editor, renderer, or validator.
 *
 * @param {string} key The option name.
 * @param {*} value The baseline value.
 * @returns {*}
 */ function restoredBaselineValue(key, value) {
    return value === undefined && !TYPE_OWNED_SETTING_KEYS.has(key) ? null : value;
}
/**
 * The view-state keys that hold flat arrays of numbers, which a duplicate copies with `slice()`.
 */ const FLAT_VIEW_STATE_KEYS = new Set([
    'rowSequence',
    'rowHeaders',
    'unsortedRowSequence',
    'columnSequence',
    'hiddenRows',
    'hiddenColumns',
    'trimmedRows'
]);
/**
 * The view-state keys that hold `[physicalIndex, size]` pairs, which a duplicate copies pair by pair.
 */ const SIZE_PAIR_VIEW_STATE_KEYS = new Set([
    'colWidths',
    'rowHeights'
]);
/**
 * Keys `updateSheetSettings()` does not take: the bar itself, which a sheet cannot reconfigure, and `data`,
 * which is the sheet's `data` in the host's `sheets` array, not one of its settings.
 */ /**
 * The view-state parts each setting declares. A hidden sheet that `updateSheetSettings()` gives one of these
 * settings resets the parts on its next visit, so the new value applies, instead of restoring what the sheet
 * kept for them. The sort and the row order go together: the kept order is the sorted one, a row order
 * restored without its sort clears the sort, and a sort restored without its row order re-sorts the kept
 * unsorted order over a new one.
 */ const VIEW_STATE_PARTS_BY_SETTING = {
    manualColumnMove: [
        'columnOrder'
    ],
    manualRowMove: [
        'rowOrder',
        'sort'
    ],
    columnSorting: [
        'sort',
        'rowOrder'
    ],
    multiColumnSorting: [
        'sort',
        'rowOrder'
    ],
    filters: [
        'filters'
    ],
    trimRows: [
        'trimmedRows'
    ],
    hiddenRows: [
        'hiddenRows'
    ],
    hiddenColumns: [
        'hiddenColumns'
    ],
    nestedRows: [
        'collapsedRows'
    ],
    nestedHeaders: [
        'collapsedColumns'
    ],
    collapsibleColumns: [
        'collapsedColumns'
    ],
    colWidths: [
        'columnWidths'
    ],
    manualColumnResize: [
        'columnWidths'
    ],
    rowHeights: [
        'rowHeights'
    ],
    manualRowResize: [
        'rowHeights'
    ]
};
/**
 * Whether a setting name is one of the four frozen counts.
 *
 * @param {string} key The setting name.
 * @returns {boolean}
 */ function isFrozenCountKey(key) {
    return _viewState.FROZEN_COUNT_KEYS.some((frozenKey)=>frozenKey === key);
}
const UNSETTABLE_SHEET_KEYS = new Set([
    PLUGIN_KEY,
    'data'
]);
/**
 * The warning a top-level `data` beside a declared workbook raises, once, at init or on an update.
 */ const TOP_LEVEL_DATA_WARNING = 'The `data` setting is ignored when `sheetsBar.sheets` declares a workbook — ' + 'each sheet declares its own data.';
/**
 * The `updateData()` source a framework wrapper passes when it sends its `data` binding on its own rather than
 * inside `updateSettings()` (the Angular wrapper's `data` input). The bar treats it as the `data` of an
 * `updateSettings()` call, the way the React and Vue wrappers send it, so a re-sent or new array follows the
 * top-level `data` rule. A plain `updateData()` call acts on the visible sheet, as `loadData()` does.
 *
 * @type {string}
 */ const DATA_BINDING_SOURCE = 'dataBinding';
/**
 * The warning logged when a `sheetsBar: true` workbook gets a new top-level `data` after the sheet built from
 * the grid's data was removed.
 *
 * @type {string}
 */ const REMOVED_DATA_OWNER_WARNING = 'The sheet the grid\'s `data` option belongs to was removed, so the new ' + '`data` was not applied.';
/**
 * Compares two values structurally, with two deliberate reference-equality floors: arrays are
 * compared element by element, object literals key by key (`isObjectLiteral`), dates by their time value,
 * and everything else — a class instance such as a HyperFormula engine, a function, a DOM element — by reference,
 * since a copy of those is a different thing, not an equal one. A date is a value: a framework
 * wrapper rebuilds an inline `new Date(...)` on every render, and two invalid dates are equal too.
 *
 * `compared` holds the pairs already being compared, so an object literal that refers to itself (a tree
 * node pointing at its parent) ends the walk instead of recursing until the stack overflows. The
 * comparison runs against a copy (`copySettingsValue`), never the host's object itself, so the two sides
 * are never the same reference.
 */ function isStructurallyEqual(a, b, compared = new WeakMap()) {
    if (a === b) {
        return true;
    }
    if (a instanceof Date && b instanceof Date) {
        const aTime = a.getTime();
        const bTime = b.getTime();
        return aTime === bTime || Number.isNaN(aTime) && Number.isNaN(bTime);
    }
    const isArrayPair = Array.isArray(a) && Array.isArray(b);
    const isObjectPair = (0, _sheetModel.isObjectLiteral)(a) && (0, _sheetModel.isObjectLiteral)(b);
    if (!isArrayPair && !isObjectPair) {
        return false;
    }
    const pairs = compared.get(a) ?? new Set();
    if (pairs.has(b)) {
        return true;
    }
    pairs.add(b);
    compared.set(a, pairs);
    if (isArrayPair) {
        const left = a;
        const right = b;
        return left.length === right.length && left.every((entry, index)=>isStructurallyEqual(entry, right[index], compared));
    }
    const left = a;
    const right = b;
    const leftKeys = Object.keys(left);
    return leftKeys.length === Object.keys(right).length && leftKeys.every((key)=>key in right && isStructurallyEqual(left[key], right[key], compared));
}
/**
 * Tells whether a value is an entry of the `sheets` setting: an object. A Vue reactive array hands back a
 * proxy of the object pushed into it, and the bar keeps that proxy, so its later writes reach the host's
 * reactivity.
 *
 * @param {*} value The value to check.
 * @returns {boolean}
 */ function isSheetConfig(value) {
    return (0, _object.isPlainObject)(value);
}
/**
 * Tells whether a sheet declares its own `columnSummary` in its settings.
 *
 * @param {object|null} sheet The sheet record.
 * @returns {boolean}
 */ function declaresColumnSummary(sheet) {
    return (0, _object.isPlainObject)(sheet?.settings) && 'columnSummary' in sheet.settings;
}
/**
 * Compares two entries of the `sheets` setting. Entries are equal when they carry the same
 * name, hand over the same `data` array, and declare structurally equal `settings`. The data
 * arrays are compared by reference on purpose — a workbook's data can be arbitrarily large —
 * while the settings objects are compared by content, so a framework wrapper re-emitting a
 * fresh-but-identical settings literal on every render does not read as a new workbook.
 */ function isSameSheetConfig(a, b) {
    if (a === b) {
        return true;
    }
    if (!(0, _object.isPlainObject)(a) || !(0, _object.isPlainObject)(b)) {
        return false;
    }
    return a.name === b.name && a.data === b.data && isStructurallyEqual(a.settings, b.settings);
}
/**
 * Compares two values of the `sheets` setting. Used to tell an `updateSettings` call that
 * re-emits or leaves out the workbook — a framework wrapper's full re-emit, or a partial
 * payload changing a UI-only key — apart from one that genuinely declares a different
 * workbook. Only `sheets` decides the workbook's identity: the UI keys are re-read on every
 * enable, so changing them must not discard the runtime sheets and their view state.
 */ function isSameSheetsList(a, b) {
    if ((a ?? null) === (b ?? null)) {
        return true;
    }
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
        return false;
    }
    return a.every((entry, index)=>isSameSheetConfig(entry, b[index]));
}
/**
 * Tells whether a `sheets` entry can be built: an object whose `name` is a string, `null` or absent,
 * whose `data` is an array, `null` or absent, and whose `settings` is an object, `null` or absent. A
 * `sheets` value with any other entry is refused as a whole, so it never tears down the workbook shown.
 *
 * @param {*} entry The entry.
 * @returns {boolean}
 */ function isValidSheetEntry(entry) {
    if (!(0, _object.isPlainObject)(entry)) {
        return false;
    }
    const { name, data, settings } = entry;
    return (name === undefined || name === null || typeof name === 'string') && (data === undefined || data === null || Array.isArray(data)) && (settings === undefined || settings === null || (0, _object.isPlainObject)(settings));
}
/**
 * Takes a snapshot of a `sheets` value for {@link isSameSheetsList}: the array and each entry are copied,
 * each entry's `settings` level by level, and its `data` is kept by reference. A host that edits its own
 * array or a sheet's settings object in place and sends it again otherwise compares it with itself, and
 * the change is ignored.
 */ function snapshotSheetsList(sheets) {
    if (!Array.isArray(sheets)) {
        return sheets;
    }
    return sheets.map((entry)=>(0, _object.isPlainObject)(entry) ? {
            ...entry,
            settings: (0, _sheetModel.copySettingsValue)(entry.settings)
        } : entry);
}
/**
 * Returns the sheet's `formulas` setting, or `null` when the sheet declares none.
 */ function formulasSettingOf(sheet) {
    const formulas = sheet.settings?.formulas;
    return (0, _object.isPlainObject)(formulas) ? formulas : null;
}
/**
 * Whether the engine is a built HyperFormula instance the sheets bar can register sheets in —
 * as opposed to the `HyperFormula` class, which only builds one.
 */ function isEngineInstance(engine) {
    return typeof engine === 'object' && engine !== null && typeof engine.doesSheetExist === 'function';
}
/**
 * Whether the engine holds a sheet under `newName` that is not the one bound under `oldName`. The engine
 * matches names without regard to case, so `prices` and `Prices` name one sheet, and a rename that only
 * changes the case is a rename of that sheet, not a collision with another one.
 */ function isOtherEngineSheet(engine, oldName, newName) {
    return engine.doesSheetExist(newName) && engine.getSheetId(newName) !== engine.getSheetId(oldName);
}
/**
 * Returns a name the engine has no sheet under yet, counting up from the requested one. A
 * brand-new binding — a runtime-added sheet, a duplicate — must never adopt an engine sheet
 * that already exists: a `sheetName` is allowed to differ from its tab's name, so a free tab
 * label can still identify another sheet's engine data, and registering under it would
 * overwrite that data and fuse the two tabs onto one engine sheet.
 */ function freeEngineName(engine, requested, isTaken = (name)=>engine.doesSheetExist(name)) {
    return (0, _engineSheets.freeNumberedSheetName)(requested, isTaken);
}
var /**
   * The sheet collection model.
   *
   * @type {SheetModel}
   */ _model = /*#__PURE__*/ new WeakMap(), /**
   * The last sheet id handed out. It lives on the plugin, not the model, so a rebuilt workbook (a new
   * `sheets` value, or the bar turned off and on) never gives a new sheet an id a host may still hold
   * for a sheet of the previous one.
   *
   * @type {number}
   */ _lastSheetId = /*#__PURE__*/ new WeakMap(), /**
   * Hands out the next sheet id.
   *
   * @returns {number}
   */ _allocateSheetId = /*#__PURE__*/ new WeakMap(), /**
   * Guards against re-entrant switches while a switch is applying settings/data.
   *
   * @type {boolean}
   */ _isSwitching = /*#__PURE__*/ new WeakMap(), /**
   * The id of the sheet whose rows the grid holds. The model points at the arriving sheet before
   * its data loads, so the two differ while a switch runs, and stay different when the switch
   * throws before the load (`#switchTo` then points the model back at this sheet).
   *
   * @type {number|null}
   */ _loadedSheetId = /*#__PURE__*/ new WeakMap(), /**
   * The sheet `#applySheet` is loading, read by `#onAfterSheetLoad`.
   *
   * @type {Sheet|null}
   */ _loadingSheet = /*#__PURE__*/ new WeakMap(), /**
   * The hook sync the bar's next write owes, with the arriving sheet's own settings, or `null` when none is
   * owed. `#filterGridSettings` runs it on the payload core is about to apply (`#runPendingHookSync`).
   *
   * @type {object|null}
   */ _pendingHookSync = /*#__PURE__*/ new WeakMap(), /**
   * Whether a workbook change's before-hook is running. A listener of that hook cannot change the
   * workbook: the change it was told about would then run on another workbook state.
   *
   * @type {boolean}
   */ _isRunningBeforeHook = /*#__PURE__*/ new WeakMap(), /**
   * Whether the last workbook change was canceled by its before-hook listener (`#commit`). A rename undo
   * step reads it to tell a listener's veto, which keeps the step on its stack, from a rename that can no
   * longer happen.
   *
   * @type {boolean}
   */ _lastCommitCanceled = /*#__PURE__*/ new WeakMap(), /**
   * Holds every tab entrance, tab slide, and marker slide back until the grid has been painted:
   * the gate opens in the second animation frame after the render that armed it. Shut on a
   * genuine teardown, never on a workbook-preserving round trip, and armed by the first render
   * after it.
   */ _motionGate1 = /*#__PURE__*/ new WeakMap(), /**
   * Counts the switches that changed the active sheet, so a switch can tell whether a later one
   * ran inside its own `afterSheetTabChange` and owns the marker slide now.
   *
   * @type {number}
   */ _switchCount = /*#__PURE__*/ new WeakMap(), /**
   * The grid-level value of every setting any sheet has overridden, captured the first time
   * that setting is applied. Switching to a sheet that does not declare a key restores the
   * value from here, so one sheet's `columns` or `nestedHeaders` cannot follow the user onto
   * the next sheet.
   *
   * @type {Map}
   */ _settingsBaseline = /*#__PURE__*/ new WeakMap(), /**
   * Guards against re-entrant `enablePlugin` calls triggered by the `afterUpdateSettings` hook
   * while the initial workbook build is still applying a sheet's settings/data. Building the
   * initial sheet calls `this.hot.updateSettings()` before `super.enablePlugin()` has set
   * `this.enabled`, so without this guard `BasePlugin#onUpdateSettings` would see the plugin as
   * "not yet enabled" and call `enablePlugin()` again, recursing without end.
   *
   * @type {boolean}
   */ _isInitializing = /*#__PURE__*/ new WeakMap(), /**
   * The ColumnSummary endpoints of each sheet the user left, at the positions they held then
   * (`#captureColumnSummary`).
   *
   * @type {WeakMap<object, object[]>}
   */ _columnSummaryStates = /*#__PURE__*/ new WeakMap(), /**
   * The meta the `cell` option wrote on each sheet the user left, by physical indexes, as core kept it
   * then (`#captureCellOption`).
   *
   * @type {WeakMap<object, object[]>}
   */ _cellOptionStates = /*#__PURE__*/ new WeakMap(), /**
   * The imported cell style rules of each sheet the user left, by class name (`#captureImportedStyles`).
   *
   * @type {WeakMap<object, object>}
   */ _importedStyles = /*#__PURE__*/ new WeakMap(), /**
   * The settings keys an import wrote on each sheet (`#keepImportedSettings`). A `sheetsBar: false` teardown
   * leaves the active sheet's on the grid, which keeps that sheet's rows.
   *
   * @type {WeakMap<object, Set<string>>}
   */ _importedKeys = /*#__PURE__*/ new WeakMap(), /**
   * The sheets whose `mergeCells` `updateSheetSettings()` changed while they were hidden: their next visit
   * builds the declared merges instead of restoring the ones the user left with.
   *
   * @type {WeakSet<object>}
   */ _redeclaredMerges = /*#__PURE__*/ new WeakMap(), /**
   * The sheets whose `customBorders` `updateSheetSettings()` changed while they were hidden: their next
   * visit applies the declared borders instead of the ones kept in their cell meta.
   *
   * @type {WeakSet<object>}
   */ _redeclaredBorders = /*#__PURE__*/ new WeakMap(), /**
   * The view-state parts of a hidden sheet that `updateSheetSettings()` declared anew. The sheet's next visit
   * resets those parts and lets the declared settings apply, as on a first visit, and restores the rest.
   */ _redeclaredParts = /*#__PURE__*/ new WeakMap(), /**
   * The hidden sheets `updateSheetSettings()` gave a `pagination` value. The next visit shows the kept page in
   * the page size the sheet's settings set then, as `updateSettings()` treats the page on the grid; a value with
   * `initialPage` moves the kept page there first, the way that call moves the grid's page.
   */ _redeclaredPageSize = /*#__PURE__*/ new WeakMap(), /**
   * The grid-level `cell` option, taken when the workbook starts and refreshed by a grid-level update
   * (`#refreshGridCellOption`). A sheet that declares no `cell` of its own restates it on a switch.
   *
   * @type {Array|undefined}
   */ _gridCellOption = /*#__PURE__*/ new WeakMap(), /**
   * The order the formula engine held each sheet in when the user left it sorted or with moved rows or
   * columns, with the data array and its length at that moment (`#captureEngineOrder`).
   *
   * @type {WeakMap<object, object>}
   */ _engineOrders = /*#__PURE__*/ new WeakMap(), /**
   * The engine sheet names the sheets declared so far in the running workbook build bound to, per engine,
   * keyed by the lower-case name (the engine compares names that way), with the tab that bound each one.
   * `null` outside a build: an added or a duplicated sheet takes a free engine name of its own instead.
   *
   * @type {WeakMap<object, Map<string, object>>|null}
   */ _engineNameClaims = /*#__PURE__*/ new WeakMap(), /**
   * The engine sheet names every sheet of the running workbook build asks for, per engine, in lower case,
   * collected before the build registers any sheet. A numbered name never takes one of them, or a later
   * sheet asking for it explicitly would be numbered in turn and bound away from the formulas that name it.
   * `null` outside a build.
   *
   * @type {WeakMap<object, Set<string>>|null}
   */ _engineNameRequests = /*#__PURE__*/ new WeakMap(), /**
   * The engine sheet names a build gave a sheet whose declared name an earlier sheet of that build had
   * taken, per engine, in lower case. A rebuild that declares the same sheets binds each one to its own
   * engine sheet again instead of numbering it up, and an engine sheet the host built is never taken over.
   *
   * @type {WeakMap<object, Set<string>>}
   */ _numberedEngineNames = /*#__PURE__*/ new WeakMap(), /**
   * The formula texts the engine gave each hidden sheet's cells in the last sync (`#syncInactiveSheetsFromEngine`).
   * Such a text is already in the engine's own spelling, so when a cell still holds one and the engine now
   * gives another, its references moved: the check that keeps a host's own spelling
   * (`validateFormula` and `normalizeFormula`, a parse per cell) is skipped for it.
   *
   * @type {WeakMap<object, Set<string>>}
   */ _engineTexts = /*#__PURE__*/ new WeakMap(), /**
   * The sheets the user left with formula text shown (`Formulas#showFormulas()`).
   *
   * @type {WeakSet<object>}
   */ _formulaTextSheets = /*#__PURE__*/ new WeakMap(), /**
   * The server view of each sheet that loads its rows through its own `dataProvider`.
   *
   * @type {WeakMap<object, object>}
   */ _serverViews = /*#__PURE__*/ new WeakMap(), /**
   * The DataProvider context of each sheet: a frozen, empty object handed to DataProvider in place
   * of the sheet record, so nothing outside this plugin ever holds the record itself.
   *
   * @type {WeakMap<object, object>}
   */ _contextTokens = /*#__PURE__*/ new WeakMap(), /**
   * The sheet each DataProvider context token stands for (the reverse of `#contextTokens`).
   *
   * @type {WeakMap<object, object>}
   */ _sheetsByContext = /*#__PURE__*/ new WeakMap(), /**
   * What the DataProvider plugin asks this plugin, as the owner of its contexts: the context the
   * grid shows, the outcome of a request made for a sheet the grid no longer shows, and the latest
   * response of such a sheet, whose query an off-screen refetch asks for.
   *
   * @type {object}
   */ _contextOwner = /*#__PURE__*/ new WeakMap(), /**
   * `true` while `#restoreBaselineToGrid` writes the grid-level settings back, so the grid-level
   * `dataProvider` it restores on a teardown is not blocked as if the user had set it.
   *
   * @type {boolean}
   */ _isRestoringBaseline = /*#__PURE__*/ new WeakMap(), /**
   * `true` while `#restoreActiveSheetDataProvider` writes the visible server sheet's own
   * `dataProvider` back over the grid-level value sent again.
   *
   * @type {boolean}
   */ _isRestoringSheetDataProvider = /*#__PURE__*/ new WeakMap(), /**
   * The grid-level `dataProvider` carried across a workbook rebuild (`undefined` when there is
   * none), or `null` outside one. A rebuild does not write it back to the grid (that would enable
   * it, and fetch, for the moment between the two workbooks); the rebuilt workbook blocks it again
   * from this value, and never reads the grid, which holds the departing sheet's own value then.
   *
   * @type {{ value: unknown }|null}
   */ _rebuildGridDataProvider = /*#__PURE__*/ new WeakMap(), /**
   * The UI instance rendering the bar and its controls.
   *
   * @type {SheetsBarUI | null}
   */ _ui = /*#__PURE__*/ new WeakMap(), /**
   * The tab strip instance rendering one tab per sheet.
   *
   * @type {TabStrip | null}
   */ _tabStrip1 = /*#__PURE__*/ new WeakMap(), /**
   * The marker slide and tab entrances a workbook-preserving `updatePlugin` carries from the
   * strip it tears down to the strip it builds. `null` outside that window.
   *
   * @type {object|null}
   */ _tabStripMotion = /*#__PURE__*/ new WeakMap(), /**
   * The motion that started the latest tab slide (`remove` or `move`), so a workbook-preserving
   * `updatePlugin` can tell whether the `animation` setting still lets that slide run.
   *
   * @type {string|null}
   */ _tabSlideMotion = /*#__PURE__*/ new WeakMap(), /**
   * The declared `sheets` entry each built sheet came from, so removing a sheet can prune its
   * entry out of the configured arrays — the settings object would otherwise keep the removed
   * sheet's rows resident for the grid's life.
   *
   * @type {Map<number, object>}
   */ _declaredEntries = /*#__PURE__*/ new WeakMap(), /**
   * Whether the top-level `data` / `sheets` clash has been reported, so a workbook that keeps
   * loading is warned about once rather than on every switch.
   *
   * @type {boolean}
   */ _warnedAboutTopLevelData = /*#__PURE__*/ new WeakMap(), /**
   * The last top-level `data` array the grid received while the workbook declares no sheets
   * (`sheetsBar: true`): the grid's `data` when the workbook was built, then the array of every
   * `updateSettings()` call that sends `data`. `null` for a declared workbook and while the bar is off.
   *
   * @type {Array|null}
   */ _receivedTopLevelData = /*#__PURE__*/ new WeakMap(), /**
   * The id of the sheet the top-level `data` belongs to while the workbook declares no sheets: the sheet
   * built from the grid's data. Kept by id, so a rename or a move keeps it; a duplicate is not it.
   *
   * @type {number|null}
   */ _topLevelDataOwnerId = /*#__PURE__*/ new WeakMap(), /**
   * The engine sheet the top-level `data` belonged to when a `sheetsBar: false` teardown left a workbook read
   * from an engine, with that engine. The next live enable on the same engine binds its data tab to that sheet
   * again, while it opens the sheet the grid shows. Taken by the next build, whatever it builds, and dropped on
   * destroy.
   *
   * @type {object|null}
   */ _detachedDataSheet = /*#__PURE__*/ new WeakMap(), /**
   * Whether the workbook gave the top-level `data` no tab, because the grid-level `formulas.sheetName` names an
   * engine sheet another grid is bound to. The build warned about it, so a later `data` is ignored silently.
   *
   * @type {boolean}
   */ _topLevelDataIgnored = /*#__PURE__*/ new WeakMap(), /**
   * The top-level `data` arrays already reported as not applied (`REMOVED_DATA_OWNER_WARNING`), so a wrapper
   * sending the same array on every render warns once.
   *
   * @type {WeakSet<Array>}
   */ _unappliedTopLevelData = /*#__PURE__*/ new WeakMap(), /**
   * The tab name to re-activate after a workbook rebuild, or `null` when the rebuild should
   * follow the `activeSheet` setting. Set by `updatePlugin` for the window of one rebuild.
   *
   * @type {string|null}
   */ _retainActiveName = /*#__PURE__*/ new WeakMap(), /**
   * Owns the per-tab and all-sheets dropdown menus.
   *
   * @type {SheetsBarMenus | null}
   */ _menus1 = /*#__PURE__*/ new WeakMap(), /**
   * Watches the tab strip for overflow and drives the paging arrows.
   *
   * @type {OverflowController | null}
   */ _overflow1 = /*#__PURE__*/ new WeakMap(), /**
   * The `sheets` setting value the current workbook was built from, kept so `updatePlugin`
   * can tell a genuine reconfiguration apart from a settings object that a framework wrapper
   * re-emitted unchanged or a partial payload that only touched a UI key.
   *
   * @type {unknown}
   */ _lastBuiltSheets = /*#__PURE__*/ new WeakMap(), /**
   * The host's own entries of the `sheets` value the workbook was built from, in the order of
   * `#lastBuiltSheets`, so `removeSheet()` can take a pruned entry out of the snapshot too: the host's
   * array loses that entry in place, and a snapshot still holding it would read that array, sent again,
   * as a new workbook.
   *
   * @type {Array}
   */ _lastBuiltEntries = /*#__PURE__*/ new WeakMap(), /**
   * The host's `sheets` array the bar writes into, the way core writes into the host's `data` array: a
   * rename, an added sheet, a duplicate and a removal change it in place. Sent again, the same array keeps
   * the workbook without being compared, so the host's own edits of it are not watched.
   *
   * @type {Array|undefined}
   */ _builtSheetsArray = /*#__PURE__*/ new WeakMap(), /**
   * The sheet ids in the order of the host's `sheets` array (their physical order), while the tab strip
   * shows them in the model's order. `activeSheet` names a position here, and a sheet the bar creates is
   * appended, the way a row `alter()` appends lands after the last source row.
   *
   * @type {number[]}
   */ _physicalOrder = /*#__PURE__*/ new WeakMap(), /**
   * `true` while the bar applies settings of its own outside a switch (`updateSheetSettings()`), so the
   * settings filter (`#filterGridSettings`) lets them through.
   *
   * @type {boolean}
   */ _isApplyingOwnSettings = /*#__PURE__*/ new WeakMap(), /**
   * The settings the bar's elements were built from (`#readUiSettings`), so a workbook-preserving
   * `updatePlugin` can keep the elements when none of them changed.
   *
   * @type {object|null}
   */ _builtUiSettings = /*#__PURE__*/ new WeakMap(), /**
   * The `activeSheet` setting as it was last acted on, so a preserved re-enable can tell an
   * explicit switch request (`updateSettings({ sheetsBar: { activeSheet: 2 } })`) apart from a
   * wrapper re-emitting the value the workbook was built with.
   *
   * @type {unknown}
   */ _lastActiveSheetSetting = /*#__PURE__*/ new WeakMap(), /**
   * The model and the settings baseline carried across an
   * `updatePlugin` teardown when the incoming `sheetsBar` setting is structurally unchanged.
   * `null` outside that window.
   *
   * @type {object|null}
   */ _preservedState = /*#__PURE__*/ new WeakMap(), /**
   * Whether the bar's focus scope is registered, so teardown unregisters exactly what setup
   * registered.
   *
   * @type {boolean}
   */ _hasFocusScope = /*#__PURE__*/ new WeakMap(), /**
   * The label id the bar wrote into the grid root's `aria-labelledby`, or `null` when the bar
   * named nothing (`#syncGridName()`).
   */ _gridNameId = /*#__PURE__*/ new WeakMap(), /**
   * The element that held the grid's label `id` at the last `#syncGridName()`, or `null` while the
   * bar names nothing.
   */ _gridNameTarget = /*#__PURE__*/ new WeakMap(), /**
   * Watches the grid root's `aria-label` and `aria-labelledby`, so a name the host gives the grid
   * after it was built takes over from the bar's at once (`#syncGridName()`), or `null` while the
   * bar names nothing.
   */ _gridNameObserver = /*#__PURE__*/ new WeakMap(), /**
   * The layout side the bar was registered on, so teardown unregisters the same slot the
   * setup filled — the `position` setting may already read differently by then.
   *
   * @type {'top'|'bottom'|null}
   */ _registeredSide = /*#__PURE__*/ new WeakMap(), /**
   * The grid-level `fixedColumnsStart` as it stood before any sheet was applied. A sheet with
   * no captured view state opens with this freeze, so a freeze set at runtime on one sheet
   * does not follow the user onto a sheet they have never visited.
   *
   * @type {number|undefined}
   */ _neutralFixedColumnsStart = /*#__PURE__*/ new WeakMap(), /**
   * The grid-level `fixedColumnsEnd` as it stood before any sheet was applied. It plays the same part
   * as `#neutralFixedColumnsStart` for the frozen end columns.
   *
   * @type {number|undefined}
   */ _neutralFixedColumnsEnd = /*#__PURE__*/ new WeakMap(), /**
   * The grid-level `fixedRowsTop` as it stood before any sheet was applied. It plays the same part as
   * `#neutralFixedColumnsStart` for the frozen top rows.
   *
   * @type {number|undefined}
   */ _neutralFixedRowsTop = /*#__PURE__*/ new WeakMap(), /**
   * The grid-level `fixedRowsBottom` as it stood before any sheet was applied. It plays the same part as
   * `#neutralFixedColumnsStart` for the frozen bottom rows.
   *
   * @type {number|undefined}
   */ _neutralFixedRowsBottom = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether a `sheets` value keeps the workbook that is built. The array the bar writes into keeps it
   * whatever it holds now, with no comparison, the way core takes the same `data` array back: the bar does
   * not watch the host's own edits of it. Another array keeps it when it is structurally equal to that array
   * as the bar last wrote it (`#lastBuiltSheets`, refreshed after every write), which is how a wrapper that
   * copies the array, or writes its entries as fresh literals over stable `data`, is told apart from a new
   * workbook.
   *
   * @param {*} sheets The `sheets` value sent now.
   * @returns {boolean}
   */ _keepsWorkbookFor = /*#__PURE__*/ new WeakSet(), /**
   * Points each sheet's declared entry at the entry of the `sheets` value sent now, by its position in the
   * value the workbook was built from. A framework wrapper rebuilds the entry objects on every render, and
   * `#pruneDeclaredSheet` finds an entry by identity: still pointing at the first render's objects, it found
   * nothing in the host's array or in the snapshot, so a removal pruned neither, and the host's next value,
   * one sheet shorter, read as a new workbook. It runs only for another array: the same array keeps its
   * entries, and mapped by position after the host's own edit of it (which the bar does not watch), a rename
   * wrote into the entry of another sheet.
   *
   * @param {Array} sheets The `sheets` value sent now, structurally equal to the built one.
   */ _repointDeclaredEntries = /*#__PURE__*/ new WeakSet(), /**
   * Records the `sheets` value the workbook was built from, as a snapshot (`snapshotSheetsList`), with the
   * host's own entries beside it for `#pruneDeclaredSheet`. It runs again after every write the bar makes
   * into the host's array, so the snapshot always describes the array as the bar left it.
   */ _recordBuiltSheets = /*#__PURE__*/ new WeakSet(), /**
   * Points `#lastBuiltEntries` and `#builtSheetsArray` at the host's entries and array just sent, keeping the
   * snapshot. A preserved cycle already proved the snapshot equal to them (`#keepsWorkbookFor`), so copying
   * every sheet's `settings` again on each wrapper re-render would buy nothing. From then on the bar writes
   * into the array just sent.
   */ _recordBuiltEntries = /*#__PURE__*/ new WeakSet(), /**
   * Returns the host's `sheets` arrays the bar writes into: the grid-level one and the plugin's merged one,
   * usually the same object. Empty for a workbook that declares no sheets (`sheetsBar: true`).
   *
   * @returns {Array[]}
   */ _configuredSheetArrays = /*#__PURE__*/ new WeakSet(), /**
   * Answers, before anything changes, whether the host's `sheets` arrays can take an added or a removed
   * entry. The write into the array comes after the model has changed, so a frozen array (Immer, Redux
   * Toolkit, `Object.freeze`) used to throw halfway: the tab was in the model, the strip, the formula engine
   * and the after-hook were not. A workbook that declares no array has nothing to write.
   *
   * @returns {boolean} `true` when the arrays can be written.
   */ _canWriteSheetArrays = /*#__PURE__*/ new WeakSet(), /**
   * Answers, before anything changes, whether a sheet's entry in the host's `sheets` array can take a new
   * `name`, for the same reason as `#canWriteSheetArrays`.
   *
   * @param {number} id The sheet about to be renamed.
   * @returns {boolean} `true` when the entry can be written.
   */ _canWriteDeclaredName = /*#__PURE__*/ new WeakSet(), /**
   * Answers whether a sheet's entry in the host's `sheets` array can take a new `name`, without a warning.
   *
   * @param {number} id The sheet about to be renamed.
   * @returns {boolean} `true` when the entry can be written.
   */ _isDeclaredNameWritable = /*#__PURE__*/ new WeakSet(), /**
   * Returns the name a tab shows once its rename commits `draft`: the clamped draft when `#commitRename`
   * would accept it, else the sheet's current name (a blank draft, a name taken in the bar or in the formula
   * engine, an entry the host froze). The tab strip sizes the rename input by it, so the tab keeps its width
   * whatever the commit decides. A `beforeSheetTabRename` listener that cancels the rename is not foreseen.
   *
   * @param {number} id The sheet being renamed.
   * @param {string} draft The text in the rename input.
   * @returns {string}
   */ _committedTabLabel = /*#__PURE__*/ new WeakSet(), /**
   * Refuses a change the bar cannot write into the host's `sheets` array, with a warning. A throw reached no
   * host code from a gesture in the bar, and a rename left its tab with the input in place of the label; an API
   * call answers the same way, so a frozen array never leaves the workbook half changed whichever path asked.
   *
   * @param {boolean} isWritable Whether the arrays or the entry can be written.
   * @returns {boolean} `isWritable`.
   */ _refuseUnwritable = /*#__PURE__*/ new WeakSet(), /**
   * Writes a sheet the bar created (an add or a duplicate) into the host's `sheets` arrays, at their end,
   * the way core appends a row past the last source row: `{ name, data }`, plus `settings` when the sheet has
   * any. Its `data` is the array the sheet holds, so the host's array reads the rows the user types into it.
   * A frozen array never gets here: `#canWriteSheetArrays` refuses the change first.
   *
   * @param {object} sheet The created sheet.
   */ _appendDeclaredSheet = /*#__PURE__*/ new WeakSet(), /**
   * Reads every setting the bar's elements are built from: its own layout and controls options, and the
   * grid's ARIA and direction, which `enablePlugin` hands to the bar and the tab strip. The theme is not
   * one of them: `#onAfterSetTheme` keeps the built bar in step with it.
   *
   * @returns {object}
   */ _readUiSettings = /*#__PURE__*/ new WeakSet(), /**
   * Acts on an `activeSheet` value that arrived through a workbook-preserving `updateSettings`
   * call. A partial payload that names `activeSheet` without redeclaring `sheets` cannot be a
   * wrapper re-emitting its whole configuration, so it is always an explicit switch request —
   * including back to a value that was acted on before. A full re-emit is judged by value: one
   * equal to the last acted-on value changes nothing, a new one switches.
   *
   * A value is recorded once the switch got as far as its listeners, so a switch a
   * `beforeSheetTabChange` listener cancels is not asked again on every wrapper re-render. A switch
   * refused while a change waits for its validator, or while the editor holds a rejected value, is
   * not recorded and warns: the same value sent again retries it. That includes a change a listener
   * of the switch starts, which the second check right before the load refuses, and a value sent
   * while another switch runs or from a before-hook listener, where `setActiveSheet()` refuses too.
   *
   * The value is read from the payload, the number the host sent, and compared with the number the host
   * sent last, never with the plugin's own copy, which `#shiftActiveSheetSetting` lowers after a removal.
   * The grid does the same with a frozen count `alter()` lowered: a re-sent unchanged value leaves it alone.
   * Compared with the lowered copy, a React or Angular host's unchanged `activeSheet` read as a new request
   * on its next render after a removal, and the grid jumped to another sheet. A payload without
   * `activeSheet` asks for nothing.
   */ _applyActiveSheetSetting = /*#__PURE__*/ new WeakSet(), /**
   * Returns the id of the sheet at a position of `activeSheet`: the host's `sheets` array, or the tab order
   * for a workbook that declares no array (`sheetsBar: true`), where no other order exists.
   *
   * @param {number} position The position.
   * @returns {number|undefined}
   */ _sheetIdAtPosition = /*#__PURE__*/ new WeakSet(), /**
   * Keeps the plugin's own `activeSheet` naming the same sheet after a removal shifted the positions of the
   * host's `sheets` array, the way `alter()` lowers `fixedRowsBottom` when it removes a frozen row. A removal
   * in front of it lowers it by one; a removal of the sheet it names moves it to the sheet that became
   * active. The value is written into the plugin's own settings, never into the host's `sheetsBar` object,
   * and the number the host sent last stays the one a later payload is compared with
   * (`#applyActiveSheetSetting`), so the host's unchanged value sent again switches nothing.
   *
   * @param {number} removedIndex The position the removed sheet had in the host's array.
   */ _shiftActiveSheetSetting = /*#__PURE__*/ new WeakSet(), /**
   * Writes the captured grid-level value of every setting any sheet overrode back into the
   * grid. `undefined` baselines are written as `null`, because `updateSettings` reads
   * `undefined` as "not provided" and would leave the sheet's value in force.
   *
   * The freeze is restored on top of the baseline: a `fixedColumnsStart` set at runtime is
   * written to the grid by the view-state machinery directly and never enters the baseline
   * map, so on a workbook where no sheet declares `settings` the map alone would restore
   * nothing and the next enable would adopt the runtime freeze as neutral.
   *
   * A rebuild leaves the grid-level `dataProvider` out: written back, it would enable and fetch
   * for the moment between the two workbooks. The rebuilt workbook blocks it again from
   * `#rebuildGridDataProvider`. While this method writes, the `dataProvider` gate stands aside,
   * so a `sheetsBar: false` teardown gives the grid its own `dataProvider` back.
   *
   * A grid-level `columnSummary` the active sheet does not override goes back at the positions the
   * endpoints hold on that sheet now (`keptColumnSummary`), because the grid keeps that sheet's rows:
   * the declared positions would write the summary over a data cell a row insert moved into them.
   *
   * A `sheetsBar: false` teardown also leaves out the keys an import wrote on the active sheet
   * (`keptImportedKeys`): the grid keeps that sheet's rows, so it keeps the layout the file gave them, as a
   * grid without the bar does after an import.
   *
   * @param {Array} [keptColumnSummary] The active sheet's current endpoints, when they replace the
   * captured grid-level value.
   * @param {Set<string>} [keptImportedKeys] The keys an import wrote on the active sheet, kept on the grid.
   */ _restoreBaselineToGrid = /*#__PURE__*/ new WeakSet(), /**
   * The frozen counts a never-visited sheet opens with. A count some sheet declares is in the settings
   * baseline, so the switch's settings update applies it, the sheet's own or the grid-level one; the
   * neutral reset leaves such a count at its current value, or the shadow it wrote would outlive that
   * update whenever the arriving value equals the departing one. Every other count gets the value the
   * grid started with.
   *
   * @returns {object}
   */ _getSwitchNeutralFrozenCounts = /*#__PURE__*/ new WeakSet(), /**
   * The four frozen counts the grid had before any sheet was applied.
   *
   * @returns {object}
   */ _getNeutralFrozenCounts = /*#__PURE__*/ new WeakSet(), /**
   * Captures the grid-level `dataProvider` as the workbook starts, and warns once when there is
   * one: the bar disables it on every sheet, including a workbook whose sheets all declare their
   * own. A rebuild takes the value carried over from the workbook it replaces, since the grid
   * holds the departing sheet's own `dataProvider` at that point, not the grid-level one. Only a
   * value that was actually set enters the baseline, so a workbook without any `dataProvider`
   * never writes the key back to the grid on a teardown.
   */ _captureGridDataProvider = /*#__PURE__*/ new WeakSet(), /**
   * Captures a grid-level `columnSummary` array as the workbook starts, so every switch restates it like
   * a key a sheet overrides (`#withBaselineFor`). A row or column alteration moves the endpoints on the
   * sheet it happens on, and without the restatement the plugin kept those moved endpoints on every other
   * sheet, where they could land on a data row. A return to a sheet gets the endpoints it left with
   * (`#applySheet`), a sheet visited for the first time gets the declared ones, and a genuine teardown
   * gives the declared value back to the grid. The function form is not captured: it reads its settings
   * again on every pass.
   */ _captureGridColumnSummary = /*#__PURE__*/ new WeakSet(), /**
   * Returns the endpoints the grid-level `columnSummary` holds on the active sheet now, or `undefined` when
   * the baseline holds no `columnSummary`, when the active sheet declares its own, or while the plugin
   * exports nothing (off, or configured with a function). A teardown gives these back to the grid.
   *
   * @returns {Array|undefined}
   */ _getActiveSheetGridColumnSummary = /*#__PURE__*/ new WeakSet(), /**
   * Takes a grid-level `columnSummary` set through `updateSettings()` outside a switch as the new value
   * every sheet without its own one restates (`#captureGridColumnSummary`). The baseline keeps the value it
   * captured otherwise, so the next first visit to a sheet put the previous configuration back. The stored
   * endpoints of those sheets describe the previous configuration, so they are dropped too. A structurally
   * equal value (a framework wrapper re-sends its settings on every render) changes nothing, but functions
   * compare by reference: an inline `customFunction` rebuilt on every render reads as a new configuration,
   * so a host keeps it stable. An update made while the active sheet declares its own `columnSummary` never
   * reaches this method: the settings filter takes it off the payload as the grid-level value
   * (`#filterGridSettings`).
   *
   * @param {object} newSettings The settings passed to `updateSettings()`.
   */ _refreshGridColumnSummary = /*#__PURE__*/ new WeakSet(), /**
   * Takes a grid-level `columnSummary` as the value restated for every sheet without its own, and drops the
   * endpoints those sheets stored for the previous value. A structurally equal value changes nothing.
   *
   * @param {*} value The grid-level `columnSummary`.
   */ _takeGridColumnSummary = /*#__PURE__*/ new WeakSet(), /**
   * Takes a grid-level value set through `updateSettings()` outside a switch as the baseline of its key, so
   * a switch to a sheet that does not declare the key, a `sheetsBar: false` teardown, and a rebuild give the
   * grid that value back, not the one captured when a sheet first overrode the key. A key the active sheet
   * declares is taken off the payload before core applies it, and becomes the baseline there
   * (`#filterGridSettings`). It reaches this method only from a payload that turns the bar off or declares
   * another workbook, which the filter lets through, and then it is taken as the baseline too: such a
   * payload restates the grid's own configuration beside the teardown or the rebuild. Only keys already in
   * the baseline are refreshed: a key first
   * overridden later reads the grid then. The settings an import writes (ImportFile's own `updateSettings()`
   * calls) describe the imported file on the sheet shown, not the grid, so they are left out too.
   * `dataProvider`, `columnSummary` and `cell` keep their own rules (`#onAfterUpdateSettings`,
   * `#refreshGridColumnSummary`, `#refreshGridCellOption`).
   *
   * @param {object} newSettings The settings passed to `updateSettings()`.
   */ _refreshSettingsBaseline = /*#__PURE__*/ new WeakSet(), /**
   * Reads every payload before core applies it (`Core#_addSettingsFilter()`: `updateSettings()`, and the bar's
   * own `_applySettingsAndData()` and `_replaceInitPassSettings()` calls, where it stands aside), and takes
   * out each key the visible sheet declares in its own settings: a sheet's own settings win over grid-level
   * ones, as they do on a switch. The value taken out becomes the grid-level value instead
   * (`#takeGridLevelValues`), so the sheets that do not declare the key, a `sheetsBar: false` teardown and a
   * rebuild get it. Without this, a framework wrapper, which sends every prop again on each render, wrote the
   * grid-level `colHeaders`, renderer, editor and `columns` over the visible sheet's own until the user left
   * the sheet. `data` and `dataProvider` keep their own rules (`#keepDeclaredSheetRows`, the `dataProvider`
   * gate), and the payload object the caller passed is never changed.
   *
   * @param {object} settings The payload core is about to apply: from `updateSettings()`, or from the bar's
   * own `_applySettingsAndData()` and `_replaceInitPassSettings()` calls.
   * @returns {object} The payload core applies.
   */ _filterGridSettings = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether `#filterGridSettings` acts on a payload. It stands aside for the bar's own writes (a switch,
   * the teardown's restore, the initial build, `updateSheetSettings()`), for the settings ImportFile applies
   * from an imported file to the sheet shown, and for a payload that turns the bar off or declares another
   * workbook: those leave the visible sheet, so its settings no longer win. A plugin that is not enabled, a
   * build that threw for instance, filters nothing.
   *
   * @param {object} settings The payload core is about to apply.
   * @returns {boolean}
   */ _filtersGridSettings = /*#__PURE__*/ new WeakSet(), /**
   * Takes the values `#filterGridSettings` kept off the visible sheet as the grid-level ones. `columnSummary`
   * and `cell` also drop the state each sheet without its own stored for the previous value.
   *
   * @param {object} values The grid-level values, by key.
   */ _takeGridLevelValues = /*#__PURE__*/ new WeakSet(), /**
   * Records a grid-level `dataProvider` the bar disables, so a genuine teardown gives it back, and
   * warns about it once.
   */ _recordBlockedGridDataProvider = /*#__PURE__*/ new WeakSet(), /**
   * Returns the engine sheet the top-level `data` belongs to, with its engine: the `formulas` binding of the
   * `#topLevelDataOwnerId` sheet, or `null` when that sheet is gone or not bound to an engine instance.
   *
   * @returns {object|null}
   */ _dataOwnerEngineSheet = /*#__PURE__*/ new WeakSet(), /**
   * Forgets what the workbook knew about the grid's top-level `data`: the array it received, the sheet it
   * belongs to, and the arrays already reported as not applied. A workbook built later takes its own owner
   * and warns again for an array the previous one had reported.
   */ _forgetTopLevelData = /*#__PURE__*/ new WeakSet(), /**
   * Drops the model, the UI modules, the layout slot, and the runtime state. Shared by
   * `disablePlugin` and `destroy`; every handle is optional-chained so the second teardown is
   * a no-op. The settings baseline goes too: it describes the grid as it was before this
   * workbook, and a workbook configured later starts from the grid as it is then. A
   * workbook-preserving round trip first takes the strip's running marker slide and tab
   * entrances, while the strip is still laid out, for the rebuilt strip to continue.
   */ _releaseState = /*#__PURE__*/ new WeakSet(), /**
   * Finishes what the user is typing before a switch captures the departing sheet. The cell editor
   * saves its value, and a comment editor opened through the API, which no click on a tab blurs,
   * saves its text. Answers `false`, and the switch does not happen, while a change still waits for
   * its validator, the editor's own save included, or while the editor stays open because its
   * validator rejected the value (`allowInvalid: false`): the change would otherwise be written into
   * the arriving sheet when the validator answers, or the editor would stay over it.
   */ _finishEditing = /*#__PURE__*/ new WeakSet(), /**
   * Saves and closes the cell editor, unless it already waits for its validator.
   */ _saveCellEditor = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether no change waits for its validator and no cell editor is open. Asked before the
   * listeners of a switch run and again right before the arriving data loads, because a listener can
   * start a validated change of its own (a `setDataAtCell()` call that stamps the departing sheet).
   */ _isEditingSettled = /*#__PURE__*/ new WeakSet(), /**
   * A press anywhere in the bar saves the cell editor. A mouse press does the same through the grid's
   * outside-click handling, which skips the mouse events a touch screen synthesizes. On a touch screen
   * the editor would close only in the tab's `click` handler, and a validator answers after that, so
   * the first tap would be refused. Saving on the press gives the validator time to answer before the
   * `click`.
   */ _onBarPointerDown = /*#__PURE__*/ new WeakMap(), /**
   * Runs host listeners that are told about a workbook change before it has finished: a change's
   * before-hook, `afterSheetTabStateCapture`, and `afterSheetTabStateRestore`, which fires in the
   * middle of the switch. A workbook change they request is refused (`#commit`), because the change
   * they were told about would then run on another workbook state: a restore listener that removed the
   * departing sheet left `afterSheetTabChange` reporting a sheet that no longer exists.
   */ _runBeforeChangeHook = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the plugin still runs the workbook it ran before a host listener was called: the
   * grid is not destroyed, the bar is on, and the workbook was not replaced.
   */ _isLive = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a listener destroyed the grid while the bar was running host code (a settings update,
   * a data load, a hook). The plugin's `hot` is gone then, so a `finally` and every step after that code
   * ask this before they touch the grid.
   */ _isGridDestroyed = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a switch still owns the marker slide: the plugin is enabled, and no later
   * switch ran since, as one an `afterSheetTabChange` listener starts. A later switch started its
   * own slide, which this one must not replace.
   */ _ownsMarkerSlide = /*#__PURE__*/ new WeakSet(), /**
   * Slides a newly created sheet's tab into the strip. Nothing slides when the entrance is
   * instant: the `animation` setting turns it off, no theme transition, a user who prefers reduced
   * motion, or a grid still loading.
   */ _markTabEntering = /*#__PURE__*/ new WeakSet(), /**
   * Returns the transition one motion of the bar runs with, or `0` when it is instant: the
   * `animation` setting turns it off, or the grid still loads (until the motion gate opens, a
   * marker slide, a tab entrance, and a tab slide are instant, and read nothing from the DOM).
   */ _switchTransition = /*#__PURE__*/ new WeakSet(), /**
   * Returns the `animation` setting resolved to one flag per motion.
   */ _animation = /*#__PURE__*/ new WeakSet(), /**
   * Records where every tab stands before a change that moves tabs, with the transition the
   * slide will run with, or answers `null` when the motion is instant: the `animation` setting
   * turns it off, no theme transition, a user who prefers reduced motion, or a grid still
   * loading.
   */ _captureTabMotion = /*#__PURE__*/ new WeakSet(), /**
   * Slides the tabs from the places `#captureTabMotion()` recorded to the places the repaint
   * gave them, led by the tab of `leadId`.
   */ _playTabMotion = /*#__PURE__*/ new WeakSet(), /**
   * Slides the active tab marker from the box the previous sheet's tab held to the new active
   * tab. A switch that does not animate ends a slide still running instead.
   */ _slideActiveTabMarker = /*#__PURE__*/ new WeakSet(), /**
   * Returns the rows a sheet added without data starts with: empty object rows (`createEmptyObjectRows()`)
   * while the sheet would show with NestedRows on, which takes an array of objects only and turns itself off
   * for the rest of the session on an array of arrays, else the blank grid of `createEmptySheetData()`. When
   * neither `columns` nor `dataSchema` names the columns, the rows get the keys of `templateRow`, or of the
   * first row the grid shows when that is not an object: the grid reads the columns of object rows from them,
   * and empty objects gave a sheet no columns.
   *
   * @param {object} [settings] The new sheet's own settings.
   * @param {*} [templateRow] The row to take the keys from before the grid shows any sheet's rows.
   * @returns {Array|undefined} The object rows, or `undefined` for the model's blank grid.
   */ _blankSheetData = /*#__PURE__*/ new WeakSet(), /**
   * Returns the current descriptor of an added sheet, read from the model after the after-hook ran, so it
   * reports a switch an `afterSheetTabAdd` listener made. When a listener already removed the sheet or
   * turned the bar off, the add still happened, so the descriptor is built from the record, inactive.
   *
   * @param {object} sheet The added sheet.
   * @returns {object}
   */ _describe = /*#__PURE__*/ new WeakSet(), /**
   * Builds the settings a runtime-added sheet starts with in a workbook whose sheets share a
   * formula engine: the shared engine, bound under the new sheet's own name. Returns `null`
   * when no sheet hands over a built engine instance.
   */ _inheritedFormulaSettings = /*#__PURE__*/ new WeakSet(), /**
   * Runs an operation with rendering suspended, resuming in a `finally` so a listener that
   * throws mid-switch — a `beforeLoadData` hook, a settings validator — cannot leave the grid
   * render-suspended for the rest of its life. `Core#batchRender` has no such guard, and a
   * sheet switch runs host code through `updateSettings` and `loadData`.
   */ _batchRender = /*#__PURE__*/ new WeakSet(), /**
   * Runs a switch as a DataProvider context change: DataProvider stays passive (the arriving
   * sheet's `dataProvider` applies without a refetch, every sheet's running fetch keeps going, and
   * the arriving sheet's sort and filters are restored without being sent to the server), and it
   * brings the per-view state of the plugins it drives (the pager total, the loading overlay, the
   * server-filter rollback) in line with the arriving sheet. What the arriving server sheet shows
   * is decided once the switch completes. The passive window covers `#switchTo` only, and
   * `afterSheetTabStateRestore` fires inside it: a sort or filter applied from that listener on a
   * server sheet is canceled, not sent to the server. A sort or filter made from an
   * `afterSheetTabStateCapture` or `afterSheetTabChange` listener is an ordinary user action and goes
   * to the server.
   */ _withoutFetching = /*#__PURE__*/ new WeakSet(), /**
   * Returns the DataProvider plugin instance, or `undefined` when the build does not register it.
   */ _getDataProvider = /*#__PURE__*/ new WeakSet(), /**
   * Returns the record of the sheet the grid shows, or `null` without a workbook.
   */ _activeSheetRecord = /*#__PURE__*/ new WeakSet(), /**
   * Returns the records of every sheet in the workbook, in tab order.
   */ _sheetRecords = /*#__PURE__*/ new WeakSet(), /**
   * Returns a sheet's DataProvider context token, creating it on first use.
   */ _contextOf = /*#__PURE__*/ new WeakSet(), /**
   * Returns the sheet of the current workbook that a DataProvider context names, or `null` for a
   * context of a removed sheet, of a replaced workbook, or of no sheet at all.
   */ _sheetOfContext = /*#__PURE__*/ new WeakSet(), /**
   * Returns a sheet's server view, creating an empty one on first use.
   */ _serverViewOf = /*#__PURE__*/ new WeakSet(), /**
   * Keeps a server sheet's latest response and forgets the fetch failure it replaces.
   */ _storeServerResult = /*#__PURE__*/ new WeakSet(), /**
   * Keeps the outcome of a request DataProvider made for a sheet the grid no longer shows. A
   * response's rows replace the sheet's data array rather than being written into it, so an array
   * the host declared (frozen, or observed by a framework) is never touched. The cell meta the sheet
   * kept is dropped with its old rows, the way a `loadData()` on the grid shown drops it. A failure waits in the
   * sheet's server view, and its error notification appears when the sheet is shown again. The
   * outcome of a request for a sheet that no longer exists is dropped, and so is one for the sheet
   * the grid shows (DataProvider reports it as detached only while it is disabled there): writing
   * it would overwrite the visible sheet's record behind the grid's back.
   */ _keepDetachedOutcome = /*#__PURE__*/ new WeakSet(), /**
   * Gives a duplicated sheet the original's last response, so its first visit shows it instead of
   * fetching. Failures waiting on the original stay with the original, and so does a fetch the
   * original still has running.
   */ _copyServerView = /*#__PURE__*/ new WeakSet(), /**
   * Tells the DataProvider plugin that the given sheets are gone for good, together with the
   * default context: the fetch the grid had running before the workbook was built, if any, is
   * aborted, and the work still queued for a discarded sheet is dropped.
   */ _releaseDataProviderContexts = /*#__PURE__*/ new WeakSet(), /**
   * Decides what a server sheet shows once a switch has brought it in: the error notifications
   * its requests left while it was not shown, then its last response, which the rows the grid
   * holds already answer (so its sort, filters, pager, and row numbers come back even while a
   * fetch still runs, and a failure of that fetch leaves them in place). After that, its own
   * fetch still running is waited for, the fetch error that came after the response is shown,
   * or a sheet without a response fetches for the first time, on the page and page size the
   * DataProvider plugin put the pager back to.
   */ _showServerSheet = /*#__PURE__*/ new WeakSet(), /**
   * Shows the fetch failure a server sheet kept while it was not shown: the error notification
   * appears over the sheet's last response, which the caller has already brought back, its
   * Refetch action fetching the sheet. Nothing is fetched automatically.
   */ _showStoredFetchFailure = /*#__PURE__*/ new WeakSet(), /**
   * Returns the array the grid currently works on. `loadData` assigns the caller's array
   * by reference, so this is the same array every cell edit mutates — storing it, rather
   * than a materialized copy, is what makes the design's "the grid works directly on the
   * active sheet's data array" invariant hold for the default sheet too.
   */ _getLiveSourceData = /*#__PURE__*/ new WeakSet(), /**
   * Points the active sheet's record at the array the grid currently works on. `loadData`
   * hands its array over by reference, but a `beforeLoadData` listener may substitute
   * another one, so the record is only guaranteed current right after this call.
   */ _syncActiveSheetData = /*#__PURE__*/ new WeakSet(), /**
   * Activates a sheet in the model, applies its settings and data, and brings the view
   * back to the state it was captured in. A sheet that was never visited gets a neutral
   * baseline instead, so it does not inherit the outgoing sheet's filters, hidden
   * indexes, merges, borders, or manual sizes.
   *
   * The departing sheet's runtime freeze is in its captured state by then, and it comes off the
   * table meta before the arriving settings are applied: left there, it would be in force during
   * that update (Pagination refuses to enable next to a frozen row), and `updateSettings()` keeps
   * such a shadow over a count equal to the previous grid-level one, so a sheet declaring the same
   * count opened unfrozen.
   */ _switchTo = /*#__PURE__*/ new WeakSet(), /**
   * Applies the sheet the model has just activated, and restores its view state. When this throws
   * before the sheet's data loaded, the grid still holds the departing sheet's rows, while the
   * arriving sheet's settings are applied over them and the neutral reset has already cleared their
   * filters, hidden rows, merges, and sizes. `#switchTo` then shows the departing sheet again, from
   * the view state captured a moment before: left at the arriving one, the next switch stored the
   * departing rows as the arriving sheet's data, and two tabs then shared one array; only pointing
   * the model back left the departing sheet without its view state, and the next switch away stored
   * that empty state as its own.
   */ _showSheet = /*#__PURE__*/ new WeakSet(), /**
   * Builds the initial workbook from the `sheets` setting; without one, from the sheets of the grid-level
   * formula engine instance (`#planEngineSheets`), or else wraps the grid's current data as `Sheet1`.
   * Returns the id of the sheet the top-level `data` belongs to: the opening sheet, unless an engine
   * workbook names another data tab or gives the data no tab (`null`, `#topLevelDataIgnored`).
   *
   * @returns {number|null}
   */ _buildInitialWorkbook = /*#__PURE__*/ new WeakSet(), /**
   * Returns the tabs of a workbook built from the grid-level `formulas.engine` (`planEngineWorkbook()`) and
   * the position of the opening one, or `null` when that is not an engine instance holding a sheet this grid
   * may list. Read once, when the workbook is built, so engine sheets added, removed, or renamed outside the
   * grid later are not followed. A `sheetName` the engine lacks, with no grid `data`, is reported, and no
   * engine sheet is made for it. Engine sheets other grids are bound to are left out, and a `sheetName` that
   * names one is reported. `dataIndex` is the position of the data tab when it is not the opening one (see
   * `#detachedDataTab`), else `null`. `ignoresData` tells that the grid's `data` gets no tab, because its
   * `sheetName` is bound to another grid.
   *
   * @param {object|null} detachedDataSheet The engine sheet a `sheetsBar: false` teardown left the data in.
   * @returns {object|null}
   */ _planEngineSheets = /*#__PURE__*/ new WeakSet(), /**
   * Returns the engine sheet the data tab binds to on a live enable after a `sheetsBar: false` teardown, or
   * `null` to plan the data tab as usual. It is the sheet the teardown left the top-level `data` in
   * (`#detachedDataSheet`), when it is in the same engine and the grid shows another sheet: that sheet opens
   * in place with the engine's content, and nothing writes the grid's `data` into it. A grid-level
   * `sheetName`, or a sheet now bound to another grid, keeps the usual plan.
   *
   * @param {object|null} detachedDataSheet The engine sheet a teardown left the data in.
   * @param {object} formulas The grid-level `formulas` setting.
   * @param {object} boundFormulas The same, with the `sheetName` the Formulas plugin is bound to.
   * @param {string[]} excludedNames The engine sheets other grids are bound to.
   * @returns {string|null}
   */ _detachedDataTab = /*#__PURE__*/ new WeakSet(), /**
   * Returns the grid-level `formulas` object a workbook is planned from. On a live grid (the bar enabled
   * after init, or enabled again) without a grid-level `sheetName`, the grid's rows already sit in the engine
   * sheet the Formulas plugin is bound to, so that sheet is named, and it becomes the data tab instead of a
   * new engine sheet.
   *
   * @param {object} formulas The grid-level `formulas` setting.
   * @returns {object}
   */ _withBoundSheetName = /*#__PURE__*/ new WeakSet(), /**
   * Builds a workbook from sheet entries: the host's `sheets` array (`declared`, so the bar writes into it),
   * or the tabs read from a formula engine. `activeIndex` is the opening sheet's position in the entries. An
   * entry without `data` starts with the rows `addSheet()` gives a new sheet (`#blankSheetData()`), keyed
   * like the opening sheet's rows, the ones the grid shows first (the first entry's when `activeIndex` names
   * no entry, as the opening sheet falls back to it).
   *
   * @param {Array} entries The sheet entries.
   * @param {boolean} declared Whether the entries are the host's `sheets` array.
   * @param {number} activeIndex The position of the opening sheet.
   */ _buildSheetsWorkbook = /*#__PURE__*/ new WeakSet(), /**
   * Registers every sheet of a workbook build in its formula engine. Every sheet but `openingSheet` is fed
   * its data, because the opening sheet's own load feeds it. With `openingSheet` `null` (a workbook read from
   * an engine) no sheet is fed: each engine sheet already holds its tab's content.
   *
   * @param {object|null} openingSheet The sheet the opening load feeds, or `null` to feed none.
   */ _registerWorkbookFormulaSheets = /*#__PURE__*/ new WeakSet(), /**
   * Applies a sheet's settings and data to the grid. Undeclared settings keys keep the grid-level
   * values (`#withBaselineFor`).
   *
   * Both go through core's `_applySettingsAndData()`, the order the grid's own initialization uses:
   * every plugin configures with no data-dependent work while the grid still holds the departing
   * sheet's rows, the arriving sheet's data loads with that configuration in force (sized to its own
   * `min*` values), and the work that reads the data (the `cell` option, ColumnSummary's endpoints,
   * CustomBorders, the sorting plugins' `initialConfig`) runs after the load, through each plugin's
   * `onDataReady()`. The `cell` option is restated on every switch (`#effectiveCellOption`), because
   * the load clears the cell meta it wrote. Without a view the grid is still being built, and the
   * plugins do that work from their own `afterInit` instead.
   *
   * With `restoresState` set the sheet returns with a stored view state. It then gets the ColumnSummary
   * endpoints it left with (`#captureColumnSummary`), and the merges its settings declare are not built:
   * the stored ones are restored instead, and the declared ones would win over the ones the user changed.
   *
   * `cellMeta` is the cell meta the sheet's rows carried when the user left it (`#captureCellMeta`). Core
   * writes it back in the meta phase, before the cell types expand, so it is ordinary cell meta again:
   * undo, a row or column change, and a later `loadData()` treat it as they treat any other. That meta is
   * the record of the sheet's custom borders too, so a declared `customBorders` array is not applied again
   * when it is given: the declared pass would replace the borders the user left with by the declared ones.
   * It is not given for a sheet whose rows a server response replaced while it was hidden, so the declared
   * borders apply to the fresh rows.
   */ _applySheet = /*#__PURE__*/ new WeakSet(), /**
   * Stores the order the formula engine holds the departing sheet in, when a sort or a move reached the
   * engine. The engine moves formula cells on every order it gets, and the sheet's data does not follow
   * (the Formulas plugin writes formula text back into the data only while the order is physical), so
   * the formulas the user saw on a sorted or moved sheet exist only in the engine. Loading the data again
   * and sorting it produced other formulas: `#REF!` in place of moved columns, other sums. A return with
   * the same data array, still as long as when the user left, takes the engine sheet over instead
   * (`#engineOrderToAdopt`). Nothing is stored for a sheet in physical order, whose data matches the
   * engine. A sheet whose engine sheet does not outlive the switch (`#keepsEngineSheet`) also stores the
   * engine sheet's content, which its return writes into the engine sheet it gets then.
   *
   * @param {object} sheet The departing sheet.
   */ _captureEngineOrder = /*#__PURE__*/ new WeakSet(), /**
   * Records whether the departing sheet shows formula text (`Formulas#showFormulas()`). The mode is kept
   * per sheet, like a sort or the filters: it lives on the Formulas plugin, so it carried over to the next
   * formulas sheet, while a sheet without formulas turned the plugin off and dropped it.
   *
   * @param {object} sheet The departing sheet.
   */ _captureFormulaText = /*#__PURE__*/ new WeakSet(), /**
   * Shows or hides formula text for the arriving sheet as the user left it, or hides it on a sheet the
   * user has not left with formula text shown.
   *
   * @param {object} sheet The arriving sheet.
   */ _restoreFormulaText = /*#__PURE__*/ new WeakSet(), /**
   * Returns the engine order a returning sheet takes over, or `null` when its data must be loaded into
   * the engine: nothing was stored, the host replaced or resized the data while the sheet was away, or
   * the engine no longer holds the sheet under its binding. An order stored with its content is handed
   * back while the sheet still has no engine sheet of its own to keep.
   *
   * @param {object} sheet The arriving sheet.
   * @returns {object|null}
   */ _engineOrderToAdopt = /*#__PURE__*/ new WeakSet(), /**
   * Whether the sheet's engine sheet outlives a switch away from it: the sheet names its `sheetName` in a
   * built engine instance, which the bar registers it in. A sheet that passes the `HyperFormula` class
   * (in its own settings or through the grid's) gets a new engine on every visit, and one without a
   * `sheetName` gets a new engine sheet.
   *
   * @param {object} sheet The sheet.
   * @returns {boolean}
   */ _keepsEngineSheet = /*#__PURE__*/ new WeakSet(), /**
   * Runs a sheet switch with the grid's order changes kept from the formula engine
   * (`Formulas#runWithEngineOrderHeld`), or as it is when the Formulas plugin is not registered.
   *
   * @param {Function} run The switch.
   * @param {object|null} engineOrder The engine order the arriving sheet takes over.
   */ _withEngineOrderHeld = /*#__PURE__*/ new WeakSet(), /**
   * Stores the departing sheet's ColumnSummary endpoints at the positions they hold now. A row or column
   * alteration moves an endpoint, while the sheet's settings keep naming the declared position, and a
   * return to the sheet applies those settings again: the summary was then written over the data cell
   * the alteration had moved into its old place. A return applies the stored endpoints instead
   * (`#applySheet`). Nothing is stored while the plugin is off or configured with a function, which
   * reads its settings again on every pass.
   *
   * @param {object} sheet The departing sheet.
   */ _captureColumnSummary = /*#__PURE__*/ new WeakSet(), /**
   * Stores the meta the `cell` option wrote on the departing sheet, by physical indexes. Core moves that meta
   * with its record on a row or column alteration, while the entries of the setting name visual positions,
   * which a reordering or trimming plugin of the sheet's own settings (a `manualRowMove` or `trimRows`
   * array) also changes during the load. A return that applied the entries again by their coordinates put a
   * declared `readOnly` on another record, on every round trip. A return hands the stored meta to core
   * instead (`#applySheet`), which puts it back by physical index and stores the `cell` setting as declared.
   * Nothing is stored while no `cell` entry is in force.
   *
   * @param {object} sheet The departing sheet.
   */ _captureCellOption = /*#__PURE__*/ new WeakSet(), /**
   * Returns the meta the `cell` option wrote on the grid, by physical indexes, or `null` while no `cell`
   * entry is in force.
   *
   * @returns {object[]|null}
   */ _exportCellOption = /*#__PURE__*/ new WeakSet(), /**
   * Stores the imported cell style rules of a sheet, when the user leaves it or before `updateSheetSettings()`
   * changes `importFile` on the visible one. Its cells carry the classes of the file
   * imported into it, in their cell meta, while the grid has one imported stylesheet, so a later import into
   * another sheet replaced the rules those classes needed, and a sheet that turns ImportFile off removed them.
   * The arriving sheet gets its own rules back (`#restoreImportedStyles`). A sheet that leaves with no rules
   * has its entry removed. While ImportFile is off on the sheet (`importFile: false`), the entry is kept as it
   * is: the plugin holds nothing then, and the rules come back once the sheet turns it on again.
   *
   * @param {object} sheet The departing or visible sheet.
   */ _captureImportedStyles = /*#__PURE__*/ new WeakSet(), /**
   * Returns the imported cell style rules the grid holds, or `null` while ImportFile is off or holds none.
   *
   * @returns {object|null}
   */ _exportImportedStyles = /*#__PURE__*/ new WeakSet(), /**
   * Puts a sheet's imported cell style rules in the grid's stylesheet, or removes the stylesheet when the
   * sheet kept none. Runs when the sheet's rows load (`#onAfterSheetLoad`), and when `updateSheetSettings()`
   * turns ImportFile on for the visible sheet; while ImportFile is off there is no stylesheet to fill.
   *
   * @param {object} sheet The arriving sheet.
   */ _restoreImportedStyles = /*#__PURE__*/ new WeakSet(), /**
   * Returns a sheet's imported cell style rules as they stand now: ImportFile's live rules while the sheet is
   * shown with the plugin on, otherwise the rules the bar stored for it (`#captureImportedStyles`), which a
   * visible sheet that turned the plugin off still has.
   *
   * @param {object} sheet The sheet.
   * @returns {object|null}
   */ _importedStylesOf = /*#__PURE__*/ new WeakSet(), /**
   * Gives a duplicated sheet what an import left on its original: the imported cell style rules, as the
   * original holds them now (the copy's data carries the same classes), and the keys the import wrote, which
   * the copy's settings carry too, so a `sheetsBar: false` teardown on the copy keeps that layout on the grid
   * as it does on the original.
   *
   * @param {object} original The sheet that was duplicated.
   * @param {object} copy The duplicate.
   */ _copyImportedState = /*#__PURE__*/ new WeakSet(), /**
   * Gives a duplicated sheet the `cell`-option meta of its original as the original holds it now. The copy's
   * data is a copy of the original's rows, in the same physical order, so the copy's first visit puts that
   * meta back by physical index like a return does, for the reason `#copyColumnSummaryEndpoints` gives the
   * summaries.
   *
   * @param {object} original The sheet that was duplicated.
   * @param {object} copy The duplicate.
   */ _copyCellOption = /*#__PURE__*/ new WeakSet(), /**
   * Gives a duplicated sheet the whole view state of its original, so the copy opens the way its original
   * looks: the grid's state when the original is shown, or the state it left with otherwise. The selection
   * and the scroll position are the neutral ones: the copy is a tab the user has not been on. The copy's
   * data is a copy of the original's rows in the same physical order, so its first visit restores the state
   * like a return does, and `afterSheetTabStateRestore` fires for it. Every value is copied, so a change on
   * one sheet does not reach the other, the kept cell meta by the rule `#cloneCellMeta` gives. An original
   * that was never shown has no view state, and neither has its copy.
   *
   * @param {object} original The sheet that was duplicated.
   * @param {object} copy The duplicate.
   */ _copyViewState = /*#__PURE__*/ new WeakSet(), /**
   * Gives a duplicate of a hidden sheet the marks `updateSheetSettings()` left on its original
   * (`#dropKeptStateFor`): the view-state parts, the merges, the borders, and the page size declared anew
   * while the original was hidden. The copy takes the original's settings and its kept view state, so
   * without the marks its first visit restored the kept parts over the new settings, and the copy showed
   * what the original showed before the update.
   *
   * @param {object} original The hidden sheet that was duplicated.
   * @param {object} copy The duplicate.
   */ _copyRedeclaredState = /*#__PURE__*/ new WeakSet(), /**
   * Takes a grid-level `cell` set through `updateSettings()` outside a switch as the value every sheet
   * without its own `cell` restates (`#gridCellOption`), and drops the meta those sheets stored, which
   * describes the previous value: a return put it back over the new one. An unchanged value changes
   * nothing. An update made while the active sheet declares its own `cell` never reaches this method: the
   * settings filter takes it off the payload as the grid-level value (`#filterGridSettings`).
   *
   * @param {object} newSettings The settings passed to `updateSettings()`.
   */ _refreshGridCellOption = /*#__PURE__*/ new WeakSet(), /**
   * Takes a grid-level `cell` as the value restated for every sheet without its own, and drops the `cell`
   * meta those sheets stored for the previous value. A structurally equal value changes nothing.
   *
   * @param {*} value The grid-level `cell`.
   */ _takeGridCellOption = /*#__PURE__*/ new WeakSet(), /**
   * Gives a duplicate of the sheet the grid shows the values its ColumnSummary destination cells held
   * before the summary results. The grid's data holds the results, and a deep copy of it would sum them
   * again on its first visit (a total of 6 came back as 12). A hidden sheet's data already holds the
   * original values: the switch away gave them back.
   *
   * @param {object} original The sheet that was duplicated.
   * @param {object} copy The duplicate.
   */ _restoreSummaryValuesInCopy = /*#__PURE__*/ new WeakSet(), /**
   * Gives a duplicated sheet the ColumnSummary endpoints its original holds now, written into the copy's
   * own settings. The copy's data is a copy of the original's, with every summary at the position a row
   * or column alteration moved it to, and the copy opens as a first visit, so the declared positions
   * would write the summary over the data cell that moved into their place.
   *
   * @param {object} original The sheet that was duplicated.
   * @param {object} copy The duplicate.
   */ _copyColumnSummaryEndpoints = /*#__PURE__*/ new WeakSet(), /**
   * Returns the `cell` value to apply after the arriving sheet's `loadData()`, or `null` when there is
   * none. `loadData()` clears every cell meta object, the ones the `cell` option wrote included, so the
   * option is applied after it on every switch: the sheet's own entries, the grid-level ones when the
   * sheet declares none, and `[]` when the baseline holds no grid-level value, which removes the
   * entries the departing sheet declared from core's record of them. A workbook where neither the
   * grid nor any sheet declares an entry applies nothing, so its switch keeps one settings update.
   *
   * @param {object} settings The settings `#withBaselineFor` built for the arriving sheet.
   * @returns {Array|null}
   */ _effectiveCellOption = /*#__PURE__*/ new WeakSet(), /**
   * Hands the opening sheet's hooks and `cell` entries to core's init settings pass. The bar applies the
   * opening sheet from `beforeInit`, and core then runs that pass with the grid's settings: it registers
   * the grid-level callback of every hook again, replacing the one the sheet declared, and applies the
   * grid-level `cell` after its first load, which clears the cell meta the sheet's own entries wrote.
   * `Core#_replaceInitPassSettings()` makes the pass apply the sheet's values instead, once, with no
   * settings update of their own: applying them again afterwards through `updateSettings()` fired
   * `afterUpdateSettings` before `afterInit`, updated every plugin and ran the validators once more. The
   * grid-level callback each hook replaced goes into the settings baseline, so a switch to another sheet
   * restores it.
   *
   * @param {object|undefined} sheetSettings The opening sheet's own settings.
   */ _handOpeningSheetToInitPass = /*#__PURE__*/ new WeakSet(), /**
   * Returns the part of the opening sheet's settings that core's own init settings pass would undo
   * (its hook callbacks and its `cell` entries), or `null` when there is none.
   *
   * @param {object|undefined} sheetSettings The opening sheet's own settings.
   * @returns {object|null}
   */ _takeInitPassSettings = /*#__PURE__*/ new WeakSet(), /**
   * Returns the tab that stands where a removed sheet used to be, or the last tab when the
   * removed sheet was itself the last one.
   *
   * @param {number} position The removed sheet's index in tab order.
   * @returns {HTMLElement|null} The tab to hand the focus to, or `null` when none is left.
   */ _neighbourTabOf = /*#__PURE__*/ new WeakSet(), /**
   * Expands a sheet's settings with the grid-level value of every key another sheet has
   * overridden but this one does not declare.
   *
   * A sheet's settings are applied with `updateSettings()`, which only knows the keys it is
   * given — so without this, a `columns` array declared by one sheet would still be in force on
   * the next sheet, describing data that no longer exists. The grid-level value of each key is
   * captured the first time a sheet overrides it, which is the last moment it is still the
   * grid's own.
   *
   * The bar introduces the incompatibility between a grid-level `dataProvider` and a multi-sheet
   * workbook (most sheets have no server of their own), so it owns blocking it, rather than the
   * plugin conflict registry, which would also block a sheet's own provider. A sheet without a
   * `dataProvider` of its own (a missing key, or a falsy value) gets `null`; the grid-level value
   * stays in the baseline, captured when the workbook started, so a genuine teardown gives it
   * back. The `null` is only added while there is a `dataProvider` to take off the grid (a
   * baseline one, or the one a previous sheet applied), so a workbook where nobody declared a
   * `dataProvider` never sends the key at all. The baseline never reads `dataProvider` from the
   * grid: a grid-level value was captured before the workbook was built, so the grid holds a
   * sheet's own `dataProvider` by now (after a rebuild, the departing sheet's), and a teardown must
   * not give that back as if it were the grid's.
   *
   * @param {object|undefined} settings The sheet's own settings.
   * @returns {object|null} The settings to apply, or `null` when there is nothing to apply.
   */ _withBaselineFor = /*#__PURE__*/ new WeakSet(), /**
   * Lists the init-only options (`layoutDirection`, `renderAllRows`, `renderAllColumns`, `ariaTags`) the grid
   * refuses to update. The list is empty while the grid is still being built, because the opening sheet
   * may set them then.
   *
   * @returns {string[]}
   */ _initOnlyOptions = /*#__PURE__*/ new WeakSet(), /**
   * Lists the names of the init-only options, whether or not the grid has finished initializing. The
   * settings baseline skips them at any time: the grid never changes them after the opening sheet applied
   * its own, so there is nothing to restore, even for a switch made from an `afterInit` listener.
   *
   * @returns {string[]}
   */ _initOnlyOptionNames = /*#__PURE__*/ new WeakSet(), /**
   * Takes the init-only options (`layoutDirection`, `renderAllRows`, `renderAllColumns`, `ariaTags`) out of
   * the settings of a sheet once the grid is initialized, and warns once per option. The grid refuses an
   * update of those options, so a sheet that declared one would make its first tab switch throw. The opening
   * sheet is applied while the grid is still being built, and keeps them.
   *
   * @param {object} settings The settings of a sheet.
   * @returns {object} `settings`, or a copy without the init-only options.
   */ _withoutInitOnlyKeys = /*#__PURE__*/ new WeakSet(), /**
   * Makes every plugin option a payload sets as an object complete: the plugin's defaults for the keys
   * (`_getObjectSettingDefaults()`), then the grid-level object when the sheet declares the option itself,
   * then the payload's object. A plugin merges an object into the previous one, so a key one sheet set
   * stayed on every sheet opened after it that left the key out, over the grid-level value too. Plain
   * `updateSettings()` keeps merging; only the bar's own writes send a complete object.
   *
   * @param {object} payload The settings about to be applied.
   * @param {object} [ownSettings] The sheet's own settings, when the payload applies a sheet.
   * @returns {object} The payload, or a copy with the objects completed.
   */ _withOwnOptionObjects = /*#__PURE__*/ new WeakSet(), /**
   * Merges each plugin option object of `changes` into the object the sheet already sets for it, the way
   * {@link Core#updateSettings} merges it into the plugin's previous one, for the plugins that merge an
   * object setting (`#objectSettingDefaultsOf`). Without it, `updateSheetSettings()` replaced the sheet's
   * object, so a key the sheet declared and the call left out took its default.
   *
   * @param {object} changes The settings `updateSheetSettings()` got.
   * @param {object} ownSettings The sheet's own settings before the call.
   * @returns {object} `changes`, or a copy with the objects merged.
   */ _mergedOptionObjects = /*#__PURE__*/ new WeakSet(), /**
   * Returns the defaults of the object form of the option `key`, from the plugin registered under that
   * option on this grid, or `null` when no such plugin merges an object setting. The keys with rules of
   * their own (`SELF_BASELINED_KEYS`) are left as sent: a `dataProvider` is told apart by its identity.
   *
   * @param {string} key The option key.
   * @returns {object|null}
   */ _objectSettingDefaultsOf = /*#__PURE__*/ new WeakSet(), /**
   * Applies settings `updateSheetSettings()` merged into the visible sheet's own. A key no sheet set before
   * gets its grid-level value recorded first, as `#withBaselineFor` does on a switch, so the sheets that do not
   * declare it get that value back. The write passes the settings filter (`#isApplyingOwnSettings`), which
   * would otherwise take a key the sheet declares off the payload as a grid-level value.
   *
   * @param {object} changes The settings to apply.
   * @param {object} ownSettings The visible sheet's own settings, the changes included.
   */ _applyToVisibleSheet = /*#__PURE__*/ new WeakSet(), /**
   * Records the grid-level value of each key no sheet set before, as `#withBaselineFor` does on a switch, so
   * the sheets that do not declare the key get that value back.
   *
   * @param {string[]} keys The keys about to become the visible sheet's own.
   */ _recordBaselineFor = /*#__PURE__*/ new WeakSet(), /**
   * Makes the settings an import applies the visible sheet's own, the way `updateSheetSettings()` does: an
   * import lays the file out on the sheet shown. Before, they stayed grid-level values, so the imported
   * columns, locks, sizes, hidden indexes and headers reached every sheet that does not declare the key,
   * and a sheet that declares it got its declared value back on its next return. The grid-level value of a
   * key no sheet set before goes into the baseline first, while core has not applied the payload yet. A
   * value the import resets with `undefined` is kept as `null`, the value that clears on a switch. The
   * sheet's record gets a new `settings` object, so the entry in the host's `sheets` array keeps the one
   * it declared.
   *
   * @param {object} settings The payload ImportFile passed to `updateSettings()`.
   */ _keepImportedSettings = /*#__PURE__*/ new WeakSet(), /**
   * Drops what a hidden sheet kept from the user's last visit for the keys `updateSheetSettings()` changed,
   * so its next visit applies the new values. A return otherwise restores the kept state in place of the
   * declared one, and a change made while the sheet was hidden was lost: the `cell` meta by physical index
   * (`#cellOptionStates`), the column summary positions (`#columnSummaryStates`), the merges, the borders,
   * and every view-state part (`#redeclaredParts`, reset on the next visit and left to the settings). A
   * frozen count is written into the kept state instead, because one part holds all four counts.
   *
   * @param {Sheet} sheet The hidden sheet.
   * @param {object} changes The settings that changed.
   */ _dropKeptStateFor = /*#__PURE__*/ new WeakSet(), /**
   * Applies a `pagination` value `updateSheetSettings()` gave a hidden sheet to the page the sheet kept, in the
   * order the calls came: an `initialPage` moves the kept page there, as `updateSettings()` moves the grid's
   * page, and the next visit shows the kept page in the new page size (`#withCurrentPageSize`). Resetting the
   * page instead made one call with `initialPage` win over every later call without it.
   *
   * @param {Sheet} sheet The hidden sheet.
   * @param {*} value The new `pagination` value.
   */ _redeclarePage = /*#__PURE__*/ new WeakSet(), /**
   * Returns the view state a return restores its viewport from. After `updateSheetSettings()` gave the sheet a
   * `pagination` value, the kept page comes back in the page size the sheet's settings now set, clamped to the
   * pages there are, the way `updateSettings()` treats the page on the grid; the kept page size would otherwise
   * win over the new one.
   *
   * @param {Sheet} sheet The arriving sheet.
   * @param {object} viewState The sheet's kept view state.
   * @returns {object}
   */ _withCurrentPageSize = /*#__PURE__*/ new WeakSet(), /**
   * Takes the custom borders out of the cell meta a hidden sheet kept in its view state, where the borders
   * live, and marks the sheet so its next visit applies the declared borders.
   *
   * @param {object} sheet The hidden sheet.
   */ _dropKeptBorders = /*#__PURE__*/ new WeakSet(), /**
   * Makes the settings callbacks of each hook the payload sets exactly the callbacks the arriving sheet runs
   * with, before the payload is applied (`Hooks#_replaceFromSettings()`). Core's own path cannot: a function
   * in the settings replaces only the earlier settings function, and an array is added beside the earlier
   * callbacks, so the departing sheet's callbacks kept running on the arriving sheet, and after a teardown,
   * whenever either value was an array. A function keeps the place of the one it replaces, so a switch
   * leaves the order of the settings callback and the `addHook()` listeners alone. A grid-level array keeps
   * running beside a sheet's own callback, as it always did: it is registered again after the sheet's. A
   * `null` value needs nothing here, because core removes the settings callbacks for it.
   *
   * A switch, the baseline restore and `updateSheetSettings()` arm `#pendingHookSync` right before their
   * write, and the sync runs from `#filterGridSettings`, which core calls with the payload the earlier
   * filters returned. It must read that payload, not the one the bar built: the Angular wrapper's filter
   * swaps a declared hook for the function that runs it in Angular's zone, and core then registers that
   * function, so a sync of the raw callback left it in place and the hook ran outside the zone, or twice
   * beside an `addHook()` registration of the same callback. The bar's filter is therefore added before the
   * workbook is built, and it runs after every filter added before it.
   *
   * @param {object} payload The payload core is about to apply.
   */ _runPendingHookSync = /*#__PURE__*/ new WeakSet(), /**
   * Makes the settings callbacks of each hook the payload sets exactly the callbacks the arriving sheet runs
   * with (see `#runPendingHookSync`).
   *
   * @param {object} payload The settings about to be applied.
   * @param {object} [ownSettings] The arriving sheet's own settings.
   */ _syncSettingsHooks = /*#__PURE__*/ new WeakSet(), /**
   * Re-renders the tab strip against the current model state and recomputes
   * paging arrow visibility.
   */ _refreshUI = /*#__PURE__*/ new WeakSet(), /**
   * Runs a switch as a view change for EmptyDataState (`_runViewChange()`, `@private`), so the overlay a sheet
   * without rows showed hides without selecting the first cell of the arriving sheet: a sheet the user has not
   * visited opens with nothing selected, and a visited one with the selection it kept.
   *
   * @param {Function} run The switch.
   */ _asViewChange = /*#__PURE__*/ new WeakSet(), /**
   * Gives a view state captured under an open dialog the selection the dialog stashed. A dialog (the
   * Loading overlay among them) clears the grid's selection while it is open and puts it back when it
   * hides, so the departing sheet's capture recorded none, and the dialog's stash was then replaced by
   * the arriving sheet's selection (`Dialog#_adoptViewSelection()`): the departing sheet lost its
   * selection for good.
   *
   * @param {object} viewState The captured view state.
   * @returns {object} The same view state, with the dialog's stashed selection when one is open.
   */ _withDialogSelection = /*#__PURE__*/ new WeakSet(), /**
   * Keeps the cell a keyboard user left the grid on as the sheet's selection. A <kbd>Tab</kbd>
   * out of the grid into the bar deselects the cell and leaves it only as the grid's re-entry
   * cell, which the arriving sheet's load drops, while a press on the bar keeps the selection
   * (the bar is exempt from the outside-click deselect). Without this, a keyboard user came back
   * to a sheet with no selection where a pointer user found their cell. Only a <kbd>Tab</kbd> out
   * counts: a selection the user or the host cleared on purpose (an outside click, `deselectCell()`)
   * stays cleared.
   *
   * @param {object} viewState The view state captured from the departing sheet.
   * @returns {object} The same view state, with the re-entry cell as its selection when it had none.
   */ _withTabReentryCell = /*#__PURE__*/ new WeakSet(), /**
   * Names the grid after the sheet it shows: the grid's root (the `treegrid`) points at the
   * active tab's label through `aria-labelledby`, so a screen reader entering the grid hears
   * which sheet it is in. A switch writes the arriving tab's label `id`. A rename updated in
   * place changes the label's text only, which every browser follows. A rename ended in the tab
   * rebuilds the tab, and the new label takes the `id` back from the hidden span that kept the
   * saved name during the edit (`TabStrip#startRename()`). Firefox kept the name it read from that
   * span, so NVDA named the grid by the old name. When another element holds the `id` than at the
   * last sync, the attribute is therefore removed and set back in one task, which makes Firefox
   * read the name again. Writing the same value alone does nothing: the browser skips it.
   * A name the host gave the grid (an `aria-label` or an `aria-labelledby` the bar did not
   * write) is left alone, and nothing is written while `ariaTags` is off.
   */ _syncGridName = /*#__PURE__*/ new WeakSet(), /**
   * Starts watching the grid root for a name the host writes later. Without it the bar's
   * `aria-labelledby`, which wins over an `aria-label`, kept naming the grid after the sheet until
   * the next repaint of the bar.
   *
   * @param {HTMLElement} root The grid's root element.
   */ _watchHostGridName = /*#__PURE__*/ new WeakSet(), /**
   * Whether the host named the grid itself.
   *
   * @param {HTMLElement} root The grid's root element.
   * @returns {boolean} `true` when the root carries a name the bar did not write.
   */ _hostNamesGrid = /*#__PURE__*/ new WeakSet(), /**
   * Takes the name the bar gave the grid off again, when the bar is turned off.
   */ _clearGridName = /*#__PURE__*/ new WeakSet(), /**
   * Opens the "all sheets" menu anchored below the `≡` control.
   */ _openAllSheetsMenu = /*#__PURE__*/ new WeakSet(), /**
   * Opens a tab's context menu anchored below its chevron.
   */ _openTabMenu = /*#__PURE__*/ new WeakSet(), /**
   * Runs a mutating operation through one chokepoint: a cancellable before-hook, the
   * mutation itself, and the after-hook, in that order. `mutate` returns `false` to
   * signal the model rejected the operation (no after-hook fires) or the payload
   * passed to `toAfterArgs` on success. `mutate` is responsible for calling
   * `#refreshUI()` itself before returning a successful payload, so the tab strip is
   * always repainted before the after-hook runs.
   *
   * A workbook change requested by a before-hook listener is refused, because the change the
   * listener was told about would then run on another workbook state. And the change stops when a
   * listener destroyed the grid, turned the bar off, or replaced the workbook (`#isLive`).
   */ _commit = /*#__PURE__*/ new WeakSet(), /**
   * Commits a tab rename, and tells how it ended, so the bar announces a refusal for what it was:
   * `'renamed'`; `'unchanged'` for a blank or unchanged name (or no such sheet), which reverts with
   * nothing to tell; `'taken'` when another sheet, in the bar or in the formula engine, already has the
   * name; `'refused'` when a `beforeSheetTabRename` listener cancels it or the host's `sheets` entry
   * cannot be written. Every refusal restores the tab strip's rendered state.
   *
   * @param {number} id The sheet's id.
   * @param {string} newName The requested name.
   * @param {string} [source] Operation source tag.
   * @returns {string}
   */ _commitRename = /*#__PURE__*/ new WeakSet(), /**
   * Writes a sheet's new name into its entry of the host's `sheets` array, the way an edit writes into the
   * host's `data`, so the array the host keeps describes the workbook as it is. The entry is the host's own
   * object; a frozen one never gets here (`#canWriteDeclaredName` refuses the rename first).
   *
   * @param {number} id The renamed sheet.
   * @param {string} name Its new name.
   */ _writeDeclaredName = /*#__PURE__*/ new WeakSet(), /**
   * Records a rename that renamed a formula engine sheet as an undo step, which renames the tab back (and
   * a redo renames it again). The steps recorded before it hold formula text with the old name, and the
   * engine knows only the new one: undoing an older row removal put `=Prices!A1` back into a workbook
   * whose sheet is `Costs`, and the cell showed `#REF!`. Undone in order, the rename goes first, and
   * every older step meets the name its text was written with. Only a `beforeSheetTabRename` listener's
   * veto leaves the step on its stack. A step whose bar was turned off or replaced, whose sheet was removed,
   * or whose name another sheet took since, passes as done: kept on the stack, it was the step every undo
   * hit again, and the older steps could not be reached. Nothing is recorded while UndoRedo is off.
   *
   * @param {number} id The renamed sheet.
   * @param {string} oldName Its name before the rename.
   * @param {string} newName Its name after it.
   * @param {string} source The operation source.
   */ _recordRenameStep = /*#__PURE__*/ new WeakSet(), /**
   * Removes a sheet. When it is the currently active one, first activates the
   * neighbor the model will pick (so the grid runs its normal view-state
   * capture/restore switch) before removing it. Refuses to remove the last sheet.
   * Unless the bar's motion is instant, a copy of the removed tab fades out toward the inline
   * start while the tabs after it slide to close the gap.
   */ _removeSheet = /*#__PURE__*/ new WeakSet(), /**
   * Takes a removed sheet's declared entry out of the configured `sheets` arrays, so its rows
   * do not stay resident for the grid's life — the model drops its reference, but the settings
   * object would keep holding the data the way `Core` would without its own `loadData` sync of
   * the `data` setting. The grid-level and the plugin-level array are usually one object;
   * both are pruned when they are not.
   */ _pruneDeclaredSheet = /*#__PURE__*/ new WeakSet(), /**
   * Moves a sheet one tab position toward the given direction (`1` = right,
   * `-1` = left). Under RTL, the tab strip's visual right is the model's lower
   * index, so the direction is mirrored before it is applied to the model.
   */ _moveSheet = /*#__PURE__*/ new WeakSet(), /**
   * Moves a sheet to an absolute index through the cancellable hook pair.
   *
   * Unless the move comes from a drag, which already put the tab in its place, the tabs slide
   * from their old places to the new ones, and the strip reveals the moved tab.
   *
   * @param {number} id The sheet id.
   * @param {number} to The target index.
   * @param {string} source The operation source reported to the hooks.
   * @param {boolean} [slide=true] Whether the tabs slide to their new places.
   * @returns {boolean} `true` when the sheet moved.
   */ _moveSheetToIndex = /*#__PURE__*/ new WeakSet(), /**
   * Duplicates a sheet with a derived unique name. A duplicate is treated as an add,
   * so it fires the same `beforeSheetTabAdd`/`afterSheetTabAdd` hooks as `addSheet`.
   */ _duplicateSheet = /*#__PURE__*/ new WeakSet(), /**
   * Registers the bar as a focus scope, so <kbd>Tab</kbd> walks into it from the grid and out
   * of it again, and the bar's shortcut context is active while the focus is inside it.
   */ _registerFocusScope = /*#__PURE__*/ new WeakSet(), /**
   * Unregisters the bar's focus scope.
   */ _unregisterFocusScope = /*#__PURE__*/ new WeakSet(), /**
   * Binds the bar's keys in its shortcut context: <kbd>Enter</kbd> and <kbd>Space</kbd>
   * activate the focused tab, the arrows and <kbd>Home</kbd>/<kbd>End</kbd> move the focus
   * along the strip, and <kbd>Escape</kbd> abandons a drag.
   *
   * The activation stops the event on its way: opening a menu hands the keyboard to the menu,
   * and the same keystroke would otherwise reach the menu's own listener and run its first
   * item. The rename input is left alone — it owns its keys.
   */ _registerShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Removes the bar's shortcuts from its context.
   */ _unregisterShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Registers a sheet in the shared formula engine its settings point at, so a formula on
   * another sheet can reference it before it has ever been activated. Without this, such a
   * reference reads `#REF!` until the first visit feeds the engine.
   *
   * Only a sheet that names a built engine instance is registered. One without a `sheetName` is
   * registered under its tab name in a workbook build, and under a free engine name based on it when
   * it is added at runtime: the Formulas plugin would otherwise keep the engine sheet the grid was
   * bound to before the switch and write this sheet's data into it. A sheet handing over the
   * `HyperFormula` class instead gets an engine of its own per enable, which no other sheet can
   * reference — worth a warning when a `sheetName` suggests the intent was a shared workbook.
   */ _registerFormulaSheet = /*#__PURE__*/ new WeakSet(), /**
   * Returns the engine sheet name a declared `sheetName` binds under before any claim is checked. A name the
   * tab stores normalized (`clampSheetName()`: a line break becomes a space) binds under the tab's name,
   * unless the engine already holds the declared one: the model and the engine then agree, and a rename
   * reaches the engine. Before, the engine kept `Q1\nQ2` beside a tab named `Q1 Q2`, and a rename left the
   * engine on the old name. Resolved before the claim, so a later sheet asking for the tab's name is seen as
   * a collision.
   *
   * @param {object} sheet The sheet being registered.
   * @param {object} engine The engine.
   * @param {string} requested The engine sheet name the sheet asks for.
   * @returns {string}
   */ _tabBoundEngineName = /*#__PURE__*/ new WeakSet(), /**
   * Returns the engine sheet names the sheets of a workbook build ask for, per engine, in lower case: the
   * `sheetName`, or the tab name of a sheet bound without one, after the tab-name remap
   * (`#tabBoundEngineName`). Read before the build registers any sheet.
   *
   * @returns {WeakMap<object, Set<string>>}
   */ _collectEngineNameRequests = /*#__PURE__*/ new WeakSet(), /**
   * Moves the running build's claim to the name the sheet was bound under, when the engine reported back
   * another name than the one claimed (`engine.addSheet()` can normalize it), so a later sheet asking for
   * the bound name is seen as a collision.
   *
   * @param {object} engine The engine.
   * @param {string} claimedName The name the claim was recorded under.
   * @param {string} boundName The name the sheet was bound under.
   */ _recordBoundEngineName = /*#__PURE__*/ new WeakSet(), /**
   * Returns the engine sheet name a sheet of the running workbook build binds to: the requested one,
   * unless an earlier sheet of the build bound to it (the engine compares names without regard to
   * case), in which case it is a free numbered name that no sheet of the build asks for, with a warning.
   * Formula text is not rewritten, so a reference to the requested name reads the earlier sheet. An
   * engine sheet no earlier sheet of the build bound to is reused, so a sheet still binds to an engine
   * sheet the host built for it. Outside a build it returns the requested name.
   *
   * @param {object} sheet The sheet being registered.
   * @param {object} engine The engine.
   * @param {string} requested The engine sheet name the sheet asks for.
   * @returns {string}
   */ _claimEngineName = /*#__PURE__*/ new WeakSet(), /**
   * Adds the sheet to `engine` under `requestedName` when the engine does not hold it yet, and feeds it
   * the sheet's data. The sheet's `formulas.sheetName` follows the name it is bound to, which it returns.
   */ _feedFormulaSheet = /*#__PURE__*/ new WeakSet(), /**
   * Returns a function that quotes every sheet name in a formula that `engine` cannot read without
   * quotes (`#sheetNameText`), asking the engine once per name.
   *
   * @param {object} engine The engine.
   * @returns {Function}
   */ _formulaQuoterFor = /*#__PURE__*/ new WeakSet(), /**
   * Returns the content the bar feeds `engine` with the quotes the engine needs around a sheet name it
   * cannot read unquoted (`=Лист2!A1` becomes `='Лист2'!A1`), the rule the Formulas plugin applies to
   * every formula it writes into the engine. A row with nothing to quote is kept, and a changed row is
   * a copy, so the host's data is never written.
   *
   * @param {object} engine The engine.
   * @param {Array} content The rows to feed.
   * @returns {Array}
   */ _readableEngineContent = /*#__PURE__*/ new WeakSet(), /**
   * Registers a duplicated sheet in the engine of its original, as a copy of the original's engine sheet.
   * A copy is a sheet of its own, so a reference the original makes to itself by name (`=Budget!B1` on
   * `Budget`) names the copy in the copy, as spreadsheet apps duplicate a sheet; kept as it was, the
   * copy's formulas read the original's cells and ignored the copy's own. The original's sheet-scoped
   * named expressions are copied too, with the same change, before the copy's content is fed: without
   * them its formulas read `#NAME?`.
   *
   * An original the engine holds sorted or with moved rows or columns (`engineOrder`) has formulas the
   * engine alone knows (see `#captureEngineOrder`), and the duplicated data keeps the old text in the
   * physical order. Seeded with that data, the copy's first visit loaded it and moved it into the copied
   * order, which turned the references of moved cells into `#REF!` and other sums. So the copy's engine
   * sheet takes the original's engine content, in the original's engine order, and the copy stores that
   * order as one left by the user: its first visit takes the engine sheet over, as a return does.
   *
   * @param {object} sheet The copy.
   * @param {object} engine The engine.
   * @param {string} originalName The original's engine sheet name.
   * @param {string} copyName The copy's engine sheet name.
   * @param {object|null} [engineOrder] The order the engine holds the original in, when it is not physical.
   */ _registerFormulaCopy = /*#__PURE__*/ new WeakSet(), /**
   * Writes the original's engine content into the copy's engine sheet, with the references the original
   * makes to itself pointed at the copy, and stores the original's engine order for the copy, bound to the
   * copy's engine sheet and its own data, so its first visit takes the engine sheet over
   * (`#engineOrderToAdopt`).
   *
   * @param {object} sheet The copy.
   * @param {object} engine The engine.
   * @param {number} originalId The original's engine sheet id.
   * @param {number} copyId The copy's engine sheet id.
   * @param {object} engineOrder The order the engine holds the original in.
   * @param {Function} repoint Points the original's references to itself at the copy.
   */ _seedCopyInEngineOrder = /*#__PURE__*/ new WeakSet(), /**
   * Stores the original's engine order, with its engine sheet's content, for a copy that gets an engine
   * sheet of its own on every visit (`#keepsEngineSheet`). The copy takes the original's row and column
   * order over (`#copyViewState`) while its data keeps the original's physical text, so its first visit
   * loaded that text and put the order on it, which gave `#REF!` for a moved column. With the order
   * stored, the first visit writes the content and takes the order over, like a return.
   *
   * @param {object} original The original sheet.
   * @param {object} sheet The copy.
   */ _copyEngineContentOrder = /*#__PURE__*/ new WeakSet(), /**
   * Returns the order the engine holds `original` in, when a sort or a move reached the engine, or `null`
   * when the engine holds it in the physical order its data has: the active sheet's order is read from
   * the Formulas plugin, and a hidden sheet's is the one it left with, while its data and its engine sheet
   * are still the ones that order describes.
   *
   * @param {object} original The original sheet.
   * @param {object} formulas The original's formulas setting.
   * @returns {object|null}
   */ _engineOrderOf = /*#__PURE__*/ new WeakSet(), /**
   * Takes a removed sheet out of the formula engine it was bound to, so formulas on the
   * remaining sheets stop calculating against data that no longer has a tab, and the name
   * becomes free for a later sheet or rename to take.
   */ _removeFormulaSheet = /*#__PURE__*/ new WeakSet(), /**
   * Runs an engine call the bar makes as one write: when it ends, every grid on that engine whose
   * sheet the call recalculated paints once (see `Formulas#runEngineWrite`). The write is scoped
   * through the bar's Formulas plugin even while that plugin is off or bound to another engine,
   * so a standalone grid on `engine` paints too.
   *
   * @param {object} engine The engine.
   * @param {Function} run The engine call.
   */ _withEngineWrite = /*#__PURE__*/ new WeakSet(), /**
   * Recalculates the writes a grid holds on `engine` (the `formulas.batchEvaluation` setting) before the bar
   * reads a value or serialized content from it, which the engine refuses while its evaluation is suspended
   * (see `Formulas#flushEngineEvaluation`). Through the bar's Formulas plugin, like `#withEngineWrite()`.
   *
   * @param {object} engine The engine.
   */ _flushEngine = /*#__PURE__*/ new WeakSet(), /**
   * Runs `run` as one write on each distinct engine of `engines`, so a workbook build that feeds many
   * sheets paints the other grids once per engine, not once per fed sheet.
   *
   * @param {Array<object>} engines The engines the build writes.
   * @param {Function} run The build.
   */ _withEngineWrites = /*#__PURE__*/ new WeakSet(), /**
   * Whether renaming the tab would strand its engine binding: the sheet is bound under its tab
   * name, and the engine already holds a different sheet under the requested name. The engine
   * rename would be refused, leaving a tab that shows the new name while its formulas keep
   * resolving against the old one — so the rename is rejected up front instead, the way a
   * collision with another tab already is.
   */ _renameCollidesInEngine = /*#__PURE__*/ new WeakSet(), /**
   * Follows a tab rename into the formula engine: when the sheet was bound to an engine sheet
   * carrying its old tab name, the engine sheet is renamed too, and the stored setting follows.
   * HyperFormula rewrites existing formula references on a rename, so `=Old!A1` elsewhere in
   * the workbook becomes `=New!A1` by itself. A binding whose `sheetName` never matched the tab
   * name is deliberately left alone — the formulas reference the engine name, not the tab.
   */ _renameFormulaSheet = /*#__PURE__*/ new WeakSet(), /**
   * Returns a sheet name as a formula has to reference it: in quotes when the engine cannot read it
   * without them. HyperFormula writes a name that starts with a digit (`2026`, `1Q`) without quotes,
   * and then cannot read its own text back, so the text the bar writes is checked with the engine
   * itself rather than with a copy of its grammar. The engine is asked only about a name a formula reads
   * as one name (`isUnquotedSheetName()`): it parses `=Sales-EU!A1` as a subtraction, so it would answer
   * yes for a name that needs quotes.
   *
   * @param {object} engine The engine.
   * @param {string} name The sheet name.
   * @returns {string}
   */ _sheetNameText = /*#__PURE__*/ new WeakSet(), /**
   * Rewrites the formula text of every sheet bound to an engine with `rewrite`, in the data the host
   * holds. A rename makes HyperFormula rewrite the references inside the engine only, and the next load
   * of a sheet's data would feed the old name back as a `#REF!`.
   *
   * The data's own text is rewritten, never replaced by the engine's: on a sorted or moved sheet the
   * engine holds its rows in another order, and its formula text was moved with them, so copying it
   * cell by cell overwrote the formulas of other rows. Every change is found before any is written.
   *
   * @param {object} engine The engine.
   * @param {Function} rewrite Maps a formula's text to its new text.
   * @param {string} source The operation source.
   */ _rewriteFormulaText = /*#__PURE__*/ new WeakSet(), /**
   * Rewrites the formula text of the engine content stored for a sheet that is away
   * (`#captureEngineOrder`). Its return writes that content into the engine, so a rename made while the
   * sheet was away would otherwise bring the old name back as a `#REF!`.
   *
   * @param {object} sheet The sheet.
   * @param {Function} rewrite Maps a formula's text to its new text.
   */ _rewriteStoredEngineContent = /*#__PURE__*/ new WeakSet(), /**
   * Writes formula text changes into the active sheet. A cell goes through `setDataAtCell()` where the grid
   * addresses it faithfully, so `afterChange` fires and a host saving off that hook learns the new text:
   * the engine holds the sheet in physical order (`setDataAtCell()` writes the text into the engine as
   * well, and on a sorted or moved sheet the engine's text at that cell is another formula), and the
   * cell's indexes resolve to a visual position whose `colToProp` points back at the same source key (a
   * non-identity `columns[].data` binding breaks that). The rest are written straight into the source
   * array, followed by one render.
   *
   * @param {object} sheet The active sheet.
   * @param {object[]} changes The changes.
   * @param {string} source The operation source.
   */ _writeActiveFormulaText = /*#__PURE__*/ new WeakSet(), /**
   * Points a sheet that is not in front of the grid at a new data array, and keeps the engine order
   * stored for it (`#captureEngineOrder`) valid when only the array, not its rows, changed.
   *
   * @param {object} sheet The sheet.
   * @param {Array} data The new data, or the sheet's own array.
   */ _replaceSheetData = /*#__PURE__*/ new WeakSet(), /**
   * Runs an operation without recording it on the undo stack. Two callers need it. The rename
   * rewrites travel through `setDataAtCell` so `afterChange` fires and the grid repaints, but
   * they are part of the rename, which `#recordRenameStep()` records as one step of its own:
   * recorded on their own, an undo would restore the old reference strings against the
   * already-renamed engine sheet and resolve them to `#REF!`. And a sheet switch re-applies the
   * arriving sheet's sort, filters, and merges through the public APIs, which the user did not
   * just perform.
   *
   * @param {Function} write The operation to run.
   */ _withoutUndoEntry1 = /*#__PURE__*/ new WeakSet(), /**
   * Runs the MergeCells settings pass `_applySettingsAndData()` held back, against the
   * arriving sheet's data. With `apply` unset, the declared merges are not built: a sheet that
   * returns with a stored view state restores its own merges, and the declared ones would win over
   * the ones the user unmerged or moved.
   *
   * @param {boolean} apply Whether to build the declared merges.
   */ _runMergeCellsSettingsPass = /*#__PURE__*/ new WeakSet(), /**
   * Arms the motion gate after a render, so the bar's motion starts in the second animation frame
   * after it, once the first frame has painted the grid. A no-op once the gate is open or one of
   * its frames is pending.
   */ _onAfterRenderArmMotionGate = /*#__PURE__*/ new WeakMap(), /**
   * Updates the bar's theme when the grid's theme changes.
   */ _onAfterSetTheme = /*#__PURE__*/ new WeakMap(), /**
   * Re-renders the bar's translated labels and tabs when the grid's language changes.
   */ _onAfterLanguageChange = /*#__PURE__*/ new WeakMap(), /**
   * Records which sheet's rows the grid holds once `#applySheet` has loaded them, and installs that sheet's
   * imported cell style rules (`#restoreImportedStyles`): the rows that carry the classes arrive here, and
   * ImportFile is on or off as the sheet declares by now. Registered first (`orderIndex` -1), so a later
   * `afterLoadData` listener that throws cannot hide a load that happened, or leave the departing sheet's
   * rules on the arriving one. A workbook built on a live grid loads its opening sheet here too, so the
   * previous workbook's rules go with it.
   */ _onAfterSheetLoad = /*#__PURE__*/ new WeakMap(), /**
   * Brings the formula text of the sheets not in front of the grid in line with the engine after the
   * active sheet changed shape: rows or columns inserted, removed or moved, cells moved, or such a change
   * undone or redone. HyperFormula rewrites the references other sheets hold into the active sheet
   * (`=Data!A5` becomes `=Data!A6` after a row inserted above), but only inside itself, and the Formulas
   * plugin writes the new text back for the grids it knows, not for the sheets the bar keeps. The next
   * switch then fed the old text back, so the reference pointed at another row, and a reference into a
   * removed row read a number instead of `#REF!`.
   */ _onAfterStructureChange = /*#__PURE__*/ new WeakMap(), /**
   * `afterCreateRow`/`afterCreateCol` listener for `#onAfterStructureChange`. The rows and columns core
   * appends for `minSpareRows` and the other minimum sizes (source `auto`) never reach the engine. An
   * undo or redo replays its rows through `alter()` before the Formulas plugin puts the engine back, so
   * its sync waits for `afterUndo`/`afterRedo` (`#onAfterUndoRedo`).
   */ _onAfterCreateAxisItems = /*#__PURE__*/ new WeakMap(), /**
   * `afterRemoveRow`/`afterRemoveCol` listener for `#onAfterStructureChange`, with the same exceptions
   * as `#onAfterCreateAxisItems`.
   */ _onAfterRemoveAxisItems = /*#__PURE__*/ new WeakMap(), /**
   * `afterUndo`/`afterRedo` listener for `#onAfterStructureChange`, for a step that inserted, removed or
   * moved rows, columns or cells. A step that changed only cells rewrites no reference, and every undo of
   * an edit used to read the other sheets.
   *
   * @param {object} action The undone or redone step.
   */ _onAfterUndoRedo = /*#__PURE__*/ new WeakMap(), /**
   * Copies the engine's formula text into the data of every sheet bound to `engine` that is not in front
   * of the grid. A sheet left sorted or with moved rows or columns has its rows in another order there
   * (`#captureEngineOrder`), so each of its cells is read at the engine position the stored order gives
   * its physical row and column. Skipped, the data kept the old references: the first return took the
   * engine sheet over and hid it, but once the user changed the order and left again, the next return
   * loaded the old text, and the references moved back by the rows inserted. A sheet whose stored order
   * the bar no longer takes over (the host replaced or resized its data) is skipped: the engine holds
   * rows the data no longer has.
   *
   * The engine's cells are matched to the data through the layout the sheet is fed with
   * (`getEngineColumnLayout()`), so a sheet whose `columns` leaves data columns out, a sheet of object rows
   * and a NestedRows tree are written at the cells their text came from; a layout the bar cannot know ahead
   * of time (a `columns` function, a `dataSchema`) is skipped. Only the formula cells whose text names the
   * active sheet are read, one by one: a structural change rewrites nothing else, and serializing every
   * other sheet made each row insert, removal, move and undo pay for the whole workbook. A reference to a
   * sheet name the engine cannot read back without quotes gets them (`#sheetNameText`).
   *
   * @param {object} engine The engine.
   */ _syncInactiveSheetsFromEngine = /*#__PURE__*/ new WeakSet(), /**
   * Returns the formula text of an engine cell as the sheet's data holds it. An order the engine is handed (a
   * sort, the order a hold sends when it ends) moves the engine's cells keeping their relative references'
   * offsets, so a formula it moved reads its relative references from its new place (`=Main!A1` at the top
   * of a sheet sorted descending is the formula of its last row). A move, an insert, and a removal keep every
   * reference on its cell, and so does a manual row or column move, which reaches the engine as a move. The
   * engine's own fill transform shifts back only the lines the orders moved (`shift`), and leaves absolute
   * references alone. References to the sheet's own cells still name engine cells after a move; the caller
   * rewrites them to physical ones (`remapOwnSheetReferences()`).
   *
   * @param {object} engine The engine.
   * @param {number} sheetId The engine sheet.
   * @param {object} at The engine cell (`row`, `col`).
   * @param {object} shift How far the engine's orders moved the cell's row and column (`row`, `col`).
   * @returns {string|undefined} The formula text, or `undefined` when the engine cell holds none.
   */ _physicalFormulaText = /*#__PURE__*/ new WeakSet(), /**
   * Returns the settings that decide where a sheet's cells sit in its engine sheet, as the sheet is shown
   * with them: its own value of each key, else the grid-level value the switch restores for it.
   *
   * @param {object} sheet The sheet.
   * @returns {object}
   */ _layoutSettingsOf = /*#__PURE__*/ new WeakSet(), /**
   * Returns the grid-level value of a setting, the one a sheet that does not declare it is shown with:
   * the baseline the switch restores, else the grid's current value.
   *
   * @param {string} key The setting.
   * @returns {*}
   */ _gridLevelValueOf = /*#__PURE__*/ new WeakSet(), /**
   * Points the active sheet's record at the array the host loaded into the grid. The plugin's own loads
   * (the initial build and every switch) are skipped: they load the sheet's own array.
   */ _onAfterLoadData = /*#__PURE__*/ new WeakMap(), /**
   * Points the active sheet's record at the array the host replaced the grid's data with through
   * `updateData()`, which is how the React, Vue and Angular wrappers hand a grid new data. Left on the old
   * array, a rename rewrote the formulas of the array the grid no longer shows and wrote that text over
   * the cells of the live one.
   */ _onAfterUpdateData = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the keys typed inside the bar away from the grid. A press on the bar keeps the grid's
   * selection, and the editor manager opens the cell editor on any printable key while the grid
   * listens and has a selection, whatever shortcut context is active - so without this a letter
   * typed into the rename input, or pressed on a focused tab, would start editing the selected
   * cell. Registered ahead of the editor manager's own listener, which skips an event marked this
   * way. Only the mark is set: `stopImmediatePropagation()` from `helpers/dom/event` also sets
   * `cancelBubble`, and the grid's key listener sits on the `documentElement`, so the host page's
   * own `document` and `window` listeners would stop seeing every key pressed in the bar.
   *
   * @param {Event} event The keyboard or composition event.
   */ _onKeyDownWithinBar = /*#__PURE__*/ new WeakMap(), /**
   * Makes the declared workbook win the initial data load. The plugin applies the active
   * sheet's data while the plugins are initialized, but the grid's own init pass then loads
   * whatever the top-level `data` setting declares — which would leave the active sheet never
   * loaded, and the first switch away would capture the host array over the sheet's declared
   * rows, destroying them. With a declared workbook, each sheet owns its data, so the initial
   * load is redirected at the active sheet's array and a clashing top-level `data` is
   * reported once.
   *
   * When the active sheet's own `dataProvider` makes {@link Hooks#hasExternalDataSource} return
   * `true`, this same hook also fires for core's OWN placeholder reload — an unconditional fresh
   * `[]`, never a user-declared top-level `data` (core already ignores that in this mode; see
   * `core.ts`'s own warning for it). That placeholder can never be reference-equal to any sheet's
   * `data`, so without this check every workbook whose active sheet declares a `dataProvider`
   * would warn on every load. The redirect to the active sheet's array still applies — the
   * placeholder must not overwrite it — only the warning is skipped.
   *
   * An engine workbook that gave the top-level `data` no tab (`#topLevelDataIgnored`) redirects the initial
   * load the same way, without this warning: the build already warned, and loaded, the `data` would replace
   * the opening engine sheet's content.
   */ _onBeforeLoadData = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether a `dataProvider` written to the grid now is the grid-level value the bar
   * disables: not a switch applying a sheet's own `dataProvider`, not the teardown restoring the
   * grid-level one, and not the user re-configuring the visible server sheet (the active sheet
   * declares a `dataProvider` of its own).
   *
   * @returns {boolean}
   */ _blocksGridDataProvider = /*#__PURE__*/ new WeakSet(), /**
   * A wrapper's `data` binding sent through `updateData()` (`DATA_BINDING_SOURCE`, the Angular wrapper's `data`
   * input) goes through the same rules as the `data` of an `updateSettings()` call. Any other `updateData()`
   * call acts on the visible sheet, as `loadData()` does.
   *
   * Keeps the visible sheet's rows when a later `updateSettings()` call sets a grid-level
   * `dataProvider`. Core applies the new setting before this plugin can block it, sees a complete
   * `dataProvider`, and replaces the grid's data with an empty placeholder through
   * `updateData([])`. The sheet record still points at the rows the grid shows, so the next switch
   * away would store the placeholder as the sheet's data. The placeholder is redirected at the
   * rows the grid already shows, and `#onAfterUpdateSettings` then blocks the value itself. The
   * same holds for the grid-level value sent again while a server sheet is shown, and for the
   * update that puts that sheet's own `dataProvider` back.
   *
   * @param {Array} sourceData The rows about to be loaded.
   * @param {boolean} initialLoad `true` for the initial data load.
   * @param {string} source The source of the update.
   * @returns {Array|undefined} The grid's current rows while a blocked `dataProvider` is applied.
   */ _onBeforeUpdateData = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the visible sheet's rows when an `updateSettings()` call sends a top-level `data` beside a
   * declared workbook. Each sheet declares its own data, so the top-level value is ignored on an update the
   * way `#onBeforeLoadData` ignores it at init (one warning covers both): applied, it replaced the active
   * sheet's rows, and the next switch away stored the host's array as that sheet's data. A framework wrapper
   * re-sends its `data` prop on a re-render, which is how this happens without the host asking for it.
   * A `sheetsBar: true` workbook declares no sheets; see `#keepUndeclaredSheetRows`. While the active sheet
   * has an external data source, the incoming array is core's own placeholder for DataProvider, which core
   * writes only for a payload that replaces `dataProvider` (a `dataProvider` the user re-configured on the
   * visible server sheet), and it goes through. A top-level `data` beside a server sheet never reaches this:
   * core ignores it and keeps the rows.
   *
   * @param {Array} sourceData The rows about to be loaded.
   * @returns {Array|undefined} The rows the grid shows, when the incoming ones are ignored.
   */ _keepDeclaredSheetRows = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the grid-level `sheetsBar` setting keeps a workbook that declares no sheets
   * (`sheetsBar: true`, or an object whose `sheets` is not a non-empty array: absent, `null`, `undefined`
   * or `[]`, the rule `#buildInitialWorkbook` builds by), as opposed to turning the bar off.
   *
   * @returns {boolean}
   */ _keepsUndeclaredWorkbook = /*#__PURE__*/ new WeakSet(), /**
   * Routes a top-level `data` sent to a workbook that declares no sheets (`sheetsBar: true`). The array
   * belongs to one sheet, the one built from the grid's data (`#topLevelDataOwnerId`). The array the workbook
   * already received (`#receivedTopLevelData`) changes nothing: a framework wrapper sends its `data` prop again
   * on every re-render, and loaded, it replaced the rows of whichever sheet was shown. A new array is that
   * sheet's new data: loaded when the sheet is shown, put in its place while it is hidden
   * (`#replaceHiddenSheetData`), and ignored with one warning per array once the sheet was removed. Either way
   * it becomes the array received. A payload that turns a declared workbook into `sheetsBar: true` loads its
   * `data`, which the rebuild then takes as the new first sheet's. A value that is not an array (`data: null`)
   * goes on to core as it does on a plain grid.
   *
   * @param {Array} sourceData The rows about to be loaded.
   * @param {Array} liveData The rows the grid shows.
   * @returns {Array|undefined} The rows the grid shows, when the incoming ones are not loaded.
   */ _keepUndeclaredSheetRows = /*#__PURE__*/ new WeakSet(), /**
   * Gives a hidden sheet a new data array, as a `loadData()` on that sheet would: the sheet comes back as on a
   * first visit, with only what its own settings declare, because everything kept from the last visit (the view
   * state with its cell meta, the formula engine's order, the ColumnSummary endpoints, the `cell` meta) addresses
   * rows of the replaced data. The sheet's formula engine sheet gets the new content at once, so formulas on other
   * sheets read it.
   *
   * @param {object} sheet The hidden sheet.
   * @param {Array} data Its new data.
   */ _replaceHiddenSheetData = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the grid-level `sheetsBar` setting still declares a workbook. Core loads an
   * `updateSettings()` payload's `data` before `afterUpdateSettings`, where the bar is turned off or
   * rebuilt, so `#keepDeclaredSheetRows` runs while the previous workbook is still built: for
   * `{ sheetsBar: false, data }`, `sheetsBar: true`, or `sheets: null` the setting already says there is
   * no declared workbook, and the rows belong to the plain grid or the sheet that wraps it.
   *
   * @returns {boolean}
   */ _declaresWorkbookNow = /*#__PURE__*/ new WeakSet(), /**
   * Blocks a grid-level `dataProvider` set through a later `updateSettings()` call, the same way
   * `#withBaselineFor` blocks it on a switch. It runs ahead of every other `afterUpdateSettings`
   * listener (a negative `orderIndex`), so the DataProvider plugin never enables with the blocked
   * value: no `fetchRows` call, no loading overlay. The initial workbook build applies its
   * opening sheet before this hook is registered. See `#blocksGridDataProvider` for the cases
   * that are left alone.
   *
   * @param {object} newSettings The settings passed to `updateSettings()`.
   */ _onAfterUpdateSettings = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether a `dataProvider` written to the grid is the grid-level value the bar blocked,
   * sent again while a server sheet is shown. Framework wrappers re-send unchanged settings on every
   * render, so this value must not be taken for the user re-configuring the visible sheet.
   *
   * @param {*} dataProvider The value written to the grid.
   * @returns {boolean}
   */ _isResentGridDataProvider = /*#__PURE__*/ new WeakSet(), /**
   * Puts the visible server sheet's own `dataProvider` back over the grid-level value sent again,
   * without a refetch: the sheet keeps its rows, its running fetch, and its query.
   */ _restoreActiveSheetDataProvider = /*#__PURE__*/ new WeakSet(), /**
   * Keeps a `dataProvider` the user sets through `updateSettings()` on the visible server sheet as
   * that sheet's own, so switching away and back applies it again instead of the one the sheet was
   * declared with. That includes `null`, which turns the sheet into a local one: without it the
   * declared `dataProvider` came back on the next return. The sheet record's `settings` object is
   * replaced, never written into: it may be the object the host declared. A switch applying a sheet,
   * and the teardown restoring the grid-level value, are left alone. The bar's own
   * `updateSettings({ dataProvider: null })`, which takes a blocked grid-level value off a sheet with no
   * `dataProvider` of its own, changes nothing here.
   */ _keepActiveSheetDataProvider = /*#__PURE__*/ new WeakSet(), /**
   * Returns the cell meta the grid's rows carry now, by physical indexes, for a sheet the user is about to
   * leave: every key set through `setCellMeta()` (or put back by an undo of one), and a `valid: false` entry
   * for each cell whose last validation failed. The keys MergeCells keeps for itself (`hidden`, `spanned`) are
   * left out, because the switch restores the merges. `valid` comes only from core's list of the cells whose
   * meta holds `valid: false`, so a `valid: true` is dropped.
   *
   * @returns {object[]}
   */ _captureCellMeta = /*#__PURE__*/ new WeakSet();
class SheetsBar extends _base.BasePlugin {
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
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        return {
            sheets: null,
            activeSheet: 0,
            controls: true,
            paging: true,
            position: 'bottom',
            uiContainer: null,
            animation: true
        };
    }
    /**
   * Returns an object of validator functions used to type-check each settings property at runtime.
   */ static get SETTINGS_VALIDATORS() {
        return {
            sheets: (value)=>value === null || value === undefined || Array.isArray(value) && value.every(isValidSheetEntry),
            activeSheet: (value)=>typeof value === 'number',
            controls: (value)=>typeof value === 'boolean',
            paging: (value)=>typeof value === 'boolean',
            position: (value)=>value === 'top' || value === 'bottom',
            uiContainer: (value)=>value === null || value === undefined || (0, _element.isHTMLElement)(value),
            animation: _animationSettings.isValidAnimationSetting
        };
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings.
   *
   * @returns {boolean}
   */ isEnabled() {
        return (0, _rootInstance.isRootInstance)(this.hot) && !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled || _class_private_field_get(this, _isInitializing)) {
            return;
        }
        // A preserved re-enable is the framework-wrapper re-emit path, where the active sheet's own
        // freeze is currently applied to the grid — re-reading it here would adopt that freeze as
        // the neutral value and leak it onto never-visited sheets.
        if (_class_private_field_get(this, _preservedState) === null) {
            _class_private_field_set(this, _neutralFixedColumnsStart, this.hot.getSettings().fixedColumnsStart);
            _class_private_field_set(this, _neutralFixedColumnsEnd, this.hot.getSettings().fixedColumnsEnd);
            _class_private_field_set(this, _neutralFixedRowsTop, this.hot.getSettings().fixedRowsTop);
            _class_private_field_set(this, _neutralFixedRowsBottom, this.hot.getSettings().fixedRowsBottom);
        }
        _class_private_method_get(this, _getDataProvider, getDataProvider).call(this)?._setContextOwner(_class_private_field_get(this, _contextOwner));
        this.hot._addSettingsFilter(_class_private_field_get(this, _filterGridSettings));
        this.addHook('afterLoadData', _class_private_field_get(this, _onAfterSheetLoad), -1);
        if (_class_private_field_get(this, _preservedState)) {
            _class_private_field_set(this, _model, _class_private_field_get(this, _preservedState).model);
            _class_private_field_set(this, _settingsBaseline, _class_private_field_get(this, _preservedState).settingsBaseline);
            _class_private_field_set(this, _declaredEntries, _class_private_field_get(this, _preservedState).declaredEntries);
            _class_private_field_set(this, _physicalOrder, _class_private_field_get(this, _preservedState).physicalOrder);
        } else {
            try {
                _class_private_field_set(this, _isInitializing, true);
                _class_private_method_get(this, _releaseDataProviderContexts, releaseDataProviderContexts).call(this, []);
                _class_private_field_set(this, _model, new _sheetModel.SheetModel(()=>this.hot.getTranslatedPhrase(_constants.SHEETS_BAR_DEFAULT_SHEET_NAME), _class_private_field_get(this, _allocateSheetId)));
                _class_private_method_get(this, _captureGridDataProvider, captureGridDataProvider).call(this);
                _class_private_method_get(this, _captureGridColumnSummary, captureGridColumnSummary).call(this);
                _class_private_field_set(this, _gridCellOption, this.hot.getSettings().cell);
                const topLevelData = this.hot.getSettings().data;
                const dataOwnerId = _class_private_method_get(this, _buildInitialWorkbook, buildInitialWorkbook).call(this);
                _class_private_field_set(this, _receivedTopLevelData, _class_private_field_get(this, _declaredEntries).size === 0 && Array.isArray(topLevelData) ? topLevelData : null);
                _class_private_field_set(this, _topLevelDataOwnerId, _class_private_field_get(this, _declaredEntries).size === 0 ? dataOwnerId : null);
            } catch (error) {
                this.hot._removeSettingsFilter(_class_private_field_get(this, _filterGridSettings));
                throw error;
            } finally{
                _class_private_field_set(this, _isInitializing, false);
            }
            _class_private_field_set(this, _lastActiveSheetSetting, this.getSetting('activeSheet'));
        }
        _class_private_method_get(this, _recordBuiltSheets, recordBuiltSheets).call(this);
        _class_private_field_set(this, _builtUiSettings, (0, _sheetModel.copySettingsValue)(_class_private_method_get(this, _readUiSettings, readUiSettings).call(this)));
        // Injected into the bar and the tab strip so both stay decoupled from the theme engine —
        // shared here rather than declared per call site.
        const syncIconForHot = (container, slotClass, name, options)=>(0, _icons.syncIcon)(this.hot, container, slotClass, name, options);
        if (!_class_private_field_get(this, _ui)) {
            _class_private_field_set(this, _ui, new _bar.SheetsBarUI({
                rootDocument: this.hot.rootDocument,
                uiContainer: this.getSetting('uiContainer'),
                isRtl: this.hot.isRtl(),
                themeName: this.hot.getCurrentThemeName(),
                themeScopeClassName: this.hot.themeManager?.scopeClassName,
                phraseTranslator: (key, args)=>this.hot.getTranslatedPhrase(key, args),
                a11yAnnouncer: (message, politeness)=>(0, _a11yAnnouncer.announce)(String(message ?? ''), politeness),
                ariaTags: this.hot.getSettings().ariaTags,
                syncIcon: syncIconForHot
            }));
            _class_private_field_get(this, _ui).setControlsVisible(this.getSetting('controls') !== false);
            _class_private_field_get(this, _ui)// Adding from the bar switches to what was just created, the way a spreadsheet does —
            // the user asked for a new sheet in order to work in it. The API `addSheet()` stays
            // silent, so a script building a workbook does not walk the grid through every sheet.
            .addLocalHook('addSheetClick', ()=>{
                // The new sheet is meant to be switched to, so it is not added when that switch would be
                // refused: the tab would appear while the grid stays on the sheet being edited.
                if (!_class_private_method_get(this, _finishEditing, finishEditing).call(this)) {
                    return;
                }
                const added = this.addSheet(undefined, undefined, undefined, SOURCE_UI);
                if (added !== null) {
                    this.setActiveSheet(added.id, SOURCE_UI);
                }
            }).addLocalHook('allSheetsClick', (fromKeyboard)=>_class_private_method_get(this, _openAllSheetsMenu, openAllSheetsMenu).call(this, fromKeyboard));
            _class_private_field_set(this, _tabStrip1, new _tabStrip.TabStrip({
                host: _class_private_field_get(this, _ui).getTabStripElement(),
                dragRoot: _class_private_field_get(this, _ui).getContainer(),
                eventManager: this.eventManager,
                translate: (key, args)=>_class_private_field_get(this, _ui).translate(key, args),
                ariaTags: this.hot.getSettings().ariaTags !== false,
                isRtl: this.hot.isRtl(),
                syncIcon: syncIconForHot,
                rootWindow: this.hot.rootWindow,
                labelIdPrefix: `${this.hot.guid}-sheet-tab-label`,
                committedLabel: (id, draft)=>_class_private_method_get(this, _committedTabLabel, committedTabLabel).call(this, id, draft)
            }));
            _class_private_field_get(this, _tabStrip1).setDragSlide(_class_private_method_get(this, _animation, animation).call(this).move);
            _class_private_field_get(this, _tabStrip1).addLocalHook('tabClick', (id)=>this.setActiveSheet(id, SOURCE_UI)).addLocalHook('tabMenuClick', (id, anchor, fromKeyboard, positionTarget)=>{
                _class_private_method_get(this, _openTabMenu, openTabMenu).call(this, id, anchor, fromKeyboard, positionTarget);
            }).addLocalHook('tabRenameCommit', (id, name, restoreFocus)=>{
                const result = _class_private_method_get(this, _commitRename, commitRename).call(this, id, name);
                if (result === 'taken') {
                    _class_private_field_get(this, _ui)?.announce(_class_private_field_get(this, _ui).translate(_constants.SHEETS_BAR_RENAME_REJECTED, {
                        name: (0, _sheetModel.clampSheetName)(name)
                    }));
                } else if (result === 'refused') {
                    _class_private_field_get(this, _ui)?.announce(_class_private_field_get(this, _ui).translate(_constants.SHEETS_BAR_RENAME_NOT_CHANGED));
                }
                if (restoreFocus) {
                    _class_private_field_get(this, _tabStrip1)?.focusTab(id);
                }
            }).addLocalHook('tabRenameCancel', (id, restoreFocus)=>{
                _class_private_method_get(this, _refreshUI, refreshUI).call(this);
                if (restoreFocus) {
                    _class_private_field_get(this, _tabStrip1)?.focusTab(id);
                }
            }).addLocalHook('tabDragCommit', (id, toIndex)=>{
                if (!_class_private_method_get(this, _moveSheetToIndex, moveSheetToIndex).call(this, id, toIndex, SOURCE_UI, false)) {
                    _class_private_method_get(this, _refreshUI, refreshUI).call(this);
                }
            });
            const refs = _class_private_field_get(this, _ui).getRefs();
            _class_private_field_set(this, _overflow1, new _overflow.OverflowController({
                strip: refs.tabStrip,
                pagingSection: refs.pagingSection,
                pagePrev: refs.pagePrev,
                pageNext: refs.pageNext,
                pagingEnabled: this.getSetting('paging') !== false,
                isRtl: this.hot.isRtl(),
                ariaTags: this.hot.getSettings().ariaTags !== false,
                onResize: ()=>{
                    _class_private_field_get(this, _tabStrip1)?.revealPendingActiveTab();
                    _class_private_field_get(this, _tabStrip1)?.settleReveal();
                }
            }));
            _class_private_field_get(this, _overflow1).attach();
        }
        if (!_class_private_field_get(this, _menus1)) {
            _class_private_field_set(this, _menus1, new _menus.SheetsBarMenus(this.hot));
        }
        if (!this.getSetting('uiContainer')) {
            _class_private_field_set(this, _registeredSide, this.getSetting('position') === 'top' ? 'top' : 'bottom');
            this.hot.getLayoutManager().register(PLUGIN_KEY, _class_private_field_get(this, _ui).getContainer(), {
                side: _class_private_field_get(this, _registeredSide),
                weight: LAYOUT_WEIGHT
            });
        }
        this.hot.getFocusManager().registerOutsideClickExemptElement(_class_private_field_get(this, _ui).getContainer());
        this.eventManager.addEventListener(_class_private_field_get(this, _ui).getContainer(), 'pointerdown', _class_private_field_get(this, _onBarPointerDown));
        _class_private_method_get(this, _registerFocusScope, registerFocusScope).call(this);
        _class_private_method_get(this, _registerShortcuts, registerShortcuts).call(this);
        this.addHook('afterSetTheme', _class_private_field_get(this, _onAfterSetTheme));
        this.addHook('afterLanguageChange', _class_private_field_get(this, _onAfterLanguageChange));
        this.addHook('afterCreateRow', _class_private_field_get(this, _onAfterCreateAxisItems), 1);
        this.addHook('afterCreateCol', _class_private_field_get(this, _onAfterCreateAxisItems), 1);
        this.addHook('afterRemoveRow', _class_private_field_get(this, _onAfterRemoveAxisItems), 1);
        this.addHook('afterRemoveCol', _class_private_field_get(this, _onAfterRemoveAxisItems), 1);
        this.addHook('afterUndo', _class_private_field_get(this, _onAfterUndoRedo), 1);
        this.addHook('afterRedo', _class_private_field_get(this, _onAfterUndoRedo), 1);
        [
            'afterRowMove',
            'afterColumnMove',
            'afterMoveCells'
        ].forEach((hookName)=>{
            this.addHook(hookName, _class_private_field_get(this, _onAfterStructureChange), 1);
        });
        this.addHook('afterLoadData', _class_private_field_get(this, _onAfterLoadData));
        this.addHook('afterUpdateData', _class_private_field_get(this, _onAfterUpdateData));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadData));
        this.addHook('beforeUpdateData', _class_private_field_get(this, _onBeforeUpdateData));
        this.addHook('afterUpdateSettings', _class_private_field_get(this, _onAfterUpdateSettings), -1);
        this.addHook('afterDocumentKeyDown', _class_private_field_get(this, _onKeyDownWithinBar), -1);
        this.addHook('beforeCompositionStart', _class_private_field_get(this, _onKeyDownWithinBar), -1);
        this.addHook('afterRender', _class_private_field_get(this, _onAfterRenderArmMotionGate));
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        if (_class_private_field_get(this, _tabStripMotion) !== null) {
            _class_private_field_get(this, _tabStrip1)?.resumeMotion((0, _animationSettings.keepAnimatedMotion)(_class_private_field_get(this, _tabStripMotion), _class_private_method_get(this, _animation, animation).call(this), _class_private_field_get(this, _tabSlideMotion)));
            _class_private_field_set(this, _tabStripMotion, null);
        }
        super.enablePlugin();
    }
    /**
   * Updates the plugin state. This method is executed when {@link Core#updateSettings} is invoked.
   *
   * A framework wrapper sends its whole configuration on every render. When neither the workbook nor
   * anything the bar's elements were built from changed (`#readUiSettings`), the bar is left as it is and
   * only an `activeSheet` request is acted on: a teardown cancels an open rename and a drag, and the rest
   * of the name the user was typing landed in the selected cell.
   */ updatePlugin(newSettings) {
        // Read through `getSetting()`, not the raw grid settings: `updateSettings` replaces the
        // grid-level `sheetsBar` object wholesale, so a partial payload such as
        // `{ sheetsBar: { paging: false } }` carries no `sheets` key there — while the plugin's own
        // merged settings still do. Only a genuinely different `sheets` value is a new workbook.
        const model = _class_private_field_get(this, _model);
        const keepsWorkbook = model !== null && _class_private_method_get(this, _keepsWorkbookFor, keepsWorkbookFor).call(this, this.getSetting('sheets'));
        if (keepsWorkbook && this.getSetting('sheets') !== _class_private_field_get(this, _builtSheetsArray)) {
            _class_private_method_get(this, _repointDeclaredEntries, repointDeclaredEntries).call(this, this.getSetting('sheets'));
        }
        const preservedState = keepsWorkbook && model !== null ? {
            model,
            settingsBaseline: _class_private_field_get(this, _settingsBaseline),
            declaredEntries: _class_private_field_get(this, _declaredEntries),
            physicalOrder: _class_private_field_get(this, _physicalOrder)
        } : null;
        const activeSheetSettingBefore = _class_private_field_get(this, _lastActiveSheetSetting);
        if (preservedState && isStructurallyEqual(_class_private_method_get(this, _readUiSettings, readUiSettings).call(this), _class_private_field_get(this, _builtUiSettings))) {
            _class_private_method_get(this, _recordBuiltEntries, recordBuiltEntries).call(this);
            _class_private_method_get(this, _applyActiveSheetSetting, applyActiveSheetSetting).call(this, newSettings?.[PLUGIN_KEY]);
            super.updatePlugin();
            return;
        }
        // A rebuild discards the runtime state by contract, but it does not have to flip the sheet
        // in front of the user: when the `activeSheet` setting itself did not change, the rebuilt
        // workbook activates the sheet of that name directly — inside the build, so no vetoable
        // switch runs and the sheet's data is loaded once, not twice.
        if (preservedState === null && this.getSetting('activeSheet') === activeSheetSettingBefore) {
            _class_private_field_set(this, _retainActiveName, _class_private_field_get(this, _model)?.getActiveSheet()?.name ?? null);
        }
        // Assigned before the disable, which restores the settings baseline to the grid on a
        // genuine teardown and must stand aside on a preserved one.
        _class_private_field_set(this, _preservedState, preservedState);
        _class_private_field_set(this, _rebuildGridDataProvider, preservedState === null ? {
            value: _class_private_field_get(this, _settingsBaseline).get('dataProvider')
        } : null);
        try {
            this.disablePlugin();
            this.enablePlugin();
        } finally{
            _class_private_field_set(this, _preservedState, null);
            _class_private_field_set(this, _tabStripMotion, null);
            _class_private_field_set(this, _retainActiveName, null);
            _class_private_field_set(this, _rebuildGridDataProvider, null);
        }
        if (preservedState) {
            _class_private_method_get(this, _applyActiveSheetSetting, applyActiveSheetSetting).call(this, newSettings?.[PLUGIN_KEY]);
        }
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   *
   * A genuine teardown discards the workbook: it drops the model first and releases every
   * sheet's DataProvider context, so whatever the settings restore below starts (a restored
   * grid-level `dataProvider` fetches) already sees a grid without sheets. Then it puts the
   * grid-level settings back before the baseline is dropped: the active sheet's own settings are
   * applied to the grid at this point, and leaving them there would make the next enable read a
   * polluted grid as its neutral state — a sheet's `fixedColumnsStart` or `columns` would follow
   * the user into the rebuilt workbook. A preserved re-enable keeps the workbook and the active
   * sheet applied, so it does neither. The restore re-enters this method on a `sheetsBar: false`
   * teardown; the model is gone by then, which is what keeps the second pass from releasing and
   * restoring again.
   */ disablePlugin() {
        if (_class_private_field_get(this, _preservedState) === null && _class_private_field_get(this, _model) !== null) {
            const discardedSheets = _class_private_method_get(this, _sheetRecords, sheetRecords).call(this);
            const isTeardown = _class_private_field_get(this, _rebuildGridDataProvider) === null;
            const keptColumnSummary = isTeardown ? _class_private_method_get(this, _getActiveSheetGridColumnSummary, getActiveSheetGridColumnSummary).call(this) : undefined;
            const activeSheet = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this);
            const keptImportedKeys = isTeardown && activeSheet ? _class_private_field_get(this, _importedKeys).get(activeSheet) : undefined;
            _class_private_field_set(this, _detachedDataSheet, isTeardown ? _class_private_method_get(this, _dataOwnerEngineSheet, dataOwnerEngineSheet).call(this) : null);
            _class_private_field_set(this, _model, null);
            _class_private_method_get(this, _forgetTopLevelData, forgetTopLevelData).call(this);
            _class_private_method_get(this, _releaseDataProviderContexts, releaseDataProviderContexts).call(this, discardedSheets);
            _class_private_method_get(this, _restoreBaselineToGrid, restoreBaselineToGrid).call(this, keptColumnSummary, keptImportedKeys);
        }
        super.disablePlugin();
        this.hot._removeSettingsFilter(_class_private_field_get(this, _filterGridSettings));
        _class_private_method_get(this, _getDataProvider, getDataProvider).call(this)?._setContextOwner(null);
        _class_private_method_get(this, _releaseState, releaseState).call(this);
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        this.hot._removeSettingsFilter(_class_private_field_get(this, _filterGridSettings));
        _class_private_method_get(this, _releaseState, releaseState).call(this);
        _class_private_method_get(this, _forgetTopLevelData, forgetTopLevelData).call(this);
        _class_private_field_set(this, _detachedDataSheet, null);
        super.destroy();
    }
    /**
   * Returns descriptors of all sheets in tab order.
   *
   * @returns {object[]} One `{ id, name, isActive }` descriptor per sheet.
   */ getSheets() {
        return _class_private_field_get(this, _model)?.getSheets() ?? [];
    }
    /**
   * Returns a sheet's source data, without switching to it. With `sheetsBar: true`, the sheets added
   * after the first one exist only in the plugin, and this is how you read them. With a declared
   * workbook, it returns the same array as the sheet's `data` in your `sheets` array.
   *
   * It returns the sheet's current array: no copy is made. For the active sheet, it is the array the grid works
   * on. Rows come in the sheet's source order, not in the sorted view order. The plugin can replace a sheet's
   * array later (for example, with a server response or a new top-level `data`), so call this method again each
   * time instead of keeping the array. A sheet that loads its rows through its own `dataProvider` returns only
   * the page it has loaded. While the sheet is active, change its data through {@link Core#setDataAtCell} or
   * {@link Core#loadData}, not in place, and do not add or remove rows of a hidden sheet's array in place either.
   *
   * Returns `null` when the bar is off or the sheet does not exist.
   *
   * @example
   * ```js
   * const sheetsBar = hot.getPlugin('sheetsBar');
   * const workbook = sheetsBar.getSheets().map(({ id, name }) => ({ name, data: sheetsBar.getSheetData(id) }));
   * ```
   *
   * @param {number|string} idOrName The sheet's id, or its name.
   * @returns {Array|null} The sheet's source data, or `null`.
   */ getSheetData(idOrName) {
        const model = _class_private_field_get(this, _model);
        if (model === null || this.hot.isDestroyed) {
            return null;
        }
        const id = model.resolveId(idOrName);
        const sheet = id === null ? null : model.getSheetById(id);
        if (!sheet) {
            return null;
        }
        if (_class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _loadingSheet) !== null) {
            return sheet.data;
        }
        const loadedId = _class_private_field_get(this, _loadedSheetId) ?? model.getActiveSheet()?.id ?? null;
        return id === loadedId ? _class_private_method_get(this, _getLiveSourceData, getLiveSourceData).call(this) : sheet.data;
    }
    /**
   * Renames a sheet.
   *
   * Returns `false` when the bar is off, the id is unknown, the name has no visible character or is
   * unchanged, another sheet already uses the name (in the bar or in the sheet's formula engine), a
   * `beforeSheetTabRename` listener cancels the rename, the sheet's entry in your `sheets` array is frozen
   * (with a console warning), or it is called from a listener of a workbook change's before-hook. A name
   * that changes only the case of the letters is a rename.
   *
   * With the `Formulas` plugin, the references to the sheet are rewritten in the data of every sheet
   * that shares its formula engine, and the rename is one undo step.
   *
   * @param {number} id The sheet's id.
   * @param {string} name The new name. Trimmed, and cut to 50 characters.
   * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
   * @returns {boolean} `true` when the sheet was renamed.
   * @fires Hooks#beforeSheetTabRename
   * @fires Hooks#afterSheetTabRename
   */ renameSheet(id, name, source = SOURCE_API) {
        return _class_private_method_get(this, _commitRename, commitRename).call(this, id, name, source) === 'renamed';
    }
    /**
   * Duplicates a sheet, placing the copy directly after the original.
   *
   * The copy gets a deep clone of the sheet's data and settings, and a name based on the
   * original's. An instance of your own class stored in a cell is shared with the original. The
   * `formulas` setting is not cloned: the copy shares the original's engine, under a sheet name of its
   * own. Returns `null` when the bar is off, the id is unknown, a `beforeSheetTabAdd` listener cancels the
   * copy, your `sheets` array is frozen (with a console warning), or it is called from a listener of a
   * workbook change's before-hook.
   *
   * A copy of a server sheet (one with its own `dataProvider`) starts with a copy of the original's rows.
   * When the original has already loaded rows, the copy doesn't fetch on its first visit.
   *
   * @param {number} id The sheet to copy.
   * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
   * @returns {object|null} The copy's `{ id, name, isActive }` descriptor, or `null`.
   * @fires Hooks#beforeSheetTabAdd
   * @fires Hooks#afterSheetTabAdd
   */ duplicateSheet(id, source = SOURCE_API) {
        return _class_private_method_get(this, _duplicateSheet, duplicateSheet).call(this, id, source);
    }
    /**
   * Removes a sheet.
   *
   * Removing the active sheet first switches to its nearest neighbor, which fires the switch hooks.
   * Returns `false` when the bar is off, the id is unknown, the sheet is the last one, a
   * `beforeSheetTabRemove` listener cancels the removal, the switch to the neighbor is rejected, your
   * `sheets` array is frozen (with a console warning), or it is called from a listener of a workbook
   * change's before-hook, such as `beforeSheetTabChange`.
   *
   * @param {number} id The sheet to remove.
   * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
   * @returns {boolean} `true` when the sheet was removed.
   * @fires Hooks#beforeSheetTabRemove
   * @fires Hooks#afterSheetTabRemove
   */ removeSheet(id, source = SOURCE_API) {
        return _class_private_method_get(this, _removeSheet, removeSheet).call(this, id, source);
    }
    /**
   * Updates a sheet's own settings, the way {@link Core#updateSettings} updates the grid's: the keys you
   * pass are merged into the settings the sheet already has, and an options object such as `columnSorting`
   * is merged into the one the sheet sets, as {@link Core#updateSettings} merges it. A key passed as
   * `undefined` is left out, as {@link Core#updateSettings} leaves it out, so a key a sheet declares cannot
   * be removed from it, only given another value. On the visible sheet the change applies at once; on any other sheet it applies
   * when the sheet is shown next, in place of what the sheet kept from your last visit for that key, such
   * as its sort, filters, or hidden columns. The rest of what it kept, such as the selection and the scroll
   * position, comes back as usual. The entry in your `sheets` array keeps the `settings` you declared.
   *
   * While the plugin is enabled, use this method, not {@link Core#updateSettings}, to change a sheet's settings.
   *
   * Returns `false` when the bar is off, the sheet does not exist, `settings` is not an object or changes
   * nothing, a sheet switch is in progress, or it is called from a listener of a workbook change's
   * before-hook. A `sheetsBar` key is ignored, because a sheet cannot reconfigure the bar, and so is `data`,
   * because a sheet's rows are its `data` in your `sheets` array.
   *
   * @param {number|string} idOrName The sheet's id, or its name.
   * @param {object} settings The settings to merge into the sheet's own.
   * @returns {boolean} `true` when the settings were updated.
   */ updateSheetSettings(idOrName, settings) {
        const model = _class_private_field_get(this, _model);
        const id = model?.resolveId(idOrName) ?? null;
        const sheet = id === null ? null : model?.getSheetById(id);
        if (!sheet || !(0, _object.isPlainObject)(settings) || _class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRunningBeforeHook)) {
            return false;
        }
        const ownSettings = (0, _fixedColumnsAlias.renameFixedColumnsLeft)(sheet.settings ?? {});
        const changes = _class_private_method_get(this, _mergedOptionObjects, mergedOptionObjects).call(this, (0, _fixedColumnsAlias.normalizeFixedColumnsAlias)(Object.fromEntries(Object.entries(settings).filter(([key, value])=>!UNSETTABLE_SHEET_KEYS.has(key) && value !== undefined)), this.hot.isRtl()), ownSettings);
        if (Object.keys(changes).length === 0) {
            return false;
        }
        sheet.settings = {
            ...ownSettings,
            ...changes
        };
        if (model?.getActiveSheet()?.id === id) {
            if ('importFile' in changes) {
                _class_private_method_get(this, _captureImportedStyles, captureImportedStyles).call(this, sheet);
            }
            _class_private_method_get(this, _applyToVisibleSheet, applyToVisibleSheet).call(this, changes, sheet.settings);
            if ('importFile' in changes) {
                _class_private_method_get(this, _restoreImportedStyles, restoreImportedStyles).call(this, sheet);
            }
        } else {
            _class_private_method_get(this, _dropKeptStateFor, dropKeptStateFor).call(this, sheet, changes);
        }
        return true;
    }
    /**
   * Activates a sheet by id or name. Returns `false` when the bar is off, the sheet doesn't exist, is
   * already active, another switch is in progress, or a `beforeSheetTabChange` listener cancels the switch.
   *
   * The switch first saves the cell editor and the comment editor on the sheet you leave. It
   * returns `false`, and switches nothing, while a cell value waits for its validator, or while
   * the editor holds a value its validator rejected (`allowInvalid: false`). Validators answer
   * after the edit, so a call made while the editor of a cell with a validator is open returns
   * `false` even for a valid value: close the editor first and switch once `afterValidate` has
   * fired. It also returns `false` when it is called from a listener of a workbook change's
   * before-hook, such as `beforeSheetTabChange`, or of `afterSheetTabStateCapture`.
   *
   * @param {number|string} idOrName The sheet's id, or its name.
   * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
   * @returns {boolean} `true` when the sheet was activated.
   * @fires Hooks#beforeSheetTabChange
   * @fires Hooks#afterSheetTabStateCapture
   * @fires Hooks#afterSheetTabStateRestore
   * @fires Hooks#afterSheetTabChange
   */ setActiveSheet(idOrName, source = SOURCE_API) {
        const model = _class_private_field_get(this, _model);
        const newId = model?.resolveId(idOrName) ?? null;
        if (model === null || newId === null || newId === model.getActiveSheet()?.id || _class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRunningBeforeHook) || !_class_private_method_get(this, _finishEditing, finishEditing).call(this)) {
            return false;
        }
        const oldId = model.getActiveSheet()?.id ?? null;
        if (newId === oldId) {
            return false;
        }
        let transitionMs = 0;
        let markerFrom = null;
        let switchNumber = 0;
        const switched = _class_private_method_get(this, _commit, commit).call(this, 'beforeSheetTabChange', [
            oldId,
            newId
        ], ()=>{
            _class_private_field_set(this, _switchCount, _class_private_field_get(this, _switchCount) + 1);
            switchNumber = _class_private_field_get(this, _switchCount);
            transitionMs = _class_private_method_get(this, _switchTransition, switchTransition).call(this, 'switch');
            markerFrom = transitionMs > 0 ? _class_private_field_get(this, _tabStrip1)?.captureActiveTabBox() ?? null : null;
            const oldSheet = oldId === null ? null : model.getSheetById(oldId);
            if (oldSheet) {
                _class_private_method_get(this, _syncActiveSheetData, syncActiveSheetData).call(this);
                oldSheet.viewState = _class_private_method_get(this, _withTabReentryCell, withTabReentryCell).call(this, _class_private_method_get(this, _withDialogSelection, withDialogSelection).call(this, (0, _viewState.captureViewState)(this.hot, _class_private_method_get(this, _captureCellMeta, captureCellMeta).call(this))));
                _class_private_method_get(this, _captureColumnSummary, captureColumnSummary).call(this, oldSheet);
                _class_private_method_get(this, _captureCellOption, captureCellOption).call(this, oldSheet);
                _class_private_method_get(this, _captureImportedStyles, captureImportedStyles).call(this, oldSheet);
                _class_private_method_get(this, _runBeforeChangeHook, runBeforeChangeHook).call(this, ()=>{
                    this.hot.runHooks('afterSheetTabStateCapture', oldId, oldSheet.viewState, source);
                });
                if (!_class_private_method_get(this, _isLive, isLive).call(this, model)) {
                    return false;
                }
                _class_private_method_get(this, _captureEngineOrder, captureEngineOrder).call(this, oldSheet);
                _class_private_method_get(this, _captureFormulaText, captureFormulaText).call(this, oldSheet);
            }
            if (!_class_private_method_get(this, _isEditingSettled, isEditingSettled).call(this)) {
                return false;
            }
            const dialog = this.hot.getPlugin('dialog');
            const isDialogOpen = !!dialog?.isVisible();
            try {
                _class_private_field_set(this, _isSwitching, true);
                _class_private_method_get(this, _withoutFetching, withoutFetching).call(this, ()=>_class_private_method_get(this, _asViewChange, asViewChange).call(this, ()=>_class_private_method_get(this, _switchTo, switchTo).call(this, model, newId, source)));
            } finally{
                _class_private_field_set(this, _isSwitching, false);
            }
            if (!_class_private_method_get(this, _isLive, isLive).call(this, model)) {
                return false;
            }
            if (isDialogOpen) {
                dialog?._adoptViewSelection();
            }
            _class_private_method_get(this, _refreshUI, refreshUI).call(this);
            _class_private_method_get(this, _showServerSheet, showServerSheet).call(this);
            return true;
        }, 'afterSheetTabChange', ()=>[
                oldId,
                newId
            ], source);
        if (switched === false) {
            return false;
        }
        if (_class_private_method_get(this, _ownsMarkerSlide, ownsMarkerSlide).call(this, switchNumber)) {
            _class_private_method_get(this, _slideActiveTabMarker, slideActiveTabMarker).call(this, markerFrom, transitionMs);
        }
        // Announced for the bar's own gestures only. A switch made through the API is the host
        // page's doing, and one made from the keyboard already moved the focus onto the tab, whose
        // name the reader speaks.
        if (source === SOURCE_UI) {
            _class_private_field_get(this, _ui)?.announce(_class_private_field_get(this, _ui).translate(_constants.SHEETS_BAR_SHEET_CHANGED, {
                name: model.getActiveSheet().name
            }));
        }
        return true;
    }
    /**
   * Moves a sheet to a position in the tab order.
   *
   * The index counts sheets in tab order, not on screen, so it is the same under RTL.
   * Returns `false` when the bar is off, the id is unknown, the index is not an integer, is out of range
   * or is the sheet's current one, a `beforeSheetTabMove` listener cancels the move, or it is called from
   * a listener of a workbook change's before-hook.
   *
   * @param {number} id The sheet id.
   * @param {number} to The target index.
   * @param {string} [source='SheetsBar.api'] The operation source reported to the hooks.
   * @returns {boolean} `true` when the sheet moved.
   * @fires Hooks#beforeSheetTabMove
   * @fires Hooks#afterSheetTabMove
   */ moveSheetToIndex(id, to, source = SOURCE_API) {
        return _class_private_method_get(this, _moveSheetToIndex, moveSheetToIndex).call(this, id, to, source);
    }
    /**
   * Appends a sheet and returns its descriptor, or `null` when the bar is off, `data` is not an array,
   * `settings` is not an object, a `beforeSheetTabAdd` listener cancels it, your `sheets` array is frozen
   * (with a console warning), or it is called from a listener of a workbook change's before-hook.
   *
   * Without `settings`, the new sheet joins the workbook's shared formula engine, if there is
   * one, under its own name. Formulas and cross-sheet references then work on it right away.
   *
   * The name is trimmed and cut to 50 characters. A name another sheet already has, in any letter
   * case, gets a number: `Budget` becomes `Budget (2)`. Without a name, the sheet gets a default name
   * in the grid's language, `Sheet{n}` in English. `n` counts the sheets the workbook has added or duplicated, so the
   * fourth sheet is `Sheet4`, and a name freed by a removed sheet is not reused. A number another sheet
   * already uses is skipped. Without `data`, the sheet has 1000 empty rows and 26 empty columns, or
   * 1000 empty object rows while it shows with NestedRows on.
   *
   * @param {string} [name] The sheet's name. Omitted, the sheet gets the default `Sheet{n}` name.
   * @param {Array} [data] The sheet's data: rows as arrays, or as objects. Omitted, the sheet starts blank,
   * with empty object rows while the sheet shows with NestedRows on.
   * @param {object} [settings] The sheet's settings. Omitted, the sheet inherits the
   * workbook's shared formula engine when one is configured.
   * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
   * @returns {object|null} The new sheet's `{ id, name, isActive }` descriptor, or `null`.
   * @fires Hooks#beforeSheetTabAdd
   * @fires Hooks#afterSheetTabAdd
   */ addSheet(name, data, settings, source = SOURCE_API) {
        const model = _class_private_field_get(this, _model);
        if (model === null || !isValidSheetEntry({
            name,
            data,
            settings
        }) || !_class_private_method_get(this, _canWriteSheetArrays, canWriteSheetArrays).call(this)) {
            return null;
        }
        const sheet = _class_private_method_get(this, _commit, commit).call(this, 'beforeSheetTabAdd', [
            name ?? null,
            null
        ], ()=>{
            const added = model.addSheet(name ?? null, data ?? _class_private_method_get(this, _blankSheetData, blankSheetData).call(this, settings), settings ?? undefined);
            if (!added.settings) {
                const inherited = _class_private_method_get(this, _inheritedFormulaSettings, inheritedFormulaSettings).call(this, added.name);
                if (inherited) {
                    added.settings = inherited;
                }
            }
            _class_private_method_get(this, _registerFormulaSheet, registerFormulaSheet).call(this, added);
            _class_private_method_get(this, _appendDeclaredSheet, appendDeclaredSheet).call(this, added);
            _class_private_method_get(this, _markTabEntering, markTabEntering).call(this, added.id);
            _class_private_method_get(this, _refreshUI, refreshUI).call(this);
            return added;
        }, 'afterSheetTabAdd', (added)=>[
                added.id,
                added.name,
                null
            ], source);
        return sheet === false ? null : _class_private_method_get(this, _describe, describe).call(this, sheet);
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _keepsWorkbookFor), _class_private_method_init(this, _repointDeclaredEntries), _class_private_method_init(this, _recordBuiltSheets), _class_private_method_init(this, _recordBuiltEntries), _class_private_method_init(this, _configuredSheetArrays), _class_private_method_init(this, _canWriteSheetArrays), _class_private_method_init(this, _canWriteDeclaredName), _class_private_method_init(this, _isDeclaredNameWritable), _class_private_method_init(this, _committedTabLabel), _class_private_method_init(this, _refuseUnwritable), _class_private_method_init(this, _appendDeclaredSheet), _class_private_method_init(this, _readUiSettings), _class_private_method_init(this, _applyActiveSheetSetting), _class_private_method_init(this, _sheetIdAtPosition), _class_private_method_init(this, _shiftActiveSheetSetting), _class_private_method_init(this, _restoreBaselineToGrid), _class_private_method_init(this, _getSwitchNeutralFrozenCounts), _class_private_method_init(this, _getNeutralFrozenCounts), _class_private_method_init(this, _captureGridDataProvider), _class_private_method_init(this, _captureGridColumnSummary), _class_private_method_init(this, _getActiveSheetGridColumnSummary), _class_private_method_init(this, _refreshGridColumnSummary), _class_private_method_init(this, _takeGridColumnSummary), _class_private_method_init(this, _refreshSettingsBaseline), _class_private_method_init(this, _filtersGridSettings), _class_private_method_init(this, _takeGridLevelValues), _class_private_method_init(this, _recordBlockedGridDataProvider), _class_private_method_init(this, _dataOwnerEngineSheet), _class_private_method_init(this, _forgetTopLevelData), _class_private_method_init(this, _releaseState), _class_private_method_init(this, _finishEditing), _class_private_method_init(this, _saveCellEditor), _class_private_method_init(this, _isEditingSettled), _class_private_method_init(this, _runBeforeChangeHook), _class_private_method_init(this, _isLive), _class_private_method_init(this, _isGridDestroyed), _class_private_method_init(this, _ownsMarkerSlide), _class_private_method_init(this, _markTabEntering), _class_private_method_init(this, _switchTransition), _class_private_method_init(this, _animation), _class_private_method_init(this, _captureTabMotion), _class_private_method_init(this, _playTabMotion), _class_private_method_init(this, _slideActiveTabMarker), _class_private_method_init(this, _blankSheetData), _class_private_method_init(this, _describe), _class_private_method_init(this, _inheritedFormulaSettings), _class_private_method_init(this, _batchRender), _class_private_method_init(this, _withoutFetching), _class_private_method_init(this, _getDataProvider), _class_private_method_init(this, _activeSheetRecord), _class_private_method_init(this, _sheetRecords), _class_private_method_init(this, _contextOf), _class_private_method_init(this, _sheetOfContext), _class_private_method_init(this, _serverViewOf), _class_private_method_init(this, _storeServerResult), _class_private_method_init(this, _keepDetachedOutcome), _class_private_method_init(this, _copyServerView), _class_private_method_init(this, _releaseDataProviderContexts), _class_private_method_init(this, _showServerSheet), _class_private_method_init(this, _showStoredFetchFailure), _class_private_method_init(this, _getLiveSourceData), _class_private_method_init(this, _syncActiveSheetData), _class_private_method_init(this, _switchTo), _class_private_method_init(this, _showSheet), _class_private_method_init(this, _buildInitialWorkbook), _class_private_method_init(this, _planEngineSheets), _class_private_method_init(this, _detachedDataTab), _class_private_method_init(this, _withBoundSheetName), _class_private_method_init(this, _buildSheetsWorkbook), _class_private_method_init(this, _registerWorkbookFormulaSheets), _class_private_method_init(this, _applySheet), _class_private_method_init(this, _captureEngineOrder), _class_private_method_init(this, _captureFormulaText), _class_private_method_init(this, _restoreFormulaText), _class_private_method_init(this, _engineOrderToAdopt), _class_private_method_init(this, _keepsEngineSheet), _class_private_method_init(this, _withEngineOrderHeld), _class_private_method_init(this, _captureColumnSummary), _class_private_method_init(this, _captureCellOption), _class_private_method_init(this, _exportCellOption), _class_private_method_init(this, _captureImportedStyles), _class_private_method_init(this, _exportImportedStyles), _class_private_method_init(this, _restoreImportedStyles), _class_private_method_init(this, _importedStylesOf), _class_private_method_init(this, _copyImportedState), _class_private_method_init(this, _copyCellOption), _class_private_method_init(this, _copyViewState), _class_private_method_init(this, _copyRedeclaredState), _class_private_method_init(this, _refreshGridCellOption), _class_private_method_init(this, _takeGridCellOption), _class_private_method_init(this, _restoreSummaryValuesInCopy), _class_private_method_init(this, _copyColumnSummaryEndpoints), _class_private_method_init(this, _effectiveCellOption), _class_private_method_init(this, _handOpeningSheetToInitPass), _class_private_method_init(this, _takeInitPassSettings), _class_private_method_init(this, _neighbourTabOf), _class_private_method_init(this, _withBaselineFor), _class_private_method_init(this, _initOnlyOptions), _class_private_method_init(this, _initOnlyOptionNames), _class_private_method_init(this, _withoutInitOnlyKeys), _class_private_method_init(this, _withOwnOptionObjects), _class_private_method_init(this, _mergedOptionObjects), _class_private_method_init(this, _objectSettingDefaultsOf), _class_private_method_init(this, _applyToVisibleSheet), _class_private_method_init(this, _recordBaselineFor), _class_private_method_init(this, _keepImportedSettings), _class_private_method_init(this, _dropKeptStateFor), _class_private_method_init(this, _redeclarePage), _class_private_method_init(this, _withCurrentPageSize), _class_private_method_init(this, _dropKeptBorders), _class_private_method_init(this, _runPendingHookSync), _class_private_method_init(this, _syncSettingsHooks), _class_private_method_init(this, _refreshUI), _class_private_method_init(this, _asViewChange), _class_private_method_init(this, _withDialogSelection), _class_private_method_init(this, _withTabReentryCell), _class_private_method_init(this, _syncGridName), _class_private_method_init(this, _watchHostGridName), _class_private_method_init(this, _hostNamesGrid), _class_private_method_init(this, _clearGridName), _class_private_method_init(this, _openAllSheetsMenu), _class_private_method_init(this, _openTabMenu), _class_private_method_init(this, _commit), _class_private_method_init(this, _commitRename), _class_private_method_init(this, _writeDeclaredName), _class_private_method_init(this, _recordRenameStep), _class_private_method_init(this, _removeSheet), _class_private_method_init(this, _pruneDeclaredSheet), _class_private_method_init(this, _moveSheet), _class_private_method_init(this, _moveSheetToIndex), _class_private_method_init(this, _duplicateSheet), _class_private_method_init(this, _registerFocusScope), _class_private_method_init(this, _unregisterFocusScope), _class_private_method_init(this, _registerShortcuts), _class_private_method_init(this, _unregisterShortcuts), _class_private_method_init(this, _registerFormulaSheet), _class_private_method_init(this, _tabBoundEngineName), _class_private_method_init(this, _collectEngineNameRequests), _class_private_method_init(this, _recordBoundEngineName), _class_private_method_init(this, _claimEngineName), _class_private_method_init(this, _feedFormulaSheet), _class_private_method_init(this, _formulaQuoterFor), _class_private_method_init(this, _readableEngineContent), _class_private_method_init(this, _registerFormulaCopy), _class_private_method_init(this, _seedCopyInEngineOrder), _class_private_method_init(this, _copyEngineContentOrder), _class_private_method_init(this, _engineOrderOf), _class_private_method_init(this, _removeFormulaSheet), _class_private_method_init(this, _withEngineWrite), _class_private_method_init(this, _flushEngine), _class_private_method_init(this, _withEngineWrites), _class_private_method_init(this, _renameCollidesInEngine), _class_private_method_init(this, _renameFormulaSheet), _class_private_method_init(this, _sheetNameText), _class_private_method_init(this, _rewriteFormulaText), _class_private_method_init(this, _rewriteStoredEngineContent), _class_private_method_init(this, _writeActiveFormulaText), _class_private_method_init(this, _replaceSheetData), _class_private_method_init(this, _withoutUndoEntry1), _class_private_method_init(this, _runMergeCellsSettingsPass), _class_private_method_init(this, _syncInactiveSheetsFromEngine), _class_private_method_init(this, _physicalFormulaText), _class_private_method_init(this, _layoutSettingsOf), _class_private_method_init(this, _gridLevelValueOf), _class_private_method_init(this, _blocksGridDataProvider), _class_private_method_init(this, _keepDeclaredSheetRows), _class_private_method_init(this, _keepsUndeclaredWorkbook), _class_private_method_init(this, _keepUndeclaredSheetRows), _class_private_method_init(this, _replaceHiddenSheetData), _class_private_method_init(this, _declaresWorkbookNow), _class_private_method_init(this, _isResentGridDataProvider), _class_private_method_init(this, _restoreActiveSheetDataProvider), _class_private_method_init(this, _keepActiveSheetDataProvider), _class_private_method_init(this, _captureCellMeta), _class_private_field_init(this, _model, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastSheetId, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _allocateSheetId, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isSwitching, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _loadedSheetId, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _loadingSheet, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pendingHookSync, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isRunningBeforeHook, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastCommitCanceled, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _motionGate1, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _switchCount, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _settingsBaseline, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isInitializing, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _columnSummaryStates, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cellOptionStates, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _importedStyles, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _importedKeys, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _redeclaredMerges, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _redeclaredBorders, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _redeclaredParts, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _redeclaredPageSize, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _gridCellOption, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _engineOrders, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _engineNameClaims, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _engineNameRequests, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _numberedEngineNames, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _engineTexts, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _formulaTextSheets, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _serverViews, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _contextTokens, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _sheetsByContext, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _contextOwner, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isRestoringBaseline, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isRestoringSheetDataProvider, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rebuildGridDataProvider, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _ui, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _tabStrip1, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _tabStripMotion, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _tabSlideMotion, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _declaredEntries, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _warnedAboutTopLevelData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _receivedTopLevelData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _topLevelDataOwnerId, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _detachedDataSheet, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _topLevelDataIgnored, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _unappliedTopLevelData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _retainActiveName, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _menus1, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _overflow1, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastBuiltSheets, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastBuiltEntries, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _builtSheetsArray, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _physicalOrder, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isApplyingOwnSettings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _builtUiSettings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lastActiveSheetSetting, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _preservedState, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _hasFocusScope, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _gridNameId, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _gridNameTarget, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _gridNameObserver, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _registeredSide, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _neutralFixedColumnsStart, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _neutralFixedColumnsEnd, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _neutralFixedRowsTop, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _neutralFixedRowsBottom, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _filterGridSettings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBarPointerDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRenderArmMotionGate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSetTheme, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLanguageChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSheetLoad, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterStructureChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterCreateAxisItems, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRemoveAxisItems, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterUndoRedo, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterUpdateData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onKeyDownWithinBar, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeUpdateData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterUpdateSettings, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _model, null), _class_private_field_set(this, _lastSheetId, 0), _class_private_field_set(this, _allocateSheetId, ()=>{
            _class_private_field_set(this, _lastSheetId, _class_private_field_get(this, _lastSheetId) + 1);
            return _class_private_field_get(this, _lastSheetId);
        }), _class_private_field_set(this, _isSwitching, false), _class_private_field_set(this, _loadedSheetId, null), _class_private_field_set(this, _loadingSheet, null), _class_private_field_set(this, _pendingHookSync, null), _class_private_field_set(this, _isRunningBeforeHook, false), _class_private_field_set(this, _lastCommitCanceled, false), _class_private_field_set(this, _motionGate1, new _motionGate.MotionGate()), _class_private_field_set(this, _switchCount, 0), _class_private_field_set(this, _settingsBaseline, new Map()), _class_private_field_set(this, _isInitializing, false), _class_private_field_set(this, _columnSummaryStates, new WeakMap()), _class_private_field_set(this, _cellOptionStates, new WeakMap()), _class_private_field_set(this, _importedStyles, new WeakMap()), _class_private_field_set(this, _importedKeys, new WeakMap()), _class_private_field_set(this, _redeclaredMerges, new WeakSet()), _class_private_field_set(this, _redeclaredBorders, new WeakSet()), _class_private_field_set(this, _redeclaredParts, new WeakMap()), _class_private_field_set(this, _redeclaredPageSize, new WeakSet()), _class_private_field_set(this, _gridCellOption, undefined), _class_private_field_set(this, _engineOrders, new WeakMap()), _class_private_field_set(this, _engineNameClaims, null), _class_private_field_set(this, _engineNameRequests, null), _class_private_field_set(this, _numberedEngineNames, new WeakMap()), _class_private_field_set(this, _engineTexts, new WeakMap()), _class_private_field_set(this, _formulaTextSheets, new WeakSet()), _class_private_field_set(this, _serverViews, new WeakMap()), _class_private_field_set(this, _contextTokens, new WeakMap()), _class_private_field_set(this, _sheetsByContext, new WeakMap()), _class_private_field_set(this, _contextOwner, {
            getContext: ()=>{
                const sheet = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this);
                return sheet ? _class_private_method_get(this, _contextOf, contextOf).call(this, sheet) : null;
            },
            onDetachedRequest: (kind, outcome, context)=>_class_private_method_get(this, _keepDetachedOutcome, keepDetachedOutcome).call(this, kind, outcome, context),
            onShownResponse: (result, context)=>{
                const sheet = _class_private_method_get(this, _sheetOfContext, sheetOfContext).call(this, context);
                if (sheet) {
                    _class_private_method_get(this, _storeServerResult, storeServerResult).call(this, sheet, result);
                }
            },
            getContextResult: (context)=>{
                const sheet = _class_private_method_get(this, _sheetOfContext, sheetOfContext).call(this, context);
                return sheet ? _class_private_field_get(this, _serverViews).get(sheet)?.lastResult : undefined;
            }
        }), _class_private_field_set(this, _isRestoringBaseline, false), _class_private_field_set(this, _isRestoringSheetDataProvider, false), _class_private_field_set(this, _rebuildGridDataProvider, null), _class_private_field_set(this, _ui, null), _class_private_field_set(this, _tabStrip1, null), _class_private_field_set(this, _tabStripMotion, null), _class_private_field_set(this, _tabSlideMotion, null), _class_private_field_set(this, _declaredEntries, new Map()), _class_private_field_set(this, _warnedAboutTopLevelData, false), _class_private_field_set(this, _receivedTopLevelData, null), _class_private_field_set(this, _topLevelDataOwnerId, null), _class_private_field_set(this, _detachedDataSheet, null), _class_private_field_set(this, _topLevelDataIgnored, false), _class_private_field_set(this, _unappliedTopLevelData, new WeakSet()), _class_private_field_set(this, _retainActiveName, null), _class_private_field_set(this, _menus1, null), _class_private_field_set(this, _overflow1, null), _class_private_field_set(this, _lastBuiltSheets, undefined), _class_private_field_set(this, _lastBuiltEntries, []), _class_private_field_set(this, _builtSheetsArray, undefined), _class_private_field_set(this, _physicalOrder, []), _class_private_field_set(this, _isApplyingOwnSettings, false), _class_private_field_set(this, _builtUiSettings, null), _class_private_field_set(this, _lastActiveSheetSetting, undefined), _class_private_field_set(this, _preservedState, null), _class_private_field_set(this, _hasFocusScope, false), _class_private_field_set(this, _gridNameId, null), _class_private_field_set(this, _gridNameTarget, null), _class_private_field_set(this, _gridNameObserver, null), _class_private_field_set(this, _registeredSide, null), _class_private_field_set(this, _filterGridSettings, (settings)=>{
            _class_private_method_get(this, _runPendingHookSync, runPendingHookSync).call(this, settings);
            if (_class_private_field_get(this, _model) !== null && this.hot.getPlugin('importFile')?._isImportSettings(settings)) {
                _class_private_method_get(this, _keepImportedSettings, keepImportedSettings).call(this, settings);
                return settings;
            }
            const declared = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this)?.settings;
            const own = (0, _object.isPlainObject)(declared) ? (0, _fixedColumnsAlias.renameFixedColumnsLeft)(declared) : declared;
            if (!(0, _object.isPlainObject)(own) || !_class_private_method_get(this, _filtersGridSettings, filtersGridSettings).call(this, settings)) {
                return settings;
            }
            const kept = {};
            const taken = {};
            Object.keys(settings).forEach((key)=>{
                if (key in own && !UNFILTERED_SETTING_KEYS.has(key) && (settings[key] !== undefined || TYPE_OWNED_SETTING_KEYS.has(key))) {
                    taken[key] = settings[key];
                } else {
                    kept[key] = settings[key];
                }
            });
            if (Object.keys(taken).length === 0) {
                return settings;
            }
            _class_private_method_get(this, _takeGridLevelValues, takeGridLevelValues).call(this, taken);
            return kept;
        }), _class_private_field_set(this, _onBarPointerDown, ()=>{
            _class_private_method_get(this, _saveCellEditor, saveCellEditor).call(this);
        }), _class_private_field_set(this, _onAfterRenderArmMotionGate, ()=>{
            _class_private_field_get(this, _motionGate1).arm(this.hot.rootWindow, ()=>this.enabled && !this.hot.isDestroyed);
        }), _class_private_field_set(this, _onAfterSetTheme, (themeName)=>{
            _class_private_field_get(this, _ui)?.updateTheme(themeName, this.hot.themeManager?.scopeClassName);
            // The icons are refreshed in place, never through `#refreshUI()`: `TabStrip#render()` aborts
            // a tab drag in progress, and this hook also fires for a color-scheme or density switch (a
            // ThemeBuilder `params()` or `setColorScheme()` included), so a user dragging a tab would drop
            // it when the app toggled dark mode. `syncIcon()` re-applies a class-list or renderer mapping
            // only when the theme's icons revision moved.
            _class_private_field_get(this, _ui)?.refreshIcons();
            _class_private_field_get(this, _tabStrip1)?.refreshIcons();
            _class_private_field_get(this, _overflow1)?.refresh();
            _class_private_field_get(this, _tabStrip1)?.settleReveal();
        }), _class_private_field_set(this, _onAfterLanguageChange, ()=>{
            _class_private_field_get(this, _ui)?.refreshLabels();
            _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        }), _class_private_field_set(this, _onAfterSheetLoad, ()=>{
            if (_class_private_field_get(this, _loadingSheet) !== null) {
                _class_private_field_set(this, _loadedSheetId, _class_private_field_get(this, _loadingSheet).id);
                _class_private_method_get(this, _restoreImportedStyles, restoreImportedStyles).call(this, _class_private_field_get(this, _loadingSheet));
            }
        }), _class_private_field_set(this, _onAfterStructureChange, ()=>{
            if (_class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isInitializing)) {
                return;
            }
            const engine = this.hot.getPlugin('formulas')?.engine;
            if (isEngineInstance(engine ?? undefined)) {
                _class_private_method_get(this, _syncInactiveSheetsFromEngine, syncInactiveSheetsFromEngine).call(this, engine);
            }
        }), _class_private_field_set(this, _onAfterCreateAxisItems, (index, amount, source)=>{
            if (isEngineChangingSource(source)) {
                _class_private_field_get(this, _onAfterStructureChange).call(this);
            }
        }), _class_private_field_set(this, _onAfterRemoveAxisItems, (index, amount, physicalIndexes, source)=>{
            if (isEngineChangingSource(source)) {
                _class_private_field_get(this, _onAfterStructureChange).call(this);
            }
        }), _class_private_field_set(this, _onAfterUndoRedo, (action)=>{
            if ([
                action.actionType,
                ...action.operations ?? []
            ].some((name)=>STRUCTURAL_STEPS.has(name ?? ''))) {
                _class_private_field_get(this, _onAfterStructureChange).call(this);
            }
        }), _class_private_field_set(this, _onAfterLoadData, (sourceData, initialLoad)=>{
            if (initialLoad || _class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isInitializing)) {
                return;
            }
            _class_private_method_get(this, _syncActiveSheetData, syncActiveSheetData).call(this);
        }), _class_private_field_set(this, _onAfterUpdateData, ()=>{
            if (!_class_private_field_get(this, _isSwitching) && !_class_private_field_get(this, _isInitializing)) {
                _class_private_method_get(this, _syncActiveSheetData, syncActiveSheetData).call(this);
            }
        }), _class_private_field_set(this, _onKeyDownWithinBar, (event)=>{
            const container = _class_private_field_get(this, _ui)?.getContainer();
            if (container && event.composedPath().includes(container)) {
                event.isImmediatePropagationEnabled = false;
            }
        }), _class_private_field_set(this, _onBeforeLoadData, (sourceData, initialLoad)=>{
            const activeId = _class_private_field_get(this, _model)?.getActiveSheet()?.id ?? null;
            const activeSheet = activeId === null ? null : _class_private_field_get(this, _model)?.getSheetById(activeId);
            const ownsInitialLoad = _class_private_field_get(this, _declaredEntries).size > 0 || _class_private_field_get(this, _topLevelDataIgnored);
            if (!initialLoad || !activeSheet || !ownsInitialLoad || sourceData === activeSheet.data) {
                return;
            }
            const isExternalDataSourcePlaceholder = this.hot.runHooks('hasExternalDataSource') === true;
            if (!isExternalDataSourcePlaceholder && !_class_private_field_get(this, _topLevelDataIgnored) && !_class_private_field_get(this, _warnedAboutTopLevelData)) {
                _class_private_field_set(this, _warnedAboutTopLevelData, true);
                (0, _console.warn)(TOP_LEVEL_DATA_WARNING);
            }
            return activeSheet.data;
        }), _class_private_field_set(this, _onBeforeUpdateData, (sourceData, initialLoad, source)=>{
            if (source !== 'updateSettings' && source !== DATA_BINDING_SOURCE) {
                return;
            }
            const { dataProvider } = this.hot.getSettings();
            if (dataProvider && (_class_private_method_get(this, _blocksGridDataProvider, blocksGridDataProvider).call(this) || _class_private_field_get(this, _isRestoringSheetDataProvider) || _class_private_method_get(this, _isResentGridDataProvider, isResentGridDataProvider).call(this, dataProvider))) {
                return _class_private_method_get(this, _getLiveSourceData, getLiveSourceData).call(this);
            }
            return _class_private_method_get(this, _keepDeclaredSheetRows, keepDeclaredSheetRows).call(this, sourceData);
        }), _class_private_field_set(this, _onAfterUpdateSettings, (newSettings)=>{
            _class_private_method_get(this, _refreshSettingsBaseline, refreshSettingsBaseline).call(this, (0, _fixedColumnsAlias.renameFixedColumnsLeft)(newSettings));
            _class_private_method_get(this, _refreshGridColumnSummary, refreshGridColumnSummary).call(this, newSettings);
            _class_private_method_get(this, _refreshGridCellOption, refreshGridCellOption).call(this, newSettings);
            if (newSettings.dataProvider === null && !(PLUGIN_KEY in newSettings)) {
                _class_private_method_get(this, _keepActiveSheetDataProvider, keepActiveSheetDataProvider).call(this, null);
            }
            if (!newSettings.dataProvider) {
                return;
            }
            if (!_class_private_method_get(this, _blocksGridDataProvider, blocksGridDataProvider).call(this)) {
                if (_class_private_method_get(this, _isResentGridDataProvider, isResentGridDataProvider).call(this, newSettings.dataProvider)) {
                    _class_private_method_get(this, _restoreActiveSheetDataProvider, restoreActiveSheetDataProvider).call(this);
                } else {
                    _class_private_method_get(this, _keepActiveSheetDataProvider, keepActiveSheetDataProvider).call(this, newSettings.dataProvider);
                }
                return;
            }
            _class_private_method_get(this, _recordBlockedGridDataProvider, recordBlockedGridDataProvider).call(this, newSettings.dataProvider);
            this.hot.updateSettings({
                dataProvider: null
            });
        });
    }
}
function keepsWorkbookFor(sheets) {
    return Array.isArray(sheets) && sheets === _class_private_field_get(this, _builtSheetsArray) || isSameSheetsList(sheets, _class_private_field_get(this, _lastBuiltSheets));
}
function repointDeclaredEntries(sheets) {
    if (!Array.isArray(sheets)) {
        return;
    }
    const entries = new Map();
    _class_private_field_get(this, _declaredEntries).forEach((entry, id)=>{
        const index = _class_private_field_get(this, _lastBuiltEntries).indexOf(entry);
        const sent = index === -1 ? undefined : sheets[index];
        entries.set(id, sent ?? entry);
    });
    _class_private_field_set(this, _declaredEntries, entries);
}
function recordBuiltSheets() {
    _class_private_field_set(this, _lastBuiltSheets, snapshotSheetsList(this.getSetting('sheets')));
    _class_private_method_get(this, _recordBuiltEntries, recordBuiltEntries).call(this);
}
function recordBuiltEntries() {
    const sheets = this.getSetting('sheets');
    _class_private_field_set(this, _builtSheetsArray, Array.isArray(sheets) ? sheets : undefined);
    _class_private_field_set(this, _lastBuiltEntries, Array.isArray(sheets) ? [
        ...sheets
    ] : []);
}
function configuredSheetArrays() {
    const rawSetting = this.hot.getSettings()[PLUGIN_KEY];
    const rawSheets = (0, _object.isPlainObject)(rawSetting) ? rawSetting.sheets : undefined;
    const mergedSheets = this.getSetting('sheets');
    const arrays = [];
    [
        rawSheets,
        mergedSheets
    ].forEach((sheets)=>{
        if (Array.isArray(sheets) && !arrays.includes(sheets)) {
            arrays.push(sheets);
        }
    });
    return arrays;
}
function canWriteSheetArrays() {
    return _class_private_method_get(this, _refuseUnwritable, refuseUnwritable).call(this, _class_private_method_get(this, _configuredSheetArrays, configuredSheetArrays).call(this).every((sheets)=>Object.isExtensible(sheets)));
}
function canWriteDeclaredName(id) {
    return _class_private_method_get(this, _refuseUnwritable, refuseUnwritable).call(this, _class_private_method_get(this, _isDeclaredNameWritable, isDeclaredNameWritable).call(this, id));
}
function isDeclaredNameWritable(id) {
    const entry = _class_private_field_get(this, _declaredEntries).get(id);
    if (!entry) {
        return true;
    }
    const descriptor = Object.getOwnPropertyDescriptor(entry, 'name');
    return descriptor ? descriptor.writable === true || typeof descriptor.set === 'function' : Object.isExtensible(entry);
}
function committedTabLabel(id, draft) {
    const sheet = _class_private_field_get(this, _model)?.getSheetById(id);
    if (!_class_private_field_get(this, _model) || !sheet) {
        return draft;
    }
    const name = (0, _sheetModel.clampSheetName)(draft);
    const isRefused = name === '' || _class_private_field_get(this, _model).isNameTaken(name, id) || _class_private_method_get(this, _renameCollidesInEngine, renameCollidesInEngine).call(this, sheet, sheet.name, name) || !_class_private_method_get(this, _isDeclaredNameWritable, isDeclaredNameWritable).call(this, id);
    return isRefused ? sheet.name : name;
}
function refuseUnwritable(isWritable) {
    if (!isWritable) {
        (0, _console.warn)(SHEETS_NOT_WRITABLE_ERROR);
    }
    return isWritable;
}
function appendDeclaredSheet(sheet) {
    _class_private_field_get(this, _physicalOrder).push(sheet.id);
    const arrays = _class_private_method_get(this, _configuredSheetArrays, configuredSheetArrays).call(this);
    if (arrays.length === 0) {
        return;
    }
    const entry = {
        name: sheet.name,
        data: sheet.data
    };
    if (sheet.settings) {
        entry.settings = sheet.settings;
    }
    arrays.forEach((sheets)=>sheets.push(entry));
    const stored = arrays[0][arrays[0].length - 1];
    _class_private_field_get(this, _declaredEntries).set(sheet.id, isSheetConfig(stored) ? stored : entry);
    _class_private_method_get(this, _recordBuiltSheets, recordBuiltSheets).call(this);
}
function readUiSettings() {
    return {
        position: this.getSetting('position'),
        uiContainer: this.getSetting('uiContainer'),
        controls: this.getSetting('controls'),
        paging: this.getSetting('paging'),
        animation: this.getSetting('animation'),
        ariaTags: this.hot.getSettings().ariaTags,
        isRtl: this.hot.isRtl()
    };
}
function applyActiveSheetSetting(payload) {
    if (!(0, _object.isPlainObject)(payload) || typeof payload.activeSheet !== 'number') {
        return;
    }
    const wanted = payload.activeSheet;
    const isExplicitRequest = !('sheets' in payload);
    if (!isExplicitRequest && wanted === _class_private_field_get(this, _lastActiveSheetSetting)) {
        return;
    }
    const targetId = _class_private_method_get(this, _sheetIdAtPosition, sheetIdAtPosition).call(this, wanted);
    const target = targetId === undefined ? undefined : this.getSheets().find((sheet)=>sheet.id === targetId);
    if (target && !target.isActive) {
        if (_class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRunningBeforeHook) || !_class_private_method_get(this, _finishEditing, finishEditing).call(this)) {
            (0, _console.warn)(ACTIVE_SHEET_REFUSED_WARNING);
            return;
        }
        const model = _class_private_field_get(this, _model);
        if (!this.setActiveSheet(target.id)) {
            if (!_class_private_method_get(this, _isLive, isLive).call(this, model)) {
                return;
            }
            if (!_class_private_method_get(this, _isEditingSettled, isEditingSettled).call(this)) {
                (0, _console.warn)(ACTIVE_SHEET_REFUSED_WARNING);
                return;
            }
        }
    }
    _class_private_field_set(this, _lastActiveSheetSetting, wanted);
}
function sheetIdAtPosition(position) {
    return _class_private_field_get(this, _builtSheetsArray) === undefined ? this.getSheets()[position]?.id : _class_private_field_get(this, _physicalOrder)[position];
}
function shiftActiveSheetSetting(removedIndex) {
    const stored = this.getSetting('activeSheet');
    if (_class_private_field_get(this, _builtSheetsArray) === undefined || typeof stored !== 'number' || removedIndex === -1 || removedIndex > stored) {
        return;
    }
    const activeId = _class_private_field_get(this, _model)?.getActiveSheet()?.id;
    const shifted = removedIndex < stored ? stored - 1 : _class_private_field_get(this, _physicalOrder).indexOf(activeId ?? -1);
    if (shifted === -1) {
        return;
    }
    this.updatePluginSettings({
        activeSheet: shifted
    });
}
function restoreBaselineToGrid(keptColumnSummary, keptImportedKeys) {
    if (this.hot.isDestroyed) {
        return;
    }
    const restored = {};
    const initOnlyOptions = _class_private_method_get(this, _initOnlyOptionNames, initOnlyOptionNames).call(this);
    _class_private_field_get(this, _settingsBaseline).forEach((value, key)=>{
        if ((key !== 'dataProvider' || _class_private_field_get(this, _rebuildGridDataProvider) === null) && !keptImportedKeys?.has(key) && !initOnlyOptions.includes(key)) {
            restored[key] = restoredBaselineValue(key, value);
        }
    });
    if (keptColumnSummary !== undefined) {
        restored.columnSummary = keptColumnSummary;
    }
    // Each frozen count goes back to the value the grid started with, unless a sheet's own settings already put
    // it in the baseline.
    const neutral = _class_private_method_get(this, _getNeutralFrozenCounts, getNeutralFrozenCounts).call(this);
    _viewState.FROZEN_COUNT_KEYS.forEach((key)=>{
        if (!(key in restored) && !keptImportedKeys?.has(key) && (this.hot.getSettings()[key] ?? 0) !== (neutral[key] ?? 0)) {
            restored[key] = neutral[key] ?? 0;
        }
    });
    // A count written on the table meta (by the freeze bar, for example) would outlive the write below.
    _viewState.FROZEN_COUNT_KEYS.forEach((key)=>{
        if (key in restored) {
            (0, _viewState.clearFrozenCountShadow)(this.hot, key);
        }
    });
    if (Object.keys(restored).length === 0) {
        return;
    }
    const restoredSettings = _class_private_method_get(this, _withOwnOptionObjects, withOwnOptionObjects).call(this, restored);
    // Emptied before the write: `updateSettings` re-enters `BasePlugin#onUpdateSettings`, and
    // on a `sheetsBar: false` teardown that call reaches `disablePlugin()` again — the empty
    // baseline (and the freeze now matching neutral) is what stops the second pass from
    // restoring in a loop.
    _class_private_field_set(this, _settingsBaseline, new Map());
    try {
        _class_private_field_set(this, _isRestoringBaseline, true);
        _class_private_field_set(this, _pendingHookSync, {});
        this.hot.updateSettings(restoredSettings);
    } finally{
        _class_private_field_set(this, _isRestoringBaseline, false);
        _class_private_field_set(this, _pendingHookSync, null);
    }
}
function getSwitchNeutralFrozenCounts() {
    const neutral = _class_private_method_get(this, _getNeutralFrozenCounts, getNeutralFrozenCounts).call(this);
    const settings = this.hot.getSettings();
    _viewState.FROZEN_COUNT_KEYS.forEach((key)=>{
        if (_class_private_field_get(this, _settingsBaseline).has(key)) {
            neutral[key] = settings[key] ?? 0;
        }
    });
    return neutral;
}
function getNeutralFrozenCounts() {
    return {
        fixedColumnsStart: _class_private_field_get(this, _neutralFixedColumnsStart),
        fixedColumnsEnd: _class_private_field_get(this, _neutralFixedColumnsEnd),
        fixedRowsTop: _class_private_field_get(this, _neutralFixedRowsTop),
        fixedRowsBottom: _class_private_field_get(this, _neutralFixedRowsBottom)
    };
}
function captureGridDataProvider() {
    const value = _class_private_field_get(this, _rebuildGridDataProvider) === null ? this.hot.getSettings().dataProvider : _class_private_field_get(this, _rebuildGridDataProvider).value;
    if (value) {
        _class_private_method_get(this, _recordBlockedGridDataProvider, recordBlockedGridDataProvider).call(this, value);
    }
}
function captureGridColumnSummary() {
    const value = this.hot.getSettings().columnSummary;
    if (Array.isArray(value) && value.length > 0) {
        _class_private_field_get(this, _settingsBaseline).set('columnSummary', value);
    }
}
function getActiveSheetGridColumnSummary() {
    const activeId = _class_private_field_get(this, _model)?.getActiveSheet()?.id;
    const active = activeId === undefined ? null : _class_private_field_get(this, _model)?.getSheetById(activeId) ?? null;
    if (!_class_private_field_get(this, _settingsBaseline).has('columnSummary') || declaresColumnSummary(active)) {
        return undefined;
    }
    return this.hot.getPlugin('columnSummary')?.exportEndpointSettings() ?? undefined;
}
function refreshGridColumnSummary(newSettings) {
    if (!('columnSummary' in newSettings) || _class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRestoringBaseline) || _class_private_field_get(this, _isInitializing) || _class_private_field_get(this, _model) === null) {
        return;
    }
    if (declaresColumnSummary(_class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this))) {
        return;
    }
    _class_private_method_get(this, _takeGridColumnSummary, takeGridColumnSummary).call(this, newSettings.columnSummary);
}
function takeGridColumnSummary(value) {
    if (isStructurallyEqual(value, _class_private_field_get(this, _settingsBaseline).get('columnSummary'))) {
        return;
    }
    _class_private_field_get(this, _settingsBaseline).set('columnSummary', value);
    _class_private_method_get(this, _sheetRecords, sheetRecords).call(this).forEach((sheet)=>{
        if (!declaresColumnSummary(sheet)) {
            _class_private_field_get(this, _columnSummaryStates).delete(sheet);
        }
    });
}
function refreshSettingsBaseline(newSettings) {
    if (_class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRestoringBaseline) || _class_private_field_get(this, _isInitializing) || _class_private_field_get(this, _model) === null || this.hot.getPlugin('importFile')?._isApplyingImport()) {
        return;
    }
    const declared = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this)?.settings;
    const ownSettings = (0, _object.isPlainObject)(declared) ? (0, _fixedColumnsAlias.renameFixedColumnsLeft)(declared) : declared;
    const restatesGrid = PLUGIN_KEY in newSettings;
    Object.keys(newSettings).forEach((key)=>{
        if (SELF_BASELINED_KEYS.has(key) || !_class_private_field_get(this, _settingsBaseline).has(key)) {
            return;
        }
        if (restatesGrid || !((0, _object.isPlainObject)(ownSettings) && key in ownSettings)) {
            _class_private_field_get(this, _settingsBaseline).set(key, newSettings[key]);
        }
    });
}
function filtersGridSettings(settings) {
    if (!this.enabled || _class_private_field_get(this, _model) === null || _class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRestoringBaseline) || _class_private_field_get(this, _isInitializing) || _class_private_field_get(this, _isApplyingOwnSettings) || this.hot.getPlugin('importFile')?._isApplyingImport()) {
        return false;
    }
    if (!(PLUGIN_KEY in settings)) {
        return true;
    }
    const next = settings[PLUGIN_KEY];
    if (!next) {
        return false;
    }
    if (!(0, _object.isPlainObject)(next)) {
        return _class_private_method_get(this, _keepsWorkbookFor, keepsWorkbookFor).call(this, null);
    }
    const declaresValidSheets = 'sheets' in next && SheetsBar.SETTINGS_VALIDATORS.sheets(next.sheets);
    return _class_private_method_get(this, _keepsWorkbookFor, keepsWorkbookFor).call(this, declaresValidSheets ? next.sheets : this.getSetting('sheets'));
}
function takeGridLevelValues(values) {
    Object.keys(values).forEach((key)=>{
        if (key === 'columnSummary') {
            _class_private_method_get(this, _takeGridColumnSummary, takeGridColumnSummary).call(this, values[key]);
        } else if (key === 'cell') {
            _class_private_method_get(this, _takeGridCellOption, takeGridCellOption).call(this, values[key]);
        } else {
            _class_private_field_get(this, _settingsBaseline).set(key, values[key]);
        }
    });
}
function recordBlockedGridDataProvider(value) {
    _class_private_field_get(this, _settingsBaseline).set('dataProvider', value);
    (0, _console.warnOnce)(this, GRID_LEVEL_DATA_PROVIDER_WARN_KEY, GRID_LEVEL_DATA_PROVIDER_WARNING);
}
function dataOwnerEngineSheet() {
    const owner = _class_private_field_get(this, _topLevelDataOwnerId) === null ? null : _class_private_field_get(this, _model)?.getSheetById(_class_private_field_get(this, _topLevelDataOwnerId));
    const formulas = owner ? formulasSettingOf(owner) : null;
    if (formulas === null || !isEngineInstance(formulas.engine) || typeof formulas.sheetName !== 'string') {
        return null;
    }
    return {
        engine: formulas.engine,
        sheetName: formulas.sheetName
    };
}
function forgetTopLevelData() {
    _class_private_field_set(this, _receivedTopLevelData, null);
    _class_private_field_set(this, _topLevelDataOwnerId, null);
    _class_private_field_set(this, _topLevelDataIgnored, false);
    _class_private_field_set(this, _unappliedTopLevelData, new WeakSet());
}
function releaseState() {
    if (_class_private_field_get(this, _preservedState) !== null) {
        _class_private_field_set(this, _tabStripMotion, _class_private_field_get(this, _tabStrip1)?.releaseMotion() ?? null);
    }
    if ((0, _rootInstance.isRootInstance)(this.hot)) {
        if (_class_private_field_get(this, _registeredSide)) {
            this.hot.getLayoutManager().unregister(PLUGIN_KEY, _class_private_field_get(this, _registeredSide));
            _class_private_field_set(this, _registeredSide, null);
        }
        _class_private_method_get(this, _unregisterFocusScope, unregisterFocusScope).call(this);
        _class_private_method_get(this, _unregisterShortcuts, unregisterShortcuts).call(this);
    }
    if (_class_private_field_get(this, _ui)) {
        this.hot.getFocusManager().unregisterOutsideClickExemptElement(_class_private_field_get(this, _ui).getContainer());
    }
    _class_private_field_set(this, _model, null);
    _class_private_field_set(this, _declaredEntries, new Map());
    _class_private_field_set(this, _settingsBaseline, new Map());
    _class_private_field_set(this, _lastBuiltSheets, undefined);
    _class_private_field_set(this, _lastBuiltEntries, []);
    _class_private_field_set(this, _builtSheetsArray, undefined);
    _class_private_field_set(this, _physicalOrder, []);
    _class_private_field_set(this, _builtUiSettings, null);
    _class_private_field_set(this, _isSwitching, false);
    _class_private_field_set(this, _isInitializing, false);
    if (_class_private_field_get(this, _preservedState) === null) {
        _class_private_field_set(this, _loadedSheetId, null);
        _class_private_field_get(this, _motionGate1).close();
    }
    if (_class_private_field_get(this, _preservedState) === null) {
        _class_private_method_get(this, _clearGridName, clearGridName).call(this);
    }
    _class_private_field_get(this, _tabStrip1)?.destroy();
    _class_private_field_set(this, _tabStrip1, null);
    _class_private_field_get(this, _menus1)?.destroy();
    _class_private_field_set(this, _menus1, null);
    _class_private_field_get(this, _overflow1)?.destroy();
    _class_private_field_set(this, _overflow1, null);
    _class_private_field_get(this, _ui)?.destroy();
    _class_private_field_set(this, _ui, null);
}
function finishEditing() {
    _class_private_method_get(this, _saveCellEditor, saveCellEditor).call(this);
    this.hot.getPlugin('comments')?._saveAndCloseEditor();
    return _class_private_method_get(this, _isEditingSettled, isEditingSettled).call(this);
}
function saveCellEditor() {
    const editor = this.hot.getActiveEditor();
    if (editor?.isOpened() && !editor.isWaiting()) {
        this.hot.destroyEditor(false, false);
    }
}
function isEditingSettled() {
    return !this.hot.getActiveEditor()?.isOpened() && !this.hot._hasPendingValidation();
}
function runBeforeChangeHook(runListeners) {
    const wasRunning = _class_private_field_get(this, _isRunningBeforeHook);
    _class_private_field_set(this, _isRunningBeforeHook, true);
    try {
        runListeners();
    } finally{
        _class_private_field_set(this, _isRunningBeforeHook, wasRunning);
    }
}
function isLive(model) {
    return !_class_private_method_get(this, _isGridDestroyed, isGridDestroyed).call(this) && this.enabled && _class_private_field_get(this, _model) === model;
}
function isGridDestroyed() {
    return !this.hot || this.hot.isDestroyed;
}
function ownsMarkerSlide(switchNumber) {
    return this.enabled && switchNumber === _class_private_field_get(this, _switchCount);
}
function markTabEntering(id) {
    if (_class_private_field_get(this, _tabStrip1) === null) {
        return;
    }
    _class_private_field_get(this, _tabStrip1).markEntering(id, _class_private_method_get(this, _switchTransition, switchTransition).call(this, 'add'));
}
function switchTransition(motion) {
    if (!_class_private_method_get(this, _animation, animation).call(this)[motion] || !_class_private_field_get(this, _motionGate1).isOpen()) {
        return 0;
    }
    return (0, _switchTiming.resolveSwitchTransition)(this.hot);
}
function animation() {
    return (0, _animationSettings.resolveAnimationSetting)(this.getSetting('animation'));
}
function captureTabMotion(motion) {
    const transitionMs = _class_private_field_get(this, _tabStrip1) === null ? 0 : _class_private_method_get(this, _switchTransition, switchTransition).call(this, motion);
    if (transitionMs <= 0) {
        return null;
    }
    return {
        from: _class_private_field_get(this, _tabStrip1).captureTabPositions(),
        transitionMs,
        motion
    };
}
function playTabMotion(motion, leadId) {
    if (motion === null) {
        return;
    }
    _class_private_field_set(this, _tabSlideMotion, motion.motion);
    _class_private_field_get(this, _tabStrip1)?.slideTabs(motion.from, (0, _switchTiming.tabSlideDurationMs)(motion.transitionMs), leadId);
}
function slideActiveTabMarker(from, transitionMs) {
    if (_class_private_field_get(this, _tabStrip1) === null) {
        return;
    }
    if (from === null || transitionMs <= 0) {
        _class_private_field_get(this, _tabStrip1).finishIndicator();
        return;
    }
    _class_private_field_get(this, _tabStrip1).slideIndicator(from, (0, _switchTiming.pillDurationMs)(transitionMs));
}
function blankSheetData(settings, templateRow) {
    const own = settings ?? {};
    const valueOf = (key)=>Object.prototype.hasOwnProperty.call(own, key) ? own[key] : _class_private_method_get(this, _gridLevelValueOf, gridLevelValueOf).call(this, key);
    if (!valueOf('nestedRows')) {
        return undefined;
    }
    const namesColumns = valueOf('columns') !== undefined && valueOf('columns') !== null || valueOf('dataSchema') !== undefined && valueOf('dataSchema') !== null;
    const firstRow = namesColumns ? undefined : [
        templateRow,
        _class_private_method_get(this, _getLiveSourceData, getLiveSourceData).call(this)?.[0]
    ].find((row)=>(0, _object.isPlainObject)(row));
    return (0, _sheetModel.createEmptyObjectRows)(undefined, firstRow);
}
function describe(sheet) {
    return _class_private_field_get(this, _model)?.getSheets().find((descriptor)=>descriptor.id === sheet.id) ?? {
        id: sheet.id,
        name: sheet.name,
        isActive: false
    };
}
function inheritedFormulaSettings(sheetName) {
    for (const { id } of this.getSheets()){
        const sheet = _class_private_field_get(this, _model)?.getSheetById(id);
        const formulas = sheet ? formulasSettingOf(sheet) : null;
        if (formulas?.sheetName && isEngineInstance(formulas.engine)) {
            return {
                formulas: {
                    ...formulas,
                    sheetName: freeEngineName(formulas.engine, sheetName)
                }
            };
        }
    }
    return null;
}
function batchRender(operations) {
    this.hot.suspendRender();
    try {
        operations();
    } finally{
        if (!_class_private_method_get(this, _isGridDestroyed, isGridDestroyed).call(this)) {
            this.hot.resumeRender();
        }
    }
}
function withoutFetching(operation) {
    const dataProvider = _class_private_method_get(this, _getDataProvider, getDataProvider).call(this);
    if (dataProvider) {
        dataProvider._runContextChange(operation);
    } else {
        operation();
    }
}
function getDataProvider() {
    return this.hot.getPlugin('dataProvider');
}
function activeSheetRecord() {
    const activeId = _class_private_field_get(this, _model)?.getActiveSheet()?.id;
    return activeId === undefined ? null : _class_private_field_get(this, _model)?.getSheetById(activeId) ?? null;
}
function sheetRecords() {
    return this.getSheets().map(({ id })=>_class_private_field_get(this, _model)?.getSheetById(id) ?? null).filter((sheet)=>sheet !== null);
}
function contextOf(sheet) {
    let token = _class_private_field_get(this, _contextTokens).get(sheet);
    if (!token) {
        token = Object.freeze({});
        _class_private_field_get(this, _contextTokens).set(sheet, token);
        _class_private_field_get(this, _sheetsByContext).set(token, sheet);
    }
    return token;
}
function sheetOfContext(context) {
    const sheet = _class_private_field_get(this, _sheetsByContext).get(context);
    return sheet && _class_private_method_get(this, _sheetRecords, sheetRecords).call(this).includes(sheet) ? sheet : null;
}
function serverViewOf(sheet) {
    let view = _class_private_field_get(this, _serverViews).get(sheet);
    if (!view) {
        view = {
            lastResult: null,
            failure: undefined,
            hasFailure: false,
            mutationFailures: []
        };
        _class_private_field_get(this, _serverViews).set(sheet, view);
    }
    return view;
}
function storeServerResult(sheet, result) {
    const view = _class_private_method_get(this, _serverViewOf, serverViewOf).call(this, sheet);
    view.lastResult = result;
    view.failure = undefined;
    view.hasFailure = false;
}
function keepDetachedOutcome(kind, outcome, context) {
    const sheet = _class_private_method_get(this, _sheetOfContext, sheetOfContext).call(this, context);
    if (!sheet || sheet === _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this)) {
        return;
    }
    if ('result' in outcome) {
        sheet.data = outcome.result.rows;
        _class_private_method_get(this, _storeServerResult, storeServerResult).call(this, sheet, outcome.result);
        _class_private_field_get(this, _columnSummaryStates).delete(sheet);
        _class_private_field_get(this, _cellOptionStates).delete(sheet);
        if (sheet.viewState) {
            const viewState = {
                ...sheet.viewState
            };
            delete viewState.cellMeta;
            sheet.viewState = viewState;
        }
        return;
    }
    const view = _class_private_method_get(this, _serverViewOf, serverViewOf).call(this, sheet);
    if (kind === 'fetch') {
        view.failure = outcome.error;
        view.hasFailure = true;
    } else {
        view.mutationFailures.push({
            kind,
            error: outcome.error
        });
    }
}
function copyServerView(original, duplicate) {
    const lastResult = _class_private_field_get(this, _serverViews).get(original)?.lastResult;
    if (lastResult) {
        _class_private_method_get(this, _storeServerResult, storeServerResult).call(this, duplicate, lastResult);
    }
}
function releaseDataProviderContexts(sheets) {
    const dataProvider = _class_private_method_get(this, _getDataProvider, getDataProvider).call(this);
    if (!dataProvider) {
        return;
    }
    dataProvider._releaseContext(null);
    sheets.forEach((sheet)=>dataProvider._releaseContext(_class_private_method_get(this, _contextOf, contextOf).call(this, sheet)));
}
function showServerSheet() {
    const dataProvider = _class_private_method_get(this, _getDataProvider, getDataProvider).call(this);
    const sheet = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this);
    if (!dataProvider?.enabled || !sheet) {
        return;
    }
    const view = _class_private_field_get(this, _serverViews).get(sheet);
    if (view) {
        const failures = view.mutationFailures;
        view.mutationFailures = [];
        failures.forEach(({ kind, error })=>dataProvider._showRequestError(kind, error));
    }
    if (view?.lastResult) {
        dataProvider._restoreFetchResult(view.lastResult);
    }
    if (dataProvider.isFetching()) {
        return;
    }
    if (view?.hasFailure) {
        _class_private_method_get(this, _showStoredFetchFailure, showStoredFetchFailure).call(this, dataProvider, view);
        return;
    }
    if (view?.lastResult) {
        return;
    }
    dataProvider.fetchData().catch((error)=>{
        (0, _console.error)('Data fetch failed:', error);
    });
}
function showStoredFetchFailure(dataProvider, view) {
    const { failure, lastResult } = view;
    view.failure = undefined;
    view.hasFailure = false;
    if (!lastResult) {
        this.hot.render();
    }
    dataProvider._showRequestError('fetch', failure);
}
function getLiveSourceData() {
    return this.hot.getSettings().data;
}
function syncActiveSheetData() {
    const loadedId = _class_private_field_get(this, _loadedSheetId) ?? _class_private_field_get(this, _model)?.getActiveSheet()?.id ?? null;
    const loadedSheet = loadedId === null ? null : _class_private_field_get(this, _model)?.getSheetById(loadedId);
    if (loadedSheet) {
        loadedSheet.data = _class_private_method_get(this, _getLiveSourceData, getLiveSourceData).call(this);
    }
}
function switchTo(model, newId, source) {
    const departingId = _class_private_field_get(this, _loadedSheetId);
    model.setActiveSheet(newId);
    try {
        _class_private_method_get(this, _showSheet, showSheet).call(this, model.getSheetById(newId), source);
    } catch (error) {
        const departingSheet = departingId === null ? undefined : model.getSheetById(departingId);
        if (departingSheet && _class_private_field_get(this, _loadedSheetId) !== newId) {
            model.setActiveSheet(departingSheet.id);
            try {
                _class_private_method_get(this, _showSheet, showSheet).call(this, departingSheet, source);
            } catch  {
                throw error;
            }
        }
        throw error;
    }
}
function showSheet(newSheet, source) {
    const newId = newSheet.id;
    // The whole switch paints once. Applying the sheet, restoring its view state, re-selecting
    // and scrolling each ask for a full render on their own, and every one of those renders
    // re-measures the column widths of the sheet that has just arrived — on a large sheet that
    // was four sweeps over the same data before a single frame reached the screen.
    const viewState = newSheet.viewState;
    const redeclaredParts = viewState ? _class_private_field_get(this, _redeclaredParts).get(newSheet) : undefined;
    const keptParts = redeclaredParts ? new Set(_viewState.VIEW_STATE_PARTS.filter((part)=>!redeclaredParts.has(part))) : undefined;
    const switchSheet = ()=>{
        if (this.hot.view) {
            this.hot.deselectCell();
        }
        // The neutral reset runs BEFORE the sheet arrives. `loadData` resets only the index
        // mappers, so the reset is what clears the previous sheet's filters, hidden and trimmed
        // indexes, merges, borders, manual sizes, and a runtime freeze — and running it first
        // lets everything the arriving sheet declares in its own `settings` (merges, hidden
        // indexes, a freeze, a sort) land after it and stay in force. Reset after the apply,
        // those declarations were wiped on the sheet's first activation and then captured as
        // its own empty state.
        _viewState.FROZEN_COUNT_KEYS.forEach((key)=>(0, _viewState.clearFrozenCountShadow)(this.hot, key));
        if (!viewState) {
            (0, _viewState.resetViewState)(this.hot, _class_private_method_get(this, _getSwitchNeutralFrozenCounts, getSwitchNeutralFrozenCounts).call(this));
        } else {
            (0, _viewState.clearMergedCells)(this.hot);
            (0, _viewState.clearCustomBorders)(this.hot);
            if (redeclaredParts) {
                (0, _viewState.resetViewState)(this.hot, {}, redeclaredParts);
            }
        }
        _class_private_method_get(this, _applySheet, applySheet).call(this, newSheet, source, {
            restoresState: viewState !== undefined,
            cellMeta: viewState?.cellMeta
        });
        if (_class_private_method_get(this, _isGridDestroyed, isGridDestroyed).call(this)) {
            return;
        }
        if (viewState) {
            (0, _viewState.restoreViewState)(this.hot, viewState, keptParts);
        }
        _class_private_method_get(this, _restoreFormulaText, restoreFormulaText).call(this, newSheet);
    };
    const engineOrder = viewState ? _class_private_method_get(this, _engineOrderToAdopt, engineOrderToAdopt).call(this, newSheet) : null;
    _class_private_method_get(this, _withoutUndoEntry1, withoutUndoEntry).call(this, ()=>{
        _class_private_method_get(this, _withEngineOrderHeld, withEngineOrderHeld).call(this, ()=>{
            if (this.hot.view) {
                _class_private_method_get(this, _batchRender, batchRender).call(this, switchSheet);
            } else {
                switchSheet();
            }
        }, engineOrder);
    });
    if (_class_private_method_get(this, _isGridDestroyed, isGridDestroyed).call(this)) {
        return;
    }
    _class_private_field_get(this, _redeclaredParts).delete(newSheet);
    // The selection, the scroll position, and the hook wait for the batch to end: the first two
    // need the arriving sheet painted at its own sizes, and a listener reading the DOM from the
    // hook has to see the sheet it is being told about.
    if (this.hot.view) {
        let selectionRestored = false;
        _class_private_method_get(this, _batchRender, batchRender).call(this, ()=>{
            if (viewState) {
                if (redeclaredParts) {
                    (0, _viewState.resetViewport)(this.hot, redeclaredParts);
                }
                selectionRestored = (0, _viewState.restoreViewport)(this.hot, _class_private_method_get(this, _withCurrentPageSize, withCurrentPageSize).call(this, newSheet, viewState), keptParts);
                if (!selectionRestored) {
                    this.hot.deselectCell();
                }
            } else {
                (0, _viewState.resetViewport)(this.hot);
            }
        });
        (0, _viewState.keepSelectionOnPage)(this.hot, selectionRestored);
    }
    _class_private_field_get(this, _redeclaredPageSize).delete(newSheet);
    if (viewState) {
        _class_private_method_get(this, _runBeforeChangeHook, runBeforeChangeHook).call(this, ()=>{
            this.hot.runHooks('afterSheetTabStateRestore', newId, newSheet.viewState, source);
        });
    }
}
function buildInitialWorkbook() {
    const sheetsSetting = this.getSetting('sheets');
    const detachedDataSheet = _class_private_field_get(this, _detachedDataSheet);
    _class_private_field_set(this, _detachedDataSheet, null);
    if (Array.isArray(sheetsSetting) && sheetsSetting.length > 0) {
        _class_private_method_get(this, _buildSheetsWorkbook, buildSheetsWorkbook).call(this, sheetsSetting, true, this.getSetting('activeSheet') ?? 0);
        return null;
    }
    const enginePlan = _class_private_method_get(this, _planEngineSheets, planEngineSheets).call(this, detachedDataSheet);
    if (enginePlan !== null) {
        _class_private_method_get(this, _buildSheetsWorkbook, buildSheetsWorkbook).call(this, enginePlan.entries, false, enginePlan.openingIndex);
        _class_private_field_set(this, _topLevelDataIgnored, enginePlan.ignoresData);
        if (enginePlan.ignoresData) {
            return null;
        }
        return enginePlan.dataIndex === null ? _class_private_field_get(this, _model).getActiveSheet()?.id ?? null : _class_private_field_get(this, _physicalOrder)[enginePlan.dataIndex] ?? null;
    }
    const model = _class_private_field_get(this, _model);
    const settings = _class_private_method_get(this, _withBaselineFor, withBaselineFor).call(this, undefined);
    if (settings) {
        this.hot.updateSettings(settings);
    }
    _class_private_field_set(this, _loadedSheetId, model.addSheet(null, _class_private_method_get(this, _getLiveSourceData, getLiveSourceData).call(this)).id);
    _class_private_field_set(this, _physicalOrder, [
        _class_private_field_get(this, _loadedSheetId)
    ]);
    return _class_private_field_get(this, _loadedSheetId);
}
function planEngineSheets(detachedDataSheet) {
    const { formulas, data } = this.hot.getSettings();
    if (!(0, _object.isPlainObject)(formulas) || !isEngineInstance(formulas.engine)) {
        return null;
    }
    const engine = formulas.engine;
    if (typeof engine.getSheetNames !== 'function' || engine.getSheetNames().length === 0) {
        return null;
    }
    const formulasPlugin = this.hot.getPlugin('formulas');
    const excludedNames = formulasPlugin?.getSheetNamesBoundElsewhere(engine) ?? [];
    const boundFormulas = _class_private_method_get(this, _withBoundSheetName, withBoundSheetName).call(this, formulas);
    const detachedTab = _class_private_method_get(this, _detachedDataTab, detachedDataTab).call(this, detachedDataSheet, formulas, boundFormulas, excludedNames);
    _class_private_method_get(this, _flushEngine, flushEngine).call(this, engine);
    const plan = (0, _engineSheets.planEngineWorkbook)({
        engine,
        formulas: boundFormulas,
        data: detachedTab === null ? data : undefined,
        activeSheet: this.getSetting('activeSheet'),
        defaultName: _class_private_field_get(this, _model).peekDefaultName(),
        excludedNames
    });
    if (plan.entries.length === 0) {
        if (plan.boundElsewhereSheetName !== null) {
            (0, _console.warn)(`The formula engine sheet "${plan.boundElsewhereSheetName}" is bound to another grid, and so is ` + 'every other engine sheet, so the sheets bar builds no tabs from the engine.');
        }
        return null;
    }
    plan.entries.forEach(({ name })=>{
        const tabName = (0, _sheetModel.clampSheetName)(name);
        if (tabName !== name) {
            (0, _console.warn)(`The formula engine sheet "${name}" is named "${tabName}" in the sheets bar. Formulas still ` + 'reference the engine name, and renaming the tab does not rename the engine sheet.');
        }
    });
    if (plan.missingSheetName !== null) {
        (0, _console.warn)(`The formula engine has no sheet named "${plan.missingSheetName}", so the sheets bar opens its ` + 'first sheet instead.');
    }
    const ignoresData = plan.boundElsewhereSheetName !== null && Array.isArray(data) && detachedTab === null;
    if (plan.boundElsewhereSheetName !== null) {
        (0, _console.warn)(`The formula engine sheet "${plan.boundElsewhereSheetName}" is bound to another grid, so the sheets ` + `bar does not list it and opens its first sheet instead${ignoresData ? '. The grid\'s `data` gets no tab, and a later `data` is not applied.' : '.'}`);
    }
    const dataIndex = detachedTab === null ? -1 : plan.entries.findIndex((entry)=>(0, _engineSheets.isSameSheetName)(entry.name, detachedTab));
    return {
        entries: plan.entries,
        openingIndex: plan.openingIndex,
        dataIndex: dataIndex === -1 ? null : dataIndex,
        ignoresData
    };
}
function detachedDataTab(detachedDataSheet, formulas, boundFormulas, excludedNames) {
    if (detachedDataSheet === null || detachedDataSheet.engine !== formulas.engine || boundFormulas === formulas || (0, _engineSheets.isSameSheetName)(boundFormulas.sheetName, detachedDataSheet.sheetName)) {
        return null;
    }
    const { sheetName } = detachedDataSheet;
    const engine = formulas.engine;
    const isAvailable = typeof engine.getSheetId(sheetName) === 'number' && !excludedNames.some((excluded)=>(0, _engineSheets.isSameSheetName)(excluded, sheetName));
    return isAvailable ? sheetName : null;
}
function withBoundSheetName(formulas) {
    if (!this.hot.view || typeof formulas.sheetName === 'string' && formulas.sheetName !== '') {
        return formulas;
    }
    const formulasPlugin = this.hot.getPlugin('formulas');
    const boundName = formulasPlugin?.enabled && formulasPlugin.engine === formulas.engine ? formulasPlugin.sheetName : null;
    return typeof boundName === 'string' ? {
        ...formulas,
        sheetName: boundName
    } : formulas;
}
function buildSheetsWorkbook(entries, declared, activeIndex) {
    const model = _class_private_field_get(this, _model);
    _class_private_field_set(this, _declaredEntries, new Map());
    _class_private_field_set(this, _physicalOrder, []);
    const openingRow = (entries[activeIndex] ?? entries[0])?.data?.[0];
    entries.forEach((entry)=>{
        const data = entry.data ?? _class_private_method_get(this, _blankSheetData, blankSheetData).call(this, entry.settings, openingRow);
        const sheet = model.addSheet(entry.name ?? null, data, entry.settings);
        if (declared) {
            _class_private_field_get(this, _declaredEntries).set(sheet.id, entry);
        }
        _class_private_field_get(this, _physicalOrder).push(sheet.id);
    });
    const descriptors = model.getSheets();
    const retained = _class_private_field_get(this, _retainActiveName) === null ? undefined : descriptors.find((descriptor)=>descriptor.id === model.resolveId(_class_private_field_get(this, _retainActiveName)));
    const target = retained ?? descriptors.find((descriptor)=>descriptor.id === _class_private_field_get(this, _physicalOrder)[activeIndex]) ?? descriptors[0];
    const targetSheet = model.getSheetById(target.id);
    _class_private_method_get(this, _registerWorkbookFormulaSheets, registerWorkbookFormulaSheets).call(this, declared ? targetSheet : null);
    model.setActiveSheet(target.id);
    // On a live grid — an enable after startup, or an updatePlugin rebuild — `loadData` does
    // not clear filters, hidden or trimmed indexes, merges, borders, or manual sizes, so the
    // previous workbook's view collections would land on the new workbook's opening sheet
    // and be captured as its own state on the first switch away. The reset runs before the
    // sheet is applied, so the opening sheet's own declared `settings` stay in force.
    if (this.hot.view) {
        _class_private_method_get(this, _withoutUndoEntry1, withoutUndoEntry).call(this, ()=>(0, _viewState.resetViewState)(this.hot, _class_private_method_get(this, _getNeutralFrozenCounts, getNeutralFrozenCounts).call(this)));
    }
    _class_private_method_get(this, _applySheet, applySheet).call(this, targetSheet, SOURCE_API);
    if (!this.hot.view) {
        _class_private_method_get(this, _handOpeningSheetToInitPass, handOpeningSheetToInitPass).call(this, targetSheet.settings);
    }
}
function registerWorkbookFormulaSheets(openingSheet) {
    _class_private_field_set(this, _engineNameClaims, new WeakMap());
    _class_private_field_set(this, _engineNameRequests, _class_private_method_get(this, _collectEngineNameRequests, collectEngineNameRequests).call(this));
    try {
        _class_private_method_get(this, _withEngineWrites, withEngineWrites).call(this, _class_private_method_get(this, _sheetRecords, sheetRecords).call(this).flatMap((sheet)=>{
            const engine = formulasSettingOf(sheet)?.engine;
            return isEngineInstance(engine) ? [
                engine
            ] : [];
        }), ()=>_class_private_method_get(this, _sheetRecords, sheetRecords).call(this).forEach((sheet)=>{
                _class_private_method_get(this, _registerFormulaSheet, registerFormulaSheet).call(this, sheet, {
                    feed: openingSheet !== null && sheet !== openingSheet
                });
            }));
    } finally{
        _class_private_field_set(this, _engineNameClaims, null);
        _class_private_field_set(this, _engineNameRequests, null);
    }
}
function applySheet(sheet, source, { restoresState = false, cellMeta } = {}) {
    const payload = {
        ..._class_private_method_get(this, _withBaselineFor, withBaselineFor).call(this, sheet.settings) ?? {}
    };
    const cell = _class_private_method_get(this, _effectiveCellOption, effectiveCellOption).call(this, payload);
    if (cell) {
        payload.cell = cell;
    }
    const cellOptionMetas = cell ? _class_private_field_get(this, _cellOptionStates).get(sheet) ?? null : null;
    const keptCellMetas = cellMeta && cellMeta.length > 0 ? _class_static_private_method_get(SheetsBar, SheetsBar, toKeptCellMetas).call(SheetsBar, cellMeta) : null;
    if (cellMeta && Array.isArray(payload.customBorders) && !_class_private_field_get(this, _redeclaredBorders).has(sheet)) {
        payload.customBorders = true;
    }
    if (payload.columnSummary && restoresState && _class_private_field_get(this, _columnSummaryStates).has(sheet)) {
        payload.columnSummary = _class_private_field_get(this, _columnSummaryStates).get(sheet);
    }
    const apply = ()=>{
        _class_private_field_set(this, _loadingSheet, sheet);
        try {
            _class_private_field_set(this, _pendingHookSync, {
                ownSettings: sheet.settings
            });
            this.hot._applySettingsAndData(payload, sheet.data, `${source}.switch`, cellOptionMetas, keptCellMetas);
        } finally{
            _class_private_field_set(this, _loadingSheet, null);
            _class_private_field_set(this, _pendingHookSync, null);
        }
        if (_class_private_method_get(this, _isGridDestroyed, isGridDestroyed).call(this)) {
            return;
        }
        if (this.hot.view) {
            _class_private_method_get(this, _runMergeCellsSettingsPass, runMergeCellsSettingsPass).call(this, !restoresState || _class_private_field_get(this, _redeclaredMerges).has(sheet));
        }
        _class_private_field_get(this, _redeclaredMerges).delete(sheet);
        _class_private_field_get(this, _redeclaredBorders).delete(sheet);
    };
    if (this.hot.view) {
        _class_private_method_get(this, _batchRender, batchRender).call(this, apply);
    } else {
        apply();
    }
}
function captureEngineOrder(sheet) {
    const order = this.hot.getPlugin('formulas')?.exportEngineOrder(!_class_private_method_get(this, _keepsEngineSheet, keepsEngineSheet).call(this, sheet)) ?? null;
    if (order) {
        _class_private_field_get(this, _engineOrders).set(sheet, {
            order,
            data: sheet.data,
            length: sheet.data.length
        });
    } else {
        _class_private_field_get(this, _engineOrders).delete(sheet);
    }
}
function captureFormulaText(sheet) {
    const formulas = this.hot.getPlugin('formulas');
    if (formulas?.enabled && formulas.isShowingFormulas()) {
        _class_private_field_get(this, _formulaTextSheets).add(sheet);
    } else {
        _class_private_field_get(this, _formulaTextSheets).delete(sheet);
    }
}
function restoreFormulaText(sheet) {
    const formulas = this.hot.getPlugin('formulas');
    if (!formulas?.enabled || formulas.isShowingFormulas() === _class_private_field_get(this, _formulaTextSheets).has(sheet)) {
        return;
    }
    if (_class_private_field_get(this, _formulaTextSheets).has(sheet)) {
        formulas.showFormulas();
    } else {
        formulas.hideFormulas();
    }
}
function engineOrderToAdopt(sheet) {
    const stored = _class_private_field_get(this, _engineOrders).get(sheet);
    if (!stored || stored.data !== sheet.data || stored.length !== sheet.data.length) {
        return null;
    }
    if (stored.order.content !== undefined) {
        return _class_private_method_get(this, _keepsEngineSheet, keepsEngineSheet).call(this, sheet) ? null : stored.order;
    }
    const formulas = formulasSettingOf(sheet);
    if (!formulas?.sheetName || formulas.engine !== stored.order.engine || stored.order.engine.getSheetId(formulas.sheetName) !== stored.order.sheetId) {
        return null;
    }
    return stored.order;
}
function keepsEngineSheet(sheet) {
    const formulas = formulasSettingOf(sheet);
    return !!formulas?.sheetName && isEngineInstance(formulas.engine);
}
function withEngineOrderHeld(run, engineOrder) {
    const formulas = this.hot.getPlugin('formulas');
    if (formulas) {
        formulas.runWithEngineOrderHeld(run, engineOrder);
    } else {
        run();
    }
}
function captureColumnSummary(sheet) {
    const endpoints = this.hot.getPlugin('columnSummary')?.exportEndpointSettings() ?? null;
    if (endpoints) {
        _class_private_field_get(this, _columnSummaryStates).set(sheet, endpoints);
    } else {
        _class_private_field_get(this, _columnSummaryStates).delete(sheet);
    }
}
function captureCellOption(sheet) {
    const entries = _class_private_method_get(this, _exportCellOption, exportCellOption).call(this);
    if (entries) {
        _class_private_field_get(this, _cellOptionStates).set(sheet, entries);
    } else {
        _class_private_field_get(this, _cellOptionStates).delete(sheet);
    }
}
function exportCellOption() {
    const declared = this.hot.getSettings().cell;
    if (!Array.isArray(declared) || declared.length === 0) {
        return null;
    }
    return this.hot._getMetaManager().getCellOptionCellMetas().map((entry)=>({
            ...entry
        }));
}
function captureImportedStyles(sheet) {
    if (!this.hot.getPlugin('importFile')?.enabled) {
        return;
    }
    const styles = _class_private_method_get(this, _exportImportedStyles, exportImportedStyles).call(this);
    if (styles) {
        _class_private_field_get(this, _importedStyles).set(sheet, styles);
    } else {
        _class_private_field_get(this, _importedStyles).delete(sheet);
    }
}
function exportImportedStyles() {
    const importFile = this.hot.getPlugin('importFile');
    const styles = importFile?.enabled ? importFile._exportImportedStyles() : null;
    return styles && Object.keys(styles).length > 0 ? styles : null;
}
function restoreImportedStyles(sheet) {
    const importFile = this.hot.getPlugin('importFile');
    if (importFile?.enabled) {
        importFile._restoreImportedStyles(_class_private_field_get(this, _importedStyles).get(sheet) ?? {});
    }
}
function importedStylesOf(sheet) {
    const isShown = _class_private_field_get(this, _model)?.getActiveSheet()?.id === sheet.id;
    if (isShown && this.hot.getPlugin('importFile')?.enabled) {
        return _class_private_method_get(this, _exportImportedStyles, exportImportedStyles).call(this);
    }
    return _class_private_field_get(this, _importedStyles).get(sheet) ?? null;
}
function copyImportedState(original, copy) {
    const styles = _class_private_method_get(this, _importedStylesOf, importedStylesOf).call(this, original);
    const keys = _class_private_field_get(this, _importedKeys).get(original);
    if (styles) {
        _class_private_field_get(this, _importedStyles).set(copy, {
            ...styles
        });
    }
    if (keys) {
        _class_private_field_get(this, _importedKeys).set(copy, new Set(keys));
    }
}
function copyCellOption(original, copy) {
    const isOriginalShown = _class_private_field_get(this, _model)?.getActiveSheet()?.id === original.id;
    const entries = isOriginalShown ? _class_private_method_get(this, _exportCellOption, exportCellOption).call(this) : _class_private_field_get(this, _cellOptionStates).get(original) ?? null;
    if (entries) {
        _class_private_field_get(this, _cellOptionStates).set(copy, entries.map((entry)=>({
                ...entry
            })));
    }
}
function copyViewState(original, copy) {
    const isOriginalShown = _class_private_field_get(this, _model)?.getActiveSheet()?.id === original.id;
    const source = isOriginalShown ? (0, _viewState.captureViewState)(this.hot, _class_private_method_get(this, _captureCellMeta, captureCellMeta).call(this)) : original.viewState;
    if (!source) {
        return;
    }
    const neutral = (0, _viewState.createNeutralViewState)();
    const { cellMeta, ...parts } = {
        ...source,
        selection: neutral.selection,
        selectionState: neutral.selectionState,
        scroll: neutral.scroll
    };
    copy.viewState = {
        ..._class_static_private_method_get(SheetsBar, SheetsBar, cloneViewStateParts).call(SheetsBar, parts),
        ...cellMeta ? {
            cellMeta: _class_static_private_method_get(SheetsBar, SheetsBar, cloneCellMeta).call(SheetsBar, cellMeta)
        } : {}
    };
    if (!isOriginalShown) {
        _class_private_method_get(this, _copyRedeclaredState, copyRedeclaredState).call(this, original, copy);
    }
}
function copyRedeclaredState(original, copy) {
    const parts = _class_private_field_get(this, _redeclaredParts).get(original);
    if (parts) {
        _class_private_field_get(this, _redeclaredParts).set(copy, new Set(parts));
    }
    if (_class_private_field_get(this, _redeclaredMerges).has(original)) {
        _class_private_field_get(this, _redeclaredMerges).add(copy);
    }
    if (_class_private_field_get(this, _redeclaredBorders).has(original)) {
        _class_private_field_get(this, _redeclaredBorders).add(copy);
    }
    if (_class_private_field_get(this, _redeclaredPageSize).has(original)) {
        _class_private_field_get(this, _redeclaredPageSize).add(copy);
    }
}
/**
   * Copies the view-state parts for a duplicate. The index arrays hold numbers, so `slice()` copies them, and
   * each size pair is copied on its own; only the nested parts go through `deepClone()`, which walks every
   * item and is several times slower over arrays the length of the row count.
   *
   * @param {object} parts The view-state parts, without the cell meta.
   * @returns {object}
   */ function cloneViewStateParts(parts) {
    const copy = {};
    Object.keys(parts).forEach((key)=>{
        const value = parts[key];
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
            return;
        }
        if (Array.isArray(value) && FLAT_VIEW_STATE_KEYS.has(key)) {
            copy[key] = value.slice();
        } else if (Array.isArray(value) && SIZE_PAIR_VIEW_STATE_KEYS.has(key)) {
            copy[key] = value.map((pair)=>Array.isArray(pair) ? pair.slice() : (0, _object.deepClone)(pair));
        } else {
            copy[key] = (0, _object.deepClone)(value);
        }
    });
    return copy;
}
/**
   * Copies kept cell meta entries for another sheet. Each entry is copied, and so is a plain object or
   * array value, so a change made in place on one sheet does not reach the other. A class instance at the
   * top level is shared, and one nested inside an object value comes out as a plain object.
   *
   * @param {object[]} entries The entries.
   * @returns {object[]}
   */ function cloneCellMeta(entries) {
    return entries.map((entry)=>({
            ...entry,
            value: (0, _object.isPlainObject)(entry.value) || Array.isArray(entry.value) ? (0, _object.deepClone)(entry.value) : entry.value
        }));
}
function refreshGridCellOption(newSettings) {
    if (!('cell' in newSettings) || _class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRestoringBaseline) || _class_private_field_get(this, _isInitializing) || _class_private_field_get(this, _model) === null) {
        return;
    }
    const active = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this);
    if ((0, _object.isPlainObject)(active?.settings) && 'cell' in active.settings) {
        return;
    }
    _class_private_method_get(this, _takeGridCellOption, takeGridCellOption).call(this, newSettings.cell);
}
function takeGridCellOption(value) {
    const declaresCell = (sheet)=>(0, _object.isPlainObject)(sheet?.settings) && 'cell' in sheet.settings;
    if (isStructurallyEqual(value, _class_private_field_get(this, _gridCellOption))) {
        return;
    }
    _class_private_field_set(this, _gridCellOption, value);
    if (_class_private_field_get(this, _settingsBaseline).has('cell')) {
        _class_private_field_get(this, _settingsBaseline).set('cell', value);
    }
    _class_private_method_get(this, _sheetRecords, sheetRecords).call(this).forEach((sheet)=>{
        if (!declaresCell(sheet)) {
            _class_private_field_get(this, _cellOptionStates).delete(sheet);
        }
    });
}
function restoreSummaryValuesInCopy(original, copy) {
    if (_class_private_field_get(this, _model)?.getActiveSheet()?.id === original.id) {
        this.hot.getPlugin('columnSummary')?.restoreDestinationValuesInCopy(original.data, copy.data);
    }
}
function copyColumnSummaryEndpoints(original, copy) {
    const isOriginalShown = _class_private_field_get(this, _model)?.getActiveSheet()?.id === original.id;
    const endpoints = isOriginalShown ? this.hot.getPlugin('columnSummary')?.exportEndpointSettings() ?? null : _class_private_field_get(this, _columnSummaryStates).get(original) ?? null;
    if (endpoints) {
        copy.settings = {
            ...copy.settings,
            columnSummary: endpoints
        };
    }
}
function effectiveCellOption(settings) {
    if (!('cell' in settings)) {
        const gridCell = _class_private_field_get(this, _gridCellOption);
        return Array.isArray(gridCell) && gridCell.length > 0 ? gridCell : null;
    }
    return Array.isArray(settings.cell) ? settings.cell : [];
}
function handOpeningSheetToInitPass(sheetSettings) {
    const settings = _class_private_method_get(this, _takeInitPassSettings, takeInitPassSettings).call(this, sheetSettings);
    const replaced = settings ? this.hot._replaceInitPassSettings(settings) : null;
    if (!settings || !replaced) {
        return;
    }
    Object.keys(settings).forEach((key)=>{
        if (key !== 'cell' && _class_private_field_get(this, _settingsBaseline).get(key) === undefined) {
            _class_private_field_get(this, _settingsBaseline).set(key, replaced[key]);
        }
    });
}
function takeInitPassSettings(sheetSettings) {
    const hooks = _hooks.Hooks.getSingleton();
    const settings = Object.fromEntries(Object.entries(sheetSettings ?? {}).filter(([key, value])=>{
        if (key === 'cell') {
            return Array.isArray(value);
        }
        return key !== PLUGIN_KEY && (hooks.isRegistered(key) || hooks.isDeprecated(key));
    }));
    return Object.keys(settings).length > 0 ? settings : null;
}
function neighbourTabOf(position) {
    const sheets = this.getSheets();
    if (position === -1 || sheets.length === 0) {
        return null;
    }
    const neighbour = sheets[Math.min(position, sheets.length - 1)];
    return _class_private_field_get(this, _tabStrip1)?.getTab(neighbour.id) ?? null;
}
function withBaselineFor(sheetSettings) {
    // A sheet cannot reconfigure the bar it is a part of: applying `sheetsBar` from inside a
    // switch would rebuild the workbook that is mid-switch.
    const ownSettings = sheetSettings && PLUGIN_KEY in sheetSettings ? Object.fromEntries(Object.entries(sheetSettings).filter(([key])=>key !== PLUGIN_KEY)) : sheetSettings;
    const settings = ownSettings && _class_private_method_get(this, _withoutInitOnlyKeys, withoutInitOnlyKeys).call(this, (0, _fixedColumnsAlias.normalizeFixedColumnsAlias)(ownSettings, this.hot.isRtl()));
    Object.keys(settings ?? {}).forEach((key)=>{
        if (!_class_private_field_get(this, _settingsBaseline).has(key)) {
            _class_private_field_get(this, _settingsBaseline).set(key, key === 'dataProvider' ? undefined : this.hot.getSettings()[key]);
        }
    });
    const restored = {};
    const initOnlyOptions = _class_private_method_get(this, _initOnlyOptionNames, initOnlyOptionNames).call(this);
    _class_private_field_get(this, _settingsBaseline).forEach((value, key)=>{
        // An init-only option the opening sheet set is in the baseline, and the grid holds it for good.
        // Writing it back would be an update, which the grid refuses.
        if (!(settings && key in settings) && !initOnlyOptions.includes(key)) {
            // `undefined` reads as "not provided" to `updateSettings()`, which skips the key rather
            // than resetting it — `columns: undefined` leaves the previous sheet's column meta in
            // place, so its cell types keep describing data that is no longer there. `null` is the
            // value that clears.
            restored[key] = restoredBaselineValue(key, value);
        }
    });
    if (!settings?.dataProvider && (_class_private_field_get(this, _settingsBaseline).has('dataProvider') || this.hot.getSettings().dataProvider)) {
        restored.dataProvider = null;
    }
    const merged = _class_private_method_get(this, _withOwnOptionObjects, withOwnOptionObjects).call(this, {
        ...restored,
        ...settings ?? {}
    }, settings);
    return Object.keys(merged).length > 0 ? merged : null;
}
function initOnlyOptions() {
    return this.hot._getMetaManager().isInitialized() ? _class_private_method_get(this, _initOnlyOptionNames, initOnlyOptionNames).call(this) : [];
}
function initOnlyOptionNames() {
    return this.hot.getSettings()._initOnlySettings ?? [];
}
function withoutInitOnlyKeys(settings) {
    const declared = _class_private_method_get(this, _initOnlyOptions, initOnlyOptions).call(this).filter((option)=>option in settings);
    if (declared.length === 0) {
        return settings;
    }
    declared.forEach((option)=>{
        (0, _console.warnOnce)(this, `${INIT_ONLY_SHEET_SETTING_WARN_KEY}.${option}`, initOnlySheetSettingWarning(option));
    });
    return Object.fromEntries(Object.entries(settings).filter(([key])=>!declared.includes(key)));
}
function withOwnOptionObjects(payload, ownSettings) {
    let result = payload;
    Object.keys(payload).forEach((key)=>{
        const value = payload[key];
        const defaults = (0, _object.isPlainObject)(value) ? _class_private_method_get(this, _objectSettingDefaultsOf, objectSettingDefaultsOf).call(this, key) : null;
        if (defaults === null) {
            return;
        }
        const gridLevel = _class_private_field_get(this, _settingsBaseline).get(key);
        const underneath = ownSettings && key in ownSettings && (0, _object.isPlainObject)(gridLevel) ? gridLevel : {};
        if (result === payload) {
            result = {
                ...payload
            };
        }
        result[key] = {
            ...defaults,
            ...underneath,
            ...value
        };
    });
    return result;
}
function mergedOptionObjects(changes, ownSettings) {
    let result = changes;
    Object.keys(changes).forEach((key)=>{
        const value = changes[key];
        const previous = ownSettings[key];
        if (!(0, _object.isPlainObject)(value) || !(0, _object.isPlainObject)(previous) || _class_private_method_get(this, _objectSettingDefaultsOf, objectSettingDefaultsOf).call(this, key) === null) {
            return;
        }
        if (result === changes) {
            result = {
                ...changes
            };
        }
        result[key] = {
            ...previous,
            ...value
        };
    });
    return result;
}
function objectSettingDefaultsOf(key) {
    if (key === PLUGIN_KEY || SELF_BASELINED_KEYS.has(key)) {
        return null;
    }
    for (const pluginName of (0, _registry.getPluginsNames)()){
        const plugin = this.hot.getPlugin(pluginName);
        if (plugin && plugin.constructor.PLUGIN_KEY === key) {
            return plugin._getObjectSettingDefaults();
        }
    }
    return null;
}
function applyToVisibleSheet(changes, ownSettings) {
    _class_private_method_get(this, _recordBaselineFor, recordBaselineFor).call(this, Object.keys(changes));
    try {
        _class_private_field_set(this, _isApplyingOwnSettings, true);
        _class_private_field_set(this, _pendingHookSync, {
            ownSettings
        });
        this.hot.updateSettings(_class_private_method_get(this, _withOwnOptionObjects, withOwnOptionObjects).call(this, changes, ownSettings));
    } finally{
        _class_private_field_set(this, _isApplyingOwnSettings, false);
        _class_private_field_set(this, _pendingHookSync, null);
    }
}
function recordBaselineFor(keys) {
    keys.forEach((key)=>{
        if (!_class_private_field_get(this, _settingsBaseline).has(key)) {
            _class_private_field_get(this, _settingsBaseline).set(key, key === 'dataProvider' ? undefined : this.hot.getSettings()[key]);
        }
    });
}
function keepImportedSettings(settings) {
    const sheet = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this);
    const keys = Object.keys(settings).filter((key)=>!UNSETTABLE_SHEET_KEYS.has(key) && key !== 'dataProvider');
    if (!sheet || keys.length === 0) {
        return;
    }
    _class_private_method_get(this, _recordBaselineFor, recordBaselineFor).call(this, keys);
    _class_private_field_get(this, _importedKeys).set(sheet, new Set([
        ..._class_private_field_get(this, _importedKeys).get(sheet) ?? [],
        ...keys
    ]));
    sheet.settings = {
        ...sheet.settings ?? {},
        ...Object.fromEntries(keys.map((key)=>[
                key,
                settings[key] === undefined ? null : settings[key]
            ]))
    };
}
function dropKeptStateFor(sheet, changes) {
    const keys = Object.keys(changes);
    if (keys.includes('cell')) {
        _class_private_field_get(this, _cellOptionStates).delete(sheet);
    }
    if (keys.includes('columnSummary')) {
        _class_private_field_get(this, _columnSummaryStates).delete(sheet);
    }
    if (keys.includes('mergeCells') && sheet.viewState) {
        sheet.viewState = {
            ...sheet.viewState,
            mergedCells: []
        };
        _class_private_field_get(this, _redeclaredMerges).add(sheet);
    }
    if (keys.includes('customBorders')) {
        _class_private_method_get(this, _dropKeptBorders, dropKeptBorders).call(this, sheet);
    }
    if (!sheet.viewState) {
        return;
    }
    keys.forEach((key)=>{
        const value = changes[key];
        if (isFrozenCountKey(key)) {
            sheet.viewState = {
                ...sheet.viewState,
                [key]: typeof value === 'number' ? value : undefined
            };
        }
        if (key === 'pagination') {
            _class_private_method_get(this, _redeclarePage, redeclarePage).call(this, sheet, value);
        }
        VIEW_STATE_PARTS_BY_SETTING[key]?.forEach((part)=>{
            const parts = _class_private_field_get(this, _redeclaredParts).get(sheet) ?? new Set();
            parts.add(part);
            _class_private_field_get(this, _redeclaredParts).set(sheet, parts);
        });
    });
}
function redeclarePage(sheet, value) {
    const kept = sheet.viewState?.pagination;
    if (kept && (0, _object.isPlainObject)(value) && typeof value.initialPage === 'number') {
        sheet.viewState = {
            ...sheet.viewState,
            pagination: {
                ...kept,
                page: value.initialPage
            }
        };
    }
    _class_private_field_get(this, _redeclaredPageSize).add(sheet);
}
function withCurrentPageSize(sheet, viewState) {
    const pagination = this.hot.getPlugin('pagination');
    if (!_class_private_field_get(this, _redeclaredPageSize).has(sheet) || !viewState.pagination || !pagination?.enabled) {
        return viewState;
    }
    return {
        ...viewState,
        pagination: {
            ...viewState.pagination,
            pageSize: pagination.getCurrentPageSize()
        }
    };
}
function dropKeptBorders(sheet) {
    const kept = sheet.viewState?.cellMeta;
    if (Array.isArray(kept)) {
        sheet.viewState = {
            ...sheet.viewState,
            cellMeta: kept.filter((entry)=>(0, _object.isPlainObject)(entry) && entry.key !== 'borders')
        };
    }
    _class_private_field_get(this, _redeclaredBorders).add(sheet);
}
function runPendingHookSync(payload) {
    const pending = _class_private_field_get(this, _pendingHookSync);
    if (pending === null) {
        return;
    }
    _class_private_field_set(this, _pendingHookSync, null);
    _class_private_method_get(this, _syncSettingsHooks, syncSettingsHooks).call(this, payload, pending.ownSettings);
}
function syncSettingsHooks(payload, ownSettings) {
    const hooks = _hooks.Hooks.getSingleton();
    const context = this.hot;
    Object.keys(payload).forEach((key)=>{
        const value = payload[key];
        if (typeof value !== 'function' && !Array.isArray(value) || !(hooks.isRegistered(key) || hooks.isDeprecated(key))) {
            return;
        }
        hooks._replaceFromSettings(key, value, context);
        const gridLevel = _class_private_field_get(this, _settingsBaseline).get(key);
        if (ownSettings && key in ownSettings && Array.isArray(gridLevel)) {
            hooks._addFromSettings(key, gridLevel, context);
        }
    });
}
function refreshUI() {
    _class_private_field_get(this, _ui)?.setTabLabels(this.getSheets().map((sheet)=>sheet.name));
    _class_private_field_get(this, _tabStrip1)?.render(this.getSheets());
    _class_private_field_get(this, _overflow1)?.refresh();
    _class_private_field_get(this, _tabStrip1)?.settleReveal();
    _class_private_method_get(this, _syncGridName, syncGridName).call(this);
}
function asViewChange(run) {
    const emptyDataState = this.hot.getPlugin('emptyDataState');
    if (emptyDataState) {
        emptyDataState._runViewChange(run);
    } else {
        run();
    }
}
function withDialogSelection(viewState) {
    const stashed = this.hot.getPlugin('dialog')?._getStashedSelection() ?? null;
    if (stashed === null) {
        return viewState;
    }
    return {
        ...viewState,
        selection: stashed.ranges.map(({ from, to })=>[
                from.row,
                from.col,
                to.row,
                to.col
            ]),
        selectionState: stashed
    };
}
function withTabReentryCell(viewState) {
    const coords = (0, _tabReentry.getTabReentryCoords)(this.hot);
    const hasSelection = Array.isArray(viewState.selection) && viewState.selection.length > 0;
    if (hasSelection || coords === undefined || !(0, _tabReentry.wasLeftByTab)(this.hot) || !(coords.row >= 0 && coords.row < this.hot.countRows() && coords.col >= 0 && coords.col < this.hot.countCols())) {
        return viewState;
    }
    return {
        ...viewState,
        selection: [
            [
                coords.row,
                coords.col,
                coords.row,
                coords.col
            ]
        ],
        selectionState: null
    };
}
function syncGridName() {
    const root = this.hot.rootElement;
    const labelId = _class_private_field_get(this, _tabStrip1)?.getActiveLabelId() ?? null;
    if (!this.hot.getSettings().ariaTags || labelId === null || _class_private_method_get(this, _hostNamesGrid, hostNamesGrid).call(this, root)) {
        _class_private_method_get(this, _clearGridName, clearGridName).call(this);
        return;
    }
    const target = _class_private_field_get(this, _tabStrip1)?.getActiveLabelElement() ?? null;
    if (root.getAttribute('aria-labelledby') !== labelId) {
        (0, _element.setAttribute)(root, [
            (0, _a11y.A11Y_LABELED_BY)(labelId)
        ]);
    } else if (target !== _class_private_field_get(this, _gridNameTarget)) {
        (0, _element.removeAttribute)(root, 'aria-labelledby');
        (0, _element.setAttribute)(root, [
            (0, _a11y.A11Y_LABELED_BY)(labelId)
        ]);
    }
    _class_private_field_set(this, _gridNameId, labelId);
    _class_private_field_set(this, _gridNameTarget, target);
    _class_private_method_get(this, _watchHostGridName, watchHostGridName).call(this, root);
}
function watchHostGridName(root) {
    if (_class_private_field_get(this, _gridNameObserver) !== null) {
        return;
    }
    _class_private_field_set(this, _gridNameObserver, new this.hot.rootWindow.MutationObserver(()=>{
        if (_class_private_field_get(this, _gridNameId) !== null && _class_private_method_get(this, _hostNamesGrid, hostNamesGrid).call(this, root)) {
            _class_private_method_get(this, _clearGridName, clearGridName).call(this);
        }
    }));
    _class_private_field_get(this, _gridNameObserver).observe(root, {
        attributes: true,
        attributeFilter: [
            'aria-label',
            'aria-labelledby'
        ]
    });
}
function hostNamesGrid(root) {
    const labelledBy = root.getAttribute('aria-labelledby');
    return root.hasAttribute('aria-label') || labelledBy !== null && labelledBy !== _class_private_field_get(this, _gridNameId);
}
function clearGridName() {
    const root = this.hot.rootElement;
    _class_private_field_get(this, _gridNameObserver)?.disconnect();
    _class_private_field_set(this, _gridNameObserver, null);
    if (_class_private_field_get(this, _gridNameId) !== null && root?.getAttribute('aria-labelledby') === _class_private_field_get(this, _gridNameId)) {
        (0, _element.removeAttribute)(root, 'aria-labelledby');
    }
    _class_private_field_set(this, _gridNameId, null);
    _class_private_field_set(this, _gridNameTarget, null);
}
function openAllSheetsMenu(fromKeyboard = false) {
    const anchor = _class_private_field_get(this, _ui)?.getRefs().allButton;
    if (!anchor) {
        return;
    }
    _class_private_field_get(this, _menus1)?.openAllSheetsMenu(anchor, this.getSheets(), (id)=>this.setActiveSheet(id, SOURCE_UI), fromKeyboard);
}
function openTabMenu(id, anchor, fromKeyboard = false, positionTarget) {
    const sheets = this.getSheets();
    const position = sheets.findIndex((sheet)=>sheet.id === id);
    const canMoveTowardStart = position > 0;
    const canMoveTowardEnd = position !== -1 && position < sheets.length - 1;
    _class_private_field_get(this, _menus1)?.openTabMenu(anchor, {
        sheetId: id,
        sheetName: sheets[position]?.name ?? '',
        selectFirstItem: fromKeyboard,
        positionTarget,
        // Resolved on close rather than captured here: a command can rebuild the tab this menu
        // was opened from — moving the sheet repaints the whole strip — and the focus has to land
        // on whatever now represents that sheet, not on the node that has since been replaced.
        // When the sheet is gone entirely, the focus goes to whichever tab took its place, and to
        // the one before it when the sheet was last.
        resolveFocusTarget: ()=>_class_private_field_get(this, _tabStrip1)?.getTab(id) ?? _class_private_method_get(this, _neighbourTabOf, neighbourTabOf).call(this, position) ?? null,
        // A move that cannot go anywhere is offered as disabled rather than silently doing
        // nothing, so the edges of the strip — and a lone sheet, which has no edge to move to —
        // read as such before the item is clicked.
        //
        // Both items name a direction on screen, and under RTL the strip runs the other way: the
        // sheet at index 0 is the rightmost tab, so it is "move right" that has nowhere to go.
        // `#moveSheet()` mirrors the step for the same reason, and the two have to agree.
        canMoveLeft: this.hot.isRtl() ? canMoveTowardEnd : canMoveTowardStart,
        canMoveRight: this.hot.isRtl() ? canMoveTowardStart : canMoveTowardEnd,
        // A workbook always keeps one sheet, so the last one is offered as disabled rather than
        // as a command that quietly does nothing.
        canRemove: sheets.length > 1,
        actions: {
            rename: (sheetId)=>_class_private_field_get(this, _tabStrip1)?.startRename(sheetId),
            duplicate: (sheetId)=>_class_private_method_get(this, _duplicateSheet, duplicateSheet).call(this, sheetId),
            remove: (sheetId)=>_class_private_method_get(this, _removeSheet, removeSheet).call(this, sheetId),
            moveRight: (sheetId)=>_class_private_method_get(this, _moveSheet, moveSheet).call(this, sheetId, 1),
            moveLeft: (sheetId)=>_class_private_method_get(this, _moveSheet, moveSheet).call(this, sheetId, -1)
        }
    });
}
function commit(beforeHook, beforeArgs, mutate, afterHook, toAfterArgs, source) {
    const model = _class_private_field_get(this, _model);
    if (_class_private_field_get(this, _isRunningBeforeHook)) {
        return false;
    }
    let canceled = false;
    _class_private_method_get(this, _runBeforeChangeHook, runBeforeChangeHook).call(this, ()=>{
        canceled = this.hot.runHooks(beforeHook, ...beforeArgs, source) === false;
    });
    _class_private_field_set(this, _lastCommitCanceled, canceled);
    if (canceled || !_class_private_method_get(this, _isLive, isLive).call(this, model)) {
        return false;
    }
    const payload = mutate();
    if (payload === false) {
        return false;
    }
    this.hot.runHooks(afterHook, ...toAfterArgs(payload), source);
    return payload;
}
function commitRename(id, newName, source = SOURCE_UI) {
    const model = _class_private_field_get(this, _model);
    const sheet = model?.getSheetById(id);
    if (!model || !sheet || typeof newName !== 'string') {
        return 'unchanged';
    }
    const oldName = sheet.name;
    const trimmed = (0, _sheetModel.clampSheetName)(newName);
    if (trimmed === '' || trimmed === oldName) {
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        return 'unchanged';
    }
    if (model.isNameTaken(trimmed, id) || _class_private_method_get(this, _renameCollidesInEngine, renameCollidesInEngine).call(this, sheet, oldName, trimmed)) {
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        return 'taken';
    }
    if (!_class_private_method_get(this, _canWriteDeclaredName, canWriteDeclaredName).call(this, id)) {
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        return 'refused';
    }
    let isTaken = false;
    const committed = _class_private_method_get(this, _commit, commit).call(this, 'beforeSheetTabRename', [
        id,
        oldName,
        trimmed
    ], ()=>{
        if (!model.renameSheet(id, trimmed)) {
            isTaken = true;
            return false;
        }
        _class_private_method_get(this, _writeDeclaredName, writeDeclaredName).call(this, id, trimmed);
        if (_class_private_method_get(this, _renameFormulaSheet, renameFormulaSheet).call(this, sheet, oldName, trimmed, source)) {
            _class_private_method_get(this, _recordRenameStep, recordRenameStep).call(this, id, oldName, trimmed, source);
        }
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        return trimmed;
    }, 'afterSheetTabRename', (name)=>[
            id,
            oldName,
            name
        ], source);
    if (committed === false || committed === undefined) {
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        return isTaken ? 'taken' : 'refused';
    }
    return 'renamed';
}
function writeDeclaredName(id, name) {
    const entry = _class_private_field_get(this, _declaredEntries).get(id);
    if (!entry) {
        return;
    }
    entry.name = name;
    _class_private_method_get(this, _recordBuiltSheets, recordBuiltSheets).call(this);
}
function recordRenameStep(id, oldName, newName, source) {
    const undoRedo = this.hot.getPlugin('undoRedo');
    const owner = _class_private_field_get(this, _model);
    if (!undoRedo?.enabled) {
        return;
    }
    const replay = (name, replaySource)=>{
        if (_class_private_field_get(this, _model) !== owner || !owner?.getSheetById(id)) {
            return true;
        }
        _class_private_field_set(this, _lastCommitCanceled, false);
        return _class_private_method_get(this, _commitRename, commitRename).call(this, id, name, replaySource) === 'renamed' || !_class_private_field_get(this, _lastCommitCanceled);
    };
    undoRedo.done(()=>({
            actionType: 'rename_sheet',
            undo: (hot, callback)=>{
                callback({
                    wasUndone: replay(oldName, 'UndoRedo.undo')
                });
            },
            redo: (hot, callback)=>{
                callback({
                    wasRedone: replay(newName, 'UndoRedo.redo')
                });
            }
        }), source);
}
function removeSheet(id, source = SOURCE_UI) {
    const model = _class_private_field_get(this, _model);
    if (!model) {
        return false;
    }
    const sheets = model.getSheets();
    if (sheets.length <= 1 || !sheets.some((sheet)=>sheet.id === id) || !_class_private_method_get(this, _canWriteSheetArrays, canWriteSheetArrays).call(this)) {
        return false;
    }
    const removed = _class_private_method_get(this, _commit, commit).call(this, 'beforeSheetTabRemove', [
        id
    ], ()=>{
        if (model.getActiveSheet()?.id === id) {
            const index = sheets.findIndex((sheet)=>sheet.id === id);
            const remaining = sheets.filter((sheet)=>sheet.id !== id);
            const switched = this.setActiveSheet(remaining[Math.min(index, remaining.length - 1)].id, source);
            // An `afterSheetTabChange` listener may have switched back to the sheet being removed.
            if (!switched || model.getActiveSheet()?.id === id) {
                return false;
            }
        }
        const removedSheet = model.getSheetById(id);
        const tabMotion = _class_private_method_get(this, _captureTabMotion, captureTabMotion).call(this, 'remove');
        const leavingTab = tabMotion === null ? null : _class_private_field_get(this, _tabStrip1)?.captureLeavingTab(id) ?? null;
        if (!model.removeSheet(id)) {
            return false;
        }
        if (removedSheet) {
            _class_private_method_get(this, _removeFormulaSheet, removeFormulaSheet).call(this, removedSheet);
            _class_private_method_get(this, _getDataProvider, getDataProvider).call(this)?._releaseContext(_class_private_method_get(this, _contextOf, contextOf).call(this, removedSheet));
        }
        const removedIndex = _class_private_field_get(this, _physicalOrder).indexOf(id);
        if (removedIndex !== -1) {
            _class_private_field_get(this, _physicalOrder).splice(removedIndex, 1);
        }
        _class_private_method_get(this, _pruneDeclaredSheet, pruneDeclaredSheet).call(this, id);
        _class_private_method_get(this, _shiftActiveSheetSetting, shiftActiveSheetSetting).call(this, removedIndex);
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        _class_private_method_get(this, _playTabMotion, playTabMotion).call(this, tabMotion, -1);
        if (leavingTab !== null && tabMotion !== null) {
            _class_private_field_get(this, _tabStrip1)?.slideTabOut(leavingTab, tabMotion.transitionMs);
        }
        return true;
    }, 'afterSheetTabRemove', ()=>[
            id
        ], source);
    return removed !== false;
}
function pruneDeclaredSheet(id) {
    const entry = _class_private_field_get(this, _declaredEntries).get(id);
    if (!entry) {
        return;
    }
    _class_private_field_get(this, _declaredEntries).delete(id);
    _class_private_method_get(this, _configuredSheetArrays, configuredSheetArrays).call(this).forEach((sheets)=>{
        const index = sheets.indexOf(entry);
        if (index !== -1) {
            sheets.splice(index, 1);
        }
    });
    _class_private_method_get(this, _recordBuiltSheets, recordBuiltSheets).call(this);
}
function moveSheet(id, direction, source = SOURCE_UI) {
    const order = _class_private_field_get(this, _model)?.getSheets() ?? [];
    const from = order.findIndex((sheet)=>sheet.id === id);
    if (from === -1) {
        return false;
    }
    const step = this.hot.isRtl() ? -direction : direction;
    return _class_private_method_get(this, _moveSheetToIndex, moveSheetToIndex).call(this, id, from + step, source);
}
function moveSheetToIndex(id, to, source, slide = true) {
    const model = _class_private_field_get(this, _model);
    if (!model) {
        return false;
    }
    const order = model.getSheets();
    const from = order.findIndex((sheet)=>sheet.id === id);
    if (from === -1 || !Number.isInteger(to) || to === from || to < 0 || to >= order.length) {
        return false;
    }
    const moved = _class_private_method_get(this, _commit, commit).call(this, 'beforeSheetTabMove', [
        id,
        to
    ], ()=>{
        const tabMotion = slide ? _class_private_method_get(this, _captureTabMotion, captureTabMotion).call(this, 'move') : null;
        if (!model.moveSheet(id, to)) {
            return false;
        }
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        _class_private_method_get(this, _playTabMotion, playTabMotion).call(this, tabMotion, id);
        if (slide) {
            _class_private_field_get(this, _tabStrip1)?.revealTab(id);
        }
        return true;
    }, 'afterSheetTabMove', ()=>[
            id,
            to
        ], source);
    if (moved !== false && source === SOURCE_UI) {
        _class_private_field_get(this, _ui)?.announce(_class_private_field_get(this, _ui).translate(_constants.SHEETS_BAR_SHEET_MOVED, {
            name: model.getSheetById(id)?.name ?? '',
            position: to + 1,
            count: order.length
        }), 'polite');
    }
    return moved !== false;
}
function duplicateSheet(id, source = SOURCE_UI) {
    const model = _class_private_field_get(this, _model);
    const original = model?.getSheetById(id) ?? null;
    if (!model || !original) {
        return null;
    }
    _class_private_method_get(this, _syncActiveSheetData, syncActiveSheetData).call(this);
    if (!_class_private_method_get(this, _canWriteSheetArrays, canWriteSheetArrays).call(this)) {
        return null;
    }
    const duplicated = _class_private_method_get(this, _commit, commit).call(this, 'beforeSheetTabAdd', [
        model.getDuplicateName(id),
        id
    ], ()=>{
        const sheet = model.duplicateSheet(id);
        if (!sheet) {
            return false;
        }
        _class_private_method_get(this, _copyServerView, copyServerView).call(this, original, sheet);
        _class_private_method_get(this, _restoreSummaryValuesInCopy, restoreSummaryValuesInCopy).call(this, original, sheet);
        _class_private_method_get(this, _copyColumnSummaryEndpoints, copyColumnSummaryEndpoints).call(this, original, sheet);
        _class_private_method_get(this, _copyCellOption, copyCellOption).call(this, original, sheet);
        _class_private_method_get(this, _copyViewState, copyViewState).call(this, original, sheet);
        _class_private_method_get(this, _copyImportedState, copyImportedState).call(this, original, sheet);
        // The copy cannot share the original's engine sheet — two tabs writing into one set of
        // cells — so it gets an engine sheet of its own, named like the copy, seeded with the
        // duplicated data.
        const formulas = formulasSettingOf(sheet);
        if (formulas?.sheetName && isEngineInstance(formulas.engine)) {
            const copyName = freeEngineName(formulas.engine, sheet.name);
            sheet.settings = {
                ...sheet.settings,
                formulas: {
                    ...formulas,
                    sheetName: copyName
                }
            };
            _class_private_method_get(this, _registerFormulaCopy, registerFormulaCopy).call(this, sheet, formulas.engine, formulas.sheetName, copyName, _class_private_method_get(this, _engineOrderOf, engineOrderOf).call(this, original, formulas));
        } else {
            _class_private_method_get(this, _copyEngineContentOrder, copyEngineContentOrder).call(this, original, sheet);
        }
        _class_private_method_get(this, _appendDeclaredSheet, appendDeclaredSheet).call(this, sheet);
        _class_private_method_get(this, _markTabEntering, markTabEntering).call(this, sheet.id);
        _class_private_method_get(this, _refreshUI, refreshUI).call(this);
        return sheet;
    }, 'afterSheetTabAdd', (sheet)=>[
            sheet.id,
            sheet.name,
            id
        ], source);
    if (duplicated === false) {
        return null;
    }
    if (source === SOURCE_UI) {
        _class_private_field_get(this, _ui)?.announce(_class_private_field_get(this, _ui).translate(_constants.SHEETS_BAR_SHEET_DUPLICATED, {
            name: original.name,
            copy: duplicated.name
        }), 'polite');
    }
    return _class_private_method_get(this, _describe, describe).call(this, duplicated);
}
function registerFocusScope() {
    const container = _class_private_field_get(this, _ui)?.getContainer();
    if (!container || _class_private_field_get(this, _hasFocusScope)) {
        return;
    }
    this.hot.getFocusScopeManager().registerScope(PLUGIN_KEY, container, {
        shortcutsContextName: SHORTCUTS_CONTEXT_NAME,
        // A click that opens a menu reaches the scope manager after the menu has taken the
        // keyboard, and activating the scope then would hand the keyboard back to the grid. While
        // a menu is open the bar stands aside; it is a scope again the moment the menu closes and
        // the focus lands back on a tab.
        runOnlyIf: ()=>!_class_private_field_get(this, _menus1)?.isOpened(),
        onActivate: (focusSource)=>{
            const focusable = _class_private_field_get(this, _ui)?.getFocusableElements() ?? [];
            // The shortcut pipeline only runs for the instance that is listening, and a plain click
            // on a tab activates the scope without making the grid listen. The bar is part of this
            // grid, so the focus landing in it is the grid's to answer.
            this.hot.listen();
            if (focusSource === 'tab_from_above') {
                focusable[0]?.focus();
            } else if (focusSource === 'tab_from_below') {
                focusable[focusable.length - 1]?.focus();
            }
        }
    });
    _class_private_field_set(this, _hasFocusScope, true);
}
function unregisterFocusScope() {
    if (!_class_private_field_get(this, _hasFocusScope)) {
        return;
    }
    this.hot.getFocusScopeManager().unregisterScope(PLUGIN_KEY);
    _class_private_field_set(this, _hasFocusScope, false);
}
function registerShortcuts() {
    const context = this.hot.getShortcutManager().getOrCreateContext(SHORTCUTS_CONTEXT_NAME);
    const onTab = ()=>Boolean(_class_private_field_get(this, _tabStrip1)?.getFocusedTab());
    const move = (step)=>()=>{
            _class_private_field_get(this, _tabStrip1)?.focusRelativeTab(step);
        };
    const arrow = (key)=>()=>{
            _class_private_field_get(this, _tabStrip1)?.focusRelativeTab(_class_private_field_get(this, _tabStrip1).arrowStep(key));
        };
    context.addShortcuts([
        {
            keys: [
                [
                    'Enter'
                ],
                [
                    'Space'
                ]
            ],
            callback: ()=>{
                _class_private_field_get(this, _tabStrip1)?.activateFocusedTab();
            },
            runOnlyIf: onTab,
            stopPropagation: true
        },
        {
            keys: [
                [
                    'ArrowRight'
                ]
            ],
            callback: arrow('ArrowRight'),
            runOnlyIf: onTab
        },
        {
            keys: [
                [
                    'ArrowLeft'
                ]
            ],
            callback: arrow('ArrowLeft'),
            runOnlyIf: onTab
        },
        {
            keys: [
                [
                    'Home'
                ]
            ],
            callback: move('first'),
            runOnlyIf: onTab
        },
        {
            keys: [
                [
                    'End'
                ]
            ],
            callback: move('last'),
            runOnlyIf: onTab
        },
        {
            keys: [
                [
                    'Escape'
                ]
            ],
            callback: ()=>{
                _class_private_field_get(this, _tabStrip1)?.abortDrag();
            },
            runOnlyIf: ()=>_class_private_field_get(this, _tabStrip1)?.isDragging() === true
        }
    ], {
        group: SHORTCUTS_GROUP
    });
}
function unregisterShortcuts() {
    this.hot.getShortcutManager().getContext(SHORTCUTS_CONTEXT_NAME)?.removeShortcutsByGroup(SHORTCUTS_GROUP);
}
function registerFormulaSheet(sheet, { feed = true, beforeFeed } = {}) {
    const formulas = sheet ? formulasSettingOf(sheet) : null;
    if (!sheet || !formulas) {
        return;
    }
    let requestedName = formulas.sheetName;
    if (!requestedName && isEngineInstance(formulas.engine)) {
        requestedName = _class_private_field_get(this, _engineNameClaims) === null ? freeEngineName(formulas.engine, sheet.name) : sheet.name;
    }
    if (!requestedName) {
        return;
    }
    if (!isEngineInstance(formulas.engine)) {
        if (typeof formulas.engine === 'function') {
            (0, _console.warn)(`The sheet "${sheet.name}" passes the HyperFormula class with a sheetName. Cross-sheet ` + 'references need one shared engine instance — build it once with HyperFormula.buildEmpty() ' + 'and pass that instance to every sheet.');
        }
        return;
    }
    const engine = formulas.engine;
    _class_private_method_get(this, _withEngineWrite, withEngineWrite).call(this, engine, ()=>{
        const claimedName = _class_private_method_get(this, _claimEngineName, claimEngineName).call(this, sheet, engine, _class_private_method_get(this, _tabBoundEngineName, tabBoundEngineName).call(this, sheet, engine, requestedName));
        const boundName = _class_private_method_get(this, _feedFormulaSheet, feedFormulaSheet).call(this, sheet, formulas, engine, claimedName, {
            feed,
            beforeFeed
        });
        _class_private_method_get(this, _recordBoundEngineName, recordBoundEngineName).call(this, engine, claimedName, boundName);
    });
}
function tabBoundEngineName(sheet, engine, requested) {
    if (requested !== sheet.name && (0, _sheetModel.clampSheetName)(requested) === sheet.name && !engine.doesSheetExist(requested)) {
        return sheet.name;
    }
    return requested;
}
function collectEngineNameRequests() {
    const requests = new WeakMap();
    _class_private_method_get(this, _sheetRecords, sheetRecords).call(this).forEach((sheet)=>{
        const formulas = formulasSettingOf(sheet);
        if (!formulas || !isEngineInstance(formulas.engine)) {
            return;
        }
        const engine = formulas.engine;
        const names = requests.get(engine) ?? new Set();
        names.add(_class_private_method_get(this, _tabBoundEngineName, tabBoundEngineName).call(this, sheet, engine, formulas.sheetName || sheet.name).toLowerCase());
        requests.set(engine, names);
    });
    return requests;
}
function recordBoundEngineName(engine, claimedName, boundName) {
    const claims = _class_private_field_get(this, _engineNameClaims)?.get(engine);
    const claim = claims?.get(claimedName.toLowerCase());
    if (!claims || !claim || boundName === claimedName) {
        return;
    }
    claims.delete(claimedName.toLowerCase());
    claims.set(boundName.toLowerCase(), {
        ...claim,
        engineName: boundName
    });
}
function claimEngineName(sheet, engine, requested) {
    if (_class_private_field_get(this, _engineNameClaims) === null) {
        return requested;
    }
    const claims = _class_private_field_get(this, _engineNameClaims).get(engine) ?? new Map();
    const claimer = claims.get(requested.toLowerCase());
    let engineName = requested;
    _class_private_field_get(this, _engineNameClaims).set(engine, claims);
    if (claimer) {
        const numbered = _class_private_field_get(this, _numberedEngineNames).get(engine) ?? new Set();
        const requests = _class_private_field_get(this, _engineNameRequests)?.get(engine);
        engineName = freeEngineName(engine, requested, (name)=>{
            const key = name.toLowerCase();
            return claims.has(key) || requests?.has(key) === true || engine.doesSheetExist(name) && !numbered.has(key);
        });
        numbered.add(engineName.toLowerCase());
        _class_private_field_get(this, _numberedEngineNames).set(engine, numbered);
        (0, _console.warn)(`The sheets "${claimer.tabName}" and "${sheet.name}" use the same formula engine sheet name` + `${claimer.engineName === requested ? '' : ' (the engine ignores letter case)'}. "${requested}" was ` + `registered as "${engineName}". Formulas that reference "${requested}" read the sheet ` + `"${claimer.engineName}".`);
    }
    claims.set(engineName.toLowerCase(), {
        tabName: sheet.name,
        engineName
    });
    return engineName;
}
function feedFormulaSheet(sheet, formulas, engine, requestedName, { feed, beforeFeed }) {
    let engineName = requestedName;
    // The held cell writes of a grid (`formulas.batchEvaluation`) are recalculated first: this add and the feed
    // below recalculate other cells (a `#REF!` that names the new sheet turns into its value), and joining the
    // held recalculation would have the release validate cells nothing validates without the setting.
    _class_private_method_get(this, _flushEngine, flushEngine).call(this, engine);
    if (!engine.doesSheetExist(engineName)) {
        // The engine may normalize the name it is asked for — two tabs the model tells apart can
        // be one sheet to the engine — so the binding follows the name `addSheet()` reports back,
        // or the id lookups below would come up empty.
        engineName = engine.addSheet(engineName);
    }
    if (engineName !== formulas.sheetName) {
        sheet.settings = {
            ...sheet.settings,
            formulas: {
                ...formulas,
                sheetName: engineName
            }
        };
    }
    const sheetId = engine.getSheetId(engineName);
    if (typeof sheetId !== 'number') {
        return engineName;
    }
    beforeFeed?.(sheetId);
    // Fed on every registration, not only when the sheet is new to the engine: a rebuilt
    // workbook can reuse the names with new data, and an engine sheet left on its old content
    // would keep feeding stale values into the cross-sheet formulas until each sheet is
    // visited once.
    if (feed) {
        const content = _class_private_method_get(this, _readableEngineContent, readableEngineContent).call(this, engine, (0, _formulaSheetData.toEngineContent)(sheet.data, _class_private_method_get(this, _layoutSettingsOf, layoutSettingsOf).call(this, sheet)));
        if (engine.isItPossibleToReplaceSheetContent?.(sheetId, content) === false) {
            engine.setSheetContent(sheetId, [
                []
            ]);
            (0, _console.warn)(`The data of the sheet "${sheet.name}" could not be passed to the formula engine, so its ` + 'formulas were cleared. It most likely exceeds the engine\'s `maxRows` or `maxColumns` limit.');
        } else {
            engine.setSheetContent(sheetId, content);
        }
    }
    return engineName;
}
function formulaQuoterFor(engine) {
    const readable = new Map();
    const canReadUnquoted = (name)=>{
        if (!readable.has(name)) {
            readable.set(name, _class_private_method_get(this, _sheetNameText, sheetNameText).call(this, engine, name) === name);
        }
        return readable.get(name);
    };
    return (formula)=>(0, _formulaReferences.quoteUnreadableSheetNames)(formula, canReadUnquoted);
}
function readableEngineContent(engine, content) {
    const quoteIfNeeded = _class_private_method_get(this, _formulaQuoterFor, formulaQuoterFor).call(this, engine);
    return content.map((row)=>{
        if (!Array.isArray(row)) {
            return row;
        }
        const cells = row;
        let copy = null;
        cells.forEach((cell, columnIndex)=>{
            if (typeof cell === 'string' && cell.startsWith('=')) {
                const text = quoteIfNeeded(cell);
                if (text !== cell) {
                    copy ??= cells.slice();
                    copy[columnIndex] = text;
                }
            }
        });
        return copy ?? cells;
    });
}
function registerFormulaCopy(sheet, engine, originalName, copyName, engineOrder = null) {
    const copyText = _class_private_method_get(this, _sheetNameText, sheetNameText).call(this, engine, copyName);
    const repoint = (formula)=>(0, _formulaReferences.rewriteSheetReferences)(formula, (reference)=>(0, _engineSheets.isSameSheetName)(reference.name, originalName) ? copyText : null);
    const originalId = engine.getSheetId(originalName);
    _class_private_method_get(this, _replaceSheetData, replaceSheetData).call(this, sheet, (0, _formulaSheetData.writeFormulaTextChanges)(sheet.data, (0, _formulaSheetData.collectFormulaTextChanges)(sheet.data, repoint)));
    _class_private_method_get(this, _registerFormulaSheet, registerFormulaSheet).call(this, sheet, {
        feed: engineOrder === null,
        beforeFeed: (copyId)=>{
            if (typeof originalId !== 'number') {
                return;
            }
            _class_private_method_get(this, _flushEngine, flushEngine).call(this, engine);
            engine.listNamedExpressions?.(originalId).forEach((name)=>{
                const formula = engine.getNamedExpressionFormula?.(name, originalId);
                const expression = formula === undefined ? engine.getNamedExpressionValue?.(name, originalId) : repoint(formula);
                engine.addNamedExpression?.(name, expression, copyId, engine.getNamedExpression?.(name, originalId)?.options);
            });
            if (engineOrder) {
                _class_private_method_get(this, _seedCopyInEngineOrder, seedCopyInEngineOrder).call(this, sheet, engine, originalId, copyId, engineOrder, repoint);
            }
        }
    });
}
function seedCopyInEngineOrder(sheet, engine, originalId, copyId, engineOrder, repoint) {
    _class_private_method_get(this, _flushEngine, flushEngine).call(this, engine);
    const content = (engine.getSheetSerialized?.(originalId) ?? []).map((row)=>row.map((cell)=>typeof cell === 'string' && cell.startsWith('=') ? repoint(cell) : cell));
    engine.setSheetContent(copyId, _class_private_method_get(this, _readableEngineContent, readableEngineContent).call(this, engine, content));
    _class_private_field_get(this, _engineOrders).set(sheet, {
        order: {
            ...engineOrder,
            sheetId: copyId
        },
        data: sheet.data,
        length: sheet.data.length
    });
}
function copyEngineContentOrder(original, sheet) {
    const order = original.id === _class_private_field_get(this, _model)?.getActiveSheet()?.id ? this.hot.getPlugin('formulas')?.exportEngineOrder(true) ?? null : _class_private_method_get(this, _engineOrderToAdopt, engineOrderToAdopt).call(this, original);
    if (order?.content !== undefined) {
        _class_private_field_get(this, _engineOrders).set(sheet, {
            order,
            data: sheet.data,
            length: sheet.data.length
        });
    }
}
function engineOrderOf(original, formulas) {
    if (original.id !== _class_private_field_get(this, _model)?.getActiveSheet()?.id) {
        return _class_private_method_get(this, _engineOrderToAdopt, engineOrderToAdopt).call(this, original);
    }
    const order = this.hot.getPlugin('formulas')?.exportEngineOrder() ?? null;
    const engine = formulas.engine;
    if (!order || order.engine !== engine || order.sheetId !== engine.getSheetId(formulas.sheetName)) {
        return null;
    }
    return order;
}
function removeFormulaSheet(sheet) {
    const formulas = formulasSettingOf(sheet);
    const engine = formulas?.engine;
    if (!formulas?.sheetName || !isEngineInstance(engine) || !engine.doesSheetExist(formulas.sheetName)) {
        return;
    }
    const sheetId = engine.getSheetId(formulas.sheetName);
    if (typeof sheetId === 'number') {
        _class_private_method_get(this, _withEngineWrite, withEngineWrite).call(this, engine, ()=>engine.removeSheet(sheetId));
    }
}
function withEngineWrite(engine, run) {
    const formulas = this.hot.getPlugin('formulas');
    return formulas ? formulas.runEngineWrite(engine, run) : run();
}
function flushEngine(engine) {
    this.hot.getPlugin('formulas')?.flushEngineEvaluation(engine);
}
function withEngineWrites(engines, run) {
    [
        ...new Set(engines)
    ].reduceRight((inner, engine)=>()=>_class_private_method_get(this, _withEngineWrite, withEngineWrite).call(this, engine, inner), run)();
}
function renameCollidesInEngine(sheet, oldName, newName) {
    const formulas = formulasSettingOf(sheet);
    return formulas?.sheetName === oldName && isEngineInstance(formulas.engine) && formulas.engine.doesSheetExist(oldName) && isOtherEngineSheet(formulas.engine, oldName, newName);
}
function renameFormulaSheet(sheet, oldName, newName, source) {
    const formulas = formulasSettingOf(sheet);
    const engine = formulas?.engine;
    if (!formulas || formulas.sheetName !== oldName || !isEngineInstance(engine) || !engine.doesSheetExist(oldName) || isOtherEngineSheet(engine, oldName, newName)) {
        return false;
    }
    const sheetId = engine.getSheetId(oldName);
    if (typeof sheetId !== 'number') {
        return false;
    }
    engine.renameSheet(sheetId, newName);
    const engineName = engine.getSheetName?.(sheetId) ?? newName;
    const nameText = _class_private_method_get(this, _sheetNameText, sheetNameText).call(this, engine, engineName);
    sheet.settings = {
        ...sheet.settings,
        formulas: {
            ...formulas,
            sheetName: engineName
        }
    };
    _class_private_method_get(this, _rewriteFormulaText, rewriteFormulaText).call(this, engine, (formula)=>(0, _formulaReferences.rewriteSheetReferences)(formula, (reference)=>(0, _engineSheets.isSameSheetName)(reference.name, oldName) ? nameText : null), source);
    return true;
}
function sheetNameText(engine, name) {
    const readable = (0, _formulaReferences.canReadSheetNameUnquoted)(engine, name);
    return (0, _formulaReferences.formatSheetName)(name, !readable);
}
function rewriteFormulaText(engine, rewrite, source) {
    const active = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this);
    const pending = _class_private_method_get(this, _sheetRecords, sheetRecords).call(this).filter((sheet)=>formulasSettingOf(sheet)?.engine === engine).map((sheet)=>({
            sheet,
            changes: (0, _formulaSheetData.collectFormulaTextChanges)(sheet.data, rewrite)
        })).filter(({ changes })=>changes.length > 0);
    pending.forEach(({ sheet, changes })=>{
        if (sheet === active) {
            _class_private_method_get(this, _writeActiveFormulaText, writeActiveFormulaText).call(this, sheet, changes, source);
        } else {
            _class_private_method_get(this, _replaceSheetData, replaceSheetData).call(this, sheet, (0, _formulaSheetData.writeFormulaTextChanges)(sheet.data, changes));
        }
    });
    _class_private_method_get(this, _sheetRecords, sheetRecords).call(this).filter((sheet)=>sheet !== active && formulasSettingOf(sheet)?.engine === engine).forEach((sheet)=>_class_private_method_get(this, _rewriteStoredEngineContent, rewriteStoredEngineContent).call(this, sheet, rewrite));
}
function rewriteStoredEngineContent(sheet, rewrite) {
    const stored = _class_private_field_get(this, _engineOrders).get(sheet);
    const content = stored?.order.content;
    if (!stored || content === undefined) {
        return;
    }
    const rewritten = content.map((row)=>row.map((cell)=>typeof cell === 'string' && cell.startsWith('=') ? rewrite(cell) : cell));
    _class_private_field_get(this, _engineOrders).set(sheet, {
        ...stored,
        order: {
            ...stored.order,
            content: rewritten
        }
    });
}
function writeActiveFormulaText(sheet, changes, source) {
    const formulas = this.hot.getPlugin('formulas');
    const physicalOrder = formulas?.exportEngineOrder() === null;
    const physicalRowOf = new Map();
    const edits = [];
    const direct = [];
    (0, _formulaSheetData.listSheetRows)(sheet.data, !!_class_private_method_get(this, _layoutSettingsOf, layoutSettingsOf).call(this, sheet).nestedRows).forEach(({ path }, physicalRow)=>{
        physicalRowOf.set(path.join('/'), physicalRow);
    });
    changes.forEach((change)=>{
        const { key, text } = change;
        const physicalRow = physicalRowOf.get(change.path.join('/'));
        const visualRow = physicalRow === undefined ? null : this.hot.toVisualRow(physicalRow);
        const visualColumn = typeof key === 'number' ? this.hot.toVisualColumn(key) : this.hot.propToCol(key);
        const addressable = physicalOrder && visualRow !== null && typeof visualColumn === 'number' && visualColumn >= 0 && this.hot.colToProp(visualColumn) === key && !(0, _formulaSheetData.isChangeTargetFrozen)(sheet.data, change);
        if (addressable) {
            edits.push([
                visualRow,
                visualColumn,
                text
            ]);
        } else {
            direct.push(change);
        }
    });
    if (edits.length > 0) {
        _class_private_method_get(this, _withoutUndoEntry1, withoutUndoEntry).call(this, ()=>this.hot.setDataAtCell(edits, `${source}.rename`));
    }
    if (direct.length === 0) {
        return;
    }
    const data = (0, _formulaSheetData.writeFormulaTextChanges)(sheet.data, direct);
    if (data === sheet.data) {
        this.hot.render();
        return;
    }
    const load = ()=>_class_private_method_get(this, _withoutUndoEntry1, withoutUndoEntry).call(this, ()=>this.hot.updateData(data, `${source}.rename`));
    if (formulas?.enabled) {
        formulas.runWithEngineOrderHeld(load, formulas.exportEngineOrder());
    } else {
        load();
    }
    sheet.data = data;
}
function replaceSheetData(sheet, data) {
    if (data === sheet.data) {
        return;
    }
    const stored = _class_private_field_get(this, _engineOrders).get(sheet);
    if (stored?.data === sheet.data) {
        _class_private_field_get(this, _engineOrders).set(sheet, {
            ...stored,
            data
        });
    }
    sheet.data = data;
}
function withoutUndoEntry(write) {
    (0, _withoutUndoEntry.withoutUndoEntry)(this.hot, write);
}
function runMergeCellsSettingsPass(apply) {
    this.hot.getPlugin('mergeCells')?.runDeferredSettingsPass(apply);
}
function syncInactiveSheetsFromEngine(engine) {
    const active = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this);
    const activeName = this.hot.getPlugin('formulas')?.sheetName;
    if (!activeName || !engine.getCellFormula) {
        return;
    }
    const quoter = _class_private_method_get(this, _formulaQuoterFor, formulaQuoterFor).call(this, engine);
    const sheetNames = engine.getSheetNames?.() ?? [];
    const quoteIfNeeded = sheetNames.length > 0 && sheetNames.every((name)=>quoter(`=${name}!A1`) === `=${name}!A1`) ? (formula)=>formula : quoter;
    const needles = [
        activeName,
        (0, _formulaReferences.formatSheetName)(activeName, true),
        '#ref!'
    ].map((name)=>name.toLowerCase());
    const namesActiveSheet = (formula)=>{
        const text = formula.toLowerCase();
        return needles.some((needle)=>text.includes(needle));
    };
    const readsAsEngineText = (cell, text)=>{
        const readable = quoteIfNeeded(cell);
        if (engine.validateFormula?.(readable) !== true) {
            return false;
        }
        const normalized = engine.normalizeFormula?.(readable);
        return typeof normalized === 'string' && quoteIfNeeded(normalized) === text;
    };
    _class_private_method_get(this, _sheetRecords, sheetRecords).call(this).forEach((sheet)=>{
        const formulas = formulasSettingOf(sheet);
        const sheetId = formulas?.sheetName ? engine.getSheetId(formulas.sheetName) : undefined;
        if (sheet === active || formulas?.engine !== engine || typeof sheetId !== 'number') {
            return;
        }
        const engineOrder = _class_private_field_get(this, _engineOrders).has(sheet) ? _class_private_method_get(this, _engineOrderToAdopt, engineOrderToAdopt).call(this, sheet) : null;
        if (_class_private_field_get(this, _engineOrders).has(sheet) && engineOrder === null) {
            return;
        }
        const settings = _class_private_method_get(this, _layoutSettingsOf, layoutSettingsOf).call(this, sheet);
        const layout = (0, _formulaSheetData.getEngineColumnLayout)(sheet.data, settings);
        if (layout === null) {
            return;
        }
        const rows = (0, _formulaSheetData.listSheetRows)(sheet.data, !!settings.nestedRows);
        const engineRowOf = toEngineIndexes(engineOrder?.rowOrder, rows.length);
        const columnCount = rows.reduce((widest, { row })=>Math.max(widest, (0, _formulaSheetData.getEngineCellKeys)(row, layout).length), 0);
        const engineColumnOf = toEngineIndexes(engineOrder?.columnOrder, columnCount);
        const rowShiftOf = toOrderShifts(engineOrder?.rowOrder);
        const columnShiftOf = toOrderShifts(engineOrder?.columnOrder);
        const rowOfMoved = toMovedToPhysical(rows.length, engineRowOf, rowShiftOf);
        const columnOfMoved = toMovedToPhysical(columnCount, engineColumnOf, columnShiftOf);
        const ownName = formulas.sheetName.toLowerCase();
        const isOwnSheet = (name)=>name.toLowerCase() === ownName;
        const toPhysicalFrame = rowOfMoved === null && columnOfMoved === null ? (formula)=>formula : (formula)=>(0, _formulaReferences1.remapOwnSheetReferences)(formula, isOwnSheet, rowOfMoved ?? ((index)=>index), columnOfMoved ?? ((index)=>index));
        const changes = [];
        const engineTexts = _class_private_field_get(this, _engineTexts).get(sheet);
        const seenEngineTexts = new Set();
        rows.forEach(({ row, path }, physicalRow)=>{
            (0, _formulaSheetData.getEngineCellKeys)(row, layout).forEach((key, physicalColumn)=>{
                const cell = typeof key === 'number' || typeof key === 'string' ? (0, _formulaSheetData.readCell)(row, key) : undefined;
                if (typeof cell !== 'string' || !cell.startsWith('=') || !namesActiveSheet(cell)) {
                    return;
                }
                const fromEngine = _class_private_method_get(this, _physicalFormulaText, physicalFormulaText).call(this, engine, sheetId, {
                    row: engineRowOf(physicalRow),
                    col: engineColumnOf(physicalColumn)
                }, {
                    row: rowShiftOf(physicalRow),
                    col: columnShiftOf(physicalColumn)
                });
                const text = typeof fromEngine === 'string' ? quoteIfNeeded(toPhysicalFrame(fromEngine)) : cell;
                if (typeof fromEngine === 'string') {
                    seenEngineTexts.add(text);
                }
                if (text !== cell && (engineTexts?.has(cell) || !readsAsEngineText(cell, text))) {
                    changes.push({
                        path,
                        key: key,
                        text
                    });
                }
            });
        });
        _class_private_field_get(this, _engineTexts).set(sheet, seenEngineTexts);
        if (changes.length > 0) {
            _class_private_method_get(this, _replaceSheetData, replaceSheetData).call(this, sheet, (0, _formulaSheetData.writeFormulaTextChanges)(sheet.data, changes));
        }
    });
}
function physicalFormulaText(engine, sheetId, at, shift) {
    const source = {
        sheet: sheetId,
        ...at
    };
    if (shift.row === 0 && shift.col === 0 || !engine.getFillRangeData) {
        return engine.getCellFormula(source);
    }
    const target = {
        sheet: sheetId,
        row: at.row - shift.row,
        col: at.col - shift.col
    };
    _class_private_method_get(this, _flushEngine, flushEngine).call(this, engine);
    const [[content]] = engine.getFillRangeData({
        start: source,
        end: source
    }, {
        start: target,
        end: target
    });
    return typeof content === 'string' && content.startsWith('=') ? content : undefined;
}
function layoutSettingsOf(sheet) {
    const own = sheet.settings ?? {};
    const valueOf = (key)=>{
        if (Object.prototype.hasOwnProperty.call(own, key)) {
            return own[key];
        }
        return _class_private_method_get(this, _gridLevelValueOf, gridLevelValueOf).call(this, key);
    };
    return {
        columns: valueOf('columns'),
        maxCols: valueOf('maxCols'),
        dataSchema: valueOf('dataSchema'),
        nestedRows: valueOf('nestedRows')
    };
}
function gridLevelValueOf(key) {
    const gridSettings = this.hot.getSettings();
    return _class_private_field_get(this, _settingsBaseline).has(key) ? _class_private_field_get(this, _settingsBaseline).get(key) : gridSettings[key];
}
function blocksGridDataProvider() {
    if (_class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRestoringBaseline) || _class_private_field_get(this, _model) === null) {
        return false;
    }
    const activeId = _class_private_field_get(this, _model).getActiveSheet()?.id ?? null;
    const activeSheet = activeId === null ? null : _class_private_field_get(this, _model).getSheetById(activeId);
    return !activeSheet?.settings?.dataProvider;
}
function keepDeclaredSheetRows(sourceData) {
    const liveData = _class_private_method_get(this, _getLiveSourceData, getLiveSourceData).call(this);
    if (_class_private_field_get(this, _isSwitching) || this.hot.runHooks('hasExternalDataSource') === true) {
        return;
    }
    if (_class_private_field_get(this, _declaredEntries).size === 0 || !_class_private_method_get(this, _declaresWorkbookNow, declaresWorkbookNow).call(this)) {
        return _class_private_method_get(this, _keepUndeclaredSheetRows, keepUndeclaredSheetRows).call(this, sourceData, liveData);
    }
    if (sourceData === liveData) {
        return;
    }
    if (!_class_private_field_get(this, _warnedAboutTopLevelData)) {
        _class_private_field_set(this, _warnedAboutTopLevelData, true);
        (0, _console.warn)(TOP_LEVEL_DATA_WARNING);
    }
    return liveData;
}
function keepsUndeclaredWorkbook() {
    const setting = this.hot.getSettings()[PLUGIN_KEY];
    return setting === true || (0, _object.isPlainObject)(setting) && !(Array.isArray(setting.sheets) && setting.sheets.length > 0);
}
function keepUndeclaredSheetRows(sourceData, liveData) {
    if (!Array.isArray(sourceData) || _class_private_field_get(this, _declaredEntries).size > 0 || !_class_private_method_get(this, _keepsUndeclaredWorkbook, keepsUndeclaredWorkbook).call(this)) {
        return;
    }
    const isReceived = sourceData === _class_private_field_get(this, _receivedTopLevelData);
    _class_private_field_set(this, _receivedTopLevelData, sourceData);
    if (sourceData === liveData) {
        return;
    }
    if (isReceived) {
        return liveData;
    }
    const ownerId = _class_private_field_get(this, _topLevelDataOwnerId);
    const owner = ownerId === null ? null : _class_private_field_get(this, _model)?.getSheetById(ownerId) ?? null;
    if (owner === null) {
        if (!_class_private_field_get(this, _topLevelDataIgnored) && !_class_private_field_get(this, _unappliedTopLevelData).has(sourceData)) {
            _class_private_field_get(this, _unappliedTopLevelData).add(sourceData);
            (0, _console.warn)(REMOVED_DATA_OWNER_WARNING);
        }
        return liveData;
    }
    if (ownerId === (_class_private_field_get(this, _loadedSheetId) ?? _class_private_field_get(this, _model)?.getActiveSheet()?.id ?? null)) {
        return;
    }
    _class_private_method_get(this, _replaceHiddenSheetData, replaceHiddenSheetData).call(this, owner, sourceData);
    return liveData;
}
function replaceHiddenSheetData(sheet, data) {
    sheet.data = data;
    sheet.viewState = undefined;
    _class_private_field_get(this, _engineOrders).delete(sheet);
    _class_private_field_get(this, _columnSummaryStates).delete(sheet);
    _class_private_field_get(this, _cellOptionStates).delete(sheet);
    _class_private_field_get(this, _redeclaredParts).delete(sheet);
    const engine = formulasSettingOf(sheet)?.engine;
    if (isEngineInstance(engine)) {
        _class_private_method_get(this, _withEngineWrites, withEngineWrites).call(this, [
            engine
        ], ()=>_class_private_method_get(this, _registerFormulaSheet, registerFormulaSheet).call(this, sheet));
    }
}
function declaresWorkbookNow() {
    const setting = this.hot.getSettings()[PLUGIN_KEY];
    if (!(0, _object.isPlainObject)(setting)) {
        return false;
    }
    return !('sheets' in setting) || Array.isArray(setting.sheets) && setting.sheets.length > 0;
}
function isResentGridDataProvider(dataProvider) {
    if (!dataProvider || _class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRestoringBaseline)) {
        return false;
    }
    const own = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this)?.settings?.dataProvider;
    return Boolean(own) && own !== dataProvider && dataProvider === _class_private_field_get(this, _settingsBaseline).get('dataProvider');
}
function restoreActiveSheetDataProvider() {
    const own = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this)?.settings?.dataProvider;
    const apply = ()=>this.hot.updateSettings({
            dataProvider: own
        });
    const dataProvider = _class_private_method_get(this, _getDataProvider, getDataProvider).call(this);
    _class_private_field_set(this, _isRestoringSheetDataProvider, true);
    try {
        if (dataProvider) {
            dataProvider._runWithoutFetching(apply);
        } else {
            apply();
        }
    } finally{
        _class_private_field_set(this, _isRestoringSheetDataProvider, false);
    }
}
function keepActiveSheetDataProvider(dataProvider) {
    if (_class_private_field_get(this, _isSwitching) || _class_private_field_get(this, _isRestoringBaseline)) {
        return;
    }
    const sheet = _class_private_method_get(this, _activeSheetRecord, activeSheetRecord).call(this);
    if (sheet?.settings?.dataProvider && sheet.settings.dataProvider !== dataProvider) {
        sheet.settings = {
            ...sheet.settings,
            dataProvider
        };
    }
}
function captureCellMeta() {
    const metaManager = this.hot._getMetaManager();
    const entries = [];
    metaManager.getUserDefinedCellMetas().forEach(({ physicalRow, physicalColumn, key, value })=>{
        if (!UNKEPT_META_KEYS.has(key)) {
            entries.push({
                row: physicalRow,
                col: physicalColumn,
                key,
                value
            });
        }
    });
    metaManager.getInvalidCellMetas().forEach(({ physicalRow, physicalColumn })=>{
        entries.push({
            row: physicalRow,
            col: physicalColumn,
            key: 'valid',
            value: false
        });
    });
    return entries;
}
/**
   * Splits a sheet's kept cell meta into what core puts back after the sheet's rows load: the keys the user
   * set, and the cells to mark invalid.
   *
   * @param {object[]} entries The entries `#captureCellMeta` returned.
   * @returns {object}
   */ function toKeptCellMetas(entries) {
    const kept = {
        userDefined: [],
        invalid: []
    };
    entries.forEach(({ row, col, key, value })=>{
        if (key === 'valid') {
            if (value === false) {
                kept.invalid.push({
                    physicalRow: row,
                    physicalColumn: col
                });
            }
        } else {
            kept.userDefined.push({
                physicalRow: row,
                physicalColumn: col,
                key,
                value
            });
        }
    });
    return kept;
}
