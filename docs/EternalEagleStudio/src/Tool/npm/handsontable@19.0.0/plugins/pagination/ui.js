"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "PaginationUI", {
    enumerable: true,
    get: function() {
        return PaginationUI;
    }
});
const _template = require("../../helpers/dom/template");
const _object = require("../../helpers/object");
const _localHooks = /*#__PURE__*/ _interop_require_default(require("../../mixins/localHooks"));
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../i18n/constants"));
const _element = require("../../helpers/dom/element");
const _a11y = require("../../helpers/a11y");
const _uiContainerTheme = require("../../utils/uiContainerTheme");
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
 * The `syncIcon()` slot class of the one icon inside each navigation button and inside the
 * page-size select's wrapper.
 *
 * @type {string}
 */ const ICON_SLOT_CLASS = 'ht-page-icon';
/**
 * The class of the block that holds the body open while there are no rows to draw.
 *
 * @type {string}
 */ const EMPTY_BODY_RESERVE_CLASS_NAME = 'ht-pagination-placeholder';
/**
 * The height, in pixels, the body keeps while there are no rows. The same value the
 * `emptyDataState` placeholder uses, so turning that plugin on does not move the pager.
 *
 * @type {number}
 */ const EMPTY_BODY_RESERVE_HEIGHT = 150;
const TEMPLATE = {
    tag: 'div',
    ref: 'container',
    className: 'ht-pagination handsontable',
    children: [
        {
            tag: 'div',
            className: 'ht-pagination__inner',
            children: [
                {
                    tag: 'div',
                    ref: 'pageSizeSection',
                    className: 'ht-page-size-section',
                    children: [
                        {
                            tag: 'span',
                            ref: 'pageSizeLabel',
                            className: 'ht-page-size-section__label'
                        },
                        {
                            tag: 'div',
                            className: 'ht-page-size-section__select-wrapper',
                            children: [
                                {
                                    tag: 'select',
                                    ref: 'pageSizeSelect',
                                    attrs: {
                                        name: 'pageSize',
                                        'data-hot-input': ''
                                    }
                                }
                            ]
                        }
                    ]
                },
                {
                    tag: 'div',
                    ref: 'pageCounterSection',
                    className: 'ht-page-counter-section'
                },
                {
                    tag: 'nav',
                    ref: 'pageNavSection',
                    className: 'ht-page-navigation-section',
                    children: [
                        {
                            tag: 'button',
                            ref: 'first',
                            className: 'ht-page-navigation-section__button ht-page-first'
                        },
                        {
                            tag: 'button',
                            ref: 'prev',
                            className: 'ht-page-navigation-section__button ht-page-prev'
                        },
                        {
                            tag: 'span',
                            ref: 'pageNavLabel',
                            className: 'ht-page-navigation-section__label'
                        },
                        {
                            tag: 'button',
                            ref: 'next',
                            className: 'ht-page-navigation-section__button ht-page-next'
                        },
                        {
                            tag: 'button',
                            ref: 'last',
                            className: 'ht-page-navigation-section__button ht-page-last'
                        }
                    ]
                }
            ]
        }
    ]
};
var _rootElement = /*#__PURE__*/ new WeakMap(), _uiContainer = /*#__PURE__*/ new WeakMap(), _isRtl = /*#__PURE__*/ new WeakMap(), /**
   * The references to the UI elements.
   *
   * @type {object}
   */ _refs = /*#__PURE__*/ new WeakMap(), /**
   * The empty block that keeps the body of a grid with no rows from collapsing.
   *
   * @type {HTMLElement | null}
   */ _emptyBodyReserve = /*#__PURE__*/ new WeakMap(), /**
   * The table holder the last `syncEmptyBodyReserve()` call named, and whether it asked for the block.
   * Kept so a change of the pager's visibility can re-apply the block without waiting for a render.
   *
   * @type {{ holder: HTMLElement | null, needed: boolean }}
   */ _emptyBodyReserveRequest = /*#__PURE__*/ new WeakMap(), /**
   * The name of the current theme.
   *
   * @type {string | undefined}
   */ _themeName = /*#__PURE__*/ new WeakMap(), /**
   * The theme engine's scope class for the grid, `undefined` without the theme engine.
   */ _themeScopeClassName = /*#__PURE__*/ new WeakMap(), _phraseTranslator = /*#__PURE__*/ new WeakMap(), _a11yAnnouncer = /*#__PURE__*/ new WeakMap(), _syncIcon = /*#__PURE__*/ new WeakMap(), /**
   * Installs the icon elements into the navigation buttons and the page-size select's caret, or
   * re-applies the theme's mapping to the ones already there. Safe to call repeatedly:
   * `syncIcon()` keeps exactly one icon per slot.
   */ _installIcons = /*#__PURE__*/ new WeakSet(), /**
   * Updates the visibility of the pagination container based on the visibility of its sections.
   */ _updateContainerVisibility = /*#__PURE__*/ new WeakSet(), /**
   * Adds or removes the empty block according to the last request and the pager's visibility.
   */ _applyEmptyBodyReserve = /*#__PURE__*/ new WeakSet();
class PaginationUI {
    /**
   * Creates the pagination UI elements and sets up event listeners.
   */ install() {
        if (_class_private_field_get(this, _refs)?.container) {
            return;
        }
        const elements = (0, _template.buildTemplate)(TEMPLATE, _class_private_field_get(this, _rootElement).ownerDocument);
        const { container, first, prev, next, last, pageSizeSelect } = elements.refs;
        _class_private_field_set(this, _refs, elements.refs);
        container.setAttribute('dir', _class_private_field_get(this, _isRtl) ? 'rtl' : 'ltr');
        container.tabIndex = -1;
        const isDisabled = (event)=>event.currentTarget.disabled;
        const addClickListener = (eventName, element, callback)=>{
            element.addEventListener(eventName, (event)=>{
                if (!isDisabled(event)) {
                    callback();
                }
            });
        };
        addClickListener('click', first, ()=>this.runLocalHooks('firstPageClick'));
        addClickListener('click', prev, ()=>this.runLocalHooks('prevPageClick'));
        addClickListener('click', next, ()=>this.runLocalHooks('nextPageClick'));
        addClickListener('click', last, ()=>this.runLocalHooks('lastPageClick'));
        pageSizeSelect.addEventListener('change', ()=>{
            const value = pageSizeSelect.value === 'auto' ? 'auto' : Number.parseInt(pageSizeSelect.value, 10);
            this.runLocalHooks('pageSizeChange', value);
        });
        _class_private_method_get(this, _installIcons, installIcons).call(this);
        this.setCounterSectionVisibility(false);
        this.setNavigationSectionVisibility(false);
        this.setPageSizeSectionVisibility(false);
        if (_class_private_field_get(this, _uiContainer)) {
            _class_private_field_get(this, _uiContainer).appendChild(elements.fragment);
            (0, _element.addClass)(container, 'handsontable');
            (0, _uiContainerTheme.applyUiContainerTheme)(container, _class_private_field_get(this, _themeName), _class_private_field_get(this, _themeScopeClassName));
        }
    // Without a custom `uiContainer`, the LayoutManager owns placement: it appends the container
    // into the bottom slot when the plugin registers it. The element stays detached until then.
    }
    /**
   * Gets the pagination element.
   *
   * @returns {HTMLElement} The pagination element.
   */ getContainer() {
        return _class_private_field_get(this, _refs).container;
    }
    /**
   * Brings the icons in step with the theme after a theme change. An icon whose mapping did not
   * move is left alone (`syncIcon()` checks the theme's icons revision), so a color-scheme or
   * density switch rebuilds nothing.
   */ refreshIcons() {
        if (_class_private_field_get(this, _refs)) {
            _class_private_method_get(this, _installIcons, installIcons).call(this);
        }
    }
    /**
   * Gets the focusable elements.
   *
   * @returns {HTMLElement[]} The focusable elements.
   */ getFocusableElements() {
        const { first, prev, next, last, pageSizeSelect } = _class_private_field_get(this, _refs);
        return [
            pageSizeSelect,
            first,
            prev,
            next,
            last
        ].filter((element)=>!element.disabled);
    }
    /**
   * Updates the theme of the pagination container. In a custom `uiContainer` the container gets the theme
   * engine's scope class beside the theme class, so it follows the grid's `colorScheme` and `density`
   * (`applyUiContainerTheme()`).
   *
   * @param {string | false | undefined} themeName The name of the theme to use.
   * @param {string} [scopeClassName] The theme engine's scope class for the grid.
   * @returns {PaginationUI} The instance of the PaginationUI for method chaining.
   */ updateTheme(themeName, scopeClassName) {
        _class_private_field_set(this, _themeName, themeName);
        _class_private_field_set(this, _themeScopeClassName, scopeClassName);
        if (_class_private_field_get(this, _uiContainer)) {
            (0, _uiContainerTheme.applyUiContainerTheme)(_class_private_field_get(this, _refs).container, _class_private_field_get(this, _themeName), scopeClassName);
        }
        return this;
    }
    /**
   * Gets the height of the pagination container element.
   *
   * @returns {number}
   */ getHeight() {
        return _class_private_field_get(this, _refs).container.offsetHeight;
    }
    /**
   * Updates the state of the pagination UI.
   *
   * @param {object} state The pagination state.
   * @param {number} state.currentPage The current page number.
   * @param {number} state.totalPages The total number of pages.
   * @param {number} state.firstVisibleRowIndex The index of the first visible row on the current page.
   * @param {number} state.lastVisibleRowIndex The index of the last visible row on the current page.
   * @param {number} state.totalRenderedRows The total number of renderable rows.
   * @param {Array<number | 'auto'>} state.pageSizeList The list of available page sizes.
   * @param {number} state.pageSize The current page size.
   * @param {boolean} state.autoPageSize Indicates if the page size is set to 'auto'.
   * @param {number} [state.counterStartRow] Optional 1-based start row for the counter (e.g. dataProvider mode).
   * @param {number} [state.counterEndRow] Optional 1-based end row for the counter (e.g. dataProvider mode).
   * @returns {PaginationUI} The instance of the PaginationUI for method chaining.
   */ updateState({ currentPage, totalPages, firstVisibleRowIndex, lastVisibleRowIndex, totalRenderedRows, pageSizeList, pageSize, autoPageSize, counterStartRow, counterEndRow }) {
        const { first, prev, next, last, pageCounterSection, pageNavSection, pageNavLabel, pageSizeSelect, pageSizeLabel } = _class_private_field_get(this, _refs);
        const counterStart = counterStartRow ?? firstVisibleRowIndex + 1;
        const counterEnd = counterEndRow ?? lastVisibleRowIndex + 1;
        const counterSectionText = _class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_COUNTER_SECTION, {
            start: counterStart,
            end: counterEnd,
            total: totalRenderedRows
        });
        const navLabelText = _class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_NAV_SECTION, {
            currentPage,
            totalPages
        });
        const pageSizeLabelText = _class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_PAGE_SIZE_SECTION);
        pageCounterSection.textContent = counterSectionText;
        pageNavLabel.textContent = navLabelText;
        pageSizeSelect.textContent = '';
        pageSizeLabel.textContent = `${pageSizeLabelText}:`;
        (0, _element.setAttribute)(pageNavSection, [
            ...[
                (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_SECTION))
            ]
        ]);
        (0, _element.setAttribute)(pageSizeSelect, [
            ...[
                (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_PAGE_SIZE_SECTION))
            ]
        ]);
        _class_private_field_get(this, _a11yAnnouncer).call(this, navLabelText);
        pageSizeList.forEach((pageSizeItem)=>{
            const label = pageSizeItem === 'auto' ? _class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_PAGE_SIZE_AUTO) : pageSizeItem;
            const option = new Option(String(label ?? ''), String(pageSizeItem ?? ''));
            if (autoPageSize && pageSizeItem === 'auto' || !autoPageSize && pageSizeItem === pageSize) {
                option.selected = true;
            }
            pageSizeSelect.add(option);
        });
        const isFirstPage = currentPage === 1;
        const isLastPage = currentPage === totalPages;
        if (pageNavSection.style.display !== 'none') {
            const activeElement = _class_private_field_get(this, _rootElement).ownerDocument.activeElement;
            if (isFirstPage) {
                (0, _element.addClass)(first, 'ht-page-navigation-section__button--disabled');
                (0, _element.addClass)(prev, 'ht-page-navigation-section__button--disabled');
                first.disabled = true;
                prev.disabled = true;
            } else {
                (0, _element.removeClass)(first, 'ht-page-navigation-section__button--disabled');
                (0, _element.removeClass)(prev, 'ht-page-navigation-section__button--disabled');
                first.disabled = false;
                prev.disabled = false;
            }
            if (isLastPage) {
                (0, _element.addClass)(next, 'ht-page-navigation-section__button--disabled');
                (0, _element.addClass)(last, 'ht-page-navigation-section__button--disabled');
                next.disabled = true;
                last.disabled = true;
            } else {
                (0, _element.removeClass)(next, 'ht-page-navigation-section__button--disabled');
                (0, _element.removeClass)(last, 'ht-page-navigation-section__button--disabled');
                next.disabled = false;
                last.disabled = false;
            }
            if ([
                first,
                prev,
                next,
                last
            ].includes(activeElement)) {
                if (prev.disabled) {
                    next.focus();
                } else if (next.disabled) {
                    prev.focus();
                }
            }
        }
        (0, _element.setAttribute)(first, [
            ...[
                (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_FIRST_PAGE))
            ],
            ...[
                (0, _a11y.A11Y_DISABLED)(isFirstPage)
            ]
        ]);
        (0, _element.setAttribute)(prev, [
            ...[
                (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_PREV_PAGE))
            ],
            ...[
                (0, _a11y.A11Y_DISABLED)(isFirstPage)
            ]
        ]);
        (0, _element.setAttribute)(next, [
            ...[
                (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_NEXT_PAGE))
            ],
            ...[
                (0, _a11y.A11Y_DISABLED)(isLastPage)
            ]
        ]);
        (0, _element.setAttribute)(last, [
            ...[
                (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _phraseTranslator).call(this, _constants.PAGINATION_LAST_PAGE))
            ],
            ...[
                (0, _a11y.A11Y_DISABLED)(isLastPage)
            ]
        ]);
        return this;
    }
    /**
   * Sets the visibility of the page size section.
   *
   * @param {boolean} isVisible True to show the page size section, false to hide it.
   * @returns {PaginationUI} The instance of the PaginationUI for method chaining.
   */ setPageSizeSectionVisibility(isVisible) {
        const { pageSizeSection, pageSizeSelect } = _class_private_field_get(this, _refs);
        pageSizeSection.style.display = isVisible ? '' : 'none';
        pageSizeSelect.disabled = !isVisible;
        _class_private_method_get(this, _updateContainerVisibility, updateContainerVisibility).call(this);
        return this;
    }
    /**
   * Sets the visibility of the page counter section.
   *
   * @param {boolean} isVisible True to show the page size section, false to hide it.
   * @returns {PaginationUI} The instance of the PaginationUI for method chaining.
   */ setCounterSectionVisibility(isVisible) {
        _class_private_field_get(this, _refs).pageCounterSection.style.display = isVisible ? '' : 'none';
        _class_private_method_get(this, _updateContainerVisibility, updateContainerVisibility).call(this);
        return this;
    }
    /**
   * Sets the visibility of the page navigation section.
   *
   * @param {boolean} isVisible True to show the page size section, false to hide it.
   * @returns {PaginationUI} The instance of the PaginationUI for method chaining.
   */ setNavigationSectionVisibility(isVisible) {
        const { pageNavSection, first, prev, next, last } = _class_private_field_get(this, _refs);
        pageNavSection.style.display = isVisible ? '' : 'none';
        first.disabled = !isVisible;
        prev.disabled = !isVisible;
        next.disabled = !isVisible;
        last.disabled = !isVisible;
        _class_private_method_get(this, _updateContainerVisibility, updateContainerVisibility).call(this);
        return this;
    }
    /**
   * Removes the pagination UI elements from the DOM and clears the refs. Without a custom
   * `uiContainer` it also takes the `htPagination` marker off the root wrapper, which
   * `#updateContainerVisibility()` adds while a section is visible.
   */ destroy() {
        if (!_class_private_field_get(this, _uiContainer)) {
            const wrapper = _class_private_field_get(this, _rootElement).querySelector('.ht-wrapper');
            if (wrapper) {
                (0, _element.removeClass)(wrapper, 'htPagination');
            }
        }
        _class_private_field_get(this, _emptyBodyReserve)?.remove();
        _class_private_field_set(this, _emptyBodyReserve, null);
        _class_private_field_set(this, _emptyBodyReserveRequest, {
            holder: null,
            needed: false
        });
        _class_private_field_get(this, _refs)?.container.remove();
        _class_private_field_set(this, _refs, null);
    }
    /**
   * Keeps an empty block in the table holder while the grid has no rows to draw, so a root whose
   * height is free does not collapse to its column headers and leave the pager touching them.
   * Removes the block as soon as it is not needed, and does not add it while every section of the
   * pager is hidden, because then there is no pager to separate from the headers. A later change
   * of the pager's visibility applies the same request again.
   *
   * @param {HTMLElement} holder The table holder.
   * @param {boolean} needed Whether the grid should reserve the body space now.
   */ syncEmptyBodyReserve(holder, needed) {
        _class_private_field_set(this, _emptyBodyReserveRequest, {
            holder,
            needed
        });
        _class_private_method_get(this, _applyEmptyBodyReserve, applyEmptyBodyReserve).call(this);
    }
    /**
   * Initializes the pagination UI by creating DOM elements, applying layout settings, and registering event listeners.
   */ constructor({ rootElement, uiContainer, isRtl, themeName, themeScopeClassName, phraseTranslator, a11yAnnouncer, syncIcon }){
        _class_private_method_init(this, _installIcons);
        _class_private_method_init(this, _updateContainerVisibility);
        _class_private_method_init(this, _applyEmptyBodyReserve);
        /**
   * The root element where the pagination UI will be installed.
   *
   * @type {HTMLElement}
   */ _class_private_field_init(this, _rootElement, {
            writable: true,
            value: void 0
        });
        /**
   * The container element where the pagination UI will be installed.
   * If not provided, the pagination container will be injected after the root element.
   *
   * @type {HTMLElement}
   */ _class_private_field_init(this, _uiContainer, {
            writable: true,
            value: void 0
        });
        /**
   * Indicates if the UI is in RTL mode.
   *
   * @type {boolean}
   */ _class_private_field_init(this, _isRtl, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _refs, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _emptyBodyReserve, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _emptyBodyReserveRequest, {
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
   * A function to translate phrases used in the UI.
   *
   * @type {function(string): string}
   */ _class_private_field_init(this, _phraseTranslator, {
            writable: true,
            value: void 0
        });
        /**
   * A function allowing to announce accessibility messages.
   *
   * @type {function(string): void}
   */ _class_private_field_init(this, _a11yAnnouncer, {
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
        _class_private_field_set(this, _isRtl, false);
        _class_private_field_set(this, _refs, null);
        _class_private_field_set(this, _emptyBodyReserve, null);
        _class_private_field_set(this, _emptyBodyReserveRequest, {
            holder: null,
            needed: false
        });
        _class_private_field_set(this, _rootElement, rootElement);
        _class_private_field_set(this, _uiContainer, uiContainer);
        _class_private_field_set(this, _isRtl, isRtl);
        _class_private_field_set(this, _themeName, themeName);
        _class_private_field_set(this, _themeScopeClassName, themeScopeClassName);
        _class_private_field_set(this, _phraseTranslator, phraseTranslator);
        _class_private_field_set(this, _a11yAnnouncer, a11yAnnouncer);
        _class_private_field_set(this, _syncIcon, syncIcon);
        this.install();
    }
}
function installIcons() {
    const refs = _class_private_field_get(this, _refs);
    const map = [
        [
            refs.first,
            'arrowLeftWithBar'
        ],
        [
            refs.prev,
            'arrowLeft'
        ],
        [
            refs.next,
            'arrowRight'
        ],
        [
            refs.last,
            'arrowRightWithBar'
        ]
    ];
    map.forEach(([button, name])=>{
        _class_private_field_get(this, _syncIcon).call(this, button, ICON_SLOT_CLASS, name, {
            flipInRtl: true
        });
    });
    _class_private_field_get(this, _syncIcon).call(this, refs.pageSizeSelect.parentElement, ICON_SLOT_CLASS, 'arrowDown');
}
function updateContainerVisibility() {
    const { container, pageSizeSection, pageCounterSection, pageNavSection } = _class_private_field_get(this, _refs);
    const isSectionVisible = pageSizeSection.style.display !== 'none' || pageCounterSection.style.display !== 'none' || pageNavSection.style.display !== 'none';
    // adds or removes the corner around the Handsontable root element
    if (!_class_private_field_get(this, _uiContainer)) {
        if (isSectionVisible) {
            (0, _element.addClass)(_class_private_field_get(this, _rootElement).querySelector('.ht-wrapper'), 'htPagination');
        } else {
            (0, _element.removeClass)(_class_private_field_get(this, _rootElement).querySelector('.ht-wrapper'), 'htPagination');
        }
    }
    container.style.display = isSectionVisible ? '' : 'none';
    _class_private_method_get(this, _applyEmptyBodyReserve, applyEmptyBodyReserve).call(this);
}
function applyEmptyBodyReserve() {
    const { holder, needed } = _class_private_field_get(this, _emptyBodyReserveRequest);
    if (!holder || !needed || _class_private_field_get(this, _refs)?.container.style.display === 'none') {
        _class_private_field_get(this, _emptyBodyReserve)?.remove();
        _class_private_field_set(this, _emptyBodyReserve, null);
        return;
    }
    if (!_class_private_field_get(this, _emptyBodyReserve)) {
        _class_private_field_set(this, _emptyBodyReserve, holder.ownerDocument.createElement('div'));
        _class_private_field_get(this, _emptyBodyReserve).classList.add(EMPTY_BODY_RESERVE_CLASS_NAME);
        _class_private_field_get(this, _emptyBodyReserve).style.width = '100%';
        _class_private_field_get(this, _emptyBodyReserve).style.height = `${EMPTY_BODY_RESERVE_HEIGHT}px`;
    }
    if (_class_private_field_get(this, _emptyBodyReserve).parentElement !== holder) {
        holder.appendChild(_class_private_field_get(this, _emptyBodyReserve));
    }
}
(0, _object.mixin)(PaginationUI, _localHooks.default);
