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
    get EDITOR_TYPE () {
        return EDITOR_TYPE;
    },
    get MultiSelectEditor () {
        return MultiSelectEditor;
    }
});
const _baseEditor = require("../baseEditor");
const _eventManager = /*#__PURE__*/ _interop_require_default(require("../../eventManager"));
const _dropdownController = require("./controllers/dropdownController");
const _selectedItemsController = require("./controllers/selectedItemsController");
const _element = require("../../helpers/dom/element");
const _unicode = require("../../helpers/unicode");
const _string = require("../../helpers/string");
const _a11y = require("../../helpers/a11y");
const _constants = require("../../shortcuts/contexts/constants");
const _utils = require("./utils/utils");
const _positioning = require("./controllers/positioning");
const _windowScrollInlineMetrics = require("../utils/windowScrollInlineMetrics");
const _visibleVerticalRange = require("../utils/visibleVerticalRange");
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
const EDITOR_TYPE = 'multiselect';
const DROPDOWN_ELEMENT_CSS_CLASSNAME = 'ht-multi-select-editor';
const DROPDOWN_ARIA_LABEL = 'Select options';
const SHORTCUTS_GROUP = 'multiselectEditor';
const EDITOR_VISIBLE_CLASS_NAME = 'ht_editor_visible';
var /**
   * Controller managing the set of currently selected values in the editor.
   */ _selectedItems = /*#__PURE__*/ new WeakMap(), /**
   * The outer wrapper element that positions the dropdown relative to the edited cell.
   */ _editorContainer = /*#__PURE__*/ new WeakMap(), /**
   * Whether the document scroll listener that keeps the list on its cell is bound.
   */ _scrollFollowBound = /*#__PURE__*/ new WeakMap(), /**
   * Returns the `source` cell property as an array of dropdown entries, defaulting to an empty array.
   */ _getSource = /*#__PURE__*/ new WeakSet(), /**
   * Registers ArrowUp/ArrowDown and Enter/Space shortcuts for keyboard navigation and checkbox toggling.
   */ _registerShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Removes all keyboard shortcuts registered under the multiselect editor's shortcut group.
   */ _unregisterShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Makes the outer editor container visible by clearing its `display` style.
   */ _showEditableElement = /*#__PURE__*/ new WeakSet(), /**
   * Hides the outer editor container by setting its `display` style to `'none'`.
   */ _hideEditableElement = /*#__PURE__*/ new WeakSet(), /**
   * Disables all unchecked checkboxes in the dropdown when the maximum selection count is reached.
   */ _blockNewSelections = /*#__PURE__*/ new WeakSet(), /**
   * Re-enables all checkboxes in the dropdown when the selection count drops below the maximum.
   */ _unblockNewSelections = /*#__PURE__*/ new WeakSet(), /**
   * Filters the source entries by the given query string and re-renders the dropdown with matching items.
   */ _filterEntries = /*#__PURE__*/ new WeakSet(), /**
   * Re-clamps the list to the room around its cell, then moves it there. Runs on every scroll that
   * moves the cell - the grid's own, the page's, an ancestor's - and on a resize: the cell moves
   * relative to the containing block, so a list that fitted where it opened can stop fitting, and
   * a list moved without a re-clamp keeps its opening height and hangs past the box's edge where
   * nothing can reach its lower entries.
   */ _followCell = /*#__PURE__*/ new WeakSet(), /**
   * Keeps the `fixed` container attached to its cell while something outside the grid scrolls:
   * the page, or an ancestor of the grid. The grid's own scroll already reaches `#followCell()`
   * through the `afterScroll*` hooks. Capture phase, because `scroll` does not bubble. Bound once
   * for the editor's life and gated on the editor being open, because `refreshDimensions()` also
   * shows the container. Gated on the grid being alive too: tearing the grid down shrinks the
   * document, the window's scroll position clamps, and the resulting `scroll` event reaches this
   * listener before the event manager releases it - and `getEditedCell()` throws on a destroyed
   * instance.
   */ _bindScrollFollow = /*#__PURE__*/ new WeakSet(), /**
   * Calculates the available vertical space above and below the edited cell for positioning the dropdown.
   *
   * @returns {object} Space above and below the cell, plus the cell height.
   */ _getAvailableSpace = /*#__PURE__*/ new WeakSet(), /**
   * Calculates the remaining inline-start and inline-end space around the edited cell.
   *
   * Uses the same workspace / window-scroll split as
   * `HandsontableEditor.flipDropdownHorizontallyIfNeeded()`, and reads the window-scroll viewport from
   * the same helper, `getWindowScrollInlineMetrics()`.
   *
   * @param {object} cellRect Edited-cell box already returned by `getEditedCellRect()`.
   * @param {number} cellRect.start Inline-start position of the cell.
   * @param {number} cellRect.width Pixel width of the cell.
   * @returns {object} Remaining inline-start and inline-end space in pixels.
   */ _getInlineSpace = /*#__PURE__*/ new WeakSet(), /**
   * Reads the current selected items array and writes it to the cell via saveValue.
   */ _saveCurrentSelection = /*#__PURE__*/ new WeakSet(), /**
   * Adds the given key/value pair (or bare value) to the selected items and persists the new selection.
   */ _addSelectedValue = /*#__PURE__*/ new WeakSet(), /**
   * Removes the given key/value pair (or bare value) from the selected items and persists the new selection.
   */ _removeSelectedValue = /*#__PURE__*/ new WeakSet(), /**
   * Replaces the internal SelectedItemsController with a new one pre-populated from the given values array.
   */ _syncSelectedValues = /*#__PURE__*/ new WeakSet(), /**
   * Reads a typed setting value from the cell properties by the given key.
   */ _getEditorSetting = /*#__PURE__*/ new WeakSet(), /**
   * Handles the `afterChange` hook to re-sync the dropdown when the renderer removes a chip from the edited cell.
   */ _onAfterChange = /*#__PURE__*/ new WeakSet();
class MultiSelectEditor extends _baseEditor.BaseEditor {
    /**
   * Returns the unique editor type identifier for the multiselect editor.
   */ static get EDITOR_TYPE() {
        return EDITOR_TYPE;
    }
    /**
   * Creates the outer container, dropdown container, accessibility attributes, and the DropdownController instance.
   */ createElements() {
        const { rootDocument } = this.hot;
        _class_private_field_set(this, _editorContainer, rootDocument.createElement('div'));
        _class_private_field_get(this, _editorContainer).style.display = 'none';
        (0, _element.addClass)(_class_private_field_get(this, _editorContainer), 'handsontableEditor');
        this.dropdownContainerElement = this.hot.rootDocument.createElement('div');
        (0, _element.addClass)(this.dropdownContainerElement, `${DROPDOWN_ELEMENT_CSS_CLASSNAME} handsontableEditor`);
        (0, _element.setAttribute)(this.dropdownContainerElement, [
            (0, _a11y.A11Y_LABEL)(DROPDOWN_ARIA_LABEL),
            (0, _a11y.A11Y_GROUP)()
        ]);
        _class_private_field_get(this, _editorContainer).appendChild(this.dropdownContainerElement);
        this.hot.rootElement.appendChild(_class_private_field_get(this, _editorContainer));
        this.dropdownController = new _dropdownController.DropdownController(this.dropdownContainerElement, this.hot.guid, this.hot);
    }
    /**
   * Prepares the editor for the given cell, resets the dropdown, syncs the current selection, and applies cell settings.
   */ prepare(row, col, prop, td, value, cellProperties) {
        super.prepare(row, col, prop, td, value, cellProperties);
        const parsedValue = (0, _utils.parseStringifiedValue)(value);
        const valuesArray = Array.isArray(parsedValue) ? parsedValue : [
            parsedValue
        ];
        const valuesIntersection = (0, _utils.getValuesIntersection)(valuesArray, _class_private_method_get(this, _getSource, getSource).call(this));
        this.dropdownController.reset();
        if (valuesIntersection.length >= _class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'maxSelections')) {
            _class_private_method_get(this, _blockNewSelections, blockNewSelections).call(this);
        }
        _class_private_method_get(this, _syncSelectedValues, syncSelectedValues).call(this, valuesIntersection);
        this.dropdownController.setSourceSortFunction(_class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'sourceSortFunction') ?? null);
        this.dropdownController.fillDropdown(_class_private_method_get(this, _getSource, getSource).call(this), valuesIntersection);
        this.dropdownController.setVisibleRowsNumberSetting(_class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'visibleRows'));
        this.dropdownController.setSearchInputVisibility(_class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'searchInput'));
        // The dropdown is built once and reused, so the search icon picks up a runtime `icons` remap or
        // theme switch here. A no-op unless the theme's icons revision moved.
        this.dropdownController.refreshIcons();
        if (cellProperties.maxSelections !== undefined) {
            _class_private_field_get(this, _selectedItems).setMaxSelectionCount(_class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'maxSelections'));
        }
    }
    /**
   * Delegates to the base finishEditing to complete saving or restoring the cell value.
   */ finishEditing(restoreOriginalValue, ctrlDown, callback) {
        super.finishEditing(restoreOriginalValue, ctrlDown, callback);
    }
    /**
   * Wires dropdown check/uncheck hooks, scroll hooks, destroy cleanup, and the search filter trigger.
   */ bindEvents() {
        this.dropdownController.addLocalHook('afterDropdownItemChecked', (selectedKey, selectedValue)=>{
            _class_private_method_get(this, _addSelectedValue, addSelectedValue).call(this, selectedKey, selectedValue);
            if (_class_private_field_get(this, _selectedItems).getSize() >= _class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'maxSelections')) {
                _class_private_method_get(this, _blockNewSelections, blockNewSelections).call(this);
            }
        });
        this.dropdownController.addLocalHook('afterDropdownItemUnchecked', (deselectedKey, deselectedValue)=>{
            _class_private_method_get(this, _removeSelectedValue, removeSelectedValue).call(this, deselectedKey, deselectedValue);
            if (_class_private_field_get(this, _selectedItems).getSize() < _class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'maxSelections')) {
                _class_private_method_get(this, _unblockNewSelections, unblockNewSelections).call(this);
            }
        });
        this.addHook('afterDestroy', ()=>this.destroy());
        this.addHook('afterChange', (changes, source)=>_class_private_method_get(this, _onAfterChange, onAfterChange).call(this, changes, source));
        this.addHook('afterScrollHorizontally', ()=>_class_private_method_get(this, _followCell, followCell).call(this));
        this.addHook('afterScrollVertically', ()=>_class_private_method_get(this, _followCell, followCell).call(this));
        this.dropdownController.getInputController().addLocalHook('triggerFilter', (value)=>_class_private_method_get(this, _filterEntries, filterEntries).call(this, value));
    }
    /**
   * Shows the dropdown, positions it next to the edited cell, registers keyboard shortcuts, and focuses the appropriate element.
   */ open(event) {
        const keyCode = event && 'keyCode' in event ? event.keyCode : 0;
        const keyStr = event && 'key' in event ? event.key : '';
        if (keyCode && (0, _unicode.isPrintableChar)(keyCode)) {
            const character = keyStr.length === 1 ? keyStr : String.fromCharCode(keyCode);
            if (this.dropdownController.getInputController().enabled) {
                this.dropdownController.getInputController().setValue(character);
                _class_private_method_get(this, _filterEntries, filterEntries).call(this, character);
            }
            event?.preventDefault();
            this.enableFullEditMode();
        }
        _class_private_method_get(this, _showEditableElement, showEditableElement).call(this);
        this.dropdownController.updateDimensions(_class_private_method_get(this, _getAvailableSpace, getAvailableSpace).call(this));
        this.refreshDimensions();
        this.hot.getShortcutManager().setActiveContextName('editor');
        _class_private_method_get(this, _registerShortcuts, registerShortcuts).call(this);
        this.dropdownController.getInputController().listen();
        _class_private_method_get(this, _bindScrollFollow, bindScrollFollow).call(this);
    }
    /**
   * Hides the dropdown element, unregisters keyboard shortcuts, and stops the search input listener.
   */ close() {
        _class_private_method_get(this, _hideEditableElement, hideEditableElement).call(this);
        _class_private_method_get(this, _unregisterShortcuts, unregisterShortcuts).call(this);
        this.dropdownController.getInputController().unlisten();
        this.isFlippedHorizontally = false;
    }
    /**
   * Returns the currently selected values as an array to be written to the cell.
   */ getValue() {
        return _class_private_field_get(this, _selectedItems).getItemsArray();
    }
    /**
   * No-op override — MultiSelectEditor saves data immediately on each check/uncheck event.
   */ setValue() {
    // Currently not implemented - MultiSelectEditor saves data after every change.
    }
    /**
   * Repositions the dropdown next to the edited cell; closes the editor if the cell is no longer rendered.
   *
   * When the list is wider than the remaining inline-end space, the wrapper shifts toward the
   * inline start so the list stays fully usable (DEV-1198).
   *
   * Filter keystrokes pass `false` so the side chosen on open/scroll cannot jump as the
   * filtered list narrows. Check/uncheck uses the same sticky path. The wrapper offset
   * still updates, so a flipped list stays pinned to the cell's inline end at the new width.
   *
   * @param {boolean} [reevaluateHorizontalFlip=true] When `false`, keep the current horizontal flip.
   */ refreshDimensions(reevaluateHorizontalFlip = true) {
        const cellRect = this.getEditedCellRect();
        if (!cellRect) {
            this.close();
            return;
        }
        // Positioned `fixed`: the container stays a child of the grid root in the DOM, but the
        // root's `overflow: clip` and any scrolling ancestor can no longer cut the list (#8688).
        //
        // The origin is the grid root's own rendered box plus the root-relative offset
        // `getEditedCellRect()` returns, NOT the cell's `getBoundingClientRect()`. That offset
        // carries a conditional 1px inline-start compensation - cancelled for a cell that draws its
        // own inline-start border, which depends on row headers and on which columns are rendered -
        // and a top border compensation. Reading the cell's rect directly drops both, which shifts
        // this container relative to 18.1 on some columns and puts it a pixel out of line with the
        // `handsontable` editor's list on the same grid.
        const { top, start, height, width } = cellRect;
        const rootRect = this.hot.rootElement.getBoundingClientRect();
        const block = (0, _element.getFixedContainingBlockRect)(_class_private_field_get(this, _editorContainer));
        const editorStyle = _class_private_field_get(this, _editorContainer).style;
        const { spaceInlineStart, spaceInlineEnd } = _class_private_method_get(this, _getInlineSpace, getInlineSpace).call(this, cellRect);
        const dropdownWidth = this.dropdownController.getOuterWidth();
        const flipHorizontally = reevaluateHorizontalFlip ? (0, _positioning.shouldFlipDropdownHorizontally)(dropdownWidth, spaceInlineStart, spaceInlineEnd) : this.isFlippedHorizontally;
        this.isFlippedHorizontally = flipHorizontally;
        const inlineStart = flipHorizontally ? (0, _positioning.getFlippedInlineStartOffset)(start, dropdownWidth, width) : start;
        editorStyle.position = 'fixed';
        editorStyle.top = `${rootRect.top + top + height - block.top}px`;
        if (this.hot.isRtl()) {
            // `inlineStart` is measured from the root's inline-start edge, which in RTL is its right edge.
            // Resolved against the containing block's right edge, never `documentElement.clientWidth`:
            // on an RTL page with classic scrollbars the gutter sits on the left, inside the rect
            // origin, so mixing the two moves the container by the scrollbar's width.
            editorStyle.left = '';
            editorStyle.right = `${block.left + block.width - rootRect.right + inlineStart}px`;
        } else {
            editorStyle.right = '';
            editorStyle.left = `${rootRect.left + inlineStart - block.left}px`;
        }
        (0, _element.addClass)(_class_private_field_get(this, _editorContainer), EDITOR_VISIBLE_CLASS_NAME);
    }
    /**
   * Focuses the first dropdown item when search input is disabled, or the search input otherwise.
   */ focus() {
        if (_class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'searchInput') === false) {
            this.dropdownController.focusFirstItem();
        } else {
            this.dropdownController.focusSearchInput();
        }
    }
    /**
   * Returns the underlying search input element from the dropdown's input controller.
   */ getInputElement() {
        return this.dropdownController.getInputController().getInputElement();
    }
    /**
   * Closes the editor and resets the dropdown controller state, releasing DOM resources.
   */ destroy() {
        this.close();
        this.dropdownController.reset();
        // The editor's own DOM listeners - the document `scroll` follow this editor registers on
        // `open()`. Nothing used this event manager before that listener existed, which is why
        // destroying it was not needed here until now; without it the listener outlives the grid
        // and `MemoryLeakTest` counts it.
        this.eventManager.destroy();
    }
    /**
   * Initializes the editor, creates DOM elements, and binds dropdown and hook events.
   */ constructor(hotInstance){
        super(hotInstance), _class_private_method_init(this, _getSource), _class_private_method_init(this, _registerShortcuts), _class_private_method_init(this, _unregisterShortcuts), _class_private_method_init(this, _showEditableElement), _class_private_method_init(this, _hideEditableElement), _class_private_method_init(this, _blockNewSelections), _class_private_method_init(this, _unblockNewSelections), _class_private_method_init(this, _filterEntries), _class_private_method_init(this, _followCell), _class_private_method_init(this, _bindScrollFollow), _class_private_method_init(this, _getAvailableSpace), _class_private_method_init(this, _getInlineSpace), _class_private_method_init(this, _saveCurrentSelection), _class_private_method_init(this, _addSelectedValue), _class_private_method_init(this, _removeSelectedValue), _class_private_method_init(this, _syncSelectedValues), _class_private_method_init(this, _getEditorSetting), _class_private_method_init(this, _onAfterChange), _class_private_field_init(this, _selectedItems, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _editorContainer, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _scrollFollowBound, {
            writable: true,
            value: void 0
        }), /**
   * Overrides the base flag to keep the editor open after data changes — multiselect saves on each selection.
   */ this._closeAfterDataChange = false, _class_private_field_set(this, _selectedItems, new _selectedItemsController.SelectedItemsController()), _class_private_field_set(this, _editorContainer, null), /**
   * `true` when the editor wrapper opened the dropdown toward the inline start of the edited cell.
   *
   * Horizontal placement is applied on this wrapper in `refreshDimensions()`, so the flag
   * lives here — the same place `HandsontableEditor` keeps `isFlippedHorizontally`.
   *
   * @type {boolean}
   */ this.isFlippedHorizontally = false, /**
   * The container element passed to `DropdownController` that holds the dropdown UI.
   */ this.dropdownContainerElement = null, /**
   * The controller responsible for rendering and managing the dropdown list.
   */ this.dropdownController = null, _class_private_field_set(this, _scrollFollowBound, false);
        this.eventManager = new _eventManager.default(this);
        this.createElements();
        this.bindEvents();
    }
}
function getSource() {
    return this.cellProperties.source ?? [];
}
function registerShortcuts() {
    const shortcutManager = this.hot.getShortcutManager();
    const editorContext = shortcutManager.getContext('editor');
    editorContext.addShortcuts([
        {
            keys: [
                [
                    'ArrowUp'
                ]
            ],
            callback: ()=>{
                this.dropdownController.focusPreviousItem();
            }
        },
        {
            keys: [
                [
                    'ArrowDown'
                ]
            ],
            callback: ()=>{
                if ((0, _element.getDeepActiveElement)(this.hot.rootDocument) === this.getInputElement()) {
                    this.dropdownController.focusFirstItem();
                } else {
                    this.dropdownController.focusNextItem();
                }
            }
        }
    ], {
        group: SHORTCUTS_GROUP
    });
    editorContext.addShortcuts([
        {
            keys: [
                [
                    'enter'
                ],
                [
                    'shift',
                    'enter'
                ],
                [
                    'control/meta',
                    'enter'
                ],
                [
                    'control/meta',
                    'shift',
                    'enter'
                ]
            ],
            runOnlyIf: ()=>!_class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'enterCommits'),
            callback: (event)=>{
                const activeElement = (0, _element.getDeepActiveElement)(this.hot.rootDocument);
                if (activeElement instanceof HTMLInputElement && activeElement.type === 'checkbox') {
                    activeElement.checked = !activeElement.checked;
                    activeElement.dispatchEvent(new Event('change'));
                }
                event.preventDefault();
                return false;
            }
        },
        {
            keys: [
                [
                    'space'
                ]
            ],
            runOnlyIf: ()=>!_class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'enterCommits'),
            callback: (event)=>{
                event.preventDefault();
            }
        }
    ], {
        group: SHORTCUTS_GROUP,
        relativeToGroup: _constants.EDITOR_EDIT_GROUP,
        position: 'before'
    });
}
function unregisterShortcuts() {
    const shortcutManager = this.hot.getShortcutManager();
    const editorContext = shortcutManager.getContext('editor');
    editorContext.removeShortcutsByGroup(SHORTCUTS_GROUP);
}
function showEditableElement() {
    _class_private_field_get(this, _editorContainer).style.display = '';
}
function hideEditableElement() {
    _class_private_field_get(this, _editorContainer).style.display = 'none';
}
function blockNewSelections() {
    this.dropdownController.disableCheckboxes();
}
function unblockNewSelections() {
    this.dropdownController.enableCheckboxes();
}
function filterEntries(query, filterSelectedItems = _class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'filterSelectedItems') ?? true) {
    const locale = this.cellProperties.locale;
    const filteredItems = _class_private_method_get(this, _getSource, getSource).call(this).filter((item)=>{
        const value = typeof item === 'object' && item !== null && 'value' in item ? item.value : item;
        if (!filterSelectedItems && _class_private_field_get(this, _selectedItems).has(item)) {
            return true;
        }
        if (this.cellProperties.filteringCaseSensitive) {
            return String(value).includes(query);
        }
        return (0, _string.localeLowerCase)(String(value), locale).includes((0, _string.localeLowerCase)(query, locale));
    });
    this.dropdownController.fillDropdown(filteredItems, _class_private_field_get(this, _selectedItems).getItemsArray());
    // Height-only: `updateDimensions(..., true)` keeps the vertical flip sticky.
    // Pass `false` so the horizontal side chosen on open/scroll cannot jump as
    // the filtered list narrows or widens (develop only called `updateDimensions`).
    this.dropdownController.updateDimensions(_class_private_method_get(this, _getAvailableSpace, getAvailableSpace).call(this), true);
    this.refreshDimensions(false);
}
function followCell() {
    // A closed editor has nothing to clamp, and a row scrolled out of the rendered range leaves
    // no cell to measure - `refreshDimensions()` hides the list for that one.
    if (this.isOpened() && this.getEditedCell()) {
        const list = this.dropdownContainerElement;
        // `updateDimensions()` scrolls the list back to its first entry, which suits a new list, not
        // one being scrolled: a wheel past its last entry scrolls the grid or the page, and the list
        // would jump back to the top under the pointer.
        const { scrollTop } = list;
        // Clamp first: the horizontal flip in `refreshDimensions()` reads the clamped width.
        this.dropdownController.updateDimensions(_class_private_method_get(this, _getAvailableSpace, getAvailableSpace).call(this));
        list.scrollTop = scrollTop;
    }
    this.refreshDimensions();
}
function bindScrollFollow() {
    if (_class_private_field_get(this, _scrollFollowBound)) {
        return;
    }
    const follow = (event)=>{
        // The grid's own scroll already reaches `#followCell()` through the `afterScroll*`
        // hooks, and a capture listener runs BEFORE the target-phase handler that re-places the
        // grid, so acting on it would position from a stale rect and then do it again.
        // `isHTMLElement()`, not `instanceof Node`: the check has to hold for a node from another
        // realm - a grid built inside an iframe from the parent's constructor - and a bare
        // `instanceof` is bound to the realm this file was compiled in, so it answers `false`
        // there and the skip silently stops working.
        // The liveness check comes FIRST, the order `handsontable/AGENTS.md` requires of any
        // callback that can outlive a task boundary: `Core#destroy()` nulls `rootElement` on its way
        // past, so reading it before asking whether the grid is gone would throw rather than return.
        if (this.hot.isDestroyed || !this.hot.rootElement || !this.isOpened()) {
            return;
        }
        const target = event?.target;
        if ((0, _element.isHTMLElement)(target) && this.hot.rootElement.contains(target)) {
            return;
        }
        _class_private_method_get(this, _followCell, followCell).call(this);
    };
    this.eventManager.addEventListener(this.hot.rootDocument, 'scroll', follow, {
        capture: true,
        passive: true
    });
    // A resize or a device rotation moves the cell without scrolling anything, which strands a
    // `fixed` container - an `absolute` one rode along with the grid for free.
    this.eventManager.addEventListener(this.hot.rootWindow, 'resize', ()=>follow(), {
        passive: true
    });
    _class_private_field_set(this, _scrollFollowBound, true);
}
function getAvailableSpace() {
    // The container is positioned `fixed` (see `refreshDimensions()`), so the grid's workspace no
    // longer bounds the list. What does is the box a fixed box is laid out in: the viewport, or
    // an ancestor that establishes a containing block for it. Never `rootWindow.innerHeight` -
    // that counts the classic scrollbar's gutter and, on mobile, the area under collapsible
    // browser chrome and the software keyboard, which is up precisely because a text editor has
    // focus.
    const cellRect = this.getEditedCell().getBoundingClientRect();
    // Only the part of that box the viewport shows counts: a transformed ancestor scrolls with the
    // page, so its bottom can lie below the viewport's.
    const { spaceAbove, spaceBelow } = (0, _visibleVerticalRange.getVerticalRoom)(cellRect, (0, _element.getFixedContainingBlockRect)(_class_private_field_get(this, _editorContainer)), this.hot.rootDocument.documentElement.clientHeight);
    return {
        spaceAbove,
        spaceBelow,
        cellHeight: cellRect.height
    };
}
function getInlineSpace(cellRect) {
    const { view } = this.hot;
    const windowScroll = view.isHorizontallyScrollableByWindow() ? (0, _windowScrollInlineMetrics.getWindowScrollInlineMetrics)(this.hot) : undefined;
    return (0, _positioning.getDropdownInlineSpace)(cellRect, view.getWorkspaceWidth(), windowScroll);
}
function saveCurrentSelection() {
    const value = _class_private_field_get(this, _selectedItems).getItemsArray();
    this.saveValue([
        [
            value
        ]
    ]);
}
function addSelectedValue(selectedKey, selectedValue) {
    if (selectedKey) {
        _class_private_field_get(this, _selectedItems).add({
            key: selectedKey,
            value: selectedValue
        });
    } else {
        _class_private_field_get(this, _selectedItems).add(selectedValue);
    }
    _class_private_method_get(this, _saveCurrentSelection, saveCurrentSelection).call(this);
    this.refreshDimensions(false);
}
function removeSelectedValue(deselectedKey, deselectedValue) {
    if (deselectedKey) {
        _class_private_field_get(this, _selectedItems).remove({
            key: deselectedKey,
            value: deselectedValue
        });
    } else {
        _class_private_field_get(this, _selectedItems).remove(deselectedValue);
    }
    _class_private_method_get(this, _saveCurrentSelection, saveCurrentSelection).call(this);
    this.refreshDimensions(false);
}
function syncSelectedValues(valuesArray) {
    if (valuesArray.length > 0) {
        _class_private_field_set(this, _selectedItems, new _selectedItemsController.SelectedItemsController(valuesArray));
    } else {
        _class_private_field_set(this, _selectedItems, new _selectedItemsController.SelectedItemsController());
    }
}
function getEditorSetting(settingKey) {
    return this.cellProperties[settingKey];
}
function onAfterChange(changes, source) {
    if (this.isOpened() && source === `${EDITOR_TYPE}-renderer` && Array.isArray(changes) && changes.length > 0 && changes[0][0] === this.cellProperties.visualRow && this.hot.propToCol(changes[0][1]) === this.cellProperties.visualCol) {
        _class_private_method_get(this, _syncSelectedValues, syncSelectedValues).call(this, changes[0][3]);
        this.dropdownController.fillDropdown(_class_private_method_get(this, _getSource, getSource).call(this), _class_private_field_get(this, _selectedItems).getItemsArray());
        this.dropdownController.focusItem(0);
        if (_class_private_field_get(this, _selectedItems).getSize() >= _class_private_method_get(this, _getEditorSetting, getEditorSetting).call(this, 'maxSelections')) {
            _class_private_method_get(this, _blockNewSelections, blockNewSelections).call(this);
        } else {
            _class_private_method_get(this, _unblockNewSelections, unblockNewSelections).call(this);
        }
    }
}
