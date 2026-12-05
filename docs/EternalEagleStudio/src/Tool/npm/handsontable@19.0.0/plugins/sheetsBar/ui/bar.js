"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "SheetsBarUI", {
    enumerable: true,
    get: function() {
        return SheetsBarUI;
    }
});
const _template = require("../../../helpers/dom/template");
const _object = require("../../../helpers/object");
const _localHooks = /*#__PURE__*/ _interop_require_default(require("../../../mixins/localHooks"));
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _element = require("../../../helpers/dom/element");
const _uiContainerTheme = require("../../../utils/uiContainerTheme");
const _a11y = require("../../../helpers/a11y");
const _activation = require("./activation");
const _overflow = require("./overflow");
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
/**
 * The `syncIcon()` slot class of the one icon inside each of the bar's buttons.
 *
 * @type {string}
 */ const BUTTON_ICON_SLOT_CLASS = 'ht-sheets-bar__button-icon';
const TEMPLATE = {
    tag: 'div',
    ref: 'container',
    className: 'ht-sheets-bar handsontable',
    children: [
        {
            tag: 'div',
            className: 'ht-sheets-bar__inner',
            children: [
                {
                    tag: 'div',
                    ref: 'controls',
                    className: 'ht-sheets-bar__controls',
                    children: [
                        {
                            tag: 'button',
                            ref: 'addButton',
                            className: 'ht-sheets-bar__button ht-sheets-bar__add',
                            attrs: {
                                type: 'button'
                            }
                        },
                        {
                            tag: 'button',
                            ref: 'allButton',
                            className: 'ht-sheets-bar__button ht-sheets-bar__all',
                            attrs: {
                                type: 'button'
                            }
                        }
                    ]
                },
                {
                    tag: 'div',
                    ref: 'tabStrip',
                    className: 'ht-sheets-bar__tabs'
                },
                {
                    tag: 'div',
                    ref: 'tabsSizer',
                    className: 'ht-sheets-bar__tabs-sizer',
                    attrs: {
                        'aria-hidden': 'true'
                    }
                },
                {
                    tag: 'div',
                    ref: 'pagingSection',
                    className: 'ht-sheets-bar__paging',
                    attrs: {
                        hidden: ''
                    },
                    children: [
                        {
                            tag: 'button',
                            ref: 'pagePrev',
                            className: 'ht-sheets-bar__button ht-sheets-bar__page-prev',
                            attrs: {
                                type: 'button'
                            }
                        },
                        {
                            tag: 'button',
                            ref: 'pageNext',
                            className: 'ht-sheets-bar__button ht-sheets-bar__page-next',
                            attrs: {
                                type: 'button'
                            }
                        }
                    ]
                }
            ]
        }
    ]
};
var /**
   * The collected element references.
   */ _refs = /*#__PURE__*/ new WeakMap(), _rootDocument = /*#__PURE__*/ new WeakMap(), _uiContainer = /*#__PURE__*/ new WeakMap(), _isRtl = /*#__PURE__*/ new WeakMap(), /**
   * Current theme class name.
   */ _themeName = /*#__PURE__*/ new WeakMap(), /**
   * The theme engine's scope class for the grid, `undefined` without the theme engine.
   */ _themeScopeClassName = /*#__PURE__*/ new WeakMap(), _phraseTranslator = /*#__PURE__*/ new WeakMap(), _a11yAnnouncer = /*#__PURE__*/ new WeakMap(), _ariaTags = /*#__PURE__*/ new WeakMap(), _syncIcon = /*#__PURE__*/ new WeakMap(), /**
   * Scrolls the bar just far enough to show a focused element whole, when the bar is narrower than its minimum
   * and scrolls inside the grid's container. The browser's own focus scroll leaves an element that is partly in
   * view where it is, so a control the keyboard reached could stay cut at the bar's edge. The element is measured
   * by its fractional box, and the offset is rounded away from it, because `scrollLeft` snaps to whole pixels.
   * Only keyboard focus is revealed (`:focus-visible`): the browser does not scroll for a press either, and a
   * scroll between a press and its release moved the clicked tab away, so the click landed elsewhere.
   *
   * @param {EventTarget|null} target The element that took the focus.
   */ _revealInBar = /*#__PURE__*/ new WeakSet(), /**
   * Builds the DOM from the template, labels the controls, wires click listeners,
   * and mounts into the custom container when one was provided. The button icons are
   * mask-image glyphs supplied by the theme stylesheets, with dedicated mirrored
   * variants selected by the `dir` attribute set on the container under RTL.
   */ _install = /*#__PURE__*/ new WeakSet(), /**
   * Installs the icon elements into the add, all-sheets and paging buttons, or re-applies the
   * theme's mapping to the ones already there. Safe to call repeatedly: `syncIcon()` keeps
   * exactly one icon per button.
   */ _installIcons = /*#__PURE__*/ new WeakSet();
class SheetsBarUI {
    /**
   * Returns the bar's root container element.
   */ getContainer() {
        return _class_private_field_get(this, _refs).container;
    }
    /**
   * Returns the tab strip host element (consumed by the TabStrip module).
   */ getTabStripElement() {
        return _class_private_field_get(this, _refs).tabStrip;
    }
    /**
   * Returns the bar's Tab stops in tab order: the live buttons and the one tab of the strip that
   * holds its stop. Hidden sections, spent paging arrows and the other tabs (`tabindex="-1"`,
   * reached with the arrow keys) are left out.
   *
   * @returns {HTMLElement[]} The controls the focus can land on.
   */ getFocusableElements() {
        return Array.from(this.getContainer().querySelectorAll('button, .ht-sheets-bar__tab')).filter((element)=>element.closest('[hidden]') === null && !element.classList.contains(_overflow.DISABLED_CLASS) && element.tabIndex >= 0);
    }
    /**
   * Returns the collected refs for sibling ui/ modules.
   */ getRefs() {
        return _class_private_field_get(this, _refs);
    }
    /**
   * Announces a message to assistive technology.
   *
   * @param {string} message The message.
   * @param {'assertive'|'polite'} [politeness='assertive'] How urgently it interrupts the screen
   *   reader: a status message passes `'polite'`.
   */ announce(message, politeness = 'assertive') {
        _class_private_field_get(this, _a11yAnnouncer).call(this, message, politeness);
    }
    /**
   * Translates a phrase key with optional interpolation arguments.
   */ translate(key, args) {
        return _class_private_field_get(this, _phraseTranslator).call(this, key, args);
    }
    /**
   * Re-applies the translated control labels, for a grid whose language changed after the
   * bar was built.
   */ refreshLabels() {
        const { addButton, allButton, tabStrip, pagePrev, pageNext } = _class_private_field_get(this, _refs);
        (0, _element.setAttribute)(addButton, [
            (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_ADD_SHEET))
        ]);
        (0, _element.setAttribute)(allButton, [
            (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_ALL_SHEETS))
        ]);
        (0, _element.setAttribute)(pagePrev, [
            (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_PAGE_PREV))
        ]);
        (0, _element.setAttribute)(pageNext, [
            (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_PAGE_NEXT))
        ]);
        if (_class_private_field_get(this, _ariaTags)) {
            (0, _element.setAttribute)(tabStrip, [
                (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_SECTION))
            ]);
        }
    }
    /**
   * Toggles the `+` / `≡` controls section.
   */ setControlsVisible(visible) {
        _class_private_field_get(this, _refs).controls.hidden = !visible;
    }
    /**
   * Brings the add, all-sheets and paging-arrow icons in step with the theme after a theme
   * change. An icon whose mapping did not move is left alone (`syncIcon()` checks the theme's
   * icons revision), so a color-scheme or density switch rebuilds nothing.
   */ refreshIcons() {
        if (_class_private_field_get(this, _refs)) {
            _class_private_method_get(this, _installIcons, installIcons).call(this);
        }
    }
    /**
   * Swaps the theme classes on the container, for a bar in a custom `uiContainer` only. A bar in
   * a layout slot sits inside the grid's root wrapper and takes the theme from it, together with
   * the grid's `colorScheme` and `density`, which the theme engine scopes to that wrapper. A
   * theme class of its own matched the theme's base rules again on the bar and reset both to the
   * theme's defaults, so a dark grid had a light bar. In a `uiContainer` the bar gets the theme
   * engine's scope class beside the theme class for the same reason (`applyUiContainerTheme()`).
   * Pagination does the same.
   *
   * @param {string} [themeName] The grid's theme class.
   * @param {string} [scopeClassName] The theme engine's scope class for the grid.
   */ updateTheme(themeName, scopeClassName) {
        _class_private_field_set(this, _themeName, themeName);
        _class_private_field_set(this, _themeScopeClassName, scopeClassName);
        if (_class_private_field_get(this, _uiContainer)) {
            (0, _uiContainerTheme.applyUiContainerTheme)(this.getContainer(), themeName, scopeClassName);
        }
    }
    /**
   * Gives the tabs pane the minimum width of the widest tab. A hidden, zero-height sizer in the bar's row spans
   * the tabs pane and the paging arrows and holds one line per sheet name, with a tab's padding, gap and
   * chevron plus the arrows' width around it, so the browser sizes the pane to the widest name in the tab's own
   * font, whatever the theme, density or loaded font, with nothing measured in script. The lines are rebuilt
   * only when the names change.
   *
   * @param {string[]} names The sheet names, in tab order.
   */ setTabLabels(names) {
        const sizer = _class_private_field_get(this, _refs)?.tabsSizer;
        if (!sizer) {
            return;
        }
        const current = Array.from(sizer.children).map((line)=>line.textContent);
        if (current.length === names.length && current.every((name, index)=>name === names[index])) {
            return;
        }
        sizer.replaceChildren(...names.map((name)=>{
            const line = _class_private_field_get(this, _rootDocument).createElement('div');
            line.textContent = name;
            return line;
        }));
    }
    /**
   * Removes the UI from the DOM and clears local hooks. Idempotent — a second call is a
   * no-op, since `getContainer()` reads refs the first call already dropped.
   */ destroy() {
        if (_class_private_field_get(this, _refs) === null) {
            return;
        }
        this.clearLocalHooks();
        this.getContainer().remove();
        _class_private_field_set(this, _refs, null);
    }
    /**
   * Creates the UI and installs it (into `uiContainer` when provided; otherwise the
   * container stays detached for the layout slot to place).
   */ constructor({ rootDocument, uiContainer, isRtl, themeName, themeScopeClassName, phraseTranslator, a11yAnnouncer, ariaTags, syncIcon }){
        _class_private_method_init(this, _revealInBar);
        _class_private_method_init(this, _install);
        _class_private_method_init(this, _installIcons);
        _class_private_field_init(this, _refs, {
            writable: true,
            value: void 0
        });
        /**
   * The document the bar is built in.
   */ _class_private_field_init(this, _rootDocument, {
            writable: true,
            value: void 0
        });
        /**
   * Optional custom host element.
   */ _class_private_field_init(this, _uiContainer, {
            writable: true,
            value: void 0
        });
        /**
   * RTL flag of the host grid.
   */ _class_private_field_init(this, _isRtl, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _themeName, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _themeScopeClassName, {
            writable: true,
            value: void 0
        });
        /**
   * Phrase translation callback.
   */ _class_private_field_init(this, _phraseTranslator, {
            writable: true,
            value: void 0
        });
        /**
   * Accessibility announcement callback.
   */ _class_private_field_init(this, _a11yAnnouncer, {
            writable: true,
            value: void 0
        });
        /**
   * Whether the grid emits ARIA attributes.
   */ _class_private_field_init(this, _ariaTags, {
            writable: true,
            value: void 0
        });
        /**
   * Keeps one icon slot of a container in step with the theme (`syncIcon()` bound to the grid).
   * Injected so the UI stays decoupled from the theme engine.
   *
   * @type {Function}
   */ _class_private_field_init(this, _syncIcon, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _refs, null);
        _class_private_field_set(this, _rootDocument, rootDocument);
        _class_private_field_set(this, _uiContainer, uiContainer);
        _class_private_field_set(this, _isRtl, isRtl);
        _class_private_field_set(this, _ariaTags, ariaTags !== false);
        _class_private_field_set(this, _themeName, themeName);
        _class_private_field_set(this, _themeScopeClassName, themeScopeClassName);
        _class_private_field_set(this, _phraseTranslator, phraseTranslator);
        _class_private_field_set(this, _a11yAnnouncer, a11yAnnouncer);
        _class_private_field_set(this, _syncIcon, syncIcon);
        _class_private_method_get(this, _install, install).call(this);
    }
}
function revealInBar(target) {
    const container = this.getContainer();
    if (!(0, _element.isHTMLElement)(target) || container.scrollWidth <= container.clientWidth || !target.matches(':focus-visible')) {
        return;
    }
    const barBox = container.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    const start = box.left - barBox.left - container.clientLeft;
    const end = start + box.width;
    if (start < 0) {
        container.scrollLeft = Math.floor(container.scrollLeft + start);
    } else if (end > container.clientWidth) {
        container.scrollLeft = Math.ceil(container.scrollLeft + end - container.clientWidth);
    }
}
function install() {
    const elements = (0, _template.buildTemplate)(TEMPLATE, _class_private_field_get(this, _rootDocument));
    _class_private_field_set(this, _refs, elements.refs);
    const { container, addButton, allButton, tabStrip, pagePrev, pageNext } = _class_private_field_get(this, _refs);
    container.setAttribute('dir', _class_private_field_get(this, _isRtl) ? 'rtl' : 'ltr');
    // The icon buttons have no text, so their labels are their names and stay whatever the
    // `ariaTags` setting says; the roles and states are what it switches off.
    (0, _element.setAttribute)(addButton, [
        (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_ADD_SHEET))
    ]);
    (0, _element.setAttribute)(allButton, [
        (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_ALL_SHEETS))
    ]);
    (0, _element.setAttribute)(pagePrev, [
        (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_PAGE_PREV))
    ]);
    (0, _element.setAttribute)(pageNext, [
        (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_PAGE_NEXT))
    ]);
    if (_class_private_field_get(this, _ariaTags)) {
        (0, _element.setAttribute)(allButton, [
            [
                'aria-haspopup',
                'menu'
            ],
            [
                'aria-expanded',
                'false'
            ]
        ]);
        (0, _element.setAttribute)(tabStrip, [
            (0, _a11y.A11Y_GROUP)(),
            (0, _a11y.A11Y_LABEL)(this.translate(_constants.SHEETS_BAR_SECTION))
        ]);
    }
    addButton.addEventListener('click', ()=>this.runLocalHooks('addSheetClick'));
    allButton.addEventListener('click', (event)=>this.runLocalHooks('allSheetsClick', (0, _activation.isKeyboardActivation)(event)));
    container.addEventListener('focusin', (event)=>_class_private_method_get(this, _revealInBar, revealInBar).call(this, event.target));
    _class_private_method_get(this, _installIcons, installIcons).call(this);
    if (_class_private_field_get(this, _uiContainer)) {
        _class_private_field_get(this, _uiContainer).appendChild(elements.fragment);
        (0, _element.addClass)(container, 'handsontable');
        (0, _uiContainerTheme.applyUiContainerTheme)(container, _class_private_field_get(this, _themeName), _class_private_field_get(this, _themeScopeClassName));
    }
}
function installIcons() {
    const { addButton, allButton, pagePrev, pageNext } = _class_private_field_get(this, _refs);
    const map = [
        [
            addButton,
            'plus'
        ],
        [
            allButton,
            'menuList'
        ],
        [
            pagePrev,
            'arrowLeft',
            {
                flipInRtl: true
            }
        ],
        [
            pageNext,
            'arrowRight',
            {
                flipInRtl: true
            }
        ]
    ];
    map.forEach(([button, name, options])=>{
        _class_private_field_get(this, _syncIcon).call(this, button, BUTTON_ICON_SLOT_CLASS, name, options);
    });
}
(0, _object.mixin)(SheetsBarUI, _localHooks.default);
