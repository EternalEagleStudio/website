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
    get CopyPaste () {
        return CopyPaste;
    },
    get PLUGIN_KEY () {
        return PLUGIN_KEY;
    },
    get PLUGIN_PRIORITY () {
        return PLUGIN_PRIORITY;
    }
});
const _base = require("../base");
const _hooks = require("../../core/hooks");
const _SheetClip = require("../../3rdparty/SheetClip");
const _array = require("../../helpers/array");
const _string = require("../../helpers/string");
const _object = require("../../helpers/object");
const _element = require("../../helpers/dom/element");
const _sanitizer = require("../../utils/sanitizer");
const _console = require("../../helpers/console");
const _textExtractor = require("../../utils/textExtractor");
const _browser = require("../../helpers/browser");
const _constants = require("../../shortcuts/contexts/constants");
const _utils = require("../../shortcuts/utils");
const _copy = /*#__PURE__*/ _interop_require_default(require("./contextMenuItem/copy"));
const _copyColumnHeadersOnly = /*#__PURE__*/ _interop_require_default(require("./contextMenuItem/copyColumnHeadersOnly"));
const _copyWithColumnGroupHeaders = /*#__PURE__*/ _interop_require_default(require("./contextMenuItem/copyWithColumnGroupHeaders"));
const _copyWithColumnHeaders = /*#__PURE__*/ _interop_require_default(require("./contextMenuItem/copyWithColumnHeaders"));
const _cut = /*#__PURE__*/ _interop_require_default(require("./contextMenuItem/cut"));
const _menuEntries = require("../../utils/menu/menuEntries");
const _pasteEvent = /*#__PURE__*/ _interop_require_default(require("./pasteEvent"));
const _pasteClipboardData = require("./pasteClipboardData");
const _copyableRanges = require("./copyableRanges");
const _parseTable = require("../../utils/parseTable");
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
const CLIPBOARD_KEYS = new Set(_constants.GRID_CLIPBOARD_KEYS.map((keys)=>(0, _utils.normalizeKeys)(keys)));
/**
 * Reduces a copied cell to a value that changes when the cell's content changes, even for an object or array
 * edited in place. An object that cannot be serialized (a `BigInt`, a circular reference) reduces to a fresh
 * symbol, so it always counts as changed instead of throwing out of the copy.
 *
 * @param {*} value The copied cell value.
 * @returns {*} The JSON of an object or array, the value itself otherwise.
 */ function fingerprintCell(value) {
    if (!(0, _object.isObject)(value) && !Array.isArray(value)) {
        return value;
    }
    try {
        return JSON.stringify(value);
    } catch  {
        return Symbol('unserializable');
    }
}
_hooks.Hooks.getSingleton().register('afterCopyLimit');
_hooks.Hooks.getSingleton().register('modifyCopyableRange');
_hooks.Hooks.getSingleton().register('beforeCut');
_hooks.Hooks.getSingleton().register('afterCut');
_hooks.Hooks.getSingleton().register('beforePasteParse');
_hooks.Hooks.getSingleton().register('beforePaste');
_hooks.Hooks.getSingleton().register('afterPaste');
_hooks.Hooks.getSingleton().register('beforeCopy');
_hooks.Hooks.getSingleton().register('afterCopy');
const PLUGIN_KEY = 'copyPaste';
const PLUGIN_PRIORITY = 80;
const SETTING_KEYS = [
    'fragmentSelection'
];
const META_HEAD = [
    '<meta name="generator" content="Handsontable"/>',
    '<style type="text/css">td{white-space:normal}br{mso-data-placement:same-cell}</style>'
].join('');
/**
 * Squares off a ragged clipboard in place, filling the gaps with the empty-cell value.
 *
 * The grid pastes as wide as the widest row, so the rows that are shorter cover cells too. Doing
 * this before the `beforePaste` hook keeps the hooks and the grid describing the same paste.
 *
 * @param {Array} data The parsed clipboard data.
 */ function padRowsToWidest(data) {
    const width = data.reduce((widest, row)=>Math.max(widest, row.length), 0);
    data.forEach((row)=>{
        for(let column = 0; column < width; column += 1){
            if (row[column] === undefined) {
                row[column] = null;
            }
        }
    });
}
/**
 * `warnOnce` key for a clipboard payload the HTML parser refused.
 *
 * Distinct from `SANITIZER_WARN_KEY` on purpose. The case that needs this message most - a
 * `sanitizer` that is configured but returns a plain string under `require-trusted-types-for
 * 'script'` - is exactly the case where the missing-sanitizer warning does not fire, so sharing a
 * key would let one suppress the other.
 */ const CLIPBOARD_PARSE_WARN_KEY = 'copyPaste.clipboardParse';
/**
 * The `type`s of an `input` the user cannot enter text into. A focus on one is no reason to skip the
 * Safari `mouseleave` workaround.
 */ const NON_TEXT_INPUT_TYPES = new Set([
    'checkbox',
    'radio',
    'button',
    'submit',
    'reset',
    'range',
    'file',
    'image',
    'color'
]);
/**
 * Reads the `text/plain` clipboard flavor.
 *
 * Shared by the no-table branch and by the fallback taken when the HTML parse throws, so the two
 * cannot drift on the trailing-newline rule below.
 *
 * The `typeof` test is not redundant: `ClipboardData.getData()` is declared `string | undefined`,
 * and `onPaste` treats `undefined` as "no paste" while an empty string would parse into a single
 * blank cell and clear the target.
 *
 * It reads `PasteClipboardSnapshot#resolve()`, which answers what the source answered for a flavor
 * no `beforePasteParse` callback touched: `''` from a real `DataTransfer`, `undefined` from the
 * `PasteEvent` stand-in the public `paste()` method builds.
 *
 * @param {PasteClipboardSnapshot} clipboardData The snapshot of the paste event's clipboard.
 * @returns {unknown} The plain-text payload, with a single trailing newline removed.
 */ function readPlainText(clipboardData) {
    const text = clipboardData.resolve('text/plain');
    // Excel terminates every row (including the last) with a CRLF. For a single-cell copy that
    // produces a trailing newline, which `SheetClip.parse` would read as a row separator and emit
    // an extra empty row, blanking the cell below the paste target. Treat a single trailing
    // newline as a terminator, not a separator.
    return typeof text === 'string' ? text.replace(/(\r\n|\r|\n)$/, '') : text;
}
var /**
   * Shows the "Copy with headers" item in the context menu and extends the context menu with the
   * `'copy_with_column_headers'` option that can be used for creating custom menus arrangements.
   *
   * @type {boolean}
   * @default false
   */ _enableCopyColumnHeaders = /*#__PURE__*/ new WeakMap(), /**
   * Shows the "Copy with group headers" item in the context menu and extends the context menu with the
   * `'copy_with_column_group headers'` option that can be used for creating custom menus arrangements.
   *
   * @type {boolean}
   * @default false
   */ _enableCopyColumnGroupHeaders = /*#__PURE__*/ new WeakMap(), /**
   * Shows the "Copy headers only" item in the context menu and extends the context menu with the
   * `'copy_column_headers_only'` option that can be used for creating custom menus arrangements.
   *
   * @type {boolean}
   * @default false
   */ _enableCopyColumnHeadersOnly = /*#__PURE__*/ new WeakMap(), /**
   * Defines the data range to copy. Possible values:
   *  * `'cells-only'` Copy selected cells only;
   *  * `'column-headers-only'` Copy column headers only;
   *  * `'with-column-group-headers'` Copy cells with all column headers;
   *  * `'with-column-headers'` Copy cells with column headers;
   *
   * @type {'cells-only' | 'column-headers-only' | 'with-column-group-headers' | 'with-column-headers'}
   */ _copyMode = /*#__PURE__*/ new WeakMap(), /**
   * Registry of the clipboard events that were already processed. The clipboard listeners are
   * bound to the document, to the grid's own element, and - when the grid lives inside a Shadow
   * DOM tree - to its shadow root, so the same event instance reaches the plugin more than once
   * for every grid, not just a grid inside a shadow tree. Keyed on event identity, which holds
   * because `EventManager` hands every listener the same event object.
   *
   * @type {WeakSet<object>}
   */ _processedClipboardEvents = /*#__PURE__*/ new WeakMap(), /**
   * Flag that is used to prevent copying when the native shortcut was not pressed.
   *
   * @type {boolean}
   */ _isTriggeredByCopy = /*#__PURE__*/ new WeakMap(), /**
   * Flag that is used to prevent cutting when the native shortcut was not pressed.
   *
   * @type {boolean}
   */ _isTriggeredByCut = /*#__PURE__*/ new WeakMap(), /**
   * Class that helps generate copyable ranges based on the current selection for different copy mode
   * types.
   *
   * @type {CopyableRangesFactory}
   */ _copyableRangesFactory = /*#__PURE__*/ new WeakMap(), /**
   * Flag that indicates if the viewport scroll should be prevented after pasting the data.
   *
   * @type {boolean}
   */ _preventViewportScrollOnPaste = /*#__PURE__*/ new WeakMap(), /**
   * The unclamped `[startRow, startColumn, endRow, endColumn]` range a paste is about to
   * populate, captured just before `populateFromArray()` runs. A validated column defers row
   * creation until the validator queue drains (see `#onAfterChange`), so the synchronous
   * selection made right after `populateFromArray()` returns can be clamped against a stale row
   * count. This plan is what `#onAfterChange` uses to re-select against the fresh count once the
   * write settles.
   *
   * @type {Array<number> | null}
   */ _pastePlan = /*#__PURE__*/ new WeakMap(), /**
   * The `[startRow, startColumn, endRow, endColumn]` range `onPaste()`'s synchronous selection
   * actually produced, read back after the selection so it reflects any adjustment the selection
   * made (it grows a range over the merged cells it touches). It is `null`
   * until that selection runs, which lets `#onAfterChange` tell the synchronous case (the change
   * settles inside `populateFromArray()`, before this is set) from the deferred one, and it is
   * what the deferred correction compares the live selection against, so a selection the user or
   * an `afterPaste` handler moved in the meantime is left alone.
   *
   * @type {Array<number> | null}
   */ _appliedPasteRange = /*#__PURE__*/ new WeakMap(), /**
   * Ensure that the `copy`/`cut` events get triggered properly in Safari.
   *
   * @param {string} eventName Name of the event to get triggered.
   */ _ensureClipboardEventsGetTriggered = /*#__PURE__*/ new WeakSet(), /**
   * Counts how many column headers will be copied based on the passed range.
   *
   * @private
   * @param {Array<{startRow: number, startCol: number, endRow: number, endCol: number}>} ranges Array of objects with properties `startRow`, `startCol`, `endRow` and `endCol`.
   * @returns {{ columnHeadersCount: number }} Returns an object with keys that holds
   *                                           information with the number of copied headers.
   */ _countCopiedHeaders = /*#__PURE__*/ new WeakSet(), /**
   * Selects the range a paste populated, clamping its end corner to the grid's current row and
   * column counts.
   *
   * The deferred correction passes `false` for both flags so it can fix the selection without
   * scrolling the viewport or taking keyboard focus back into the grid - the user may have clicked
   * elsewhere while a slow validator settled, and `changeListener: false` keeps `selectCell` from
   * re-listening (`selectCells` only calls `listen()` when `changeListener` is true).
   *
   * @param {number} startRow Visual row index of the selection's start corner.
   * @param {number} startColumn Visual column index of the selection's start corner.
   * @param {number} endRow Visual row index of the (unclamped) selection's end corner.
   * @param {number} endColumn Visual column index of the (unclamped) selection's end corner.
   * @param {boolean} [scrollToCell=true] Whether to scroll the viewport to the selection.
   * @param {boolean} [changeListener=true] Whether to switch keyboard focus to the grid.
   */ _selectPastedRange = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the focus sits in a control the user enters a value into, such as the comment editor's
   * text area or an open cell editor. Selecting the highlighted cell's content takes the focus from such a
   * control. The input of a closed cell editor, which keeps the focus in a grid with `imeFastEdit`, is not
   * one: its holder is hidden, and the Safari workaround still has to run there. Neither is a checkbox, a
   * button, or another input that takes no text.
   *
   * @returns {boolean}
   */ _isTypingIntoFormControl = /*#__PURE__*/ new WeakSet(), /**
   * Add the `contenteditable` attribute to the highlighted cell and select its content.
   */ _addContentEditableToHighlightedCell = /*#__PURE__*/ new WeakSet(), /**
   * Remove the `contenteditable` attribute from the highlighted cell and deselect its content.
   */ _removeContentEditableFromHighlightedCell = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the element the clipboard event originated from. A complete path (one that
   * crosses shadow boundaries and therefore contains ShadowRoot entries) is trusted as-is -
   * its initial element is the real source, e.g. a node inside a web component that a custom
   * renderer put in a cell. A path without ShadowRoot entries either involves no shadow tree
   * at all (then `target` equals the path's initial element) or was filtered by a sandboxed
   * host (e.g. Salesforce Lightning Web Security) that collapses `composedPath()` to the
   * shadow host chain while still retargeting `event.target` correctly for listeners bound
   * within the grid's shadow tree - in both cases the retargeted `target` is the deepest
   * reliable reference to the source element.
   *
   * @param {ClipboardEvent | PasteEvent | KeyboardEvent} event The clipboard or `keydown` event to resolve.
   * @returns {unknown} The deepest known event source element.
   */ _resolveClipboardEventTarget = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the grid answers a clipboard action that comes from the given element. The grid's own
   * focus input only counts while it is the element the grid refocuses. Any other element has to be the
   * document body or sit inside the grid, because a field of the application keeps its own clipboard.
   *
   * @param {unknown} eventTarget The element the event originated from.
   * @returns {boolean}
   */ _isGridClipboardTarget = /*#__PURE__*/ new WeakSet(), /**
   * Stores the range the paste's synchronous selection produced.
   *
   * It reads the range back rather than storing what was passed to the selection: the selection can
   * grow it (over the merged cells it touches), and `#onAfterChange` must compare the live selection
   * against what actually landed, not against the request.
   */ _recordAppliedPasteRange = /*#__PURE__*/ new WeakSet(), /**
   * Copies the paste event's clipboard into a writable snapshot and runs the `beforePasteParse` hook
   * on it.
   *
   * The result is the plugin's own snapshot, never the hook's return value: `Hooks#run` threads a
   * callback's non-`undefined` return into the next callback's first argument, so only `false` is
   * read from it.
   *
   * @param {ClipboardEvent | PasteEvent} event The paste event.
   * @returns {PasteClipboardSnapshot | null | false} The snapshot, `null` when the event carries no
   * clipboard (the legacy `window.clipboardData` branch), or `false` when a callback canceled the paste.
   */ _runBeforePasteParse = /*#__PURE__*/ new WeakSet(), /**
   * Returns the flavor that `#readClipboardData()` parses: `text/html` when it holds a `<table>`,
   * `text/plain` otherwise.
   *
   * @param {PasteClipboardSnapshot} snapshot The snapshot of the event's clipboard.
   * @returns {string} The MIME type of the flavor that wins.
   */ _getParsedFlavor = /*#__PURE__*/ new WeakSet(), /**
   * Reads pasted data and source data from a paste event's clipboard.
   *
   * @param {PasteClipboardSnapshot | null} clipboardData The snapshot of the event's clipboard, as the
   * `beforePasteParse` callbacks left it. `null` when the event carries none, which sends the read to
   * the legacy `window.clipboardData` branch.
   * @returns {{ pastedData: unknown, pastedSourceData: unknown }} The pasted data and source data.
   */ _readClipboardData = /*#__PURE__*/ new WeakSet(), /**
   * Warns once that a clipboard payload could not be parsed, and why that is usually Trusted Types.
   *
   * Deliberately says nothing about which flavor landed. Both parse sites share this message and
   * one `warnOnce` key, and their consequences differ: a refused `text/html` payload falls back to
   * `text/plain`, while a refused source-data payload costs only object-key fidelity and leaves the
   * paste itself intact. Naming one outcome would print a false statement whenever the other site
   * warned first, and splitting the key would print two messages for a single paste.
   *
   * @param {unknown} error The error the parser threw.
   */ _warnClipboardParseRefused = /*#__PURE__*/ new WeakSet(), /**
   * Projects copied column headers into text, following the grid-level `textExtractor` option.
   *
   * Both the `text/plain` and the `text/html` flavours are affected. `_dataToHTML` escapes the
   * values it writes, so an unprojected header reaches a rich-text target as the visible characters
   * `<b>Total</b>` rather than as bold text - the same mismatch the option exists to remove.
   *
   * The source-data flavor is left alone. It carries the values behind the cells so that a copy
   * between grids restores them exactly, and a projection would corrupt that round trip.
   *
   * The rows are mapped rather than mutated, so the array handed to `beforeCopy` and `afterCopy`
   * still holds the values those hooks have always received.
   *
   * The header rows are identified by reference rather than by position, because `beforeCopy` runs
   * before this and may reshape the array. A listener that drops the header row would leave a
   * positional count pointing at what is now the first data row, and parsing a data value such as
   * `a<b` as HTML would destroy it. Matching on identity keeps the projection on the rows that are
   * still headers, whatever the listener did to the array around them.
   *
   * @param {Array[]} rangedData The copied data.
   * @param {Set} headerRows The row arrays that were column headers when the copy was assembled.
   * @returns {Array[]} The data with its header rows projected into text.
   */ _extractHeaderText = /*#__PURE__*/ new WeakSet(), /**
   * Records the rows of the copied data and a fingerprint of their cells, before `beforeCopy` or `beforeCut`
   * may edit them.
   *
   * @param {Array[]} rangedData The copied data.
   * @returns {{rows: Array[], cells: Array[]}} The row arrays, and the fingerprint of each row's cells.
   */ _snapshotRangedData = /*#__PURE__*/ new WeakSet(), /**
   * Makes the source-data flavor follow what `beforeCopy` or `beforeCut` left in the copied data.
   *
   * The hooks receive only the plain data, so an edit they make would otherwise never reach the source
   * data: a masked value would leak through it and a removed row would misalign the two flavors.
   * A row the hook kept as the same array is matched to its source row by identity, so removing or
   * reordering rows keeps the flavors aligned. In such a row a cell the hook did not change keeps its source
   * value, and a cell it changed, including an object or array it edited in place, or one it appended,
   * takes the hook's value. Any other row (a new array, or a row the hook added) is not matched to a source
   * row: matching by position would hand a row another row's source value after a reorder. It takes the
   * hook's values for every cell.
   *
   * @param {Array[]} rangedData The copied data, as the hook left it.
   * @param {object|null} snapshot The rows and cells recorded before the hook ran, or `null` when no hook listens.
   * @param {Array[]} rangedSourceData The source data built before the hook ran.
   * @returns {Array[]} The source data matching `rangedData`.
   */ _reconcileSourceData = /*#__PURE__*/ new WeakSet(), /**
   * Sets the clipboard data for the given event.
   *
   * @param {ClipboardEvent} event The Clipboard event.
   * @param {Array} rangedData Ranged data to set to the clipboard.
   * @param {Array} rangedSourceData Ranged source data to set to the clipboard.
   * @param {Set} [headerRows] The row arrays of `rangedData` that are column headers.
   */ _setClipboardData = /*#__PURE__*/ new WeakSet(), /**
   * Creates the copy and cut entries of the context menu.
   *
   * @returns {object[]}
   */ _createMenuEntries = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the shortcuts of the grid context run for the active context, which is the case when the
   * active context is the grid context itself or falls back to it, the way the empty data state overlay does.
   *
   * @returns {boolean}
   */ _isGridShortcutContextActive = /*#__PURE__*/ new WeakSet(), /**
   * Cancels the browser's copy, cut, or paste when the application removed the shortcut of that key from
   * the grid context. Only a key press the grid itself would handle counts, so an open editor, a field of
   * the application, and the contexts that do not fall back to the grid keep the native behavior, and so do
   * `copy()`, `cut()`, `paste()`, and the context menu, which never press a key.
   *
   * @param {KeyboardEvent} event The `keydown` event.
   */ _onBeforeKeyDown = /*#__PURE__*/ new WeakMap(), /**
   * Disables the viewport scroll after pasting the data.
   *
   * @param {number} fromRow Selection start row visual index.
   * @param {number} fromColumn Selection start column visual index.
   * @param {number} toRow Selection end row visual index.
   * @param {number} toColumn Selection end column visual index.
   * @param {object} preventScrolling Object with `value` property. If `true`, the viewport scroll will be prevented.
   */ _onAfterSelection = /*#__PURE__*/ new WeakMap(), /**
   * Re-selects a just-pasted range once its write has settled, correcting the selection `onPaste`
   * made synchronously against a row count that a deferred validator had not yet grown.
   *
   * `applyChanges()` (`core.ts`) creates the rows a paste needs, but only after
   * `validateChanges()` drains its validator queue - and every validated cell is deferred to a
   * microtask, even a synchronous one. So a validated column in the pasted range pushes row
   * creation past `onPaste()`'s own synchronous `selectCell()` call, which then clamps against a
   * stale `countRows()`. `afterChange` is the reliable "write settled" signal: it fires from
   * inside `applyChanges()`, once rows exist and only when `changes.length > 0`.
   *
   * The correction runs without scrolling or taking focus (`changeListener: false`), and only
   * while the live selection still equals the exact range the inline selection produced. So it
   * fixes the range whether or not the grid still has focus, yet never overrides a selection the
   * user, or an `afterPaste` handler, has changed since the paste.
   *
   * The `source` parameter is typed `string`, not the narrower `ChangeSource` union: `afterChange`
   * also carries a custom validator's `'...Validator'` source and any string an app passes to
   * `setDataAtCell`, so the union would make a `switch` here look exhaustive when it is not.
   *
   * @param {Array} changes An array of changes. Each row is a `[row, prop, oldValue, newValue]`
   *                         array.
   * @param {string} source The source of the change.
   */ _onAfterChange = /*#__PURE__*/ new WeakMap(), /**
   * Force focus on focusableElement after end of the selection.
   */ _onAfterSelectionEnd = /*#__PURE__*/ new WeakMap(), /**
   * `document.body` `mouseenter` callback used to work around a Safari's problem with copying/cutting from the
   * browser's menu.
   */ _onSafariMouseEnter = /*#__PURE__*/ new WeakMap(), /**
   * `document.body` `mouseleave` callback used to work around a Safari's problem with copying/cutting from the
   * browser's menu.
   */ _onSafariMouseLeave = /*#__PURE__*/ new WeakMap(), /**
   * `afterSelection` hook callback triggered only on Safari.
   */ _onSafariAfterSelection = /*#__PURE__*/ new WeakMap();
class CopyPaste extends _base.BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the setting keys that trigger a plugin update when changed via `updateSettings`.
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY,
            ...SETTING_KEYS
        ];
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
            pasteMode: 'overwrite',
            rowsLimit: Infinity,
            columnsLimit: Infinity,
            copyColumnHeaders: false,
            copyColumnGroupHeaders: false,
            copyColumnHeadersOnly: false
        };
    }
    /**
   * Checks if the [`CopyPaste`](#copypaste) plugin is enabled.
   *
   * This method gets called by Handsontable's [`beforeInit`](@/api/hooks.md#beforeinit) hook.
   * If it returns `true`, the [`enablePlugin()`](#enableplugin) method gets called.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the [`CopyPaste`](#copypaste) plugin for your Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        this.pasteMode = this.getSetting('pasteMode') ?? this.pasteMode;
        this.rowsLimit = isNaN(this.getSetting('rowsLimit')) ? this.rowsLimit : this.getSetting('rowsLimit');
        this.columnsLimit = isNaN(this.getSetting('columnsLimit')) ? this.columnsLimit : this.getSetting('columnsLimit');
        _class_private_field_set(this, _enableCopyColumnHeaders, this.getSetting('copyColumnHeaders'));
        _class_private_field_set(this, _enableCopyColumnGroupHeaders, this.getSetting('copyColumnGroupHeaders'));
        _class_private_field_set(this, _enableCopyColumnHeadersOnly, this.getSetting('copyColumnHeadersOnly'));
        this.uiContainer = this.getSetting('uiContainer') ?? this.uiContainer;
        (0, _menuEntries.registerMenuEntries)(this, ()=>_class_private_method_get(this, _createMenuEntries, createMenuEntries).call(this), {
            contextMenu: {}
        });
        this.addHook('afterSelection', _class_private_field_get(this, _onAfterSelection));
        this.addHook('afterSelectionEnd', _class_private_field_get(this, _onAfterSelectionEnd));
        this.addHook('afterChange', _class_private_field_get(this, _onAfterChange));
        this.addHook('beforeKeyDown', _class_private_field_get(this, _onBeforeKeyDown));
        // The same three listeners go on up to three targets, because a clipboard event reaches
        // the grid by a different route depending on where the grid is embedded. More than one
        // of them can see the same event, so `#processedClipboardEvents` keeps the handler
        // running once - the event manager hands every listener the same event object, which is
        // what makes identity a usable key here.
        const dedupe = (handler)=>(event)=>{
                if (_class_private_field_get(this, _processedClipboardEvents).has(event)) {
                    return;
                }
                _class_private_field_get(this, _processedClipboardEvents).add(event);
                handler(event);
            };
        const bindClipboardListeners = (target)=>{
            this.eventManager.addEventListener(target, 'copy', dedupe((e)=>this.onCopy(e)));
            this.eventManager.addEventListener(target, 'cut', dedupe((e)=>this.onCut(e)));
            this.eventManager.addEventListener(target, 'paste', dedupe((e)=>this.onPaste(e)));
        };
        // The document. It carries the events that target `document.body`, which sits outside the
        // grid where no listener below it would ever see them, and it is what keeps copy/cut/paste
        // working on Chrome 133 and lower (#dev-2277). Never drop it.
        bindClipboardListeners(this.hot.rootDocument);
        // The grid's own element. Sandboxed hosts (Salesforce Lightning Web Security) deliver
        // clipboard events only to listeners bound at or below the element the grid owns - neither
        // the document nor the shadow-root listeners below run there, which left copy, cut and
        // paste doing nothing inside a Lightning Web Component (#dev-2795). Everywhere else this
        // listener just sees an in-grid event before the others do, and they dedupe against it.
        bindClipboardListeners(this.hot.rootElement);
        const rootNode = this.hot.rootElement.getRootNode();
        // The grid's shadow root, when it has one. Sandboxed hosts retarget events observed at the
        // document level, which hides the grid internals from the document listeners; listeners
        // bound inside the grid's own shadow tree still receive the untouched event path.
        if ((0, _element.isShadowRoot)(rootNode)) {
            bindClipboardListeners(rootNode);
        }
        // Without this workaround Safari (tested on Safari@16.5.2) does allow copying/cutting from the browser menu.
        if ((0, _browser.isSafari)()) {
            this.eventManager.addEventListener(this.hot.rootDocument.body, 'mouseenter', _class_private_field_get(this, _onSafariMouseEnter));
            this.eventManager.addEventListener(this.hot.rootDocument.body, 'mouseleave', _class_private_field_get(this, _onSafariMouseLeave));
            this.addHook('afterSelection', _class_private_field_get(this, _onSafariAfterSelection));
        }
        super.enablePlugin();
    }
    /**
   * Updates the state of the [`CopyPaste`](#copypaste) plugin.
   *
   * Gets called when [`updateSettings()`](@/api/core.md#updatesettings)
   * is invoked with any of the following configuration options:
   *  - [`copyPaste`](@/api/options.md#copypaste)
   *  - [`fragmentSelection`](@/api/options.md#fragmentselection)
   */ updatePlugin() {
        this.disablePlugin();
        this.enablePlugin();
        super.updatePlugin();
    }
    /**
   * Disables the [`CopyPaste`](#copypaste) plugin for your Handsontable instance.
   */ disablePlugin() {
        super.disablePlugin();
        _class_private_field_set(this, _pastePlan, null);
        _class_private_field_set(this, _appliedPasteRange, null);
    }
    /**
   * Copies the contents of the selected cells (and/or their related column headers) to the system clipboard.
   *
   * Takes an optional parameter (`copyMode`) that defines the scope of copying:
   *
   * | `copyMode` value              | Description                                                     |
   * | ----------------------------- | --------------------------------------------------------------- |
   * | `'cells-only'` (default)      | Copy the selected cells                                         |
   * | `'with-column-headers'`       | - Copy the selected cells<br>- Copy the nearest column headers  |
   * | `'with-column-group-headers'` | - Copy the selected cells<br>- Copy all related columns headers |
   * | `'column-headers-only'`       | Copy the nearest column headers (without copying cells)         |
   *
   * @param {string} [copyMode='cells-only'] Copy mode.
   */ copy(copyMode = 'cells-only') {
        _class_private_field_set(this, _copyMode, copyMode);
        _class_private_field_set(this, _isTriggeredByCopy, true);
        _class_private_method_get(this, _ensureClipboardEventsGetTriggered, ensureClipboardEventsGetTriggered).call(this, 'copy');
    }
    /**
   * Copies the contents of the selected cells.
   */ copyCellsOnly() {
        this.copy('cells-only');
    }
    /**
   * Copies the contents of column headers that are nearest to the selected cells.
   */ copyColumnHeadersOnly() {
        this.copy('column-headers-only');
    }
    /**
   * Copies the contents of the selected cells and all their related column headers.
   */ copyWithAllColumnHeaders() {
        this.copy('with-column-group-headers');
    }
    /**
   * Copies the contents of the selected cells and their nearest column headers.
   */ copyWithColumnHeaders() {
        this.copy('with-column-headers');
    }
    /**
   * Cuts the contents of the selected cells to the system clipboard.
   */ cut() {
        _class_private_field_set(this, _isTriggeredByCut, true);
        _class_private_method_get(this, _ensureClipboardEventsGetTriggered, ensureClipboardEventsGetTriggered).call(this, 'cut');
    }
    /**
   * Converts the contents of multiple ranges (`ranges`) into a single string.
   *
   * @param {Array<{startRow: number, startCol: number, endRow: number, endCol: number}>} ranges Array of objects with properties `startRow`, `endRow`, `startCol` and `endCol`.
   * @returns {string} A string that will be copied to the clipboard.
   */ getRangedCopyableData(ranges) {
        return (0, _SheetClip.stringify)(this.getRangedData(ranges));
    }
    /**
   * Converts the contents of multiple ranges (`ranges`) into an array of arrays.
   *
   * @param {Array<{startRow: number, startCol: number, endRow: number, endCol: number}>} ranges Array of objects with properties `startRow`, `startCol`, `endRow` and `endCol`.
   * @param {boolean} [useSourceData=false] Whether to use the source data instead of the data. This will stringify objects as JSON.
   * @returns {Array[]} An array of arrays that will be copied to the clipboard.
   */ getRangedData(ranges, useSourceData = false) {
        const data = [];
        const { rows, columns } = (0, _copyableRanges.normalizeRanges)(ranges);
        // concatenate all rows and columns data defined in ranges into one copyable string
        (0, _array.arrayEach)(rows, (row)=>{
            const rowSet = [];
            (0, _array.arrayEach)(columns, (column)=>{
                if (row < 0) {
                    // `row` as the second argument acts here as the `headerLevel` argument
                    rowSet.push(this.hot.getColHeader(column, row));
                } else {
                    // The raw value, not `getCopyableData()`'s string: the copy and cut hooks hand consumers
                    // the values as they are stored, and `SheetClip.stringify()` reads an object through
                    // `valueOf()`, which `getCopyableData()` does not.
                    let copyableCellData = useSourceData ? this.hot.getCopyableSourceData(row, column) : this.hot._getCopyableData(row, column);
                    if (useSourceData && ((0, _object.isObject)(copyableCellData) || Array.isArray(copyableCellData))) {
                        copyableCellData = JSON.stringify(copyableCellData);
                    }
                    rowSet.push(copyableCellData);
                }
            });
            data.push(rowSet);
        });
        return data;
    }
    /**
   * Simulates the paste action.
   *
   * For security reasons, modern browsers don't allow reading from the system clipboard.
   *
   * @param {string} pastableText The value to paste, as a raw string.
   * @param {string} [pastableHtml=''] The value to paste, as HTML.
   */ paste(pastableText = '', pastableHtml = pastableText) {
        if (!pastableText && !pastableHtml) {
            return;
        }
        const pasteData = new _pasteEvent.default();
        if (pastableText) {
            pasteData.clipboardData.setData('text/plain', pastableText);
        }
        if (pastableHtml) {
            pasteData.clipboardData.setData('text/html', pastableHtml);
        }
        this.onPaste(pasteData);
    }
    /**
   * Prepares copyable text from the cells selection in the invisible textarea.
   */ setCopyableText() {
        const selectionRange = this.hot.getSelectedRangeActive();
        if (!selectionRange) {
            return;
        }
        if (selectionRange.isSingleHeader()) {
            this.copyableRanges = [];
            return;
        }
        _class_private_field_get(this, _copyableRangesFactory).setSelectedRange(selectionRange);
        const groupedRanges = new Map([
            [
                'headers',
                null
            ],
            [
                'cells',
                null
            ]
        ]);
        if (_class_private_field_get(this, _copyMode) === 'column-headers-only') {
            groupedRanges.set('headers', _class_private_field_get(this, _copyableRangesFactory).getMostBottomColumnHeadersRange());
        } else {
            if (_class_private_field_get(this, _copyMode) === 'with-column-headers') {
                groupedRanges.set('headers', _class_private_field_get(this, _copyableRangesFactory).getMostBottomColumnHeadersRange());
            } else if (_class_private_field_get(this, _copyMode) === 'with-column-group-headers') {
                groupedRanges.set('headers', _class_private_field_get(this, _copyableRangesFactory).getAllColumnHeadersRange());
            }
            groupedRanges.set('cells', _class_private_field_get(this, _copyableRangesFactory).getCellsRange());
        }
        this.copyableRanges = Array.from(groupedRanges.values()).filter((range)=>range !== null).map(({ startRow, startCol, endRow, endCol })=>({
                startRow,
                startCol,
                endRow,
                endCol
            }));
        this.copyableRanges = this.hot.runHooks('modifyCopyableRange', this.copyableRanges);
        // A `modifyCopyableRange` listener can destroy the grid, which clears `this.hot`.
        if (!this.hot) {
            return;
        }
        const cellsRange = groupedRanges.get('cells');
        if (cellsRange !== null && cellsRange !== undefined && cellsRange.isRangeTrimmed) {
            const { startRow, startCol, endRow, endCol } = cellsRange;
            this.hot.runHooks('afterCopyLimit', endRow - startRow + 1, endCol - startCol + 1, this.rowsLimit, this.columnsLimit);
        }
    }
    /**
   * Verifies if editor exists and is open.
   *
   * @private
   * @returns {boolean}
   */ isEditorOpened() {
        return this.hot.getActiveEditor()?.isOpened();
    }
    /**
   * Prepares new values to populate them into datasource.
   *
   * @private
   * @param {object} pasteData An object with the data to populate.
   * @param {object} pasteData.plainData The plain data to populate.
   * @param {object} pasteData.sourceData The source data to populate.
   * @param {object} pasteData.originalPlainData The original plain data before user modifications in beforePaste.
   * @returns {number[]} Range coordinates after populate data.
   */ populateValues({ plainData, originalPlainData, sourceData }) {
        if (!plainData.length) {
            return [
                null,
                null,
                null,
                null
            ];
        }
        const selection = this.hot.getSelectedRangeActive();
        const populatedRowsLength = plainData.length;
        // A ragged clipboard (rows of unequal length) must not be narrowed to the first row's width -
        // cells past that width would never be written. The widest row wins, as in spreadsheet apps.
        const populatedColumnsLength = plainData.reduce((maxLength, row)=>Math.max(maxLength, row.length), 0);
        const newRows = [];
        if (!selection) {
            return [
                null,
                null,
                null,
                null
            ];
        }
        const { row: startRow, col: startColumn } = selection.getTopStartCorner();
        const { row: endRowFromSelection, col: endColumnFromSelection } = selection.getBottomEndCorner();
        if (startRow === null || startColumn === null || endRowFromSelection === null || endColumnFromSelection === null) {
            return [
                null,
                null,
                null,
                null
            ];
        }
        let visualRowForPopulatedData = startRow;
        let visualColumnForPopulatedData = startColumn;
        let lastVisualRow = startRow;
        let lastVisualColumn = startColumn;
        // We try to populate just all copied data or repeat copied data within a selection. Please keep in mind that we
        // don't know whether populated data is bigger than selection on start as there are some cells for which values
        // should be not inserted (it's known right after getting cell meta).
        while(newRows.length < populatedRowsLength || visualRowForPopulatedData <= endRowFromSelection){
            const { skipRowOnPaste, visualRow } = this.hot.getCellMeta(visualRowForPopulatedData, startColumn);
            visualRowForPopulatedData = visualRow + 1;
            if (skipRowOnPaste === true) {
                continue;
            }
            lastVisualRow = visualRow;
            visualColumnForPopulatedData = startColumn;
            const newRow = [];
            const insertedRow = newRows.length % populatedRowsLength;
            while(newRow.length < populatedColumnsLength || visualColumnForPopulatedData <= endColumnFromSelection){
                const { skipColumnOnPaste, visualCol, parsePastedValue } = this.hot.getCellMeta(visualRow, visualColumnForPopulatedData);
                const sourceDataAtTarget = this.hot.getSourceDataAtCell(visualRow, visualColumnForPopulatedData);
                const insertedColumn = newRow.length % populatedColumnsLength;
                visualColumnForPopulatedData = visualCol + 1;
                if (skipColumnOnPaste === true) {
                    continue;
                }
                lastVisualColumn = visualCol;
                const sourceCellValue = sourceData?.[insertedRow]?.[insertedColumn];
                const originalCellValue = originalPlainData?.[insertedRow]?.[insertedColumn];
                let cellValue = plainData[insertedRow][insertedColumn];
                if (parsePastedValue && sourceData && (0, _string.isJSON)(sourceCellValue) && cellValue === originalCellValue) {
                    const parsedCellValue = JSON.parse(sourceCellValue);
                    cellValue = parsedCellValue;
                }
                // A row shorter than the widest one has no value here. Write the empty-cell value rather
                // than `undefined`, which would delete the property outright in an object data source.
                newRow.push(cellValue === undefined ? null : cellValue);
            }
            newRows.push(newRow);
        }
        _class_private_field_set(this, _pastePlan, [
            startRow,
            startColumn,
            lastVisualRow,
            lastVisualColumn
        ]);
        _class_private_field_set(this, _appliedPasteRange, null);
        _class_private_field_set(this, _preventViewportScrollOnPaste, true);
        this.hot.populateFromArray(startRow, startColumn, newRows, undefined, undefined, 'CopyPaste.paste', this.pasteMode);
        return [
            startRow,
            startColumn,
            lastVisualRow,
            lastVisualColumn
        ];
    }
    /**
   * `copy` event callback on textarea element.
   *
   * @param {Event} event ClipboardEvent.
   * @private
   */ onCopy(event) {
        const eventTarget = _class_private_method_get(this, _resolveClipboardEventTarget, resolveClipboardEventTarget).call(this, event);
        if (!this.hot.isListening() && !_class_private_field_get(this, _isTriggeredByCopy) || this.isEditorOpened() || !_class_private_method_get(this, _isGridClipboardTarget, isGridClipboardTarget).call(this, eventTarget)) {
            return;
        }
        event.preventDefault();
        this.setCopyableText();
        _class_private_field_set(this, _isTriggeredByCopy, false);
        // A `modifyCopyableRange` or `afterCopyLimit` listener can destroy the grid, which clears `this.hot`.
        if (!this.hot) {
            return;
        }
        const rangedData = this.getRangedData(this.copyableRanges);
        const rangedSourceData = this.getRangedData(this.copyableRanges, true);
        const copiedHeadersCount = _class_private_method_get(this, _countCopiedHeaders, countCopiedHeaders).call(this, this.copyableRanges);
        // Captured before `beforeCopy`, which may reshape the array. Identity is what survives that.
        const headerRows = new Set(rangedData.slice(0, copiedHeadersCount.columnHeadersCount));
        const dataSnapshot = this.hot.hasHook('beforeCopy') ? _class_private_method_get(this, _snapshotRangedData, snapshotRangedData).call(this, rangedData) : null;
        const allowCopying = !!this.hot.runHooks('beforeCopy', rangedData, this.copyableRanges, copiedHeadersCount);
        // So can a `beforeCopy` listener.
        if (!this.hot) {
            return;
        }
        if (allowCopying) {
            _class_private_method_get(this, _setClipboardData, setClipboardData).call(this, event, rangedData, _class_private_method_get(this, _reconcileSourceData, reconcileSourceData).call(this, rangedData, dataSnapshot, rangedSourceData), headerRows);
            this.hot.runHooks('afterCopy', rangedData, this.copyableRanges, copiedHeadersCount);
        }
        _class_private_field_set(this, _copyMode, 'cells-only');
    }
    /**
   * `cut` event callback on textarea element.
   *
   * @param {Event} event ClipboardEvent.
   * @private
   */ onCut(event) {
        const eventTarget = _class_private_method_get(this, _resolveClipboardEventTarget, resolveClipboardEventTarget).call(this, event);
        if (!this.hot.isListening() && !_class_private_field_get(this, _isTriggeredByCut) || this.isEditorOpened() || !_class_private_method_get(this, _isGridClipboardTarget, isGridClipboardTarget).call(this, eventTarget)) {
            return;
        }
        event.preventDefault();
        this.setCopyableText();
        _class_private_field_set(this, _isTriggeredByCut, false);
        // A `modifyCopyableRange` or `afterCopyLimit` listener can destroy the grid, which clears `this.hot`.
        if (!this.hot) {
            return;
        }
        const rangedData = this.getRangedData(this.copyableRanges);
        const rangedSourceData = this.getRangedData(this.copyableRanges, true);
        const dataSnapshot = this.hot.hasHook('beforeCut') ? _class_private_method_get(this, _snapshotRangedData, snapshotRangedData).call(this, rangedData) : null;
        const allowCuttingOut = !!this.hot.runHooks('beforeCut', rangedData, this.copyableRanges);
        // A `beforeCut` listener can destroy the grid, which clears `this.hot`.
        if (!this.hot) {
            return;
        }
        if (allowCuttingOut) {
            _class_private_method_get(this, _setClipboardData, setClipboardData).call(this, event, rangedData, _class_private_method_get(this, _reconcileSourceData, reconcileSourceData).call(this, rangedData, dataSnapshot, rangedSourceData));
            this.hot.emptySelectedCells('CopyPaste.cut');
            // So can the listeners of the writes `emptySelectedCells()` makes.
            if (!this.hot) {
                return;
            }
            this.hot.runHooks('afterCut', rangedData, this.copyableRanges);
        }
    }
    /**
   * `paste` event callback on textarea element.
   *
   * @param {Event} event ClipboardEvent or pseudo ClipboardEvent, if paste was called manually.
   * @private
   */ onPaste(event) {
        const eventTarget = _class_private_method_get(this, _resolveClipboardEventTarget, resolveClipboardEventTarget).call(this, event);
        if (!this.hot.isListening() || this.isEditorOpened() || !this.hot.getSelected() || !_class_private_method_get(this, _isGridClipboardTarget, isGridClipboardTarget).call(this, eventTarget)) {
            return;
        }
        // Start every real paste from a clean slot. A paste that writes nothing - `beforePaste` returning
        // false, or a `dropdown` under `allowInvalid: false` rejecting every value so `applyChanges` skips
        // `afterChange` at `changes.length === 0` - never reaches `#onAfterChange` to clear the plan, so
        // clearing here stops a stale plan from an earlier paste driving a later correction. This sits
        // BELOW the early-return guard on purpose: a paste event that bails (grid not listening, an editor
        // open, no selection, a foreign event target) must not wipe a still-pending async paste's plan.
        // That keeps the single-slot limitation at "two real pastes interleave" (see AGENTS.md).
        _class_private_field_set(this, _pastePlan, null);
        _class_private_field_set(this, _appliedPasteRange, null);
        event.preventDefault?.();
        const clipboardSnapshot = _class_private_method_get(this, _runBeforePasteParse, runBeforePasteParse).call(this, event);
        // A `beforePasteParse` listener can destroy the grid, which clears `this.hot`.
        if (clipboardSnapshot === false || !this.hot) {
            return;
        }
        const clipboardResult = _class_private_method_get(this, _readClipboardData, readClipboardData).call(this, clipboardSnapshot);
        const { pastedSourceData } = clipboardResult;
        let { pastedData } = clipboardResult;
        if (typeof pastedData === 'string') {
            pastedData = (0, _SheetClip.parse)(pastedData);
        }
        if (pastedData === undefined || Array.isArray(pastedData) && pastedData.length === 0) {
            return;
        }
        padRowsToWidest(pastedData);
        // Store a copy of the original pasted data before user can modify it in beforePaste hook.
        // This is needed to detect if user modified values and respect their modifications over source data.
        const originalPastedData = (0, _object.deepClone)(pastedData);
        // The same goes for a `beforePaste` listener, and for the listeners of the writes below.
        if (this.hot.runHooks('beforePaste', pastedData, this.copyableRanges) === false || !this.hot) {
            return;
        }
        const [startRow, startColumn, endRow, endColumn] = this.populateValues({
            plainData: pastedData,
            sourceData: pastedSourceData,
            originalPlainData: originalPastedData
        });
        if (!this.hot) {
            return;
        }
        if (startRow !== null && startColumn !== null && endRow !== null && endColumn !== null) {
            _class_private_method_get(this, _selectPastedRange, selectPastedRange).call(this, startRow, startColumn, endRow, endColumn);
            _class_private_method_get(this, _recordAppliedPasteRange, recordAppliedPasteRange).call(this);
        }
        this.hot.runHooks('afterPaste', pastedData, this.copyableRanges);
    }
    /**
   * Destroys the `CopyPaste` plugin instance.
   */ destroy() {
        _class_private_field_set(this, _pastePlan, null);
        _class_private_field_set(this, _appliedPasteRange, null);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _ensureClipboardEventsGetTriggered), _class_private_method_init(this, _countCopiedHeaders), _class_private_method_init(this, _selectPastedRange), _class_private_method_init(this, _isTypingIntoFormControl), _class_private_method_init(this, _addContentEditableToHighlightedCell), _class_private_method_init(this, _removeContentEditableFromHighlightedCell), _class_private_method_init(this, _resolveClipboardEventTarget), _class_private_method_init(this, _isGridClipboardTarget), _class_private_method_init(this, _recordAppliedPasteRange), _class_private_method_init(this, _runBeforePasteParse), _class_private_method_init(this, _getParsedFlavor), _class_private_method_init(this, _readClipboardData), _class_private_method_init(this, _warnClipboardParseRefused), _class_private_method_init(this, _extractHeaderText), _class_private_method_init(this, _snapshotRangedData), _class_private_method_init(this, _reconcileSourceData), _class_private_method_init(this, _setClipboardData), _class_private_method_init(this, _createMenuEntries), _class_private_method_init(this, _isGridShortcutContextActive), _class_private_field_init(this, _enableCopyColumnHeaders, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _enableCopyColumnGroupHeaders, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _enableCopyColumnHeadersOnly, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _copyMode, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _processedClipboardEvents, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isTriggeredByCopy, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isTriggeredByCut, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _copyableRangesFactory, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _preventViewportScrollOnPaste, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pastePlan, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _appliedPasteRange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeKeyDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSelection, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSelectionEnd, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onSafariMouseEnter, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onSafariMouseLeave, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onSafariAfterSelection, {
            writable: true,
            value: void 0
        }), /**
   * The maximum number of columns than can be copied to the clipboard.
   *
   * @type {number}
   * @default Infinity
   */ this.columnsLimit = Infinity, /**
   * The maximum number of rows than can be copied to the clipboard.
   *
   * @type {number}
   * @default Infinity
   */ this.rowsLimit = Infinity, /**
   * When pasting:
   * - `'overwrite'` - overwrite the currently-selected cells
   * - `'shift_down'` - move currently-selected cells down
   * - `'shift_right'` - move currently-selected cells to the right
   *
   * @type {string}
   * @default 'overwrite'
   */ this.pasteMode = 'overwrite', /**
   * The UI container for the secondary focusable element.
   *
   * @type {HTMLElement}
   */ this.uiContainer = this.hot.rootDocument.body, _class_private_field_set(this, _enableCopyColumnHeaders, false), _class_private_field_set(this, _enableCopyColumnGroupHeaders, false), _class_private_field_set(this, _enableCopyColumnHeadersOnly, false), _class_private_field_set(this, _copyMode, 'cells-only'), _class_private_field_set(this, _processedClipboardEvents, new WeakSet()), _class_private_field_set(this, _isTriggeredByCopy, false), _class_private_field_set(this, _isTriggeredByCut, false), _class_private_field_set(this, _copyableRangesFactory, new _copyableRanges.CopyableRangesFactory({
            countRows: ()=>this.hot.countRows(),
            countColumns: ()=>this.hot.countCols(),
            rowsLimit: ()=>this.rowsLimit,
            columnsLimit: ()=>this.columnsLimit,
            countColumnHeaders: ()=>this.hot.view.getColumnHeadersCount()
        })), _class_private_field_set(this, _preventViewportScrollOnPaste, false), _class_private_field_set(this, _pastePlan, null), _class_private_field_set(this, _appliedPasteRange, null), /**
   * Ranges of the cells coordinates, which should be used to copy/cut/paste actions.
   *
   * @private
   * @type {Array<{startRow: number, startCol: number, endRow: number, endCol: number}>}
   */ this.copyableRanges = [], _class_private_field_set(this, _onBeforeKeyDown, (event)=>{
            if (!event.ctrlKey && !event.metaKey || this.isEditorOpened() || !_class_private_method_get(this, _isGridClipboardTarget, isGridClipboardTarget).call(this, _class_private_method_get(this, _resolveClipboardEventTarget, resolveClipboardEventTarget).call(this, event)) || !_class_private_method_get(this, _isGridShortcutContextActive, isGridShortcutContextActive).call(this)) {
                return;
            }
            const isClipboardKey = (0, _utils.getEventKeyCombinations)(event, _browser.isMacOS).some((keys)=>CLIPBOARD_KEYS.has((0, _utils.normalizeKeys)(keys)));
            if (isClipboardKey && !this.hot.getShortcutManager().hasEventShortcut(_constants.GRID_SCOPE, event)) {
                event.preventDefault();
            }
        }), _class_private_field_set(this, _onAfterSelection, (fromRow, fromColumn, toRow, toColumn, preventScrolling)=>{
            if (_class_private_field_get(this, _preventViewportScrollOnPaste)) {
                preventScrolling.value = true;
            }
            _class_private_field_set(this, _preventViewportScrollOnPaste, false);
        }), _class_private_field_set(this, _onAfterChange, (changes, source)=>{
            if (source !== 'CopyPaste.paste' || _class_private_field_get(this, _pastePlan) === null) {
                return;
            }
            const [startRow, startColumn, endRow, endColumn] = _class_private_field_get(this, _pastePlan);
            const appliedRange = _class_private_field_get(this, _appliedPasteRange);
            _class_private_field_set(this, _pastePlan, null);
            _class_private_field_set(this, _appliedPasteRange, null);
            // Synchronous paste: this fired inside `populateFromArray()`, before `onPaste()`'s inline
            // selection, so no applied range was recorded yet. The inline selection runs next against an
            // already-grown row count and is correct on its own.
            if (appliedRange === null) {
                return;
            }
            // Correct only while the live selection is still the exact (stale) range the inline selection
            // produced. If the user, or a synchronous `afterPaste` handler, changed it since, leave it.
            const activeRange = this.hot.getSelectedRangeActive();
            if (!activeRange) {
                return;
            }
            const topStart = activeRange.getTopStartCorner();
            const bottomEnd = activeRange.getBottomEndCorner();
            if (topStart.row !== appliedRange[0] || topStart.col !== appliedRange[1] || bottomEnd.row !== appliedRange[2] || bottomEnd.col !== appliedRange[3]) {
                return;
            }
            // Re-select against the settled count, but only if that actually changes the range. Skip the
            // scroll and the focus grab so a paste whose validator settled after the user moved on is fixed
            // in place, not yanked back.
            const clampedEndRow = Math.min(this.hot.countRows() - 1, endRow);
            const clampedEndColumn = Math.min(this.hot.countCols() - 1, endColumn);
            if (startRow !== appliedRange[0] || startColumn !== appliedRange[1] || clampedEndRow !== appliedRange[2] || clampedEndColumn !== appliedRange[3]) {
                _class_private_method_get(this, _selectPastedRange, selectPastedRange).call(this, startRow, startColumn, endRow, endColumn, false, false);
            }
        }), _class_private_field_set(this, _onAfterSelectionEnd, ()=>{
            if (this.isEditorOpened()) {
                return;
            }
            if (this.hot.getSettings().fragmentSelection) {
                return;
            }
            this.setCopyableText();
        }), _class_private_field_set(this, _onSafariMouseEnter, ()=>{
            _class_private_method_get(this, _removeContentEditableFromHighlightedCell, removeContentEditableFromHighlightedCell).call(this);
        }), _class_private_field_set(this, _onSafariMouseLeave, ()=>{
            _class_private_method_get(this, _addContentEditableToHighlightedCell, addContentEditableToHighlightedCell).call(this);
        }), _class_private_field_set(this, _onSafariAfterSelection, ()=>{
            _class_private_method_get(this, _removeContentEditableFromHighlightedCell, removeContentEditableFromHighlightedCell).call(this);
        });
    }
}
function ensureClipboardEventsGetTriggered(eventName) {
    // Without this workaround Safari (tested on Safari@16.5.2) does not trigger the 'copy' event.
    if ((0, _browser.isSafari)()) {
        const activeSelectedRange = this.hot.getSelectedRangeActive();
        if (activeSelectedRange) {
            const { row: highlightRow, col: highlightColumn } = activeSelectedRange.highlight;
            if (highlightRow !== null && highlightColumn !== null) {
                const currentlySelectedCell = this.hot.getCell(highlightRow, highlightColumn, true);
                if (currentlySelectedCell) {
                    (0, _element.runWithSelectedContendEditableElement)(currentlySelectedCell, ()=>{
                        this.hot.rootDocument.execCommand(eventName);
                    });
                }
            }
        }
    } else {
        this.hot.rootDocument.execCommand(eventName);
    }
}
function countCopiedHeaders(ranges) {
    const { rows } = (0, _copyableRanges.normalizeRanges)(ranges);
    let columnHeadersCount = 0;
    for(let row = 0; row < rows.length; row++){
        if (rows[row] >= 0) {
            break;
        }
        columnHeadersCount += 1;
    }
    return {
        columnHeadersCount
    };
}
function selectPastedRange(startRow, startColumn, endRow, endColumn, scrollToCell = true, changeListener = true) {
    this.hot.selectCell(startRow, startColumn, Math.min(this.hot.countRows() - 1, endRow), Math.min(this.hot.countCols() - 1, endColumn), scrollToCell, changeListener);
}
function isTypingIntoFormControl() {
    const { HTMLTextAreaElement, HTMLInputElement, HTMLSelectElement } = this.hot.rootWindow;
    const activeElement = (0, _element.getDeepActiveElement)(this.hot.rootDocument);
    const isEntryControl = activeElement instanceof HTMLTextAreaElement || activeElement instanceof HTMLSelectElement || activeElement instanceof HTMLInputElement && !NON_TEXT_INPUT_TYPES.has(activeElement.type);
    return isEntryControl && activeElement.closest('.ht_editor_hidden') === null;
}
function addContentEditableToHighlightedCell() {
    if (this.hot.isListening() && !_class_private_method_get(this, _isTypingIntoFormControl, isTypingIntoFormControl).call(this)) {
        const activeSelectedRange = this.hot.getSelectedRangeActive();
        if (activeSelectedRange) {
            const { row: highlightRow, col: highlightColumn } = activeSelectedRange.highlight;
            if (highlightRow === null || highlightColumn === null) {
                return;
            }
            const currentlySelectedCell = this.hot.getCell(highlightRow, highlightColumn, true);
            if (currentlySelectedCell) {
                (0, _element.makeElementContentEditableAndSelectItsContent)(currentlySelectedCell);
            }
        }
    }
}
function removeContentEditableFromHighlightedCell() {
    // If the instance is not listening, the workaround is not needed.
    if (this.hot.isListening()) {
        const activeSelectedRange = this.hot.getSelectedRangeActive();
        if (activeSelectedRange) {
            const { row: highlightRow, col: highlightColumn } = activeSelectedRange.highlight;
            if (highlightRow === null || highlightColumn === null) {
                return;
            }
            const currentlySelectedCell = this.hot.getCell(highlightRow, highlightColumn, true);
            if (currentlySelectedCell?.hasAttribute('contenteditable')) {
                (0, _element.removeContentEditableFromElementAndDeselect)(currentlySelectedCell);
            }
        }
    }
}
function resolveClipboardEventTarget(event) {
    const eventPath = event.composedPath();
    if (eventPath.some((entry)=>(0, _element.isShadowRoot)(entry))) {
        return eventPath[0];
    }
    const target = 'target' in event ? event.target : null;
    return target ?? eventPath[0];
}
function isGridClipboardTarget(eventTarget) {
    if (!(0, _element.isHTMLElement)(eventTarget)) {
        return true;
    }
    if ('hotInput' in eventTarget.dataset) {
        return eventTarget === this.hot.getFocusManager().getRefocusElement();
    }
    return eventTarget === this.hot.rootDocument.body || (0, _element.isInternalElement)(eventTarget, this.hot.rootElement);
}
function recordAppliedPasteRange() {
    const appliedRange = this.hot.getSelectedRangeActive();
    if (!appliedRange) {
        return;
    }
    const { row: appliedStartRow, col: appliedStartColumn } = appliedRange.getTopStartCorner();
    const { row: appliedEndRow, col: appliedEndColumn } = appliedRange.getBottomEndCorner();
    if (appliedStartRow !== null && appliedStartColumn !== null && appliedEndRow !== null && appliedEndColumn !== null) {
        _class_private_field_set(this, _appliedPasteRange, [
            appliedStartRow,
            appliedStartColumn,
            appliedEndRow,
            appliedEndColumn
        ]);
    }
}
function runBeforePasteParse(event) {
    if (!event || typeof event.clipboardData === 'undefined') {
        return null;
    }
    const hasCallbacks = this.hot.hasHook('beforePasteParse');
    const snapshot = new _pasteClipboardData.PasteClipboardSnapshot(event.clipboardData, hasCallbacks);
    if (!hasCallbacks) {
        return snapshot;
    }
    const nativeEvent = event instanceof _pasteEvent.default ? null : event;
    const flavorBefore = _class_private_method_get(this, _getParsedFlavor, getParsedFlavor).call(this, snapshot);
    if (this.hot.runHooks('beforePasteParse', snapshot, nativeEvent) === false) {
        return false;
    }
    // The private flavor restores the values a callback just cleaned, because `populateValues()`
    // prefers it for a cell whose value is unchanged. So it goes unless the callback edited it, but
    // only when the flavor the plugin parses changed: an edit of `text/plain` under a `<table>` in
    // `text/html` is ignored, and dropping the private flavor for it would only cost the stored
    // objects. The flavor is read before and after, because a callback can remove the table.
    if (!snapshot.isChanged(_pasteClipboardData.SOURCE_DATA_HTML_MIME_TYPE) && (snapshot.isChanged(flavorBefore) || snapshot.isChanged(_class_private_method_get(this, _getParsedFlavor, getParsedFlavor).call(this, snapshot)))) {
        snapshot.clearData(_pasteClipboardData.SOURCE_DATA_HTML_MIME_TYPE);
    }
    return snapshot;
}
function getParsedFlavor(snapshot) {
    return /(<table)|(<TABLE)/.test(snapshot.getData('text/html')) ? 'text/html' : 'text/plain';
}
function readClipboardData(clipboardData) {
    let pastedData;
    let pastedSourceData;
    if (clipboardData) {
        // `SOURCE_DATA_HTML_MIME_TYPE` is written by Handsontable's own copy handler, but the
        // clipboard is not a trusted channel: any page can set the same type from its own `copy`
        // handler, so it is sanitized like the `text/html` branch below.
        //
        // It gets its own context. The sink it feeds is inert (`htmlToGridSettings()` parses through
        // `DOMParser`), so a sanitizer may pass this payload through without reopening an injection
        // hole, and passing it through is what keeps object-based source data surviving a strict
        // sanitizer. Sharing one context would force that choice on everyone and would also run the
        // sanitizer twice over the same cells on an internal paste, since both clipboard types carry
        // a full table.
        //
        // Normalizing runs INSIDE the parse, on the sanitizer's output, and only when that output is
        // a string - which is what `options.normalize` below selects. Two constraints meet here.
        // `replaceTdCellsWithTextContent()` is a string rewrite, so a `TrustedHTML` cannot pass
        // through it without collapsing back to a plain string the parser then rejects; and running
        // it before the sanitizer instead would hand cell values to the grid exactly as the sanitizer
        // left them, so a lenient sanitizer's markup would reach the `html` cell type. Normalizing
        // after keeps that flattening for every sanitizer that returns a string, and skips it only
        // for the `TrustedHTML` case where it is impossible.
        //
        // It cannot run on both sides: `replaceTdCellsWithTextContent()` is not idempotent (a cell
        // built from `<p>a</p><p>&nbsp;</p>` keeps a trailing newline after one pass and loses it
        // after two), so a second pass would silently rewrite cell values.
        const sourceDataHTML = (0, _sanitizer.sanitizeHTML)(this.hot, clipboardData.resolve(_pasteClipboardData.SOURCE_DATA_HTML_MIME_TYPE) ?? '', 'CopyPaste.paste.sourceData');
        if (sourceDataHTML) {
            // Every HTML parse entry point is a Trusted Types sink, so `parseFromString` throws under
            // `require-trusted-types-for 'script'` unless the value came from a policy - which it did
            // not when no `sanitizer` is configured, or when one is configured and returns a plain
            // string. Losing the source-data flavor costs object-key fidelity on an internal paste;
            // letting the throw escape would kill the paste outright.
            try {
                const parsedSourceConfig = (0, _parseTable.htmlToGridSettings)(sourceDataHTML, this.hot.rootDocument, {
                    normalize: typeof sourceDataHTML === 'string'
                });
                pastedSourceData = parsedSourceConfig?.data;
            } catch (error) {
                _class_private_method_get(this, _warnClipboardParseRefused, warnClipboardParseRefused).call(this, error);
            }
        }
        const textHTML = (0, _sanitizer.sanitizeHTML)(this.hot, clipboardData.resolve('text/html') ?? '', 'CopyPaste.paste');
        // `String()` builds a throwaway copy for the test only. `textHTML` itself is passed on as it
        // was returned, so a `TrustedHTML` keeps its trust.
        if (textHTML && /(<table)|(<TABLE)/g.test(String(textHTML))) {
            // Same sink as the source-data parse above. Falling back to `text/plain` is what the
            // no-table branch below already does, so a page enforcing Trusted Types with no policy of
            // its own still pastes - it pastes the plain-text flavor, losing only the cell types and
            // styling the HTML flavor carried.
            try {
                const parsedConfig = (0, _parseTable.htmlToGridSettings)(textHTML, this.hot.rootDocument, {
                    normalize: typeof textHTML === 'string'
                });
                pastedData = parsedConfig?.data;
            } catch (error) {
                _class_private_method_get(this, _warnClipboardParseRefused, warnClipboardParseRefused).call(this, error);
                const plainText = readPlainText(clipboardData);
                // Only when there is something to fall back TO. An empty `text/plain` flavor parses
                // into `[['']]`, which the guard in `onPaste` does not stop, so assigning it would blank
                // the target cell - a worse outcome than the no-op that `undefined` produces, and this
                // payload was valid markup the parser simply would not accept.
                if (plainText) {
                    pastedData = plainText;
                }
            }
        } else {
            pastedData = readPlainText(clipboardData);
        }
    } else if (typeof ClipboardEvent === 'undefined' && typeof this.hot.rootWindow.clipboardData !== 'undefined') {
        pastedData = this.hot.rootWindow.clipboardData.getData('Text');
    }
    return {
        pastedData,
        pastedSourceData
    };
}
function warnClipboardParseRefused(error) {
    (0, _console.warnOnce)(this.hot.rootElement, CLIPBOARD_PARSE_WARN_KEY, 'Handsontable could not parse an HTML flavour of the clipboard, and pasted what it could ' + 'read instead, so some formatting or source-data fidelity was lost. Under a Content ' + 'Security Policy that enforces Trusted Types (`require-trusted-types-for \'script\'`), the ' + 'parser only accepts a `TrustedHTML`, so the `sanitizer` option has to return the output of ' + 'your own policy. See https://handsontable.com/docs/javascript-data-grid/security/', error);
}
function extractHeaderText(rangedData, headerRows) {
    if (headerRows.size === 0 || (0, _textExtractor.getTextExtractor)(this.hot) === false) {
        return rangedData;
    }
    return rangedData.map((row)=>headerRows.has(row) ? row.map((value)=>(0, _textExtractor.extractText)(this.hot, value, 'CopyPaste.columnHeader')) : row);
}
function snapshotRangedData(rangedData) {
    return {
        rows: rangedData.slice(),
        cells: rangedData.map((row)=>row.map(fingerprintCell))
    };
}
function reconcileSourceData(rangedData, snapshot, rangedSourceData) {
    if (snapshot === null) {
        return rangedSourceData;
    }
    const originalIndexes = new Map(snapshot.rows.map((row, index)=>[
            row,
            index
        ]));
    return rangedData.map((row)=>{
        const originalIndex = originalIndexes.get(row);
        return row.map((value, column)=>{
            const fingerprint = fingerprintCell(value);
            if (originalIndex !== undefined && Object.is(fingerprint, snapshot.cells[originalIndex][column])) {
                return rangedSourceData[originalIndex][column];
            }
            return typeof fingerprint === 'symbol' ? String(value) : fingerprint;
        });
    });
}
function setClipboardData(event, rangedData, rangedSourceData, headerRows = new Set()) {
    const projectedData = _class_private_method_get(this, _extractHeaderText, extractHeaderText).call(this, rangedData, headerRows);
    const textPlain = (0, _SheetClip.stringify)(projectedData);
    if (event && event.clipboardData) {
        const textHTML = (0, _parseTable._dataToHTML)(projectedData);
        event.clipboardData.setData('text/plain', textPlain);
        event.clipboardData.setData('text/html', [
            META_HEAD,
            textHTML
        ].join(''));
        event.clipboardData.setData(_pasteClipboardData.SOURCE_DATA_HTML_MIME_TYPE, [
            META_HEAD,
            (0, _parseTable._dataToHTML)(rangedSourceData)
        ].join(''));
    } else if (typeof ClipboardEvent === 'undefined') {
        this.hot.rootWindow.clipboardData.setData('Text', textPlain);
    }
}
function createMenuEntries() {
    const entries = [
        (0, _copy.default)(this)
    ];
    if (_class_private_field_get(this, _enableCopyColumnHeaders)) {
        entries.push((0, _copyWithColumnHeaders.default)(this));
    }
    if (_class_private_field_get(this, _enableCopyColumnGroupHeaders)) {
        entries.push((0, _copyWithColumnGroupHeaders.default)(this));
    }
    if (_class_private_field_get(this, _enableCopyColumnHeadersOnly)) {
        entries.push((0, _copyColumnHeadersOnly.default)(this));
    }
    entries.push((0, _cut.default)(this));
    return entries;
}
function isGridShortcutContextActive() {
    const shortcutManager = this.hot.getShortcutManager();
    const gridContext = shortcutManager.getContext(_constants.GRID_SCOPE);
    const visitedContexts = new Set();
    let context = shortcutManager.getContext(shortcutManager.getActiveContextName());
    while(context && !visitedContexts.has(context)){
        if (context === gridContext) {
            return true;
        }
        visitedContexts.add(context);
        context = context.getFallbackContext() ?? undefined;
    }
    return false;
}
