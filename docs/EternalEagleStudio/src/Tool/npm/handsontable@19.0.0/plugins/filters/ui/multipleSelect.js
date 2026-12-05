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
    get MultipleSelectUI () {
        return MultipleSelectUI;
    },
    get default () {
        return _default;
    }
});
const _element = require("../../../helpers/dom/element");
const _object = require("../../../helpers/object");
const _unicode = require("../../../helpers/unicode");
const _data = require("../../../helpers/data");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _event = require("../../../helpers/dom/event");
const _string = require("../../../helpers/string");
const _icons = require("../../../themes/engine/icons");
const _base = require("./_base");
const _input = require("./input");
const _link = require("./link");
const _utils = require("../utils");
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
const SHORTCUTS_GROUP = 'multipleSelect.itemBox';
var /**
   * List of available select options.
   *
   * @type {Array}
   */ _items = /*#__PURE__*/ new WeakMap(), /**
   * Nested Handsontable instance used to render the list of selectable filter values.
   */ _itemsBox = /*#__PURE__*/ new WeakMap(), /**
   * Lowercased form of every item's value, aligned by index with `#items`. Built lazily on the
   * first search keystroke and reused for subsequent ones — the lowercase form of an item never
   * changes between keystrokes. Invalidated when the items or the locale change.
   */ _lowerCaseItemValues = /*#__PURE__*/ new WeakMap(), /**
   * Current locale string used for sorting and comparing filter values.
   */ _locale = /*#__PURE__*/ new WeakMap(), /**
   * Input component for searching within the list of selectable filter values.
   */ _searchInput = /*#__PURE__*/ new WeakMap(), /**
   * Link component for selecting all available filter values at once.
   */ _selectAllUI = /*#__PURE__*/ new WeakMap(), /**
   * Link component for clearing all selected filter values at once.
   */ _clearAllUI = /*#__PURE__*/ new WeakMap(), /**
   * Selected values missing from the item list, cached against `#items`. Rebuilt on the first read
   * after the list or the selection changes — `getState()` asks for it four times per confirmation,
   * and on a column with many distinct values the Set build dominates that call.
   */ _unlistedValue = /*#__PURE__*/ new WeakMap(), /**
   * Whether the user emptied the box with "Select none". An empty list cannot say on its own whether the
   * column filters nothing or excludes everything, so the answer is recorded when it is given.
   */ _cleared = /*#__PURE__*/ new WeakMap(), /**
   * Gets the lowercased form of every item's value, building the cache on first access.
   *
   * @returns {string[]} Array aligned by index with the items list.
   */ _getLowerCaseItemValues = /*#__PURE__*/ new WeakSet(), /**
   * The selected values that the current list cannot show, and that the user therefore cannot
   * toggle. Reading them from the restored selection keeps them stable while the user works with
   * the checkboxes, because only listed values can ever be checked or unchecked.
   *
   * @returns {Array} Selected values missing from the item list.
   */ _getUnlistedValue = /*#__PURE__*/ new WeakSet(), /**
   * 'input' event listener for input element.
   *
   * @param {Event} event DOM event.
   */ _onInput = /*#__PURE__*/ new WeakSet(), /**
   * 'keydown' event listener for input element.
   *
   * @param {Event} event DOM event.
   */ _onInputKeyDown = /*#__PURE__*/ new WeakSet(), /**
   * On click listener for "Select all" link.
   *
   * @param {DOMEvent} event The mouse event object.
   */ _onSelectAllClick = /*#__PURE__*/ new WeakSet(), /**
   * On click listener for "Select none" link.
   *
   * @param {DOMEvent} event The mouse event object.
   */ _onClearAllClick = /*#__PURE__*/ new WeakSet();
class MultipleSelectUI extends _base.BaseUI {
    /**
   * Returns the default configuration options for the multiple select UI component.
   */ static get DEFAULTS() {
        return (0, _object.clone)({
            className: 'htUIMultipleSelect',
            value: []
        });
    }
    /**
   * Gets the instance of the internal Handsontable that acts here as a listbox component.
   *
   * @returns {Handsontable}
   */ getItemsBox() {
        return _class_private_field_get(this, _itemsBox);
    }
    /**
   * Register all necessary hooks.
   */ registerHooks() {
        _class_private_field_get(this, _searchInput)?.addLocalHook('keydown', (event)=>_class_private_method_get(this, _onInputKeyDown, onInputKeyDown).call(this, event));
        _class_private_field_get(this, _searchInput)?.addLocalHook('input', (event)=>_class_private_method_get(this, _onInput, onInput).call(this, event));
        _class_private_field_get(this, _selectAllUI)?.addLocalHook('click', (event)=>_class_private_method_get(this, _onSelectAllClick, onSelectAllClick).call(this, event));
        _class_private_field_get(this, _clearAllUI)?.addLocalHook('click', (event)=>_class_private_method_get(this, _onClearAllClick, onClearAllClick).call(this, event));
    }
    /**
   * Set available options.
   *
   * @param {Array} items Array of objects with `checked` and `label` property.
   */ setItems(items) {
        _class_private_field_set(this, _items, items);
        _class_private_field_set(this, _lowerCaseItemValues, null);
        _class_private_field_set(this, _unlistedValue, null);
        _class_private_field_set(this, _cleared, false);
        _class_private_field_get(this, _itemsBox)?.loadData(_class_private_field_get(this, _items));
    }
    /**
   * Set element value. Recorded whole, so the values the item list cannot show are not lost.
   *
   * @param {*} value The selected values.
   */ setValue(value) {
        _class_private_field_set(this, _unlistedValue, null);
        _class_private_field_set(this, _cleared, false);
        super.setValue(value);
    }
    /**
   * Record whether an empty selection is the user's own doing.
   *
   * An empty box with an empty list reads the same whether the column filters nothing or excludes
   * everything, and only the caller knows which. `setItems()` and `setValue()` reset the answer to
   * "filters nothing", so this runs after them - see `ValueComponent.setState()`, the one place
   * that can tell the two apart.
   *
   * @param {boolean} cleared `true` when the empty selection means "exclude everything".
   */ setCleared(cleared) {
        _class_private_field_set(this, _cleared, cleared);
    }
    /**
   * Set a locale for the component.
   *
   * @param {string} locale Locale used for filter actions performed on data, ie. `en-US`.
   */ setLocale(locale) {
        if (_class_private_field_get(this, _locale) !== locale) {
            _class_private_field_set(this, _lowerCaseItemValues, null);
        }
        _class_private_field_set(this, _locale, locale);
    }
    /**
   * Get a locale for the component.
   *
   * @returns {string}
   */ getLocale() {
        return _class_private_field_get(this, _locale);
    }
    /**
   * Get all available options.
   *
   * @returns {Array}
   */ getItems() {
        return [
            ..._class_private_field_get(this, _items)
        ];
    }
    /**
   * Get element value.
   *
   * The list only ever holds the values present in the rows that pass the other columns' filters,
   * so a selected value whose rows are currently filtered out has no checkbox to read. Those values
   * are carried through untouched instead of being dropped - otherwise confirming the menu would
   * silently shrink the column's condition to whatever happens to be on screen.
   *
   * @returns {Array} Array of selected values.
   */ getValue() {
        return itemsToValue(_class_private_field_get(this, _items)).concat(_class_private_method_get(this, _getUnlistedValue, getUnlistedValue).call(this));
    }
    /**
   * Gets the instance of the search input element.
   *
   * @returns {InputUI}
   */ getSearchInputElement() {
        return _class_private_field_get(this, _searchInput);
    }
    /**
   * Gets the instance of the "select all" link element.
   *
   * @returns {LinkUI}
   */ getSelectAllElement() {
        return _class_private_field_get(this, _selectAllUI);
    }
    /**
   * Gets the instance of the "clear" link element.
   *
   * @returns {LinkUI}
   */ getClearAllElement() {
        return _class_private_field_get(this, _clearAllUI);
    }
    /**
   * Check if all values listed in element are selected.
   *
   * @returns {boolean}
   */ isSelectedAllValues() {
        // Two conditions, not one count. Every listed value has to be ticked AND nothing may be
        // selected outside the list. Ticking everything on screen does NOT mean the column filters
        // nothing - the values the list cannot show are still excluding rows, and answering `true`
        // here makes `getState()` report "no condition", which deletes them.
        // Comparing `#items.length` against the whole selection would not do: a list holding one
        // unticked value plus one selected unlisted value has matching counts and different sets.
        // An empty list with an empty selection answers `true`, which is what lets a column with
        // nothing to filter by report "no condition" - unless the box was emptied on purpose, which
        // means the opposite and is recorded rather than guessed. That only holds while the selection
        // is still empty: tick something and the ordinary comparison takes over again, so re-selecting
        // everything releases the column instead of leaving a condition that filters nothing.
        const selectedValues = this.getValue();
        if (_class_private_field_get(this, _cleared) && selectedValues.length === 0) {
            return false;
        }
        return _class_private_field_get(this, _items).length === itemsToValue(_class_private_field_get(this, _items)).length && _class_private_method_get(this, _getUnlistedValue, getUnlistedValue).call(this).length === 0;
    }
    /**
   * Build DOM structure.
   */ build() {
        super.build();
        if (!this.hot || !this._element) {
            return;
        }
        const hot = this.hot;
        const rootElement = this._element;
        const { rootDocument } = hot;
        const itemsBoxWrapper = rootDocument.createElement('div');
        const selectionControl = new _base.BaseUI(hot, {
            className: 'htUISelectionControls',
            children: [
                _class_private_field_get(this, _selectAllUI),
                _class_private_field_get(this, _clearAllUI)
            ].filter((x)=>x !== null)
        });
        const searchEl = _class_private_field_get(this, _searchInput)?.element;
        const selectionEl = selectionControl.element;
        if (searchEl) {
            rootElement.appendChild(searchEl);
        }
        if (selectionEl) {
            rootElement.appendChild(selectionEl);
        }
        rootElement.appendChild(itemsBoxWrapper);
        _class_private_field_get(this, _itemsBox)?.destroy();
        (0, _element.addClass)(itemsBoxWrapper, 'htUIMultipleSelectHot');
        // Constructs and initializes a new Handsontable instance
        _class_private_field_set(this, _itemsBox, new hot.constructor(itemsBoxWrapper, {
            data: [
                []
            ],
            columns: [
                {
                    data: 'checked',
                    type: 'checkbox',
                    label: {
                        property: 'visualValue',
                        position: 'after'
                    }
                }
            ],
            beforeRenderer: (TD, row, col, prop, value, cellProperties)=>{
                const cp = cellProperties;
                TD.title = cp.instance.getDataAtRowProp(row, cp.label.property);
            },
            afterListen: ()=>{
                this.runLocalHooks('focus', this);
            },
            beforeOnCellMouseUp: ()=>{
                _class_private_field_get(this, _itemsBox)?.listen();
            },
            modifyColWidth: (width)=>{
                const minWidth = (_class_private_field_get(this, _itemsBox)?.container.scrollWidth ?? 0) - (0, _element.getScrollbarWidth)(rootDocument);
                if (width !== undefined && width < minWidth) {
                    return minWidth;
                }
                return width;
            },
            autoColumnSize: true,
            autoRowSize: false,
            hiddenRows: true,
            maxCols: 1,
            autoWrapCol: true,
            height: 110,
            copyPaste: false,
            disableVisualSelection: 'area',
            fillHandle: false,
            fragmentSelection: 'cell',
            tabMoves: {
                row: 1,
                col: 0
            },
            themeName: hot.getCurrentThemeName(),
            layoutDirection: hot.isRtl() ? 'rtl' : 'ltr'
        }));
        // The list is a nested instance, so it never gets a ThemeManager of its own (`core.ts` builds
        // one for a root instance only). Linked before `init()` renders the first checkbox, so its
        // ticks follow the grid's class-list or renderer mapping instead of the plain-glyph fallback.
        (0, _icons.linkIconSource)(_class_private_field_get(this, _itemsBox), hot);
        _class_private_field_get(this, _itemsBox).init();
        const shortcutManager = _class_private_field_get(this, _itemsBox).getShortcutManager();
        const gridContext = shortcutManager.getContext('grid');
        if (!gridContext) {
            return;
        }
        gridContext.removeShortcutsByKeys([
            'Tab'
        ]);
        gridContext.removeShortcutsByKeys([
            'Shift',
            'Tab'
        ]);
        gridContext.addShortcut({
            keys: [
                [
                    'Escape'
                ]
            ],
            callback: (event)=>{
                this.runLocalHooks('keydown', event, this);
            },
            group: SHORTCUTS_GROUP
        });
        gridContext.addShortcut({
            keys: [
                [
                    'Tab'
                ],
                [
                    'Shift',
                    'Tab'
                ]
            ],
            callback: (event)=>{
                _class_private_field_get(this, _itemsBox)?.deselectCell();
                this.runLocalHooks('keydown', event, this);
                this.runLocalHooks('listTabKeydown', event, this);
            },
            group: SHORTCUTS_GROUP
        });
    }
    /**
   * Focus element.
   */ focus() {
        if (this.isBuilt()) {
            _class_private_field_get(this, _itemsBox)?.listen();
        }
    }
    /**
   * Clears the list's cell selection, so a reopened menu shows no focus ring on the item the user
   * left focused earlier. The checked values are untouched - only the highlight goes. Tabbing out of
   * the list already does this; the menu closing is the other way the list stops being focused.
   */ deselect() {
        _class_private_field_get(this, _itemsBox)?.deselectCell();
    }
    /**
   * Reset DOM structure.
   */ reset() {
        _class_private_field_get(this, _searchInput)?.reset();
        _class_private_field_get(this, _selectAllUI)?.reset();
        _class_private_field_get(this, _clearAllUI)?.reset();
    }
    /**
   * Update DOM structure.
   */ update() {
        if (!this.isBuilt() || !_class_private_field_get(this, _itemsBox) || _class_private_field_get(this, _itemsBox).rootElement.offsetHeight === 0) {
            return;
        }
        _class_private_field_get(this, _itemsBox).updateSettings({
            data: valueToItems(_class_private_field_get(this, _items), this.options.value)
        });
        super.update();
    }
    /**
   * Destroy instance.
   */ destroy() {
        _class_private_field_get(this, _itemsBox)?.destroy();
        _class_private_field_get(this, _searchInput)?.destroy();
        _class_private_field_get(this, _clearAllUI)?.destroy();
        _class_private_field_get(this, _selectAllUI)?.destroy();
        _class_private_field_set(this, _searchInput, null);
        _class_private_field_set(this, _clearAllUI, null);
        _class_private_field_set(this, _selectAllUI, null);
        _class_private_field_set(this, _itemsBox, null);
        _class_private_field_get(this, _items).length = 0;
        _class_private_field_set(this, _lowerCaseItemValues, null);
        super.destroy();
    }
    /**
   * Initializes the multiple select UI component, creates child input and link components, and registers event hooks.
   */ constructor(hotInstance, options){
        super(hotInstance, (0, _object.extend)(MultipleSelectUI.DEFAULTS, options)), _class_private_method_init(this, _getLowerCaseItemValues), _class_private_method_init(this, _getUnlistedValue), _class_private_method_init(this, _onInput), _class_private_method_init(this, _onInputKeyDown), _class_private_method_init(this, _onSelectAllClick), _class_private_method_init(this, _onClearAllClick), _class_private_field_init(this, _items, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _itemsBox, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _lowerCaseItemValues, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _locale, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _searchInput, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _selectAllUI, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _clearAllUI, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _unlistedValue, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cleared, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _items, []), _class_private_field_set(this, _itemsBox, null), _class_private_field_set(this, _lowerCaseItemValues, null), _class_private_field_set(this, _locale, ''), _class_private_field_set(this, _searchInput, null), _class_private_field_set(this, _selectAllUI, null), _class_private_field_set(this, _clearAllUI, null), _class_private_field_set(this, _unlistedValue, null), _class_private_field_set(this, _cleared, false);
        _class_private_field_set(this, _searchInput, new _input.InputUI(hotInstance, {
            placeholder: _constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH,
            className: 'htUIMultipleSelectSearch'
        }));
        _class_private_field_set(this, _selectAllUI, new _link.LinkUI(hotInstance, {
            textContent: _constants.FILTERS_BUTTONS_SELECT_ALL,
            className: 'htUISelectAll'
        }));
        _class_private_field_set(this, _clearAllUI, new _link.LinkUI(hotInstance, {
            textContent: _constants.FILTERS_BUTTONS_CLEAR,
            className: 'htUIClearAll'
        }));
        this.registerHooks();
    }
}
function getLowerCaseItemValues() {
    if (_class_private_field_get(this, _lowerCaseItemValues) === null) {
        _class_private_field_set(this, _lowerCaseItemValues, _class_private_field_get(this, _items).map((item)=>(0, _string.localeLowerCase)(`${item.value}`, this.getLocale())));
    }
    return _class_private_field_get(this, _lowerCaseItemValues);
}
function getUnlistedValue() {
    if (_class_private_field_get(this, _unlistedValue) !== null) {
        return _class_private_field_get(this, _unlistedValue);
    }
    const value = this.options.value;
    if (!Array.isArray(value) || value.length === 0) {
        _class_private_field_set(this, _unlistedValue, []);
        return _class_private_field_get(this, _unlistedValue);
    }
    const isListed = (0, _utils.createArrayAssertion)(_class_private_field_get(this, _items).map((item)=>item.value));
    _class_private_field_set(this, _unlistedValue, value.filter((item)=>!isListed(item)));
    return _class_private_field_get(this, _unlistedValue);
}
function onInput(event) {
    const trimmed = (0, _element.eventTargetEl)(event).value.trim();
    const value = (0, _string.localeLowerCase)(trimmed, this.getLocale());
    const lowerCaseValues = _class_private_method_get(this, _getLowerCaseItemValues, getLowerCaseItemValues).call(this);
    if (this.options.searchMode === 'apply') {
        const hiddenRows = _class_private_field_get(this, _itemsBox)?.getPlugin('hiddenRows');
        const rowsToHide = [];
        if (hiddenRows) {
            hiddenRows.showRows(hiddenRows.getHiddenRows());
        }
        // The search term now owns the selection outright, so the values the list cannot show are no
        // longer part of it. Leaving them in would confirm a wider set than the box displays.
        this.options.value = [];
        _class_private_field_set(this, _unlistedValue, null);
        _class_private_field_set(this, _cleared, false);
        _class_private_field_get(this, _items).forEach((item, index)=>{
            item.checked = lowerCaseValues[index].indexOf(value) >= 0;
            if (!item.checked) {
                rowsToHide.push(index);
            }
        });
        if (hiddenRows) {
            hiddenRows.hideRows(rowsToHide);
        }
        _class_private_field_get(this, _itemsBox)?.render();
    } else {
        let filteredItems;
        if (value === '') {
            filteredItems = [
                ..._class_private_field_get(this, _items)
            ];
        } else {
            filteredItems = _class_private_field_get(this, _items).filter((item, index)=>lowerCaseValues[index].indexOf(value) >= 0);
        }
        _class_private_field_get(this, _itemsBox)?.loadData(filteredItems);
    }
}
function onInputKeyDown(event) {
    this.runLocalHooks('keydown', event, this);
    if ((0, _unicode.isKey)(event.keyCode, 'ARROW_DOWN')) {
        event.preventDefault();
        (0, _event.stopImmediatePropagation)(event);
        _class_private_field_get(this, _itemsBox)?.listen();
        _class_private_field_get(this, _itemsBox)?.selectCell(0, 0);
    }
}
function onSelectAllClick(event) {
    const changes = [];
    event.preventDefault();
    if (!_class_private_field_get(this, _itemsBox)) {
        return;
    }
    // "Select all" means the column stops filtering, so the selected values the list cannot show
    // have to go as well. Leaving them behind keeps `isSelectedAllValues()` false, and the column
    // would still export a condition and still read as filtered with every box ticked.
    this.options.value = [];
    _class_private_field_set(this, _unlistedValue, null);
    _class_private_field_set(this, _cleared, false);
    _class_private_field_get(this, _itemsBox).getSourceData().forEach((row, rowIndex)=>{
        row.checked = true;
        changes.push((0, _data.dataRowToChangesArray)(row, rowIndex)[0]);
    });
    _class_private_field_get(this, _itemsBox).setSourceDataAtCell(changes);
}
function onClearAllClick(event) {
    const changes = [];
    event.preventDefault();
    if (!_class_private_field_get(this, _itemsBox)) {
        return;
    }
    // Drop the selected values the list cannot show as well. Without this they would survive into
    // `getValue()` and the filter would keep matching rows the emptied box no longer accounts for.
    // Note this still unchecks only the rows the box currently holds, so with an active search term
    // the values it filtered out keep their state - long-standing behavior, unchanged here.
    this.options.value = [];
    _class_private_field_set(this, _unlistedValue, null);
    // An empty list plus an empty selection is ambiguous - it reads the same whether the column
    // filters nothing or excludes everything. Record that the user asked for the second one.
    _class_private_field_set(this, _cleared, true);
    _class_private_field_get(this, _itemsBox).getSourceData().forEach((row, rowIndex)=>{
        row.checked = false;
        changes.push((0, _data.dataRowToChangesArray)(row, rowIndex)[0]);
    });
    _class_private_field_get(this, _itemsBox).setSourceDataAtCell(changes);
}
const _default = MultipleSelectUI;
/**
 * Pick up object items based on selected values.
 *
 * @param {Array} availableItems Base collection to compare values.
 * @param {Array} selectedValue Flat array with selected values.
 * @returns {Array}
 */ function valueToItems(availableItems, selectedValue) {
    const arrayAssertion = (0, _utils.createArrayAssertion)(selectedValue);
    return availableItems.map((item)=>{
        item.checked = arrayAssertion(item.value);
        return item;
    });
}
/**
 * Convert all checked items into flat array.
 *
 * @param {Array} availableItems Base collection.
 * @returns {Array}
 */ function itemsToValue(availableItems) {
    const items = [];
    availableItems.forEach((item)=>{
        if (item.checked) {
            items.push(item.value);
        }
    });
    return items;
}
