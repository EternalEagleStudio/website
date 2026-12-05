"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ConditionComponent", {
    enumerable: true,
    get: function() {
        return ConditionComponent;
    }
});
const _element = require("../../../helpers/dom/element");
const _event = require("../../../helpers/dom/event");
const _array = require("../../../helpers/array");
const _unicode = require("../../../helpers/unicode");
const _object = require("../../../helpers/object");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _base = require("./_base");
const _constants1 = require("../constants");
const _input = require("../ui/input");
const _select = require("../ui/select");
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
   * The data type of the column the menu is open for, computed once by `reset()`.
   */ _columnType = /*#__PURE__*/ new WeakMap(), /**
   * Gets the native type of the argument inputs for the given condition. A condition shared by
   * several column types can declare a different type per column type, which takes precedence over
   * its own `inputType`.
   *
   * @param {object} command The condition descriptor.
   * @returns {string}
   */ _getInputType = /*#__PURE__*/ new WeakSet(), /**
   * On condition select listener.
   *
   * @param {object} command Menu item object (command).
   */ _onConditionSelect = /*#__PURE__*/ new WeakSet(), /**
   * Key down listener.
   *
   * @param {Event} event The DOM event object.
   */ _onInputKeyDown = /*#__PURE__*/ new WeakSet();
class ConditionComponent extends _base.BaseComponent {
    /**
   * Register all necessary hooks.
   *
   * @private
   */ registerHooks() {
        this.getSelectElement().addLocalHook('select', (command)=>_class_private_method_get(this, _onConditionSelect, onConditionSelect).call(this, command)).addLocalHook('afterClose', ()=>this.runLocalHooks('afterClose')).addLocalHook('tabKeydown', (event)=>this.runLocalHooks('selectTabKeydown', event));
        (0, _array.arrayEach)(this.getInputElements(), (input)=>{
            input.addLocalHook('keydown', (event)=>_class_private_method_get(this, _onInputKeyDown, onInputKeyDown).call(this, event));
        });
    }
    /**
   * Set state of the component.
   *
   * @param {object} value State to restore.
   */ setState(value) {
        this.reset();
        if (!value) {
            return;
        }
        const copyOfCommand = (0, _object.clone)(value.command);
        if (typeof copyOfCommand.name === 'string' && copyOfCommand.name.startsWith(_constants.FILTERS_CONDITIONS_NAMESPACE)) {
            copyOfCommand.name = this.hot?.getTranslatedPhrase(copyOfCommand.name) ?? copyOfCommand.name;
        }
        this.getSelectElement().setValue(copyOfCommand);
        const inputType = _class_private_method_get(this, _getInputType, getInputType).call(this, copyOfCommand);
        (0, _array.arrayEach)(value.args, (arg, index)=>{
            if (index > (copyOfCommand.inputsCount ?? 0) - 1) {
                return false;
            }
            const element = this.getInputElement(index);
            element.setType(inputType);
            element.setValue(arg);
            element[(copyOfCommand.inputsCount ?? 0) > index ? 'show' : 'hide']();
            if (!index) {
                this.hot?._registerTimeout(()=>element.focus(), 10);
            }
        });
    }
    /**
   * Export state of the component (get selected filter and filter arguments).
   *
   * @returns {object} Returns object where `command` key keeps used condition filter and `args` key its arguments.
   */ getState() {
        const command = this.getSelectElement().getValue() || (0, _conditionRegisterer.getConditionDescriptor)(_constants1.CONDITION_NONE);
        const args = [];
        (0, _array.arrayEach)(this.getInputElements(), (element, index)=>{
            if ((command.inputsCount ?? 0) > index) {
                args.push(element.getValue());
            }
        });
        return {
            command,
            args
        };
    }
    /**
   * Update state of component.
   *
   * @param {object} condition The condition object.
   * @param {object} condition.command The command object with condition name as `key` property.
   * @param {Array} condition.args An array of values to compare.
   * @param {number} column Physical column index.
   */ updateState(condition, column) {
        const command = condition ? (0, _conditionRegisterer.getConditionDescriptor)(condition.name) : (0, _conditionRegisterer.getConditionDescriptor)(_constants1.CONDITION_NONE);
        this.state?.setValueAtIndex(column, {
            command,
            args: condition ? condition.args : []
        });
        if (!condition) {
            (0, _array.arrayEach)(this.getInputElements(), (element)=>element.setValue(null));
        }
    }
    /**
   * Get select element.
   *
   * @returns {SelectUI}
   */ getSelectElement() {
        return this.elements.find((element)=>element instanceof _select.SelectUI);
    }
    /**
   * Get input element.
   *
   * @param {number} index Index an array of elements.
   * @returns {InputUI}
   */ getInputElement(index = 0) {
        return this.getInputElements()[index];
    }
    /**
   * Get input elements.
   *
   * @returns {Array}
   */ getInputElements() {
        return this.elements.filter((element)=>element instanceof _input.InputUI);
    }
    /**
   * Get menu object descriptor.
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
                    (0, _element.addClass)(wrapper.parentNode, 'htFiltersMenuCondition');
                    if (this.addSeparator) {
                        (0, _element.addClass)(wrapper.parentNode, 'border');
                    }
                }
                const label = this.hot?.rootDocument.createElement('div') ?? wrapper.ownerDocument.createElement('div');
                (0, _element.addClass)(label, 'htFiltersMenuLabel');
                label.textContent = value;
                wrapper.appendChild(label);
                // The SelectUI should not extend the menu width (it should adjust to the menu item width only).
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
        const selectedColumn = this.hot?.getPlugin('filters').getSelectedColumn() ?? null;
        // A copy, because `setItems()` translates the names in place and the descriptor is shared.
        let items = [
            {
                ...(0, _conditionRegisterer.getConditionDescriptor)(_constants1.CONDITION_NONE)
            }
        ];
        _class_private_field_set(this, _columnType, undefined);
        if (selectedColumn !== null && this.hot) {
            const { visualIndex } = selectedColumn;
            const filters = this.hot.getPlugin('filters');
            _class_private_field_set(this, _columnType, filters._getColumnDataType(visualIndex));
            items = filters._getConditionOptions(visualIndex, _class_private_field_get(this, _columnType));
        }
        (0, _array.arrayEach)(this.getInputElements(), (element)=>element.hide());
        this.getSelectElement().setItems(items);
        super.reset();
        // Select element as default 'None'
        this.getSelectElement().setValue(items[0]);
    }
    /**
   * Initializes the condition component with the given ID, display name, separator flag, and optional menu container.
   */ constructor(hotInstance, options){
        super(hotInstance, {
            id: options.id,
            stateless: false,
            hiddenWhen: options.hiddenWhen
        }), _class_private_method_init(this, _getInputType), _class_private_method_init(this, _onConditionSelect), _class_private_method_init(this, _onInputKeyDown), _class_private_field_init(this, _columnType, {
            writable: true,
            value: void 0
        }), /**
   * The name of the component.
   *
   * @type {string}
   */ this.name = '', /**
   * @type {boolean}
   */ this.addSeparator = false;
        this.name = options.name;
        this.addSeparator = options.addSeparator;
        this.elements.push(new _select.SelectUI(hotInstance, {
            menuContainer: options.menuContainer
        }));
        this.elements.push(new _input.InputUI(hotInstance, {
            placeholder: _constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE
        }));
        this.elements.push(new _input.InputUI(hotInstance, {
            placeholder: _constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE
        }));
        this.registerHooks();
    }
}
function getInputType(command) {
    if (command.inputTypeByColumnType) {
        const inputType = _class_private_field_get(this, _columnType) ? command.inputTypeByColumnType[_class_private_field_get(this, _columnType)] : undefined;
        if (inputType) {
            return inputType;
        }
    }
    return command.inputType ?? 'text';
}
function onConditionSelect(command) {
    const inputType = _class_private_method_get(this, _getInputType, getInputType).call(this, command);
    (0, _array.arrayEach)(this.getInputElements(), (element, index)=>{
        element.setType(inputType);
        element[(command.inputsCount ?? 0) > index ? 'show' : 'hide']();
        if (index === 0) {
            this.hot?._registerTimeout(()=>element.focus(), 10);
        }
    });
    this.runLocalHooks('change', command);
}
function onInputKeyDown(event) {
    if ((0, _unicode.isKey)(event.keyCode, 'ESCAPE')) {
        this.runLocalHooks('cancel');
        (0, _event.stopImmediatePropagation)(event);
    }
}
