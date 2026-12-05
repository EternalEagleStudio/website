"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ValueComponent", {
    enumerable: true,
    get: function() {
        return ValueComponent;
    }
});
const _element = require("../../../helpers/dom/element");
const _event = require("../../../helpers/dom/event");
const _array = require("../../../helpers/array");
const _unicode = require("../../../helpers/unicode");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _utils = require("../utils");
const _sortComparators = require("../sortComparators");
const _base = require("./_base");
const _multipleSelect = require("../ui/multipleSelect");
const _constants1 = require("../constants");
const _conditionRegisterer = require("../conditionRegisterer");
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
var /**
   * Points the value list at the locale of the column whose menu is open, which is the only column
   * this component ever displays.
   *
   * The list lowercases the search term and every listed value with it, so it has to track the
   * column's current `locale` rather than one recorded earlier - `updateSettings({ locale })` does
   * not reach the plugin (`locale` is not one of its `SETTING_KEYS`), so nothing would refresh a
   * stored copy.
   */ _applyColumnLocale = /*#__PURE__*/ new WeakSet(), /**
   * Drops the selected values that no longer appear anywhere in the column.
   *
   * A value leaves the item list for two very different reasons, and they must not be treated
   * alike: another column's filter hides its rows, in which case it has to survive; or it was
   * edited away, in which case keeping it strands a value the list can never show again.
   *
   * Only the column's own values are normalized (`unifyColumnValues` applies `toEmptyString`); the
   * stored selection is compared as written. That is deliberate. `getDataMapAtColumn()` normalizes
   * every cell value the same way, so a selection naming a blank as a raw `null` - which only the
   * public `addCondition()` can produce, never the dropdown - matches no row to begin with, and
   * neither checks the blank in the list. Dropping it is the point: it is a value the user can
   * never see or untick.
   *
   * @param {number} physicalColumn The physical column index the selection belongs to.
   * @param {Array} selectedArgs The stored selection.
   * @param {object} stateInfo The state payload, carrying the full-column reader.
   * @returns {Array} The selection without the values that left the column.
   */ _pruneToExistingValues = /*#__PURE__*/ new WeakSet(), /**
   * Builds the item list shown in the "filter by value" box for a single column.
   *
   * @param {Array} filteredRows Data-map entries of the rows the list is built from.
   * @param {Array} selectedArgs Values that stay checked.
   * @returns {{itemsSnapshot: Array}} The item list, each entry carrying its checked flag.
   */ _buildItemsSnapshot = /*#__PURE__*/ new WeakSet(), /**
   * Key down listener.
   *
   * @param {Event} event The DOM event object.
   */ _onInputKeyDown = /*#__PURE__*/ new WeakSet(), /**
   * Trigger the `modifyFiltersMultiSelectValue` hook.
   *
   * Passes the list item's source `value` as a third argument so
   * `#onModifyDisplayedValue` can skip formatters on the empty bucket.
   * App handlers that declare two parameters ignore it.
   *
   * @param {object} item Item from the multiple select list.
   * @param {Map|null} metaMap Map of row meta objects, or `null` when the hook is not registered.
   */ _triggerModifyMultipleSelectionValueHook = /*#__PURE__*/ new WeakSet(), /**
   * Modify the value displayed in the multiple select list.
   *
   * Returns early when `item.value === ''`. `toVisualValue` already replaced
   * that bucket with the translated `(Blank cells)` label; running a
   * `valueFormatter` would hash it (password) or turn it into `#bad-value#`
   * (date/time).
   *
   * @param {*} value The list label (`visualValue`).
   * @param {object} meta The cell meta object.
   * @param {*} [itemValue] The list item's source `value` (not `visualValue`).
   * @returns {*} Returns the modified value.
   */ _onModifyDisplayedValue = /*#__PURE__*/ new WeakMap();
class ValueComponent extends _base.BaseComponent {
    /**
   * Register all necessary hooks.
   *
   * @private
   */ registerHooks() {
        this.getMultipleSelectElement().addLocalHook('keydown', (event)=>_class_private_method_get(this, _onInputKeyDown, onInputKeyDown).call(this, event)).addLocalHook('listTabKeydown', (event)=>this.runLocalHooks('listTabKeydown', event));
        // A negative order index keeps the formatter ahead of the application's own listeners, which expect
        // the formatted label. The component is rebuilt on every enable, so without it a rebuilt listener
        // would land after them and format the label they already changed.
        this.hot?.addHook('modifyFiltersMultiSelectValue', _class_private_field_get(this, _onModifyDisplayedValue), -1);
    }
    /**
   * Destroy the component and take its `modifyFiltersMultiSelectValue` listener off the grid.
   *
   * The plugin builds a new component on every enable, so a listener left behind would run
   * the formatter once more on the label the next one already formatted.
   */ destroy() {
        this.hot?.removeHook('modifyFiltersMultiSelectValue', _class_private_field_get(this, _onModifyDisplayedValue));
        super.destroy();
    }
    /**
   * Gets the list of elements from which the component is built.
   *
   * @returns {BaseUI[]}
   */ getElements() {
        const selectElement = this.getMultipleSelectElement();
        return [
            selectElement.getSearchInputElement(),
            selectElement.getSelectAllElement(),
            selectElement.getClearAllElement(),
            this.getMultipleSelectElement()
        ];
    }
    /**
   * Set state of the component.
   *
   * @param {object} value The component value.
   */ setState(value) {
        if (value && value.command.key === _constants1.CONDITION_BY_VALUE) {
            // The snapshot replaces the list, so only the surrounding UI is reset - rebuilding the list
            // from the data first would read the whole column just to throw the result away.
            super.reset();
            const select = this.getMultipleSelectElement();
            select.setItems(value.itemsSnapshot);
            select.setValue(value.args[0]);
            // A restored `by_value` state with nothing selected is the record of a deliberate "Select none" -
            // the condition exists, it just excludes every value. This is the only place that knows it:
            // `reset()` runs for a column carrying no condition, where an empty list means the opposite
            // and must not turn a column the user never filtered into one that hides every row.
            select.setCleared(Array.isArray(value.args[0]) && value.args[0].length === 0);
            // Read from the column, never from the restored state. `saveState()` REPLACES the entry
            // `updateState()` wrote, so a locale carried in the state would have to be re-supplied by
            // `getState()`, whose only source is the select this line just set - a loop that pins the
            // column to whatever locale it had when the filter was first confirmed (DEV-2666).
            _class_private_method_get(this, _applyColumnLocale, applyColumnLocale).call(this);
            return;
        }
        this.reset();
    }
    /**
   * Export state of the component (get selected filter and filter arguments).
   *
   * @returns {object} Returns object where `command` key keeps used condition filter and `args` key its arguments.
   */ getState() {
        const select = this.getMultipleSelectElement();
        const availableItems = select.getItems();
        // `isSelectedAllValues()` compares the item list against the whole selection, so it already
        // answers `true` for an empty list with nothing selected. Testing the list for emptiness on its
        // own would report "no condition" while values the list cannot show are still excluding rows.
        return {
            command: {
                key: select.isSelectedAllValues() ? _constants1.CONDITION_NONE : _constants1.CONDITION_BY_VALUE
            },
            args: [
                select.getValue()
            ],
            itemsSnapshot: availableItems
        };
    }
    /**
   * Update state of component.
   *
   * @param {object} stateInfo Information about state containing stack of edited column,
   * stack of dependent conditions and the data factory. It's described by object containing keys:
   * `editedConditionStack`, `dependentConditionStacks` and `filteredRowsFactory`.
   */ updateState(stateInfo) {
        const updateColumnState = (physicalColumn, conditions, filteredRowsFactory, conditionsStack)=>{
            const [firstByValueCondition] = (0, _array.arrayFilter)(conditions, (condition)=>condition.name === _constants1.CONDITION_BY_VALUE);
            const state = {};
            if (firstByValueCondition) {
                const filteredRows = filteredRowsFactory(physicalColumn, conditionsStack);
                const selectedArgs = firstByValueCondition.args[0];
                const { itemsSnapshot } = _class_private_method_get(this, _buildItemsSnapshot, buildItemsSnapshot).call(this, filteredRows, selectedArgs);
                // The whole selection, minus the values that have left the column altogether, and copied so
                // the component state, `options.value` and the condition collection stop sharing one array.
                // `itemsSnapshot` already carries the checked flags for the visible values; the rest has to
                // survive so that confirming a narrowed list does not shrink the condition to what is on
                // screen. Keeping a value that exists nowhere would be worse than losing it: the list could
                // never show it again, so "select all" could never empty the column and the header would
                // read as filtered for good.
                state.args = [
                    _class_private_method_get(this, _pruneToExistingValues, pruneToExistingValues).call(this, physicalColumn, selectedArgs, stateInfo)
                ];
                state.command = (0, _conditionRegisterer.getConditionDescriptor)(_constants1.CONDITION_BY_VALUE);
                state.itemsSnapshot = itemsSnapshot;
            } else {
                state.args = [];
                state.command = (0, _conditionRegisterer.getConditionDescriptor)(_constants1.CONDITION_NONE);
            }
            this.state?.setValueAtIndex(physicalColumn, state);
        };
        // Both columns are refreshed the same way: the value list is rebuilt so newly introduced values
        // show up, and the checked set stays whatever the user picked, narrowed to the values that still
        // exist. Nothing here may re-select a value on the user's behalf - that is what made an edit in a
        // filtered column add its new value to the condition (issue #6471), and what leaked the edited
        // column's value set into the dependent column (issue #8874).
        updateColumnState(stateInfo.editedConditionStack.column, stateInfo.editedConditionStack.conditions, stateInfo.filteredRowsFactory);
        // Update the next "by_value" component (filter column conditions added after this condition).
        // Its list of values has to be updated. As the new values by default are unchecked,
        // the further component update is unnecessary.
        if (stateInfo.dependentConditionStacks.length) {
            updateColumnState(stateInfo.dependentConditionStacks[0].column, stateInfo.dependentConditionStacks[0].conditions, stateInfo.filteredRowsFactory, stateInfo.editedConditionStack);
        }
    }
    /**
   * Get multiple select element.
   *
   * @returns {MultipleSelectUI}
   */ getMultipleSelectElement() {
        return this.elements.find((element)=>element instanceof _multipleSelect.MultipleSelectUI);
    }
    /**
   * Get object descriptor for menu item entry.
   *
   * @returns {object}
   */ getMenuItemDescriptor() {
        return {
            key: this.id,
            name: this.name,
            isCommand: false,
            disableSelection: true,
            hidden: ()=>this.isHiddenInMenu(),
            renderer: (hot, wrapper, row, col, prop, value)=>{
                if ((0, _element.isHTMLElement)(wrapper.parentNode)) {
                    (0, _element.addClass)(wrapper.parentNode, 'htFiltersMenuValue');
                }
                const label = this.hot?.rootDocument.createElement('div') ?? wrapper.ownerDocument.createElement('div');
                (0, _element.addClass)(label, 'htFiltersMenuLabel');
                label.textContent = value;
                wrapper.appendChild(label);
                // The MultipleSelectUI should not extend the menu width (it should adjust to the menu item width only).
                // That's why it's skipped from rendering when the GhostTable tries to render it.
                if (!wrapper.parentElement?.hasAttribute('ghost-table')) {
                    (0, _array.arrayEach)(this.elements, (ui)=>{
                        const el = ui.element;
                        if (el) {
                            wrapper.appendChild(el);
                        }
                    });
                }
                return wrapper;
            }
        };
    }
    /**
   * Reset elements to their initial state.
   */ reset() {
        const defaultBlankCellValue = this.hot?.getTranslatedPhrase(_constants.FILTERS_VALUES_BLANK_CELLS) ?? '';
        const rowEntries = this._getColumnVisibleValues();
        const rowValues = rowEntries.map((entry)=>entry.value);
        const rowMetaMap = this.hot?.hasHook('modifyFiltersMultiSelectValue') ? new Map(rowEntries.map((row)=>[
                row.value,
                row.meta
            ])) : null;
        const columnMeta = rowEntries[0]?.meta;
        const comparator = (0, _sortComparators.getSortComparatorForMeta)(columnMeta);
        const values = (0, _utils.unifyColumnValues)(rowValues, comparator);
        const items = (0, _utils.intersectValues)(values, values, defaultBlankCellValue, (item)=>{
            _class_private_method_get(this, _triggerModifyMultipleSelectionValueHook, triggerModifyMultipleSelectionValueHook).call(this, item, rowMetaMap);
        });
        this.getMultipleSelectElement().setItems(items);
        super.reset();
        this.getMultipleSelectElement().setValue(values);
        _class_private_method_get(this, _applyColumnLocale, applyColumnLocale).call(this);
    }
    /**
   * Gets the values the list is built from for the currently selected column. The plugin decides
   * which rows those are - a filtered column skips its own conditions (issue #12226).
   *
   * @returns {Array} Array of objects with `value` and `meta`, one per row.
   * @private
   */ _getColumnVisibleValues() {
        const filtersPlugin = this.hot?.getPlugin('filters');
        const selectedColumn = filtersPlugin?.getSelectedColumn() ?? null;
        if (!filtersPlugin || selectedColumn === null) {
            return [];
        }
        return filtersPlugin._getValueListDataAtColumn(selectedColumn.visualIndex);
    }
    /**
   * Initializes the value component with the given ID, display name, search mode, and optional visibility predicate.
   */ constructor(hotInstance, options){
        super(hotInstance, {
            id: options.id,
            stateless: false,
            hiddenWhen: options.hiddenWhen
        }), _class_private_method_init(this, _applyColumnLocale), _class_private_method_init(this, _pruneToExistingValues), _class_private_method_init(this, _buildItemsSnapshot), _class_private_method_init(this, _onInputKeyDown), _class_private_method_init(this, _triggerModifyMultipleSelectionValueHook), _class_private_field_init(this, _onModifyDisplayedValue, {
            writable: true,
            value: void 0
        }), /**
   * The name of the component.
   *
   * @type {string}
   */ this.name = '', _class_private_field_set(this, _onModifyDisplayedValue, (value, meta, itemValue)=>{
            if ((0, _utils.isBlankFilterListValue)(itemValue)) {
                return value;
            }
            if (meta.valueFormatter) {
                return meta.valueFormatter(value, meta);
            }
            return value;
        });
        this.name = options.name;
        this.searchMode = options.searchMode;
        this.elements.push(new _multipleSelect.MultipleSelectUI(hotInstance, {
            searchMode: this.searchMode
        }));
        this.registerHooks();
    }
}
function applyColumnLocale() {
    const selectedColumn = this.hot?.getPlugin('filters').getSelectedColumn() ?? null;
    if (selectedColumn !== null) {
        this.getMultipleSelectElement().setLocale(this.hot?.getCellMetaTransient(0, selectedColumn.visualIndex).locale);
    }
}
function pruneToExistingValues(physicalColumn, selectedArgs, stateInfo) {
    const columnValuesFactory = stateInfo.columnValuesFactory;
    if (typeof columnValuesFactory !== 'function' || selectedArgs.length === 0) {
        return [
            ...selectedArgs
        ];
    }
    const columnRows = columnValuesFactory(physicalColumn);
    const comparator = (0, _sortComparators.getSortComparatorForMeta)(columnRows[0]?.meta);
    const existingValues = (0, _utils.unifyColumnValues)((0, _array.arrayMap)(columnRows, (row)=>row.value), comparator);
    const exists = (0, _utils.createArrayAssertion)(existingValues);
    return selectedArgs.filter((value)=>exists(value));
}
function buildItemsSnapshot(filteredRows, selectedArgs) {
    const defaultBlankCellValue = this.hot?.getTranslatedPhrase(_constants.FILTERS_VALUES_BLANK_CELLS) ?? '';
    const rowValues = (0, _array.arrayMap)(filteredRows, (row)=>row.value);
    // The map feeds only the `modifyFiltersMultiSelectValue` hook. Building it costs one
    // meta-pipeline read per filtered row, so skip it when the hook is not registered.
    // The entry's own `meta` is used rather than a fresh read: `row.row` and `physicalColumn` are
    // both physical, while `getCellMetaTransient` takes visual coordinates, so re-reading handed the
    // hook another cell's meta under any sort or filter. `reset()` reads `row.meta` for the same
    // purpose, and now both paths agree.
    const rowMetaMap = this.hot?.hasHook('modifyFiltersMultiSelectValue') ? new Map(filteredRows.map((row)=>[
            row.value,
            row.meta
        ])) : null;
    const columnMeta = filteredRows[0]?.meta;
    const comparator = (0, _sortComparators.getSortComparatorForMeta)(columnMeta);
    const unifiedRowValues = (0, _utils.unifyColumnValues)(rowValues, comparator);
    const itemsSnapshot = (0, _utils.intersectValues)(unifiedRowValues, selectedArgs, defaultBlankCellValue, (item)=>{
        _class_private_method_get(this, _triggerModifyMultipleSelectionValueHook, triggerModifyMultipleSelectionValueHook).call(this, item, rowMetaMap);
    });
    return {
        itemsSnapshot
    };
}
function onInputKeyDown(event) {
    if ((0, _unicode.isKey)(event.keyCode, 'ESCAPE')) {
        this.runLocalHooks('cancel');
        (0, _event.stopImmediatePropagation)(event);
    }
    if ((0, _unicode.isKey)(event.keyCode, 'ENTER')) {
        if (this.searchMode === 'apply') {
            this.runLocalHooks('accept');
        }
        (0, _event.stopImmediatePropagation)(event);
    }
}
function triggerModifyMultipleSelectionValueHook(item, metaMap) {
    if (metaMap && this.hot?.hasHook('modifyFiltersMultiSelectValue')) {
        item.visualValue = this.hot?.runHooks('modifyFiltersMultiSelectValue', item.visualValue, metaMap.get(item.value), item.value);
    }
}
