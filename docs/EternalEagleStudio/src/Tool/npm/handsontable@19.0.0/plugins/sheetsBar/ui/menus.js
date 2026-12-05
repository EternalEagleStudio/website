"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "SheetsBarMenus", {
    enumerable: true,
    get: function() {
        return SheetsBarMenus;
    }
});
const _menu = require("../../../utils/menu/menu");
const _predefinedItems = require("../../../utils/menu/predefinedItems");
const _utils = require("../../../utils/menu/utils");
const _element = require("../../../helpers/dom/element");
const _a11y = require("../../../helpers/a11y");
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _icons = require("../../../themes/engine/icons");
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
var _hot = /*#__PURE__*/ new WeakMap(), /**
   * The per-tab actions menu, built on first use.
   */ _tabMenu = /*#__PURE__*/ new WeakMap(), /**
   * The all-sheets menu, built on first use.
   */ _allSheetsMenu = /*#__PURE__*/ new WeakMap(), /**
   * The menu currently open, with what it was opened from, or `null`.
   */ _open = /*#__PURE__*/ new WeakMap(), /**
   * Scrolls the open all-sheets menu to the row of the sheet you are on.
   *
   * The list holds the whole workbook and scrolls past eight sheets, so on a large one the
   * marked row can open out of sight — which is the row a reader opens the list to find.
   *
   * @param {number} index The active sheet's row in the menu.
   */ _revealActiveRow = /*#__PURE__*/ new WeakSet(), /**
   * Builds one of the two menus and wires its two hooks once: selecting an item runs the
   * callback of whichever items the menu holds at the time, and closing hands the focus back to
   * whatever the menu was last opened from.
   *
   * @returns {Menu} The menu, closed and empty.
   */ _createMenu = /*#__PURE__*/ new WeakSet(), /**
   * Fills a menu with items and opens it below the anchor element, closing whichever menu was
   * open first.
   *
   * @param {Menu} menu The menu to open.
   * @param {object} state What the menu was opened from and with.
   * @param {boolean} selectFirstItem Whether to move the menu navigator onto the first item.
   * @param {HTMLElement} [positionTarget] The element the menu lines up under, when that is not
   *   the control it was opened from.
   */ _openMenu = /*#__PURE__*/ new WeakSet(), /**
   * Widens the menu's scroll holder by the width its vertical scrollbar actually takes. The
   * menu machinery sizes the holder to the item table exactly, so wherever the platform draws
   * a classic (non-overlay) scrollbar, the bar eats that width out of the rows — clipping
   * their trailing edge and leaving sideways travel behind the `overflow-x: hidden` clip.
   * Measured rather than assumed: an overlay scrollbar takes nothing and this is a no-op.
   */ _reserveScrollbarWidth = /*#__PURE__*/ new WeakSet(), /**
   * Hands focus back to the button the menu was opened from, which is what a menu button owes
   * a keyboard user: dismissing with Escape must not drop them onto the document body with no
   * way back into the bar.
   *
   * It only claims focus that nothing else wanted. A menu command can move focus deliberately —
   * choosing "Rename" opens the inline input and focuses it — and that must win over the
   * restore regardless of which of the two runs first.
   *
   * @param {HTMLElement} anchor The button the menu was opened from.
   * @param {Menu} menu The menu being closed.
   */ _restoreFocus = /*#__PURE__*/ new WeakSet(), /**
   * Writes a sheet's name into the row's item wrapper. Sheet names are user-supplied and can
   * arrive from a persisted or server-supplied workbook, so they go in through `textContent`;
   * the shared `Menu` falls back to `innerHTML` for plain string items whenever the grid has
   * no `sanitizer` configured, which is the default.
   *
   * The name lands inside the wrapper the menu already created rather than beside it, so the row
   * keeps the structure of a plain string item. It sits in a `<span dir="auto">` of its own:
   * a sheet name can be in a script of the other direction (a Hebrew name in an LTR grid), and
   * only the name may follow it. The wrapper keeps the menu's direction, so the active-sheet
   * mark - a child of the wrapper, positioned with `inset-inline-end` - and the wrapper's
   * reserved end padding stay on the menu's inline end instead of flipping with the name.
   *
   * @param {HTMLElement} wrapper The row's `.htItemWrapper`, supplied by the menu renderer.
   * @param {string} name The sheet name to display.
   * @param {boolean} isActive Whether this row is the sheet currently in front of the user.
   * @returns {HTMLElement} The wrapper, which the menu re-appends to the row.
   */ _renderSheetName = /*#__PURE__*/ new WeakSet();
class SheetsBarMenus {
    /**
   * Opens the per-tab actions menu below the tab it belongs to.
   *
   * @param {HTMLElement} anchor The control the menu was opened from — the tab, which takes the
   *   focus back when the menu closes.
   * @param {object} options The tab's identity, its move affordances, and the action callbacks.
   */ openTabMenu(anchor, options) {
        const { sheetId, sheetName, selectFirstItem, canMoveLeft, canMoveRight, canRemove, actions, positionTarget, resolveFocusTarget } = options;
        const t = (key)=>_class_private_field_get(this, _hot).getTranslatedPhrase(key);
        const menu = _class_private_field_get(this, _tabMenu) ?? _class_private_method_get(this, _createMenu, createMenu).call(this);
        _class_private_field_set(this, _tabMenu, menu);
        if (_class_private_field_get(this, _hot).getSettings().ariaTags) {
            (0, _element.setAttribute)(menu.container, [
                (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _hot).getTranslatedPhrase(_constants.SHEETS_BAR_SHEET_MENU, {
                    name: sheetName
                }))
            ]);
        }
        _class_private_method_get(this, _openMenu, openMenu).call(this, menu, {
            anchor,
            resolveFocusTarget,
            items: [
                {
                    key: 'sheet_rename',
                    name: ()=>t(_constants.SHEETS_BAR_ITEMS_RENAME),
                    callback: ()=>actions.rename(sheetId)
                },
                {
                    key: 'sheet_duplicate',
                    name: ()=>t(_constants.SHEETS_BAR_ITEMS_DUPLICATE),
                    callback: ()=>actions.duplicate(sheetId)
                },
                {
                    key: 'sheet_delete',
                    name: ()=>t(_constants.SHEETS_BAR_ITEMS_DELETE),
                    disabled: !canRemove,
                    callback: ()=>actions.remove(sheetId)
                },
                {
                    name: _predefinedItems.SEPARATOR
                },
                {
                    key: 'sheet_move_left',
                    name: ()=>t(_constants.SHEETS_BAR_ITEMS_MOVE_LEFT),
                    disabled: !canMoveLeft,
                    callback: ()=>actions.moveLeft(sheetId)
                },
                {
                    key: 'sheet_move_right',
                    name: ()=>t(_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT),
                    disabled: !canMoveRight,
                    callback: ()=>actions.moveRight(sheetId)
                }
            ]
        }, selectFirstItem, positionTarget);
    }
    /**
   * Opens the all-sheets list anchored below the `≡` control.
   */ openAllSheetsMenu(anchor, sheets, onSelect, selectFirstItem) {
        const menu = _class_private_field_get(this, _allSheetsMenu) ?? _class_private_method_get(this, _createMenu, createMenu).call(this);
        _class_private_field_set(this, _allSheetsMenu, menu);
        if (_class_private_field_get(this, _hot).getSettings().ariaTags) {
            (0, _element.setAttribute)(menu.container, [
                (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _hot).getTranslatedPhrase(_constants.SHEETS_BAR_ALL_SHEETS))
            ]);
        }
        // A checkable item is what tells a screen reader which sheet is the one in front of the
        // user: the row is a `menuitemradio` named by the sheet and checked for the active one.
        _class_private_method_get(this, _openMenu, openMenu).call(this, menu, {
            anchor,
            items: sheets.map((sheet)=>({
                    key: `sheet_${sheet.id}`,
                    name: ()=>sheet.name,
                    checkable: true,
                    radio: true,
                    ariaLabel: sheet.name,
                    ariaChecked: sheet.isActive,
                    renderer: (_menuHot, wrapper)=>_class_private_method_get(this, _renderSheetName, renderSheetName).call(this, wrapper, sheet.name, sheet.isActive),
                    callback: ()=>onSelect(sheet.id)
                }))
        }, selectFirstItem);
        _class_private_method_get(this, _revealActiveRow, revealActiveRow).call(this, sheets.findIndex((sheet)=>sheet.isActive));
    }
    /**
   * Closes the open menu, if any, and destroys both menus.
   */ destroy() {
        this.close();
        _class_private_field_get(this, _tabMenu)?.destroy();
        _class_private_field_get(this, _allSheetsMenu)?.destroy();
        _class_private_field_set(this, _tabMenu, null);
        _class_private_field_set(this, _allSheetsMenu, null);
    }
    /**
   * Whether one of the menus is open.
   *
   * @returns {boolean} `true` while a menu is open.
   */ isOpened() {
        return _class_private_field_get(this, _open) !== null;
    }
    /**
   * Closes the menu that is open, if any.
   */ close() {
        _class_private_field_get(this, _open)?.menu.close();
    }
    /**
   * Binds the menus to the host instance.
   */ constructor(hot){
        _class_private_method_init(this, _revealActiveRow);
        _class_private_method_init(this, _createMenu);
        _class_private_method_init(this, _openMenu);
        _class_private_method_init(this, _reserveScrollbarWidth);
        _class_private_method_init(this, _restoreFocus);
        _class_private_method_init(this, _renderSheetName);
        /**
   * The host Handsontable instance (`Menu` needs it for theming and portals).
   */ _class_private_field_init(this, _hot, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _tabMenu, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _allSheetsMenu, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _open, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _tabMenu, null);
        _class_private_field_set(this, _allSheetsMenu, null);
        _class_private_field_set(this, _open, null);
        _class_private_field_set(this, _hot, hot);
    }
}
function revealActiveRow(index) {
    const menuHot = _class_private_field_get(this, _allSheetsMenu)?.hotMenu;
    if (index === -1 || !menuHot) {
        return;
    }
    menuHot.scrollViewportTo({
        row: index,
        verticalSnap: 'top'
    });
}
function createMenu() {
    const menu = new _menu.Menu(_class_private_field_get(this, _hot), {
        className: 'htSheetsBarMenu',
        keepInViewport: true,
        standalone: true,
        container: _class_private_field_get(this, _hot).rootPortalElement
    });
    menu.addLocalHook('executeCommand', (key)=>{
        _class_private_field_get(this, _open)?.state.items.find((item)=>item.key === key)?.callback?.();
    });
    menu.addLocalHook('afterClose', ()=>{
        const open = _class_private_field_get(this, _open);
        if (!open || open.menu !== menu) {
            return;
        }
        _class_private_field_set(this, _open, null);
        if (open.state.anchor.isConnected && _class_private_field_get(this, _hot).getSettings().ariaTags) {
            open.state.anchor.setAttribute('aria-expanded', 'false');
        }
        _class_private_field_get(this, _hot).listen();
        _class_private_method_get(this, _restoreFocus, restoreFocus).call(this, open.state.resolveFocusTarget?.() ?? open.state.anchor, menu);
    });
    return menu;
}
function openMenu(menu, state, selectFirstItem, positionTarget = state.anchor) {
    this.close();
    _class_private_field_set(this, _open, {
        menu,
        state
    });
    menu.setMenuItems(state.items);
    if (_class_private_field_get(this, _hot).getSettings().ariaTags) {
        state.anchor.setAttribute('aria-expanded', 'true');
    }
    const offset = (0, _utils.getDocumentOffsetByElement)(menu.container, _class_private_field_get(this, _hot).rootDocument);
    const rect = positionTarget.getBoundingClientRect();
    menu.open();
    _class_private_method_get(this, _reserveScrollbarWidth, reserveScrollbarWidth).call(this, menu);
    // A 4px gap on both sides of the anchor. Below, the positioner adds one pixel of its own.
    // Above, it aligns the menu's bottom to the cursor point — the anchor's bottom edge — so
    // without the anchor-height correction a menu flipping upward covered its own trigger
    // (UX review). The correction is clamped to what the viewport has: the positioner accepts
    // a flip whenever the menu alone fits above the anchor's bottom edge, so an uncapped lift
    // of anchor-height-plus-gap could push the first items off-screen. In that squeeze the
    // menu pins to the viewport top instead — measured after `open()`, which is what renders
    // the menu at its real height.
    menu.setOffset('below', 3);
    menu.setOffset('above', Math.max(-(rect.height + 4), (menu.container?.offsetHeight ?? 0) - rect.bottom));
    menu.setOffset('left', rect.width);
    menu.setOffset('right', 0);
    menu.setPosition({
        left: rect.left + offset.left,
        top: rect.bottom + offset.top
    }, ()=>positionTarget.isConnected ? positionTarget.getBoundingClientRect() : null);
    // Only a keyboard opening preselects an item, which is what the header's menu button does
    // too. The selection is what a screen reader announces and what keeps Escape working, so a
    // keyboard user needs it — while for a pointer user it just leaves a row looking pressed
    // that they never asked for.
    if (selectFirstItem) {
        menu.getNavigator()?.toFirstItem();
    }
}
function reserveScrollbarWidth(menu) {
    const holder = menu.container?.querySelector('.wtHolder');
    if (!holder) {
        return;
    }
    const scrollbarWidth = holder.offsetWidth - holder.clientWidth;
    if (scrollbarWidth > 0) {
        holder.style.width = `${holder.offsetWidth + scrollbarWidth}px`;
    }
}
function restoreFocus(anchor, menu) {
    if (anchor === null) {
        return;
    }
    // The deep lookup matters in a shadow root, where the raw `activeElement` collapses to the
    // outermost host — which reads as "claimed elsewhere" and would skip every restore there.
    const activeElement = (0, _element.getDeepActiveElement)(_class_private_field_get(this, _hot).rootDocument);
    const claimedElsewhere = activeElement !== null && activeElement !== _class_private_field_get(this, _hot).rootDocument.body && !menu.container?.contains(activeElement);
    if (anchor.isConnected && !claimedElsewhere) {
        anchor.focus({
            preventScroll: true
        });
    }
}
function renderSheetName(wrapper, name, isActive) {
    const label = wrapper.ownerDocument.createElement('span');
    label.className = 'ht-sheets-bar__menu-item-name';
    label.dir = 'auto';
    label.textContent = name;
    wrapper.replaceChildren(label);
    if (!isActive) {
        return wrapper;
    }
    // The same mark the context menu puts against a chosen option, and the shared menu styles
    // already draw it for this menu's class — a list of sheets is worth nothing if it does not
    // say which one you are on. The glyph is decoration: the row itself is a checked
    // `menuitemradio`, which is what carries "this is the one" to a screen reader.
    const mark = wrapper.ownerDocument.createElement('span');
    mark.className = 'selected';
    mark.textContent = String.fromCharCode(10003);
    mark.appendChild((0, _icons.createIcon)(_class_private_field_get(this, _hot), 'check'));
    (0, _element.setAttribute)(mark, [
        [
            'aria-hidden',
            'true'
        ]
    ]);
    wrapper.insertBefore(mark, wrapper.firstChild);
    return wrapper;
}
