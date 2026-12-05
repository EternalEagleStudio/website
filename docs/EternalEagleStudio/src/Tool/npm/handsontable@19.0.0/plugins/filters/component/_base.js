"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "BaseComponent", {
    enumerable: true,
    get: function() {
        return BaseComponent;
    }
});
const _array = require("../../../helpers/array");
const _errors = require("../../../helpers/errors");
const _object = require("../../../helpers/object");
const _localHooks = /*#__PURE__*/ _interop_require_default(require("../../../mixins/localHooks"));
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
function _interop_require_default(obj) {
    return obj && obj.__esModule ? obj : {
        default: obj
    };
}
var /**
   * Predicate supplied by the owning plugin, re-evaluated on every read of `isHiddenInMenu()`.
   *
   * It answers questions the `hidden` flag cannot, because they depend on state that changes
   * between menu openings rather than on a `hide()`/`show()` call - which column the menu was
   * opened on, or whether a data provider filters server-side.
   *
   * @type {function(): boolean | undefined}
   */ _hiddenWhen = /*#__PURE__*/ new WeakMap();
class BaseComponent {
    /**
   * Gets the list of elements from which the component is built.
   *
   * @returns {BaseUI[]}
   */ getElements() {
        return this.elements;
    }
    /**
   * Reset elements to its initial state.
   */ reset() {
        (0, _array.arrayEach)(this.elements, (ui)=>ui.reset());
    }
    /**
   * Hide component.
   */ hide() {
        this.hidden = true;
    }
    /**
   * Show component.
   */ show() {
        this.hidden = false;
    }
    /**
   * Check if component is hidden.
   *
   * Answers the `hide()`/`show()` flag ONLY. `hiddenWhen` is deliberately not folded in: this is
   * also what `Filters.restoreComponents()` tests, and a component that merely does not render for
   * the open column must still restore its state, or the state map keeps whatever it held when the
   * menu was last confirmed.
   *
   * @returns {boolean}
   */ isHidden() {
        return this.hot === null || this.hidden;
    }
    /**
   * Check if the component's menu item should render for the column the menu was opened on.
   *
   * Separate from `isHidden()` because the two questions have different answers and different
   * consumers: this one is re-evaluated per menu opening and is read only by the menu item
   * descriptor, so hiding an item never changes what the component stores.
   *
   * @returns {boolean}
   */ isHiddenInMenu() {
        if (this.isHidden()) {
            return true;
        }
        return typeof _class_private_field_get(this, _hiddenWhen) === 'function' && _class_private_field_get(this, _hiddenWhen).call(this);
    }
    /**
   * Restores the component state from the given physical column index. The method
   * internally calls the `setState` method. The state then is individually processed
   * by each component.
   *
   * @param {number} physicalColumn The physical column index.
   */ restoreState(physicalColumn) {
        if (this.state) {
            this.setState(this.state.getValueAtIndex(physicalColumn));
        }
    }
    /**
   * The custom logic for component state restoring.
   */ setState(_value) {
        (0, _errors.throwWithCause)('The state setting logic is not implemented');
    }
    /**
   * Saves the component state to the given physical column index. The method
   * internally calls the `getState` method, which returns the current state of
   * the component.
   *
   * @param {number} physicalColumn The physical column index.
   */ saveState(physicalColumn) {
        if (this.state) {
            this.state.setValueAtIndex(physicalColumn, this.getState());
        }
    }
    /**
   * The custom logic for component state gathering (for stateful components).
   */ getState() {
        (0, _errors.throwWithCause)('The state gathering logic is not implemented');
        return {};
    }
    /**
   * Returns the menu item descriptor for this component (used to add it to the dropdown menu).
   *
   * @returns {object}
   */ getMenuItemDescriptor() {
        (0, _errors.throwWithCause)('The menu item descriptor logic is not implemented');
        return {};
    }
    /**
   * Destroy element.
   */ destroy() {
        this.hot?.columnIndexMapper.unregisterMap(this.stateId);
        this.clearLocalHooks();
        (0, _array.arrayEach)(this.elements, (ui)=>ui.destroy());
        this.state = null;
        this.elements.length = 0;
        this.hot = null;
    }
    /**
   * Initializes the filter component with a Handsontable instance, assigns the component ID, and optionally registers a column index map for stateful components.
   */ constructor(hotInstance, { id, stateless = true, hiddenWhen }){
        _class_private_field_init(this, _hiddenWhen, {
            writable: true,
            value: void 0
        });
        /**
   * List of registered component UI elements.
   *
   * @type {Array}
   */ this.elements = [];
        /**
   * Flag which determines if element is hidden.
   *
   * @type {boolean}
   */ this.hidden = false;
        /**
   * The component states id.
   *
   * @type {string}
   */ this.stateId = '';
        this.hot = hotInstance;
        this.id = id;
        this.stateId = `Filters.component.${this.id}`;
        _class_private_field_set(this, _hiddenWhen, hiddenWhen);
        this.state = stateless ? null : this.hot.columnIndexMapper.createAndRegisterIndexMap(this.stateId, 'linkedPhysicalIndexToValue');
    }
}
(0, _object.mixin)(BaseComponent, _localHooks.default);
