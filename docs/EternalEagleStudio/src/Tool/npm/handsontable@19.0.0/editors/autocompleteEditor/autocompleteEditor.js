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
    get AutocompleteEditor () {
        return AutocompleteEditor;
    },
    get EDITOR_TYPE () {
        return EDITOR_TYPE;
    }
});
const _baseEditor = require("../baseEditor");
const _handsontableEditor = require("../handsontableEditor");
const _array = require("../../helpers/array");
const _cellSource = require("../../utils/cellSource");
const _element = require("../../helpers/dom/element");
const _mixed = require("../../helpers/mixed");
const _string = require("../../helpers/string");
const _unicode = require("../../helpers/unicode");
const _textRenderer = require("../../renderers/textRenderer");
const _a11y = require("../../helpers/a11y");
const _function = require("../../helpers/function");
const _object = require("../../helpers/object");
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
const EDITOR_TYPE = 'autocomplete';
var /**
   * Holds the prefix of the editor's id.
   *
   * @type {string}
   */ _idPrefix = /*#__PURE__*/ new WeakMap(), /**
   * Generation token for the in-flight choices query. Bumped on every `queryChoices()` call, so a
   * response belonging to a superseded query can be told apart from the one the editor is waiting
   * for.
   *
   * @type {number}
   */ _queryGeneration = /*#__PURE__*/ new WeakMap(), /**
   * Edit-session token. Bumped whenever no further `source` response is wanted - on `close()` and on a
   * scroll-hide, both through `#dropInFlightQueries()` - so a late response can tell that the query it
   * belongs to has been abandoned, which neither `state` nor `_opened` reports reliably. Only the
   * response needs a token: user code holds that callback and there is nothing to cancel, while the
   * editor's own deferred queries are canceled outright through `#queryTimeouts`.
   *
   * @type {number}
   */ _editSession = /*#__PURE__*/ new WeakMap(), /**
   * Timer ids of the `queryChoices()` calls this editor has deferred and not yet run. Cleared on
   * `close()` and on a scroll-hide (both through `#dropInFlightQueries()`), so a query scheduled during
   * an edit never runs after the edit ends or while the cell is out of view.
   *
   * @type {Set}
   */ _queryTimeouts = /*#__PURE__*/ new WeakMap(), /**
   * The text the editor opened with when it was seeded from the cell, or `null` when it opened with
   * text of its own (a fast edit, `beginEditing('x')`) or is closed. While the editor still holds it,
   * the user has changed nothing, and the strict commit must not replace the cell's value
   * (`#firstPartialMatch()`).
   *
   * @type {string | null}
   */ _openedText = /*#__PURE__*/ new WeakMap(), /**
   * Returns the editor's current value in the form the choice matching works on.
   */ _editorValue = /*#__PURE__*/ new WeakSet(), /**
   * Works out which choice the list highlights for a value: the narrowed choice array plus the
   * index within it, or `null` when nothing matches.
   *
   * Extracted so `updateChoicesList()` and `resolveInnerSelectionValue()` cannot answer this question
   * differently. The check is only meaningful while both derive the match identically, and a copy
   * of these rules that drifted would fail silently - by committing a value the user never saw
   * highlighted.
   *
   * @param {Array} choicesList The choices to match against, already stripped.
   * @param {*} value The editor value, already stripped.
   * @returns {{ choices: Array, highlightIndex: number | null }}
   */ _deriveHighlight = /*#__PURE__*/ new WeakSet(), /**
   * Walks the choices once for the entries a value is part of, and finds the one equal to it.
   *
   * Entries are compared by the text the list shows - a key/value entry by its label - and
   * case-insensitively unless `filteringCaseSensitive` is set. An entry equal in case too wins over
   * one equal only without it, and the first of several equal entries wins, the way a label resolves
   * to the first entry that carries it (`findChoiceByDisplayedValue`). A case-insensitive equal still
   * counts as equal: a cell holding `'metric'` highlights the `'Metric'` entry, and strict mode writes
   * that entry on confirm.
   *
   * With filtering, every entry the value is part of is kept (the list shows them). Without it only
   * the highlight is read, so the walk keeps the first such entry and the equal one, and stops at a
   * case-exact equal. In non-strict mode nothing reads that highlight, so it stops at the first entry,
   * as it always did.
   *
   * @param {Array} choices The choices to walk, already stripped and sorted.
   * @param {string} valueText The value's text.
   * @returns {{ matchedIndexes: number[], equalPosition: number | null }} The indexes into `choices`
   *   of the kept entries, and the position in that list of the equal entry.
   */ _scanChoices = /*#__PURE__*/ new WeakSet(), /**
   * The highlight for a value no listed entry equals: the first entry the value is part of (index
   * `0`), which strict mode completes typed text to, so `'Alf'` commits `'Alfa'`. Or `null` while the
   * editor still holds the text it opened with.
   *
   * Confirming an edit the user did not change must not rewrite the cell. Strict mode commits the
   * highlight, so a highlight derived from the cell's own value would replace a value that is not in
   * the list with the first entry that contains it. A cell that opened empty keeps the first entry:
   * there is no value to keep, and Enter on it has always committed that entry.
   *
   * @returns {number | null}
   */ _firstPartialMatch = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the editor still holds the non-empty text it was seeded with from the cell.
   *
   * @returns {boolean}
   */ _holdsOpeningText = /*#__PURE__*/ new WeakSet(), /**
   * Returns the comparator the list is sorted with when `sortByRelevance` is `false`.
   *
   * When `sourceLabel` relabels an object `value` in `source`, a key/value entry is compared by
   * the label it displays - the choices reaching here are already stripped, so its `value` half
   * holds that label. Otherwise the comparison stays as it always was: `stringify()` of the whole
   * choice, which for a key/value entry is `[object Object]`, so such a list keeps its source order.
   * Comparing labels there too would reorder lists of existing configurations - and `sourceLabel`
   * set at grid level cascades to columns whose entries hold string values - so it stays gated on
   * the option having an object `value` to label.
   *
   * @returns {Function}
   */ _getChoiceComparator = /*#__PURE__*/ new WeakSet(), /**
   * Defers a `queryChoices()` call and keeps its timer id so `close()` and a scroll-hide can cancel it
   * (both through `#dropInFlightQueries()`).
   *
   * `hot._registerTimeout()` has no cancel path of its own - `_clearTimeouts()` runs only from
   * `Core#destroy()` - so without this a query scheduled during an edit still fires after the
   * editor closed, and starts a fresh request against a cell nobody is editing.
   *
   * @param {number} [delay] Delay in milliseconds.
   */ _deferQuery = /*#__PURE__*/ new WeakSet(), /**
   * Cancels the debounced refocus, clears the deferred query timeouts, and bumps the edit-session token
   * so any `source` response still in flight is dropped. Shared by `close()` and `hideForScroll()`:
   * both mean "no more responses wanted", and a late one must not re-show the list or steal focus back
   * through `hot.listen()` (DEV-2653/DEV-2676). The debounced refocus is armed by the inner grid's
   * `afterScroll` and runs 100 ms later, so it outlives the hide unless canceled here.
   *
   * @private
   */ _dropInFlightQueries = /*#__PURE__*/ new WeakSet(), /**
   * Reports whether `sourceLabel` has an object `value` in the raw choices to label. Only then do
   * labels replace the `[object Object]` a key/value entry compares by in the alphabetical sort.
   *
   * @returns {boolean}
   */ _hasLabeledObjectValues = /*#__PURE__*/ new WeakSet(), /**
   * Leaves out the choices the list cannot offer: a key/value entry whose `sourceLabel` resolves
   * to nothing - a missing property, or a function returning `null`.
   *
   * Such an entry would list as a blank option, and picking it could never store it: the editor
   * then holds empty text, and `getValue()` keeps an emptied editor empty before any lookup runs,
   * so the pick would clear the cell instead (and fail validation under `allowEmpty: false`). An
   * entry whose `value` is not an object is never relabeled, so a blank `{ key, value: null }`
   * option stays listed as it always was.
   *
   * @param {Array} choices The raw choices.
   * @returns {Array}
   */ _listableChoices = /*#__PURE__*/ new WeakSet(), /**
   * Runs focus method after debounce.
   */ _focusDebounced = /*#__PURE__*/ new WeakMap(), /**
   * Fix width of the internal Handsontable's instance when editor has vertical scroll.
   */ _fixDropdownWidth = /*#__PURE__*/ new WeakSet();
class AutocompleteEditor extends _handsontableEditor.HandsontableEditor {
    /**
   * Returns the unique editor type identifier for the autocomplete editor.
   */ static get EDITOR_TYPE() {
        return EDITOR_TYPE;
    }
    /**
   * Gets current value from editable element.
   *
   * @returns {string}
   */ getValue() {
        // Shared with the autocomplete/dropdown `valueSetter`, which resolves a label the same way for
        // text that never passed through this editor - a `text/plain` paste, or `setDataAtCell()`. Two
        // copies of this rule drifted once and let a pasted label store a bare string among key/value
        // objects (DEV-57), so keep the single call.
        // An emptied editor has to stay empty, the same rule the `valueSetter` keeps. A `source` entry
        // whose label is blank - `{ key: '0', value: null }` - displays as `''`, so without this guard
        // confirming an empty editor would resolve to that entry. It is an object, so the setter returns
        // it untouched and its own `isEmpty` gate never runs, leaving `allowEmpty` and `emptyValue` with
        // no blank to act on. A plain `''` entry resolves to `''` anyway, so the blank option a user can
        // pick from the list still behaves the same.
        if (this.TEXTAREA.value === '') {
            return this.TEXTAREA.value;
        }
        // `rawChoices`, not the stripped list the user sees: the match hands back the source entry
        // itself, so an object `value` is stored whole - the stripped copies carry only its label.
        const selectedValue = (0, _cellSource.findChoiceByDisplayedValue)(this.rawChoices, this.TEXTAREA.value, this.cellProperties.allowHtml === true, this.cellProperties.sourceLabel);
        if ((0, _mixed.isDefined)(selectedValue)) {
            return selectedValue;
        }
        return this.TEXTAREA.value;
    }
    /**
   * Creates an editor's elements and adds necessary CSS classnames.
   */ createElements() {
        super.createElements();
        // Typing supersedes a pick made with the arrow keys or a click - that pick never wrote to the
        // TEXTAREA, so nothing about the text says it happened. `input` rather than the `beforeKeyDown`
        // hook because text arrives here by routes that fire no keydown at all: a right-click Paste, a
        // drag-and-drop, an IME commit. It does not fire for a programmatic `setValue()`, so the commit
        // path writing the resolved choice back cannot clear the origin it just acted on.
        this.eventManager.addEventListener(this.TEXTAREA, 'input', ()=>{
            this.innerSelectionOrigin = null;
        });
        (0, _element.addClass)(this.htContainer, 'autocompleteEditor');
        (0, _element.addClass)(this.htContainer, this.hot.rootWindow.navigator.platform.indexOf('Mac') === -1 ? '' : 'htMacScroll');
        if (this.hot.getSettings().ariaTags) {
            (0, _element.setAttribute)(this.TEXTAREA, [
                (0, _a11y.A11Y_TEXT)(),
                (0, _a11y.A11Y_COMBOBOX)(),
                (0, _a11y.A11Y_HASPOPUP)('listbox'),
                (0, _a11y.A11Y_AUTOCOMPLETE)()
            ]);
        }
    }
    /**
   * Prepares editor's metadata and configuration of the internal Handsontable's instance.
   *
   * @param {number} row The visual row index.
   * @param {number} col The visual column index.
   * @param {number|string} prop The column property (passed when datasource is an array of objects).
   * @param {HTMLTableCellElement} td The rendered cell element.
   * @param {*} value The rendered value.
   * @param {object} cellProperties The cell meta object (see {@link Core#getCellMeta}).
   */ prepare(row, col, prop, td, value, cellProperties) {
        super.prepare(row, col, prop, td, value, cellProperties);
        if (this.hot.getSettings().ariaTags) {
            (0, _element.setAttribute)(this.TEXTAREA, [
                (0, _a11y.A11Y_EXPANDED)('false'),
                (0, _a11y.A11Y_CONTROLS)(`${_class_private_field_get(this, _idPrefix)}-listbox-${row}-${col}`)
            ]);
        }
        this.htOptions = {
            ...this.htOptions,
            valueGetter: (cellValue)=>(0, _cellSource.isKeyValueEntry)(cellValue) ? cellValue.value : cellValue
        };
    }
    /**
   * Begins editing and remembers the text the editor was seeded with from the cell.
   *
   * @param {*} [newInitialValue] The initial editor value. A string is text the user brought (a fast
   *   edit), anything else opens the editor on the cell's value.
   * @param {Event} [event] The event that started the edit.
   */ beginEditing(newInitialValue, event) {
        // An editor already open is left as it is, as the base class leaves it: a double-click on the
        // edited cell calls this again, and taking the typed text as the opening text would stop strict
        // mode from completing it.
        if (this.state !== _baseEditor.EDITOR_STATE.VIRGIN) {
            super.beginEditing(newInitialValue, event);
            return;
        }
        const opensOnCellValue = typeof newInitialValue !== 'string' && this.isInFullEditMode();
        _class_private_field_set(this, _openedText, null);
        super.beginEditing(newInitialValue, event);
        // Read after the seed, before the deferred first query: the query compares against it.
        if (opensOnCellValue && this.isOpened()) {
            _class_private_field_set(this, _openedText, this.TEXTAREA.value);
        }
    }
    /**
   * Opens the editor and adjust its size and internal Handsontable's instance.
   */ open() {
        // The editor instance is reused across cells and `updateChoicesList()` is the only writer, so
        // without this the list from the PREVIOUS cell survives until this cell's deferred query lands.
        // `resolveInnerSelectionValue()` matches against it, so a commit inside that window could write
        // a choice belonging to another column's `source`.
        this.strippedChoices = [];
        this.rawChoices = [];
        super.open();
        const trimDropdownSetting = this.cellProperties.trimDropdown;
        const trimDropdown = trimDropdownSetting === undefined ? true : trimDropdownSetting;
        const rootInstanceAriaTagsEnabled = this.hot.getSettings().ariaTags;
        const sourceArray = Array.isArray(this.cellProperties.source) ? this.cellProperties.source : null;
        const sourceSize = sourceArray?.length;
        const { row: rowIndex, col: colIndex } = this;
        this.showEditableElement();
        this.focus();
        this.addHook('beforeKeyDown', (event)=>this.onBeforeKeyDown(event));
        this.htEditor.addHook('afterScroll', _class_private_field_get(this, _focusDebounced));
        this.htEditor.updateSettings({
            colWidths: trimDropdown ? [
                (0, _element.outerWidth)(this.TEXTAREA) - 2
            ] : undefined,
            autoColumnSize: true,
            // With `trimDropdown: false` the list column is sized from its content by
            // AutoColumnSize, so short options produced a list narrower than the edited
            // cell (#13180). Floor the column at the cell width: the option rows stay
            // full-width click targets, and `getTargetEditorWidth()` (which reads
            // `getColWidth(0)`) widens the outer container to match automatically.
            modifyColWidth: trimDropdown ? undefined : (width)=>{
                return Math.max(width ?? 0, (0, _element.outerWidth)(this.TEXTAREA) - 2);
            },
            renderer: (hotInstance, TD, row, col, prop, value, cellProperties)=>{
                (0, _textRenderer.textRenderer)(hotInstance, TD, row, col, prop, value, cellProperties);
                const { filteringCaseSensitive, allowHtml } = this.cellProperties;
                const locale = this.cellProperties.locale;
                const query = this.query;
                const cellValue = (0, _mixed.stringify)(value);
                if (allowHtml) {
                    // `allowHtml` is an explicit opt-in to raw HTML, disabled by default and warned about in
                    // its own documentation. PR #7368 turned sanitizing off for it and for the `html` cell
                    // type deliberately, and `autocompleteRenderer` still writes the cell that way, so the
                    // dropdown keeps matching it: `false` means raw, and silent about it.
                    //
                    // Going through `fastInnerHTML` rather than assigning `innerHTML` directly is what makes
                    // that a stated policy instead of an unguarded sink, and leaves one place to revisit if
                    // a configured `sanitizer` is ever made to cover this content.
                    //
                    // The scope argument is inert while the sanitizer is `false` - nothing reads an option
                    // and nothing warns. It is `this.hot.rootElement`, not the `hotInstance` argument,
                    // because this renderer runs inside `htEditor`, a separate Handsontable instance with
                    // its own settings. That matters the moment the `false` above is revisited: reading the
                    // option off the argument would silently consult the wrong grid.
                    (0, _element.fastInnerHTML)(TD, cellValue, false, 'html', this.hot.rootElement);
                } else if (cellValue && query && query.length > 0) {
                    const indexOfMatch = filteringCaseSensitive === true ? cellValue.indexOf(query) : (0, _string.localeLowerCase)(cellValue, locale).indexOf((0, _string.localeLowerCase)(query, locale));
                    if (indexOfMatch !== -1) {
                        const match = cellValue.slice(indexOfMatch, indexOfMatch + query.length);
                        const { rootDocument } = hotInstance;
                        (0, _element.empty)(TD);
                        TD.appendChild(rootDocument.createTextNode(cellValue.slice(0, indexOfMatch)));
                        const strong = rootDocument.createElement('strong');
                        strong.textContent = match;
                        TD.appendChild(strong);
                        TD.appendChild(rootDocument.createTextNode(cellValue.slice(indexOfMatch + query.length)));
                    }
                }
                if (rootInstanceAriaTagsEnabled) {
                    (0, _element.setAttribute)(TD, [
                        (0, _a11y.A11Y_OPTION)(),
                        // Add `setsize` and `posinset` only if the source is an array.
                        ...sourceArray ? [
                            (0, _a11y.A11Y_SETSIZE)(sourceSize ?? 0)
                        ] : [],
                        ...sourceArray ? [
                            (0, _a11y.A11Y_POSINSET)(sourceArray.indexOf(value) + 1)
                        ] : [],
                        [
                            'id',
                            `${this.htEditor.rootElement.id}_${row}-${col}`
                        ]
                    ]);
                }
            },
            afterSelectionEnd: (startRow, startCol)=>{
                if (rootInstanceAriaTagsEnabled) {
                    const setA11yAttributes = (TD)=>{
                        (0, _element.setAttribute)(TD, [
                            (0, _a11y.A11Y_SELECTED)()
                        ]);
                        (0, _element.setAttribute)(this.TEXTAREA, ...(0, _a11y.A11Y_ACTIVEDESCENDANT)(TD.id));
                    };
                    const TD = this.htEditor.getCell(startRow, startCol, true);
                    if (TD !== null) {
                        setA11yAttributes(TD);
                    } else {
                        // If TD is null, it means that the cell is not (yet) in the viewport.
                        // Moving the logic to after it's been scrolled to the requested cell.
                        this.htEditor.addHookOnce('afterScrollVertically', ()=>{
                            const renderedTD = this.htEditor.getCell(startRow, startCol, true);
                            if (renderedTD !== null) {
                                setA11yAttributes(renderedTD);
                            }
                        });
                    }
                }
            }
        });
        if (rootInstanceAriaTagsEnabled) {
            // Add `role=presentation` to the main table to prevent the readers from treating the option list as a table.
            const a11yPres = (0, _a11y.A11Y_PRESENTATION)();
            (0, _element.setAttribute)(this.htEditor.view._wt.wtOverlays.wtTable.TABLE, a11yPres[0], a11yPres[1]);
            (0, _element.setAttribute)(this.htEditor.rootElement, [
                (0, _a11y.A11Y_LISTBOX)(),
                (0, _a11y.A11Y_LIVE)('polite'),
                (0, _a11y.A11Y_RELEVANT)('text'),
                [
                    'id',
                    `${_class_private_field_get(this, _idPrefix)}-listbox-${rowIndex}-${colIndex}`
                ]
            ]);
            (0, _element.setAttribute)(this.TEXTAREA, ...(0, _a11y.A11Y_EXPANDED)('true'));
        }
        _class_private_method_get(this, _deferQuery, deferQuery).call(this);
    }
    /**
   * Tells whether the edit being confirmed leaves the cell as it was. Besides the base rule, an edit
   * whose text the user never changed and whose list they never picked from is unchanged: `getValue()`
   * resolves a label into the FIRST entry that carries it, so the base comparison with the seeded label
   * fails for a key/value cell, and writing would replace an entry with another one of the same label.
   * Nothing is written then, the cell's value is validated as it is, and no `afterChange` fires.
   *
   * @private
   * @param {*} held The editor value after `trimWhitespace`.
   * @param {*} value The value that would be written, after `valueParser`.
   * @returns {boolean}
   */ isEditUnchanged(held, value) {
        return super.isEditUnchanged(held, value) || this.innerSelectionOrigin !== 'user' && _class_private_method_get(this, _holdsOpeningText, holdsOpeningText).call(this);
    }
    /**
   * Re-seeds the unchanged-edit baseline after the open editor took the cell's value again
   * (`TextEditor#refreshValue()`, after `setSourceDataAtCell()` on the edited cell), and the opening
   * text with it.
   */ resetValueBeforeEdit() {
        super.resetValueBeforeEdit();
        if (_class_private_field_get(this, _openedText) !== null) {
            _class_private_field_set(this, _openedText, this.TEXTAREA.value);
        }
    }
    /**
   * The value the choice list contributes to the commit, or `undefined` to keep the typed text.
   *
   * A pick the user made with the arrow keys or a click is theirs, and is returned as-is. In strict
   * mode anything else is a match derived from the typed value, and this works that match out
   * afresh rather than trusting the highlight: `highlightBestMatchingChoice()` runs from a query
   * deferred 10 ms behind the keystrokes, so the highlight routinely describes older text than the
   * value being committed - including for the whole time a function `source` has a response
   * outstanding, which no amount of waiting inside a commit can fix.
   *
   * Returning the derived match rather than merely accepting or rejecting the highlight matters
   * under `allowInvalid: false`: for a typed `'Alf'` whose list still shows `'Alpha'`, answering
   * "no" would commit `'Alf'`, which the strict validator then rejects outright. `'Alfa'` is the
   * value strict mode owes the user, and it is already in hand here.
   *
   * Derived from `strippedChoices` - the list actually loaded into the inner grid - NOT from
   * `rawChoices`. `updateChoicesList()` is public API and can be handed an array that never came
   * from `source` (`queryChoices()`'s own empty-source branch does exactly that), and matching
   * against a set the user cannot see would drop the choice they can.
   *
   * @private
   * @returns {*}
   */ resolveInnerSelectionValue() {
        if (this.innerSelectionOrigin === 'user') {
            return super.resolveInnerSelectionValue();
        }
        // Non-strict derives no highlight of its own, so with no pick outstanding there is nothing the
        // list can contribute. Checking the origin FIRST is what makes clearing it on `input` mean
        // something here: short-circuiting on `strict` would hand back a pick the typing superseded.
        // Strict mode completes text the user typed. Text they never changed is the cell's own value, which
        // the confirm keeps as it is (`isEditUnchanged()`), even where an entry equals it only without case.
        if (this.cellProperties.strict !== true || _class_private_method_get(this, _holdsOpeningText, holdsOpeningText).call(this)) {
            return undefined;
        }
        const { choices, highlightIndex } = _class_private_method_get(this, _deriveHighlight, deriveHighlight).call(this, this.strippedChoices, _class_private_method_get(this, _editorValue, editorValue).call(this));
        if (highlightIndex === null || highlightIndex >= choices.length) {
            return undefined;
        }
        const matched = choices[highlightIndex];
        // Unwrapped the way the inner grid presents it - its `valueGetter` reduces a key/value entry to
        // the `value` half, so returning the raw entry would write an object into the cell.
        return (0, _cellSource.isKeyValueEntry)(matched) ? matched.value : matched;
    }
    /**
   * Closes the editor.
   */ close() {
        // Ends the edit session. Closing means "no response is wanted any more", and so does a scroll-out
        // of the rendered range (see `hideForScroll()` below, which shares this in-flight cleanup); a late
        // response must not re-show the list or steal focus in either case (DEV-2653/DEV-2676). `afterSetTheme`
        // also closes the editor (`assignHooks`). `_opened` stays false while the cell is scroll-hidden and
        // after it scrolls back, so the guards elsewhere key on `state`, not `_opened`.
        //
        // Queries this editor deferred are canceled outright; the token below is for the ones already
        // handed to user code, which cannot be.
        //
        // The two meanings of hiding are separated in `TextEditor`: a scroll-out goes through
        // `hideForScroll()` (transient - it runs this same cleanup so late responses are dropped, but keeps
        // `beforeKeyDown` and the already-loaded choices, so the dropdown re-shows populated and re-queries
        // on scroll-back), while `close()` here is the genuine edit-end teardown that also unhooks and tears
        // down the inner grid.
        _class_private_method_get(this, _dropInFlightQueries, dropInFlightQueries).call(this);
        _class_private_field_set(this, _openedText, null);
        this.removeHooksByKey('beforeKeyDown');
        super.close();
        if (this.hot.getSettings().ariaTags) {
            (0, _element.setAttribute)(this.TEXTAREA, [
                (0, _a11y.A11Y_EXPANDED)('false')
            ]);
        }
    }
    /**
   * Hides the dropdown because the edited cell scrolled out of the rendered range, without ending the
   * edit. Drops in-flight responses exactly as `close()` does (a late one must not re-show the list or
   * steal focus), and lowers the combobox `aria-expanded` so a screen reader does not keep announcing
   * an open listbox while the list is hidden. The inherited `HandsontableEditor#hideForScroll` keeps
   * `beforeKeyDown` and the already-loaded choices, so the list re-shows populated and typing
   * re-queries once the cell scrolls back.
   *
   * @private
   * @returns {boolean}
   */ hideForScroll() {
        _class_private_method_get(this, _dropInFlightQueries, dropInFlightQueries).call(this);
        if (this.hot.getSettings().ariaTags) {
            (0, _element.setAttribute)(this.TEXTAREA, [
                (0, _a11y.A11Y_EXPANDED)('false')
            ]);
        }
        return super.hideForScroll();
    }
    /**
   * Re-shows the dropdown list after the edited cell scrolled back into the rendered range, keeping the
   * choices already loaded into the nested grid. Guarded on there being choices to show, so an empty
   * list stays hidden, matching the empty branch of {@link AutocompleteEditor#updateChoicesList}. The
   * re-measure is added to the base flip pass through {@link AutocompleteEditor#reflowDropdown}, and the
   * combobox `aria-expanded` is raised again.
   *
   * Known limitation: a `function` `source` whose response was still in flight when the cell scrolled
   * out was dropped by `hideForScroll()` and is not requested again, so for that one case the list stays
   * empty until the next keystroke re-queries. Re-querying here would fix it, but at the cost of a source
   * call on every scroll-back, so it is deliberately left to the keystroke.
   *
   * @private
   */ showAfterScroll() {
        if (this.htEditor && this.strippedChoices.length > 0) {
            super.showAfterScroll();
            if (this.hot.getSettings().ariaTags) {
                (0, _element.setAttribute)(this.TEXTAREA, [
                    (0, _a11y.A11Y_EXPANDED)('true')
                ]);
            }
        }
    }
    /**
   * Re-measures the dropdown to the choices it holds before the base flip pass reads its size, so the
   * list comes back at the right width and height after a scroll round-trip even if the column was
   * resized while the cell was out of range.
   *
   * @private
   */ reflowDropdown() {
        this.updateDropdownDimensions();
        super.reflowDropdown();
    }
    /**
   * Verifies result of validation or closes editor if user's canceled changes.
   *
   * @param {boolean|undefined} result If `false` and the cell using allowInvalid option,
   *                                   then an editor won't be closed until validation is passed.
   */ discardEditor(result) {
        super.discardEditor(result);
        this.hot.view.render();
    }
    /**
   * Prepares choices list based on applied argument.
   *
   * Does nothing when the editor is not editing, and ignores a `source` response that arrives after
   * the editor closed or after a newer query started.
   *
   * @param {string} query The query.
   */ queryChoices(query) {
        // `close()` cancels the queries this editor deferred, so no internal caller reaches here once
        // an edit has ended. This guard is for the public method: `queryChoices()` ships in the type
        // declarations, and calling it while no edit is in progress must not invoke the user's
        // `source`, which is typically a network request.
        //
        // `WAITING` counts as in progress. `close()` is what unhooks `beforeKeyDown`, so keystrokes
        // still schedule queries while an async validator runs, and under `allowInvalid: false` the
        // editor stays open and returns to `EDITING`. Rejecting them would stop the list refreshing for
        // the length of every validation, which is a behavior change rather than a fix.
        //
        // `_opened` is false while the edited cell is scroll-hidden (`hideForScroll()`) and is restored on
        // scroll-back. Bailing on it keeps a keystroke made while the cell is out of view - which
        // `beforeKeyDown` still schedules, since the hide deliberately keeps that hook - from reaching the
        // source and, once it answered, re-showing the list and calling `hot.listen()` against a cell with
        // no rendered rect.
        if (this.state !== _baseEditor.EDITOR_STATE.EDITING && this.state !== _baseEditor.EDITOR_STATE.WAITING || !this._opened) {
            return;
        }
        const source = this.cellProperties.source;
        const generation = _class_private_field_get(this, _queryGeneration) + 1;
        const editSession = _class_private_field_get(this, _editSession);
        _class_private_field_set(this, _queryGeneration, generation);
        this.query = query;
        if (typeof source === 'function') {
            source.call(this.cellProperties, query, (choices)=>{
                // A user-supplied source answers whenever it likes, and `HandsontableEditor.close()` only
                // hides the nested grid, so a late response can still re-show the dropdown and pull focus
                // back through `hot.listen()`. Two ways a response stops being the one the editor waits
                // for, one token each: the edit ended, or a newer query superseded it. Deliberately no
                // state check - a response landing while an async validator holds the editor in `WAITING`
                // belongs to the still-open editor, and rejecting it would leave the list empty for the
                // rest of the edit when `allowInvalid: false` sends the state back to `EDITING`.
                // `Core#destroy()` reaches neither token - it never closes the active editor - and
                // `updateChoicesList()` would then touch an `htEditor` whose root element is gone. The
                // guide tells people to answer late, and in a single-page app a torn-down grid is the
                // usual way that happens.
                if (this.hot.isDestroyed || editSession !== _class_private_field_get(this, _editSession) || generation !== _class_private_field_get(this, _queryGeneration)) {
                    return;
                }
                this.rawChoices = choices;
                this.updateChoicesList(this.stripValuesIfNeeded(_class_private_method_get(this, _listableChoices, listableChoices).call(this, choices)));
            });
        } else if (Array.isArray(source)) {
            this.rawChoices = source;
            this.updateChoicesList(this.stripValuesIfNeeded(_class_private_method_get(this, _listableChoices, listableChoices).call(this, source)));
        } else {
            this.updateChoicesList([]);
        }
    }
    /**
   * Updates list of the possible completions to choose.
   *
   * @param {Array} choicesList The choices list to process.
   */ updateChoicesList(choicesList) {
        const pos = (0, _element.getCaretPosition)(this.TEXTAREA);
        const endPos = (0, _element.getSelectionEndPosition)(this.TEXTAREA);
        const { choices, highlightIndex } = _class_private_method_get(this, _deriveHighlight, deriveHighlight).call(this, choicesList, _class_private_method_get(this, _editorValue, editorValue).call(this));
        this.strippedChoices = choices;
        if (choices.length === 0) {
            this.htEditor.rootElement.style.display = 'none';
        } else {
            this.htEditor.rootElement.style.display = '';
        }
        this.htEditor.loadData((0, _array.pivot)([
            choices
        ]));
        if (choices.length > 0) {
            this.updateDropdownDimensions();
            this.flipDropdownVerticallyIfNeeded();
            this.flipDropdownHorizontallyIfNeeded();
            if (this.cellProperties.strict === true) {
                const matchedIndex = highlightIndex ?? undefined;
                this.highlightBestMatchingChoice(matchedIndex);
                // Only on this branch: in non-strict mode `highlightBestMatchingChoice()` never runs, so a
                // late query must not clear a `'user'` origin the arrow keys set.
                this.innerSelectionOrigin = matchedIndex === undefined ? null : 'auto';
            }
        } else {
            // The list is empty and hidden, so there is nothing left on screen that a pick could refer
            // to. Without this an arrow pick made against an earlier list stays authoritative.
            this.innerSelectionOrigin = null;
            (0, _element.removeAttribute)(this.TEXTAREA, 'aria-activedescendant');
        }
        this.hot.listen();
        (0, _element.setCaretPosition)(this.TEXTAREA, pos, pos === endPos ? undefined : endPos);
    }
    /**
   * Checks if the internal table should generate scrollbar or could be rendered without it.
   *
   * @private
   * @param {number} spaceAvailable The free space as height defined in px available for dropdown list.
   */ limitDropdownIfNeeded(spaceAvailable) {
        // The height the list WANTS, computed from its choices, not the height it currently has:
        // `getDropdownHeight()` reports the trimmed size once the clamp below has run, so a cell that
        // gains room again could never grow its list back, and one that loses more room could not trim
        // it further. The scroll follow calls this on every scroll, so both directions matter.
        const dropdownHeight = this.getTargetEditorHeight();
        if (dropdownHeight > spaceAvailable) {
            const rowHeight = this.htEditor.stylesHandler.getDefaultRowHeight() ?? 0;
            if (rowHeight === 0) {
                return;
            }
            // Show whole rows only, and stop one row short of the boundary: `Math.ceil(...) - 1` is the
            // exact arithmetic of the do/while this replaced ("add rows until one crosses the free
            // space, then step back a row"), so an exactly-fitting space still leaves its last row out.
            // That margin is deliberately preserved - the list is trimmed because it overflows the
            // workspace, and the rendered rows carry a border the raw row height does not.
            //
            // `Math.max(..., 1)` is the fix: without it the height collapsed to 0 whenever the free
            // space was not taller than a single row, rendering the list as an invisible sliver that hid
            // every choice - the flexbox-squeezed grids reported in #8872. The MultiSelect editor's
            // dropdown clamps to one entry the same way (`dropdownController.updateDimensions()`).
            //
            // The grid's own edge no longer bounds the free space: the list is positioned `fixed`, so
            // `spaceAvailable` is measured against the box a fixed box is laid out in - the viewport,
            // or an ancestor that establishes a containing block for it (#8688). A grid inside a small
            // transformed modal is the case where trimming still bites, because CSS gives the list no
            // way out of that ancestor.
            //
            // No border compensation here, unlike `getTargetDropdownHeight()`'s `getTableHeight() + 1`.
            // Adding it was measured and changes nothing a user sees: the clipping root, not the list's
            // own budget, is what bounds the visible row, so the extra pixel only pushes the holder
            // further past the clip (main 31->32px holder, 28px of option visible either way; classic
            // 28->29 and 25; horizon 37->38 and 37).
            const rowsThatFit = Math.max(Math.ceil(spaceAvailable / rowHeight) - 1, 1);
            const height = rowsThatFit * rowHeight;
            this.setDropdownHeight(height);
            // Re-place the list now that it is shorter. This used to add the freed height to
            // `style.top` by hand, for the flipped case only. Re-applying the flip rather than
            // re-deciding it: re-deciding here would use the height just written, which could disagree
            // with the space figure the caller passed in.
            //
            // Note the caller decides the flip from `getDropdownHeight()` - the height the list HAS,
            // which after a trim is the trimmed one, not the height it wants. So a trimmed list decides
            // its flip up to one row of scroll later than an untrimmed one would. Harmless (the flip
            // still happens, just a row late) but it is not the same measurement this method uses.
            this.replaceDropdownVertically();
        } else if (this.getDropdownHeight() < dropdownHeight) {
            // The list fits now and is still carrying a trim from when it did not. Restore it through the
            // same measurement `open()` uses, then re-place it at its full height. Gated on the current
            // height, so a list that was never trimmed pays no `updateSettings()` per scroll event.
            this.updateDropdownDimensions();
            this.replaceDropdownVertically();
        }
    }
    /**
   * Updates width and height of the internal Handsontable's instance.
   *
   * @private
   */ updateDropdownDimensions() {
        const fractionalScalingCompensation = (0, _element.getFractionalScalingCompensation)();
        const targetWidth = this.getTargetEditorWidth() + fractionalScalingCompensation;
        const targetHeight = this.getTargetEditorHeight() + fractionalScalingCompensation;
        // This is the other writer of the sub-grid's height, so it owns the gate's value too. Leaving
        // it stale would make the next trim to that same number a no-op and skip a needed write.
        this.appliedDropdownHeight = targetHeight;
        this.htEditor.updateSettings({
            width: targetWidth,
            height: targetHeight
        });
        _class_private_method_get(this, _fixDropdownWidth, fixDropdownWidth).call(this);
        this.htEditor.view._wt.wtTable.alignOverlaysWithTrimmingContainer();
    }
    /**
   * Sets new height of the internal Handsontable's instance.
   *
   * @private
   * @param {number} height The new dropdown height.
   */ setDropdownHeight(height) {
        // The scroll follow calls this on every scroll event while the list does not fit, and a trim
        // that lands on the height already written is the common case - the free space usually changes
        // by less than a row between two events. Without this gate a trimmed list paid two sub-grid
        // `updateSettings()` renders per scroll event, both writing the same number.
        if (height === this.appliedDropdownHeight) {
            return;
        }
        this.appliedDropdownHeight = height;
        this.htEditor.updateSettings({
            height
        });
        _class_private_method_get(this, _fixDropdownWidth, fixDropdownWidth).call(this);
        this.htEditor.view._wt.wtTable.alignOverlaysWithTrimmingContainer();
    }
    /**
   * Creates new selection on specified row index, or deselects selected cells.
   *
   * @private
   * @param {number|undefined} index The visual row index.
   */ highlightBestMatchingChoice(index) {
        if (typeof index === 'number') {
            this.htEditor.selectCell(index, 0, undefined, undefined, undefined, false);
        } else {
            this.htEditor.deselectCell();
            // The input names the highlighted option only through `afterSelectionEnd`, which a deselect
            // does not fire, so without this it keeps pointing a screen reader at an option nothing
            // highlights any more.
            (0, _element.removeAttribute)(this.TEXTAREA, 'aria-activedescendant');
        }
    }
    /**
   * Calculates the proposed/target editor height that should be set once the editor is opened.
   * The method may be overwritten in the child class to provide a custom size logic.
   *
   * @returns {number}
   */ getTargetEditorHeight() {
        let borderCompensation = 0;
        if (!this.hot.getCurrentThemeName()) {
            const htCoreElement = this.htContainer.querySelector('.htCore');
            if (htCoreElement) {
                const containerStyle = this.hot.rootWindow.getComputedStyle(htCoreElement);
                borderCompensation = parseInt(containerStyle.borderTopWidth, 10) + parseInt(containerStyle.borderBottomWidth, 10);
            }
        }
        const maxItems = Math.min(this.cellProperties.visibleRows, this.strippedChoices.length);
        const height = Array.from({
            length: maxItems
        }, (_, i)=>i).reduce((totalHeight, index)=>{
            // for the first row, we need to add 1px (border-top compensation)
            const rowHeight = (this.hot.stylesHandler.getDefaultRowHeight() ?? 0) + (index === 0 ? 1 : 0);
            return totalHeight + rowHeight;
        }, 0);
        return height + borderCompensation;
    }
    /**
   * Calculates the proposed/target editor width that should be set once the editor is opened.
   * The method may be overwritten in the child class to provide a custom size logic.
   *
   * @returns {number}
   */ getTargetEditorWidth() {
        let borderCompensation = 0;
        if (!this.hot.getCurrentThemeName()) {
            const htCoreElement = this.htContainer.querySelector('.htCore');
            if (htCoreElement) {
                const containerStyle = this.hot.rootWindow.getComputedStyle(htCoreElement);
                borderCompensation = parseInt(containerStyle.borderInlineStartWidth, 10) + parseInt(containerStyle.borderInlineEndWidth, 10);
            }
        }
        return this.htEditor.getColWidth(0) + borderCompensation;
    }
    /**
   * Sanitizes value from potential dangerous tags.
   *
   * @private
   * @param {string} value The value to sanitize.
   * @returns {string}
   */ stripValueIfNeeded(value) {
        return this.stripValuesIfNeeded([
            value
        ])[0];
    }
    /**
   * Sanitizes an array of the values from potential dangerous tags.
   *
   * @private
   * @param {string[]} values The value to sanitize.
   * @returns {Array<string|{key: string, value: string}>}
   */ stripValuesIfNeeded(values) {
        const { allowHtml, sourceLabel } = this.cellProperties;
        const processValue = (value)=>(0, _mixed.stringify)(allowHtml ? value : (0, _string.stripTags)(String(value)));
        if (values.every((value)=>(0, _cellSource.isKeyValueEntry)(value))) {
            return values.map((value)=>{
                const obj = value;
                // Labeled before stringifying: an object `value` would otherwise reach the list as
                // `[object Object]`, every option alike, and a pick would resolve to the first one.
                const label = (0, _cellSource.getChoiceLabel)(obj.value, sourceLabel);
                return {
                    key: processValue(obj.key),
                    // A label `sourceLabel` derived is stringified first, so a path that resolves to nothing
                    // lists as empty - the text the cell shows and the label lookup compares against - rather
                    // than as the word `undefined`, which a pick would then store as a bare string. A value
                    // that was not relabeled keeps the processing it always had.
                    value: processValue(label === obj.value ? label : (0, _mixed.stringify)(label))
                };
            });
        }
        // A mixed list - plain values beside key/value entries - lists each entry as its label text.
        // Without `sourceLabel` that stays `String()` of the whole entry, as it always was. With it, an
        // entry lists as its label even when its `value` is a string, which `getChoiceLabel()` returns
        // unchanged: that is the text the cell shows, and the one the label lookup and the XLSX list use.
        return values.map((value)=>{
            if ((0, _cellSource.isKeyValueEntry)(value)) {
                const label = (0, _cellSource.getChoiceLabel)(value.value, sourceLabel);
                if (sourceLabel || label !== value.value) {
                    return processValue((0, _mixed.stringify)(label));
                }
            }
            return processValue(value);
        });
    }
    /**
   * OnBeforeKeyDown callback.
   *
   * @private
   * @param {KeyboardEvent} event The keyboard event object.
   */ onBeforeKeyDown(event) {
        if ((0, _unicode.isPrintableChar)(event.keyCode) || event.keyCode === _unicode.KEY_CODES.BACKSPACE || event.keyCode === _unicode.KEY_CODES.DELETE || event.keyCode === _unicode.KEY_CODES.INSERT) {
            // for Windows 10 + FF86 there is need to add delay to make sure that the value taken from
            // the textarea is the freshest value. Otherwise the list of choices does not update correctly (see #7570).
            // On the more modern version of the FF (~ >=91) it seems that the issue is not present or it is
            // more difficult to induce.
            let timeOffset = 10;
            // on ctl+c / cmd+c don't update suggestion list
            if (event.keyCode === _unicode.KEY_CODES.C && (event.ctrlKey || event.metaKey)) {
                return;
            }
            if (!this.isOpened()) {
                timeOffset += 10;
            }
            _class_private_method_get(this, _deferQuery, deferQuery).call(this, timeOffset);
        }
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _editorValue), _class_private_method_init(this, _deriveHighlight), _class_private_method_init(this, _scanChoices), _class_private_method_init(this, _firstPartialMatch), _class_private_method_init(this, _holdsOpeningText), _class_private_method_init(this, _getChoiceComparator), _class_private_method_init(this, _deferQuery), _class_private_method_init(this, _dropInFlightQueries), _class_private_method_init(this, _hasLabeledObjectValues), _class_private_method_init(this, _listableChoices), _class_private_method_init(this, _fixDropdownWidth), _class_private_field_init(this, _idPrefix, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _queryGeneration, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _editSession, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _queryTimeouts, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _openedText, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _focusDebounced, {
            writable: true,
            value: void 0
        }), /**
   * Query string to turn available values over.
   *
   * @type {string}
   */ this.query = null, /**
   * Contains stripped choices.
   *
   * @type {string[]}
   */ this.strippedChoices = [], /**
   * Contains raw choices.
   *
   * @type {Array}
   */ this.rawChoices = [], _class_private_field_set(this, _idPrefix, this.hot.guid.slice(0, 9)), _class_private_field_set(this, _queryGeneration, 0), _class_private_field_set(this, _editSession, 0), _class_private_field_set(this, _queryTimeouts, new Set()), _class_private_field_set(this, _openedText, null), _class_private_field_set(this, _focusDebounced, (0, _function.debounce)(()=>{
            this.focus();
        }, 100));
    }
}
function editorValue() {
    return this.stripValueIfNeeded(this.getValue());
}
function deriveHighlight(choicesList, value) {
    const sortByRelevanceSetting = this.cellProperties.sortByRelevance;
    const filterSetting = this.cellProperties.filter;
    const comparableValue = (0, _cellSource.isKeyValueEntry)(value) ? value.value : value;
    let highlightIndex = null;
    let choices = choicesList;
    if (!sortByRelevanceSetting) {
        // Sort a copy: `updateChoicesList` is public API, so the caller's array (typically the
        // `source` setting) must keep its original order. The spread also keeps iterable callers (a
        // Set, a NodeList) working, which `Array#toSorted` would not — the floor now allows it, but
        // switching would narrow what this public method accepts.
        choices = [
            ...choices
        ].sort(_class_private_method_get(this, _getChoiceComparator, getChoiceComparator).call(this));
    }
    const valueText = String(comparableValue);
    const { matchedIndexes, equalPosition } = _class_private_method_get(this, _scanChoices, scanChoices).call(this, choices, valueText);
    // A position in `matchedIndexes`: the entry equal to the value, or else the first one it is part of.
    const position = equalPosition ?? _class_private_method_get(this, _firstPartialMatch, firstPartialMatch).call(this);
    if (filterSetting === false) {
        if (valueText.length > 0 && position !== null) {
            highlightIndex = matchedIndexes[position] ?? null;
        }
    } else {
        choices = matchedIndexes.map((index)=>choices[index]);
        highlightIndex = position;
    }
    return {
        choices,
        highlightIndex
    };
}
function scanChoices(choices, valueText) {
    const { filter, filteringCaseSensitive, strict } = this.cellProperties;
    const locale = this.cellProperties.locale;
    const keepsAll = filter !== false;
    const seeksEqual = keepsAll || strict === true && valueText !== '';
    const toComparable = (text)=>filteringCaseSensitive ? text : (0, _string.localeLowerCase)(text, locale);
    const valueToMatch = toComparable(valueText);
    const matchedIndexes = [];
    let equalPosition = null;
    let equalCasePosition = null;
    for(let i = 0; i < choices.length; i++){
        const choice = choices[i];
        const currentItem = (0, _string.stripTags)((0, _mixed.stringify)((0, _cellSource.isKeyValueEntry)(choice) ? choice.value : choice));
        const itemToMatch = toComparable(currentItem);
        if (itemToMatch.indexOf(valueToMatch) === -1) {
            continue;
        }
        const isEqual = itemToMatch === valueToMatch;
        if (keepsAll || isEqual || matchedIndexes.length === 0) {
            matchedIndexes.push(i);
        }
        if (isEqual && equalPosition === null) {
            equalPosition = matchedIndexes.length - 1;
        }
        if (equalCasePosition === null && currentItem === valueText) {
            equalCasePosition = matchedIndexes.length - 1;
        }
        if (!keepsAll && (!seeksEqual || equalCasePosition !== null)) {
            break;
        }
    }
    return {
        matchedIndexes,
        equalPosition: equalCasePosition ?? equalPosition
    };
}
function firstPartialMatch() {
    return _class_private_method_get(this, _holdsOpeningText, holdsOpeningText).call(this) ? null : 0;
}
function holdsOpeningText() {
    const openedWith = _class_private_field_get(this, _openedText);
    return openedWith !== null && openedWith !== '' && this.TEXTAREA.value === openedWith;
}
function getChoiceComparator() {
    if (!_class_private_method_get(this, _hasLabeledObjectValues, hasLabeledObjectValues).call(this)) {
        return (a, b)=>(0, _mixed.stringify)(a).localeCompare((0, _mixed.stringify)(b));
    }
    const toText = (choice)=>(0, _mixed.stringify)((0, _cellSource.isKeyValueEntry)(choice) ? choice.value : choice);
    return (a, b)=>toText(a).localeCompare(toText(b));
}
function deferQuery(delay = 0) {
    const timeoutId = this.hot._registerTimeout(()=>{
        _class_private_field_get(this, _queryTimeouts).delete(timeoutId);
        this.queryChoices(this.TEXTAREA.value);
    }, delay);
    _class_private_field_get(this, _queryTimeouts).add(timeoutId);
}
function dropInFlightQueries() {
    _class_private_field_get(this, _focusDebounced).cancel();
    _class_private_field_get(this, _queryTimeouts).forEach((timeoutId)=>clearTimeout(timeoutId));
    _class_private_field_get(this, _queryTimeouts).clear();
    _class_private_field_set(this, _editSession, _class_private_field_get(this, _editSession) + 1);
}
function hasLabeledObjectValues() {
    return Boolean(this.cellProperties.sourceLabel) && this.rawChoices.some((choice)=>(0, _cellSource.isKeyValueEntry)(choice) && (0, _object.isPlainObject)(choice.value));
}
function listableChoices(choices) {
    const { sourceLabel } = this.cellProperties;
    if (!sourceLabel) {
        return choices;
    }
    return choices.filter((choice)=>(0, _cellSource.isListableChoice)(choice, sourceLabel));
}
function fixDropdownWidth() {
    if (this.htEditor.view.hasVerticalScroll()) {
        this.htEditor.updateSettings({
            width: this.getTargetEditorWidth() + (0, _element.getScrollbarWidth)(this.hot.rootDocument)
        });
    }
}
