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
import { Menu } from '../../../utils/menu/menu/index.mjs';
import { clone, extend } from '../../../helpers/object.mjs';
import { arrayEach } from '../../../helpers/array.mjs';
import { addClass, setAttribute } from '../../../helpers/dom/element.mjs';
import * as C from '../../../i18n/constants.mjs';
import { SEPARATOR } from '../../../utils/menu/predefinedItems/index.mjs';
import { BaseUI } from './_base.mjs';
import { A11Y_HIDDEN, A11Y_LISTBOX } from '../../../helpers/a11y.mjs';
import { syncIcon } from '../../../themes/engine/icons.mjs';
const CAPTION_ICON_CLASS_NAME = 'htUISelectCaptionIcon';
var /**
   * Instance of {@link Menu}.
   *
   * @type {Menu}
   */ _menu = /*#__PURE__*/ new WeakMap(), /**
   * List of available operator menu items displayed in the dropdown.
   */ _items = /*#__PURE__*/ new WeakMap(), /**
   * UI component that renders the currently selected operator label.
   */ _caption = /*#__PURE__*/ new WeakMap(), /**
   * Reference to the DOM element that displays the currently selected operator caption.
   */ _captionElement = /*#__PURE__*/ new WeakMap(), /**
   * Reference to the DOM element that displays the label text of the currently selected
   * operator, kept separate from `#captionElement` so updating the text never wipes the
   * caret icon appended as its sibling.
   */ _captionLabel = /*#__PURE__*/ new WeakMap(), /**
   * UI component that wraps the dropdown toggle and menu.
   */ _dropdown = /*#__PURE__*/ new WeakMap(), /**
   * On menu selected listener.
   *
   * @param {object} command Selected item.
   */ _onMenuSelect = /*#__PURE__*/ new WeakSet(), /**
   * On menu closed listener.
   */ _onMenuClosed = /*#__PURE__*/ new WeakSet(), /**
   * On element click listener.
   *
   * @private
   */ _onClick = /*#__PURE__*/ new WeakSet();
/**
 * @private
 * @class SelectUI
 */ export class SelectUI extends BaseUI {
    /**
   * Returns the default configuration options for the select UI component.
   */ static get DEFAULTS() {
        return clone({
            className: 'htUISelect',
            wrapIt: false,
            tabIndex: -1
        });
    }
    /**
   * Gets the instance of the Menu.
   *
   * @returns {Menu}
   */ getMenu() {
        return _class_private_field_get(this, _menu);
    }
    /**
   * Register all necessary hooks.
   */ registerHooks() {
        this.addLocalHook('click', ()=>_class_private_method_get(this, _onClick, onClick).call(this));
    }
    /**
   * Set options which can be selected in the list.
   *
   * @param {Array} items Array of objects with required keys `key` and `name`.
   */ setItems(items) {
        _class_private_field_set(this, _items, this.translateNames(items));
        if (_class_private_field_get(this, _menu)) {
            _class_private_field_get(this, _menu).setMenuItems(_class_private_field_get(this, _items));
        }
    }
    /**
   * Translate names of menu items.
   *
   * @param {Array} items Array of objects with required keys `key` and `name`.
   * @returns {Array} Items with translated `name` keys.
   */ translateNames(items) {
        arrayEach(items, (item)=>{
            const menuItem = item;
            menuItem.name = this.translateIfPossible(menuItem.name);
        });
        return items;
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
        _class_private_field_set(this, _menu, new Menu(hot, {
            className: 'htSelectUI htFiltersConditionsMenu',
            keepInViewport: false,
            // The list opens under its select and is placed by it, so it is moved up into the viewport and capped to it
            // by this option: `keepInViewport: true` would also flip it above or beside the select.
            scrollInViewport: true,
            standalone: true,
            container: this.options.menuContainer
        }));
        _class_private_field_get(this, _menu).setMenuItems(_class_private_field_get(this, _items));
        const caption = new BaseUI(hot, {
            className: 'htUISelectCaption',
            // No inner wrap element is needed here: the caption never listens to its own DOM events
            // (clicks are handled by the parent `SelectUI` element), and keeping the DOM flat lets the
            // label span and the caret icon (appended below) be direct, addressable children. `wrapIt:
            // false` also moves where `BaseUI#build()` registers the caption's own DOM event listeners
            // - onto `caption.element` itself instead of an inner wrapped child - which is harmless
            // here because nothing ever calls `caption.addLocalHook(...)` to consume them.
            wrapIt: false
        });
        const dropdown = new BaseUI(hot, {
            className: 'htUISelectDropdown'
        });
        _class_private_field_set(this, _caption, caption);
        _class_private_field_set(this, _captionElement, caption.element);
        _class_private_field_set(this, _dropdown, dropdown);
        if (_class_private_field_get(this, _captionElement)) {
            // The label text lives in its own child so `update()` can rewrite it with `textContent`
            // without wiping the caret icon appended as its sibling - assigning `textContent` on
            // `#captionElement` itself would remove every child, icon included, on the very next
            // condition change (see `update()`).
            _class_private_field_set(this, _captionLabel, hot.rootDocument.createElement('span'));
            addClass(_class_private_field_get(this, _captionLabel), 'htUISelectCaptionLabel');
            _class_private_field_get(this, _captionElement).appendChild(_class_private_field_get(this, _captionLabel));
            syncIcon(hot, _class_private_field_get(this, _captionElement), CAPTION_ICON_CLASS_NAME, 'selectArrow');
        }
        if (hot.getSettings().ariaTags) {
            const dropdownEl = dropdown.element;
            if (dropdownEl) {
                setAttribute(dropdownEl, [
                    A11Y_HIDDEN()
                ]);
            }
            setAttribute(rootElement, [
                A11Y_LISTBOX()
            ]);
        }
        arrayEach([
            caption,
            dropdown
        ], (element)=>{
            const el = element.element;
            if (el) {
                rootElement.appendChild(el);
            }
        });
        _class_private_field_get(this, _menu).addLocalHook('select', (command)=>_class_private_method_get(this, _onMenuSelect, onMenuSelect).call(this, command));
        _class_private_field_get(this, _menu).addLocalHook('afterClose', ()=>_class_private_method_get(this, _onMenuClosed, onMenuClosed).call(this));
        this.update();
    }
    /**
   * Re-applies the theme's current icon mapping to the caret. The caption element is built once
   * and reused for the life of the plugin, so this is what lets a runtime `icons` remap reach it
   * (called on every menu show). A no-op unless the theme's icons revision moved.
   */ refreshIcons() {
        if (this.hot && _class_private_field_get(this, _captionElement)) {
            syncIcon(this.hot, _class_private_field_get(this, _captionElement), CAPTION_ICON_CLASS_NAME, 'selectArrow');
        }
    }
    /**
   * Update DOM structure.
   */ update() {
        if (!this.isBuilt()) {
            return;
        }
        let conditionName;
        if (this.options.value) {
            conditionName = this.options.value.name;
        } else {
            conditionName = _class_private_field_get(this, _menu)?.hot?.getTranslatedPhrase(C.FILTERS_CONDITIONS_NONE);
        }
        if (_class_private_field_get(this, _captionLabel)) {
            _class_private_field_get(this, _captionLabel).textContent = conditionName ?? null;
        }
        super.update();
    }
    /**
   * Open select dropdown menu with available options.
   */ openOptions() {
        const el = this.element;
        if (!el) {
            return;
        }
        const rect = el.getBoundingClientRect();
        if (_class_private_field_get(this, _menu)) {
            _class_private_field_get(this, _menu).open();
            _class_private_field_get(this, _menu).setPosition({
                left: this.hot?.isLtr() ? rect.left - 5 : rect.left - 31,
                top: rect.top - 1,
                width: rect.width,
                height: rect.height
            }, ()=>el.isConnected ? el.getBoundingClientRect() : null);
            _class_private_field_get(this, _menu)?.getNavigator()?.toFirstItem();
            _class_private_field_get(this, _menu)?.getKeyboardShortcutsCtrl()?.addCustomShortcuts([
                {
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
                        this.closeOptions();
                        this.runLocalHooks('tabKeydown', event);
                    }
                },
                {
                    keys: [
                        [
                            'Control/Meta',
                            'A'
                        ]
                    ],
                    callback: ()=>false
                }
            ]);
        }
    }
    /**
   * Close select dropdown menu.
   */ closeOptions() {
        if (_class_private_field_get(this, _menu)) {
            _class_private_field_get(this, _menu).close();
        }
    }
    /**
   * Focus element.
   */ focus() {
        if (this.isBuilt()) {
            this.element?.focus();
        }
    }
    /**
   * Destroy instance.
   */ destroy() {
        if (_class_private_field_get(this, _menu)) {
            _class_private_field_get(this, _menu).destroy();
            _class_private_field_set(this, _menu, null);
        }
        if (_class_private_field_get(this, _caption)) {
            _class_private_field_get(this, _caption).destroy();
        }
        if (_class_private_field_get(this, _dropdown)) {
            _class_private_field_get(this, _dropdown).destroy();
        }
        super.destroy();
    }
    /**
   * Initializes the select UI component and registers event hooks for dropdown interaction.
   */ constructor(hotInstance, options){
        super(hotInstance, extend(SelectUI.DEFAULTS, options)), _class_private_method_init(this, _onMenuSelect), _class_private_method_init(this, _onMenuClosed), _class_private_method_init(this, _onClick), _class_private_field_init(this, _menu, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _items, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _caption, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _captionElement, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _captionLabel, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dropdown, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _menu, null), _class_private_field_set(this, _items, []), _class_private_field_set(this, _caption, null), _class_private_field_set(this, _captionElement, null), _class_private_field_set(this, _captionLabel, null), _class_private_field_set(this, _dropdown, null);
        this.registerHooks();
    }
}
function onMenuSelect(command) {
    if (command.name !== SEPARATOR) {
        this.options.value = command;
        this.update();
        this.runLocalHooks('select', this.options.value);
    }
}
function onMenuClosed() {
    this.runLocalHooks('afterClose');
}
function onClick() {
    this.openOptions();
}
