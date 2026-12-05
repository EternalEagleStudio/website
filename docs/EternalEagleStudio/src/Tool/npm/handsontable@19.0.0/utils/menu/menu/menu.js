"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "Menu", {
    enumerable: true,
    get: function() {
        return Menu;
    }
});
const _positioner = require("./positioner");
const _navigator = require("./navigator");
const _shortcuts = require("./shortcuts");
const _predefinedItems = require("./../predefinedItems");
const _utils = require("./utils");
const _eventManager = /*#__PURE__*/ _interop_require_default(require("../../../eventManager"));
const _array = require("../../../helpers/array");
const _browser = require("../../../helpers/browser");
const _element = require("../../../helpers/dom/element");
const _event = require("../../../helpers/dom/event");
const _function = require("../../../helpers/function");
const _mixed = require("../../../helpers/mixed");
const _object = require("../../../helpers/object");
const _localHooks = /*#__PURE__*/ _interop_require_default(require("../../../mixins/localHooks"));
const _menuItemRenderer = require("./menuItemRenderer");
const _a11y = require("../../../helpers/a11y");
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
const MIN_WIDTH = 215;
/**
 * How long a hover has to rest on a menu row before a sub-menu opens, switches or closes.
 * Opening and closing use the same delay on purpose: the sub-menu is drawn beside the
 * parent, so reaching it means crossing the rows below the anchor, and an instant close
 * would kill the sub-menu mid-move (DEV-66).
 */ const SUB_MENU_HOVER_DELAY = 300;
/**
 * The elements a custom item renderer can put in a row that act on a tap's `click`, so the menu
 * leaves that tap's mouse events to the browser.
 */ const TAP_ACTIVATED_CONTROLS = 'a[href], button, input, select, textarea, label';
/**
 * Type guard that checks whether the provided value has a readable `name` property.
 *
 * @param {unknown} value Value to inspect.
 * @returns {boolean} `true` when the value is an object with a `name` property.
 */ function hasName(value) {
    return typeof value === 'object' && value !== null && 'name' in value;
}
var /**
   * The controller module that allows modifying the menu item selection positions.
   *
   * @type {Paginator}
   */ _navigator1 = /*#__PURE__*/ new WeakMap(), /**
   * The controller module that allows extending the keyboard shortcuts for the menu.
   *
   * @type {KeyboardShortcutsMenuController}
   */ _shortcutsCtrl = /*#__PURE__*/ new WeakMap(), /**
   * Where the menu is in its open/close cycle. `isOpened()` and `isClosed()` read this and nothing
   * else - never `hotMenu`, which is assigned partway through opening and cleared partway through
   * closing, so it said "open" about a menu that could not be driven yet (DEV-41).
   *
   * @type {string}
   */ _lifecycle = /*#__PURE__*/ new WeakMap(), /**
   * Set by `destroy()`. A build already in flight stops instead of finishing into a menu that
   * nothing holds any more.
   */ _isDestroyed = /*#__PURE__*/ new WeakMap(), /**
   * The host grid's theme hook. Kept so `destroy()` can take it off the grid again - a sub-menu is
   * built and destroyed on every hover, and each one adds its own.
   */ _onAfterSetTheme = /*#__PURE__*/ new WeakMap(), /**
   * The border width of the table used in the menu.
   *
   * @type {number}
   */ _tableBorderWidth = /*#__PURE__*/ new WeakMap(), /**
   * Provides the current anchor rectangle for scroll-follow repositioning, or `null`
   * when the anchor is no longer rendered. Set through `setPosition()`.
   *
   * @type {Function|null}
   */ _anchorRectProvider = /*#__PURE__*/ new WeakMap(), /**
   * The arguments of the last `setPosition()` call, kept so that the menu can be placed again when a
   * change of its content changes the height the viewport cap leaves it. `null` until the menu is
   * placed, and again once it closes.
   *
   * @type {object|null}
   */ _lastPosition = /*#__PURE__*/ new WeakMap(), /**
   * The height the viewport cap gave the menu's holder, or `null` while the menu is not capped.
   *
   * @type {number|null}
   */ _cappedHolderHeight = /*#__PURE__*/ new WeakMap(), /**
   * Position baseline captured when the menu is positioned: the offset between the
   * menu's document coordinates and its anchor (or the grid root when no anchor
   * provider is available). Used to keep the menu attached while outside elements scroll.
   *
   * @type {object|null}
   */ _scrollFollowBaseline = /*#__PURE__*/ new WeakMap(), /**
   * When `true`, `afterOnCellMouseOver` ignores the hover instead of opening/closing a
   * sub-menu. Armed for a couple of animation frames right after `#followAnchor` moves
   * the menu: repositioning a menu item out from under a stationary mouse cursor makes
   * the browser recompute `:hover` and fire `mouseout`/`mouseover` on the next frame(s)
   * with NO real pointer movement involved — left unguarded, that spurious hover would
   * toggle sub-menus as if the user had moved the mouse (#12719).
   *
   * @type {boolean}
   */ _suppressHoverSubMenuToggle = /*#__PURE__*/ new WeakMap(), /**
   * The identifier of the latest pending animation frame request that lifts
   * `#suppressHoverSubMenuToggle`, so a new repositioning can cancel and re-arm the
   * window instead of having it cut short by an earlier one (continuous scrolling
   * repositions the menu on every scroll event).
   *
   * @type {number|null}
   */ _suppressHoverSubMenuToggleFrameId = /*#__PURE__*/ new WeakMap(), /**
   * The pending hover-driven sub-menu switch. While a sub-menu is open, hovering another
   * row schedules the switch instead of performing it at once, so the pointer can travel
   * across those rows on its way to the open sub-menu without killing it (DEV-66).
   *
   * @type {number|null}
   */ _subMenuSwitchTimer = /*#__PURE__*/ new WeakMap(), /**
   * The debounced hover-driven sub-menu open, kept as a field so it can be canceled when
   * the pointer leaves the menu. Assigned in `open()`.
   *
   * @type {Function|null}
   */ _delayedOpenSubMenu = /*#__PURE__*/ new WeakMap(), /**
   * Detach functions for the document `scroll` listeners active while the menu is open.
   * Scroll listeners are registered in `open()` (not in the constructor) so that they
   * fire in menu OPEN order: a menu whose anchor lives inside another menu's container
   * (a sub-menu, or the filters condition select menu inside the dropdown menu) always
   * opens after that menu, so its `#followAnchor` runs after the anchor has been moved.
   * Construction order gives no such guarantee — e.g. `updateSettings` recreates the
   * dropdown menu while the condition select menu is long-lived (#13168).
   *
   * @type {Function[]}
   */ _detachScrollListeners = /*#__PURE__*/ new WeakMap(), /**
   * Registers the document `scroll` listeners (capture phase, all parent frames) that
   * keep the menu attached to its anchor. Called from `open()` — see
   * `#detachScrollListeners` for why the registration is open-scoped.
   */ _registerScrollListeners = /*#__PURE__*/ new WeakSet(), /**
   * Removes the document `scroll` listeners registered by `#registerScrollListeners()`.
   */ _clearScrollListeners = /*#__PURE__*/ new WeakSet(), /**
   * Returns the source data at the provided row index typed as `T`.
   *
   * @param {number} row Row index.
   * @returns {T | null} The source data entry or `null` when the row is not available.
   */ _getSourceDataAtRow = /*#__PURE__*/ new WeakSet(), /**
   * Builds and shows the menu. Only {@link Menu#open} calls this; it owns the lifecycle around it.
   */ _open = /*#__PURE__*/ new WeakSet(), /**
   * Releases what {@link Menu#open} acquired before it failed partway through.
   *
   * This is resource cleanup, not what keeps the menu from being stranded "open" - the lifecycle in
   * `open()` guarantees that on its own - so a release missed here leaks instead of breaking the
   * page. Still mirror every new side effect of `#open()` in it. No sub-menu or hover timer exists
   * yet and `setPosition()` has not run, but the container is visible and the document scroll
   * listeners are registered, and `close()` cannot undo either, because it bails unless the menu
   * is open.
   *
   * `afterClose` IS fired, even though `afterOpen` never was. The callers have already announced
   * the menu: `DropdownMenu#open()` runs `beforeDropdownMenuShow` and `ContextMenu#open()` runs
   * `beforeContextMenuShow` before reaching here, so staying silent would leave an application
   * that tracks the documented before/after pair stuck in the "menu showing" state for good. The
   * three listeners on this hook only restore focus and emit the matching `*Hide` hook, which is
   * exactly what a failed open needs. They find the menu closed, as they do after `close()`.
   */ _rollbackFailedOpen = /*#__PURE__*/ new WeakSet(), /**
   * Returns the menu's own state to closed once its grid is gone. Plain resets only, so it runs to
   * the end even when the teardown before it threw.
   */ _resetToClosed = /*#__PURE__*/ new WeakSet(), /**
   * After a sub-menu closes, marks its anchor row collapsed and hands the keyboard back to the
   * parent menu. Does nothing for a top-level menu.
   */ _returnToParentMenu = /*#__PURE__*/ new WeakSet(), /**
   * Schedules a hover-driven sub-menu switch for the given row, replacing any pending one.
   * The switch is what closes the currently open sub-menu, so delaying it is what lets the
   * pointer cross the rows between the anchor and the sub-menu (DEV-66).
   *
   * @param {number} row Row index the pointer is hovering.
   */ _scheduleSubMenuSwitch = /*#__PURE__*/ new WeakSet(), /**
   * Whether the row's own sub-menu is currently open on screen.
   *
   * Read from the sub-menu rather than from a remembered row index, because `hotSubMenus` holds
   * an entry until something destroys it and the Escape and ArrowLeft shortcuts close a sub-menu
   * without going through `closeSubMenu()`. A remembered index would go on naming a row whose
   * sub-menu is already gone.
   *
   * @param {number} row Row index to test.
   * @returns {boolean}
   */ _isSubMenuOpenAtRow = /*#__PURE__*/ new WeakSet(), /**
   * Drops a pending sub-menu switch, leaving the open sub-menu as it is.
   */ _clearSubMenuSwitchTimer = /*#__PURE__*/ new WeakSet(), /**
   * Drops both hover timers. Called when the pointer leaves the menu and when it enters an
   * open sub-menu — in both cases the hover that armed them is no longer what the user is
   * doing, so neither an open nor a switch should still be on its way.
   */ _clearHoverSubMenuTimers = /*#__PURE__*/ new WeakSet(), /**
   * Ends a tap that runs a command before the browser sends the tap's compatibility mouse events.
   *
   * On a touch screen the menu's grid answers `touchend` with its mouse-up handling, so a tap runs
   * the command from inside `touchend`. The browser then sends the same tap's `mousedown`, `mouseup`
   * and `click` to the menu, which is still open, and that `mousedown` moves the focus onto the menu's
   * cell. A command that put the focus somewhere (the sheets bar's Rename opens an input and focuses
   * it) lost it at once. Canceling the `touchend` is what tells the browser not to send them.
   *
   * A tap on a link or a form control that an item renders keeps its mouse events too: the browser
   * follows the link, or toggles and focuses the control, from the tap's `click`.
   *
   * Only a tap on an item that runs a command and closes the menu is ended this way. A passive row
   * (a Filters control with `isCommand: false`, a disabled item, a submenu parent, a separator) needs
   * the tap's mouse events: the Filters inputs, checkboxes and buttons react to the `click` and take
   * the focus from it, and a submenu opens from the tap's `mouseover`.
   *
   * @param {Event} event The event that ended the press on the item.
   */ _endTapBeforeCommand = /*#__PURE__*/ new WeakSet(), /**
   * Captures the offset between the menu's measured document position and its anchor's
   * (or the grid root element's, when no anchor provider is set). Both sides are
   * MEASURED rects — never `style.left/top`, which are not document coordinates when
   * the menu lives in a custom `uiContainer` with its own containing block. The offset
   * stays constant while outside elements scroll; repositioning restores it.
   */ _captureScrollFollowBaseline = /*#__PURE__*/ new WeakSet(), /**
   * Places the menu again from the arguments of its last `setPosition()` call. A literal position is
   * relative to the viewport and `Cursor` adds the window's scroll offset when it reads it, so a window
   * that scrolled since the first placement would shift the menu by that scroll. The literal is moved by
   * the distance the anchor travelled meanwhile, which keeps the menu next to its anchor.
   *
   * @param {object} lastPosition The arguments of the last `setPosition()` call and the anchor's rectangle then.
   */ _placeAgain = /*#__PURE__*/ new WeakSet(), /**
   * Caps the holder of a menu taller than the viewport to the viewport's height and lets it scroll in
   * itself. Without the cap the part of the menu below the viewport can be reached only by scrolling the
   * window, which a page that does not scroll (an app shell, a frame the size of its content) never does.
   * The hider keeps the height of the whole content, so the holder's scroll range covers every item. A
   * menu that fits is left as it was: no height change and no overflow style.
   *
   * On the first call it runs before `setPosition()`, which places the menu from the height this leaves. Only a
   * touch device and a menu with `scrollInViewport` get the cap.
   *
   * @param {number} contentHeight The summed height of the menu items.
   * @returns {number|null} The height given to the holder, or `null` when the menu fits and is not capped.
   */ _capHeightToViewport = /*#__PURE__*/ new WeakSet(), /**
   * Repositions the menu to restore its captured offset to the anchor. The correction
   * is computed from MEASURED rects (desired document position minus actual document
   * position) and applied as an increment to the current inline `left`/`top` styles,
   * which keeps the math correct in any containing block (default body portal or a
   * custom `uiContainer`) and makes scrolls the menu already follows natively a no-op.
   * Closes the menu when the anchor provider reports the anchor as no longer rendered,
   * or — when no provider is available — when the scroll happened inside the grid root
   * element (an anchor-less menu cannot track content movement within the grid).
   *
   * @param {HTMLElement} scrolledElement The element whose scroll triggered the update.
   */ _followAnchor = /*#__PURE__*/ new WeakSet(), /**
   * Arms `#suppressHoverSubMenuToggle` for two animation frames. The browser recomputes
   * `:hover` (and dispatches the resulting `mouseout`/`mouseover`) on a frame AFTER the
   * layout-affecting style change that just moved menu content out from under the
   * pointer, not synchronously with it — one frame is not reliably enough to outlast it.
   * Re-arming cancels a still-pending lift so continuous scrolling keeps the window open.
   */ _armHoverSuppression = /*#__PURE__*/ new WeakSet();
class Menu {
    /**
   * Getter for the table border width.
   * This getter retrieves the border width of the table used in the menu.
   *
   * @returns {number} The border width of the table in pixels.
   */ get tableBorderWidth() {
        if (_class_private_field_get(this, _tableBorderWidth) === undefined && this.hotMenu) {
            _class_private_field_set(this, _tableBorderWidth, parseInt(this.hotMenu.rootWindow.getComputedStyle(this.hotMenu.view._wt.wtTable.TABLE).borderWidth, 10));
        }
        return _class_private_field_get(this, _tableBorderWidth);
    }
    /**
   * Register event listeners.
   *
   * @private
   */ registerEvents() {
        let frame = this.hot.rootWindow;
        while(frame){
            this.eventManager.addEventListener(frame.document, 'mousedown', (event)=>this.onDocumentMouseDown(event));
            this.eventManager.addEventListener(frame.document, 'touchstart', (event)=>this.onDocumentMouseDown(event));
            this.eventManager.addEventListener(frame.document, 'contextmenu', (event)=>this.onDocumentContextMenu(event));
            frame = (0, _element.getParentWindow)(frame);
        }
        // Once the pointer is off the menu, no row is being hovered any more, so neither a
        // pending open nor a pending switch reflects what the user is doing. This also covers
        // the sub-menu items that hang BELOW the parent menu: reaching them means leaving the
        // menu and crossing the grid, and without this the switch armed by the last crossed
        // row would still fire and close the sub-menu (DEV-66). A sub-menu container is a
        // SIBLING of this one in the portal, not a descendant, so moving into a sub-menu leaves
        // this container and cancels here too — nothing extra is needed on the sub-menu itself.
        // `mouseleave` (not `mouseout`) on purpose — `mouseout` also fires when moving between
        // rows inside the menu, which is exactly when the timers must survive.
        this.eventManager.addEventListener(this.container, 'mouseleave', ()=>{
            // Repositioning the menu under a stationary cursor makes the browser recompute `:hover`
            // and dispatch pointer events with no real movement involved (#12719) — the same reason
            // the two hover guards above exist. A scroll that slides the menu out from under the
            // pointer must not cancel a sub-menu the user is still waiting for.
            if (_class_private_field_get(this, _suppressHoverSubMenuToggle)) {
                return;
            }
            _class_private_method_get(this, _clearHoverSubMenuTimers, clearHoverSubMenuTimers).call(this);
        });
    }
    /**
   * Set array of objects which defines menu items.
   *
   * @param {Array} menuItems Menu items to display.
   */ setMenuItems(menuItems) {
        this.menuItems = menuItems;
    }
    /**
   * Gets the controller object that allows modifying the the menu item selection.
   *
   * @returns {Paginator | undefined}
   */ getNavigator() {
        return _class_private_field_get(this, _navigator1);
    }
    /**
   * Gets the controller object that allows extending the keyboard shortcuts of the menu.
   *
   * @returns {KeyboardShortcutsMenuController | undefined}
   */ getKeyboardShortcutsCtrl() {
        return _class_private_field_get(this, _shortcutsCtrl);
    }
    /**
   * Returns currently selected menu item. Returns `null` if no item was selected.
   *
   * @returns {object|null}
   */ getSelectedItem() {
        if (!this.hasSelectedItem()) {
            return null;
        }
        const rowIndex = this.hotMenu.getSelectedActive()[0];
        return _class_private_method_get(this, _getSourceDataAtRow, getSourceDataAtRow).call(this, rowIndex);
    }
    /**
   * Returns the position (row index) of the menu item identified by the provided `key` within the
   * currently rendered menu. Before rendering, `filterSeparators()` and the hidden-item filter run
   * over `menuItems`, so the rendered list can differ from the raw `menuItems` collection - callers
   * that need an index matching the rendered rows must use this method instead of reading
   * `menuItems` directly. Falls back to `menuItems` when the menu has not been rendered yet.
   *
   * @param {string} key The menu item key to look up.
   * @returns {number} The item row index, or `-1` when the item is not found.
   */ getItemPositionByKey(key) {
        const items = this.hotMenu?.getSourceData() ?? this.menuItems ?? [];
        return items.findIndex((item)=>item.key === key);
    }
    /**
   * Checks if the menu has selected (highlighted) any item from the menu list.
   *
   * @returns {boolean}
   */ hasSelectedItem() {
        return Array.isArray(this.hotMenu.getSelectedActive());
    }
    /**
   * Check if menu is using as sub-menu.
   *
   * @returns {boolean}
   */ isSubMenu() {
        return this.parentMenu !== null;
    }
    /**
   * Open menu.
   *
   * Does nothing unless the menu is closed. Called while it is open, or re-entered from an item
   * callback while it is opening or from a hook while it is closing, it would build a second menu
   * grid over the first.
   *
   * @fires Hooks#beforeContextMenuShow
   * @fires Hooks#afterContextMenuShow
   */ open() {
        if (!this.isClosed()) {
            return;
        }
        _class_private_field_set(this, _lifecycle, 'opening');
        try {
            _class_private_method_get(this, _open, open).call(this);
        } finally{
            // `#open()` sets `opened` in one place only, once the menu can be driven. Every other exit -
            // the empty-items return, a throw from an item callback or from the menu grid, or anything
            // added later - arrives here still `opening`, so the menu cannot be left claiming to be open.
            if (_class_private_field_get(this, _lifecycle) === 'opening') {
                _class_private_field_set(this, _lifecycle, 'closed');
            }
        }
    }
    /**
   * Close menu.
   *
   * @param {boolean} [closeParent=false] If `true` try to close parent menu if exists.
   */ close(closeParent = false) {
        if (!this.isOpened()) {
            return;
        }
        if (closeParent && this.isSubMenu()) {
            this.parentMenu.close();
        } else {
            // Set before the teardown, which runs sub-menu and grid hooks: a `close()` or `open()`
            // re-entered from one of them finds a menu neither open nor closed, and does nothing.
            _class_private_field_set(this, _lifecycle, 'closing');
            try {
                // Safe because `isOpened()` passed: `opened` is set only after the navigator exists.
                _class_private_field_get(this, _navigator1).clear();
                this.closeAllSubMenus();
                this.hotMenu.destroy();
            } finally{
                // The menu's own state returns to `closed` whatever happened above, so it can never be
                // stranded mid-transition - that is the DEV-41 fix. Every line in the `try` runs
                // application code (clearing the navigator deselects through the grid's hooks, sub-menu
                // teardown destroys grids), and an error from it propagates, exactly as it does everywhere
                // else in the grid.
                _class_private_method_get(this, _resetToClosed, resetToClosed).call(this);
            }
            this.runLocalHooks('afterClose');
            _class_private_method_get(this, _returnToParentMenu, returnToParentMenu).call(this);
        }
    }
    /**
   * Open sub menu at the provided row index.
   *
   * @param {number} row Row index.
   * @returns {Menu|boolean} Returns created menu or `false` if no one menu was created.
   */ openSubMenu(row) {
        if (!this.hotMenu) {
            return false;
        }
        // Opening a sub-menu — from the keyboard, or because a hover timer just fired — settles what
        // the hover timers were still deciding, so neither may outlive it. The keyboard is the case
        // that matters: hovering does not move the menu selection, so the pointer can be resting on
        // another row (with its switch armed) while ArrowRight or Enter opens the selected row's
        // sub-menu. Left armed, that switch fires 300ms later and tears down what the key just opened.
        _class_private_method_get(this, _clearHoverSubMenuTimers, clearHoverSubMenuTimers).call(this);
        const cell = this.hotMenu.getCell(row, 0);
        this.closeAllSubMenus();
        if (!cell || !(0, _utils.hasSubMenu)(cell)) {
            return false;
        }
        const dataItem = _class_private_method_get(this, _getSourceDataAtRow, getSourceDataAtRow).call(this, row);
        const subMenu = new Menu(this.hot, {
            parent: this,
            name: typeof dataItem.name === 'function' ? dataItem.name.call(this.hot) : dataItem.name,
            className: this.options.className,
            keepInViewport: true,
            container: this.options.container
        });
        subMenu.setMenuItems(dataItem.submenu.items);
        try {
            subMenu.open();
            subMenu.setPosition(cell.getBoundingClientRect(), ()=>cell.isConnected ? cell.getBoundingClientRect() : null);
        } catch (error) {
            // `hotSubMenus` is only assigned below, so a sub-menu that throws while opening is
            // unreachable from `closeAllSubMenus()` and from `destroy()` - nothing would ever tear it
            // down, and its `document` listeners and portal container would outlive the grid. Every
            // hover that reaches the row tries again, so each attempt would leak another set.
            try {
                subMenu.destroy();
            } catch  {
            // The open error below is the application's own bug; a failed teardown must not replace it.
            }
            throw error;
        }
        this.hotSubMenus[dataItem.key] = subMenu;
        // Update the accessibility tags on the cell being the base for the submenu.
        if (this.hot.getSettings().ariaTags) {
            (0, _element.setAttribute)(cell, [
                (0, _a11y.A11Y_EXPANDED)(true)
            ]);
        }
        return subMenu;
    }
    /**
   * Close sub menu at row index.
   *
   * @param {number} row Row index.
   */ closeSubMenu(row) {
        const dataItem = _class_private_method_get(this, _getSourceDataAtRow, getSourceDataAtRow).call(this, row);
        const menus = this.hotSubMenus[dataItem.key];
        if (menus) {
            // The parent's own bookkeeping comes first: the sub-menu's teardown runs grid hooks and can
            // throw, and it must not leave a destroyed menu registered here.
            delete this.hotSubMenus[dataItem.key];
            const cell = this.hotMenu.getCell(row, 0);
            // Update the accessibility tags on the cell being the base for the submenu.
            if (cell && this.hot.getSettings().ariaTags) {
                (0, _element.setAttribute)(cell, [
                    (0, _a11y.A11Y_EXPANDED)(false)
                ]);
            }
            menus.destroy();
        }
    }
    /**
   * Closes every open sub menu. A throw from one stops the rest and reaches the caller, as every
   * other teardown here does.
   */ closeAllSubMenus() {
        (0, _array.arrayEach)(this.hotMenu.getData(), (value, row)=>{
            this.closeSubMenu(row);
        });
    }
    /**
   * Checks if all created and opened sub menus are closed.
   *
   * @returns {boolean}
   */ isAllSubMenusClosed() {
        return Object.keys(this.hotSubMenus).length === 0;
    }
    /**
   * Focus the menu so all keyboard shortcuts become active.
   */ focus() {
        if (this.isOpened()) {
            this.hotMenu.rootElement.focus({
                preventScroll: true
            });
            this.getKeyboardShortcutsCtrl().listen();
            this.hotMenu.listen();
        }
    }
    /**
   * Destroy instance.
   */ destroy() {
        const menuContainerParentElement = this.container.parentNode;
        _class_private_field_set(this, _isDestroyed, true);
        try {
            // A menu destroyed mid-build still owes its callers the other half of the pair: they ran
            // `before*Show` before `open()` reached here, and `close()` below is a no-op while the menu is
            // opening, so nothing else fires it. Without this the application stays in its "menu showing"
            // state for good, and never gets the focus back.
            if (_class_private_field_get(this, _lifecycle) === 'opening') {
                this.runLocalHooks('afterClose');
            }
            this.clearLocalHooks();
            this.close();
        } finally{
            // Released whatever happened above. These document listeners are what carried the DEV-41
            // crash onto the next page of an SPA, and the theme hook holds this menu on the host grid.
            if (!this.hot.isDestroyed) {
                this.hot.removeHook('afterSetTheme', _class_private_field_get(this, _onAfterSetTheme));
            }
            this.parentMenu = null;
            this.eventManager.destroy();
            if (menuContainerParentElement) {
                menuContainerParentElement.removeChild(this.container);
            }
        }
    }
    /**
   * Checks if the menu is open and can be driven.
   *
   * `true` from the moment `open()` finishes building the menu - its grid, navigator and keyboard
   * controller all exist - until `close()` starts tearing it down. `false` while it is still being
   * built, which is when its items are first painted and their callbacks first run (DEV-41).
   *
   * @returns {boolean} Returns `true` if menu was opened.
   */ isOpened() {
        return _class_private_field_get(this, _lifecycle) === 'opened';
    }
    /**
   * Checks if the menu is closed, with no menu grid in play.
   *
   * Not the opposite of {@link Menu#isOpened}: while the menu is opening or closing, both are
   * `false`. Ask this before starting another `open()`; ask `isOpened()` before driving the menu.
   *
   * @returns {boolean} Returns `true` if the menu is closed.
   */ isClosed() {
        return _class_private_field_get(this, _lifecycle) === 'closed';
    }
    /**
   * Execute menu command.
   *
   * The `executeCommand()` method works only for selected cells.
   *
   * When no cells are selected, `executeCommand()` doesn't do anything.
   *
   * @param {Event} [event] The mouse event object.
   */ executeCommand(event) {
        if (!this.isOpened() || !this.hasSelectedItem()) {
            return;
        }
        const selectedItem = this.getSelectedItem();
        this.runLocalHooks('select', selectedItem, event);
        if (this.isCommandPassive(selectedItem)) {
            return;
        }
        const selRanges = this.hot.getSelectedRange();
        const normalizedSelection = selRanges ? (0, _utils.normalizeSelection)(selRanges) : [];
        this.runLocalHooks('executeCommand', selectedItem.key, normalizedSelection, event);
        if (this.isSubMenu()) {
            this.parentMenu.runLocalHooks('executeCommand', selectedItem.key, normalizedSelection, event);
        }
    }
    /**
   * Checks if the passed command is passive or not. The command is passive when it's marked as
   * disabled, the descriptor object contains `isCommand` property set to `false`, command
   * is a separator, or the item is recognized as submenu. For passive items the menu is not
   * closed automatically after the user trigger the command through the UI.
   *
   * @param {object} commandDescriptor Selected menu item from the menu data source.
   * @returns {boolean}
   */ isCommandPassive(commandDescriptor) {
        return commandDescriptor.isCommand === false || (0, _utils.isItemSeparator)(commandDescriptor) || (0, _utils.isItemDisabled)(commandDescriptor, this.hot) || (0, _utils.isItemSubMenu)(commandDescriptor);
    }
    /**
   * Set offset menu position for specified area (`above`, `below`, `left` or `right`).
   *
   * @param {string} area Specified area name (`above`, `below`, `left` or `right`).
   * @param {number} offset Offset value.
   */ setOffset(area, offset = 0) {
        this.positioner.setOffset(area, offset);
    }
    /**
   * Set menu position based on dom event or based on literal object.
   *
   * @param {Event|object} coords Event or literal Object with coordinates.
   * @param {Function} [anchorRectProvider] Returns the current anchor rectangle for
   * scroll-follow repositioning, or `null` when the anchor is no longer rendered.
   */ setPosition(coords, anchorRectProvider) {
        var _this, _this1, _ref;
        if (this.isSubMenu()) {
            this.positioner.setParentElement(this.parentMenu.container);
        }
        this.positioner.setElement(this.container).updatePosition(coords);
        _class_private_field_set(this, _anchorRectProvider, anchorRectProvider ?? null);
        _class_private_field_set(this, _lastPosition, {
            coords,
            anchorRectProvider: _class_private_field_get(this, _anchorRectProvider),
            anchorRect: ((_this = _class_private_field_get(_ref = _this1 = this, _anchorRectProvider)) === null || _this === void 0 ? void 0 : _this.call(_this1)) ?? null
        });
        _class_private_method_get(this, _captureScrollFollowBaseline, captureScrollFollowBaseline).call(this);
    }
    /**
   * Updates the dimensions of the menu based on its content.
   * This method calculates the real height of the menu by summing up the heights of its items,
   * and adjusts the width and height of the menu's holder and hider elements accordingly. A menu taller
   * than the viewport is capped to it and scrolls in itself. The Filters plugin calls the method again
   * once the menu is open, when its content grows or shrinks, so a change of the cap places the menu again.
   */ updateMenuDimensions() {
        const { wtTable } = this.hotMenu.view._wt;
        const data = this.hotMenu.getSettings().data;
        const hiderStyle = wtTable.hider.style;
        const holderStyle = wtTable.holder.style;
        const currentHiderWidth = parseInt(hiderStyle.width, 10);
        const realHeight = (0, _array.arrayReduce)(data ?? [], (accumulator, value, index)=>{
            const itemCell = this.hotMenu.getCell(index, 0);
            const currentRowHeight = itemCell ? (0, _element.outerHeight)(itemCell) : 0;
            const isSeparator = hasName(value) && value.name === _predefinedItems.SEPARATOR;
            return accumulator + (isSeparator ? 1 : currentRowHeight);
        }, 0);
        holderStyle.width = `${currentHiderWidth}px`;
        holderStyle.height = `${realHeight}px`;
        // A cap from an earlier call is dropped here, so a menu that fits again carries no overflow style. Only a
        // capped menu is touched: Walkontable writes `overflow: visible` on the holder of an uncapped one, and
        // clearing it would hand the holder to the stylesheet's `overflow: auto` (scrollbars on a desktop menu).
        if (_class_private_field_get(this, _cappedHolderHeight) !== null) {
            holderStyle.overflowX = 'visible';
            holderStyle.overflowY = 'visible';
            holderStyle.overscrollBehavior = '';
        }
        hiderStyle.height = holderStyle.height;
        const cappedHeight = _class_private_method_get(this, _capHeightToViewport, capHeightToViewport).call(this, realHeight);
        const capChanged = cappedHeight !== _class_private_field_get(this, _cappedHolderHeight);
        _class_private_field_set(this, _cappedHolderHeight, cappedHeight);
        // The menu was placed for the height it had then. A different cap needs a new place (the vertical
        // clamp keeps the top edge, so a menu that grew would otherwise run past the bottom).
        if (capChanged && _class_private_field_get(this, _lastPosition) !== null) {
            _class_private_method_get(this, _placeAgain, placeAgain).call(this, _class_private_field_get(this, _lastPosition));
        }
    }
    /**
   * Create container/wrapper for handsontable.
   *
   * @private
   * @param {string} [name] Class name.
   * @returns {HTMLElement}
   */ createContainer(name = null) {
        const menuContainer = this.options.container;
        const doc = menuContainer.ownerDocument;
        let className = name;
        let container = null;
        if (className) {
            className = className.replace(/[^A-Za-z0-9]/g, '_');
            className = `${this.options.className}Sub_${className}`;
            container = doc.querySelector(`.${this.options.className}.${className}`);
        }
        if (!container) {
            container = doc.createElement('div');
            (0, _element.addClass)(container, `htMenu handsontable ${this.options.className}`);
            if (className) {
                (0, _element.addClass)(container, className);
            }
            menuContainer.appendChild(container);
        }
        return container;
    }
    /**
   * On after init listener.
   *
   * @private
   */ onAfterInit() {
        this.updateMenuDimensions();
        // Replace the default accessibility tags with the context menu's
        if (this.hot.getSettings().ariaTags) {
            (0, _element.setAttribute)(this.hotMenu.rootElement, [
                (0, _a11y.A11Y_MENU)(),
                (0, _a11y.A11Y_TABINDEX)(-1)
            ]);
        }
    }
    /**
   * Document mouse down listener.
   *
   * @private
   * @param {Event} event The mouse event object.
   */ onDocumentMouseDown(event) {
        if (!this.isOpened()) {
            return;
        }
        // Close menu when clicked element is not belongs to menu itself
        if (this.options.standalone && this.hotMenu && !(0, _element.isChildOf)((0, _element.eventTargetEl)(event), this.hotMenu.rootElement)) {
            this.close(true);
        // Automatically close menu when clicked element is not belongs to menu or submenu (not necessarily to itself)
        } else if ((this.isAllSubMenusClosed() || this.isSubMenu()) && !(0, _element.isChildOf)((0, _element.eventTargetEl)(event), '.htMenu')) {
            this.close(true);
        }
    }
    /**
   * Document's scroll listener (capture phase). When an element outside of the menu
   * is scrolled, repositions the menu so it stays visually attached to its anchor
   * (column header, cell, or parent menu item) — the menu is rendered in a portal
   * positioned in document coordinates, so it would otherwise stay stranded (#12719).
   * Closes the menu when the anchor is scrolled out of the rendered viewport.
   * Ignored: page/document scroll (document coordinates already track it), scrolls
   * within the menu, and scrolls of elements that contain the menu (custom
   * `uiContainer` — the menu moves natively with its container).
   *
   * @private
   * @param {Event} event The scroll event object.
   */ onDocumentScroll(event) {
        if (!this.isOpened() || _class_private_field_get(this, _scrollFollowBaseline) === null) {
            return;
        }
        if (!(0, _element.isHTMLElement)(event.target)) {
            return;
        }
        if ((0, _element.isChildOf)(event.target, '.htMenu')) {
            // A capped menu scrolls its own rows under an open submenu, which would stay where it was.
            if (event.target === this.hotMenu?.view._wt.wtTable.holder && !this.isAllSubMenusClosed()) {
                this.closeAllSubMenus();
            }
            return;
        }
        _class_private_method_get(this, _followAnchor, followAnchor).call(this, event.target);
    }
    /**
   * Document's contextmenu listener.
   *
   * @private
   * @param {MouseEvent} event The mouse event object.
   */ onDocumentContextMenu(event) {
        if (!this.isOpened()) {
            return;
        }
        if ((0, _element.hasClass)((0, _element.eventTargetEl)(event), 'htCore') && (0, _element.isChildOf)((0, _element.eventTargetEl)(event), this.hotMenu.rootElement)) {
            event.preventDefault();
        }
    }
    /**
   * @param {Core} hotInstance Handsontable instance.
   * @param {MenuOptions} [options] Menu options.
   */ constructor(hotInstance, options){
        _class_private_method_init(this, _registerScrollListeners);
        _class_private_method_init(this, _clearScrollListeners);
        _class_private_method_init(this, _getSourceDataAtRow);
        _class_private_method_init(this, _open);
        _class_private_method_init(this, _rollbackFailedOpen);
        _class_private_method_init(this, _resetToClosed);
        _class_private_method_init(this, _returnToParentMenu);
        _class_private_method_init(this, _scheduleSubMenuSwitch);
        _class_private_method_init(this, _isSubMenuOpenAtRow);
        _class_private_method_init(this, _clearSubMenuSwitchTimer);
        _class_private_method_init(this, _clearHoverSubMenuTimers);
        _class_private_method_init(this, _endTapBeforeCommand);
        _class_private_method_init(this, _captureScrollFollowBaseline);
        _class_private_method_init(this, _placeAgain);
        _class_private_method_init(this, _capHeightToViewport);
        _class_private_method_init(this, _followAnchor);
        _class_private_method_init(this, _armHoverSuppression);
        _class_private_field_init(this, _navigator1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _shortcutsCtrl, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lifecycle, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _isDestroyed, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onAfterSetTheme, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _tableBorderWidth, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _anchorRectProvider, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _lastPosition, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cappedHolderHeight, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _scrollFollowBaseline, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _suppressHoverSubMenuToggle, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _suppressHoverSubMenuToggleFrameId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _subMenuSwitchTimer, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _delayedOpenSubMenu, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _detachScrollListeners, {
            writable: true,
            value: void 0
        });
        /**
   * The instance of the Handsontable that is used as a menu.
   *
   * @type {Core}
   */ this.hotMenu = null;
        /**
   * The collection of the Handsontable instances that are used as sub-menus.
   *
   * @type {object}
   */ this.hotSubMenus = {};
        /**
   * The menu items entries.
   *
   * @type {object[]}
   */ this.menuItems = null;
        /**
   * @type {boolean}
   */ this.origOutsideClickDeselects = undefined;
        _class_private_field_set(this, _navigator1, null);
        _class_private_field_set(this, _shortcutsCtrl, null);
        _class_private_field_set(this, _lifecycle, 'closed');
        _class_private_field_set(this, _isDestroyed, false);
        _class_private_field_set(this, _anchorRectProvider, null);
        _class_private_field_set(this, _lastPosition, null);
        _class_private_field_set(this, _cappedHolderHeight, null);
        _class_private_field_set(this, _scrollFollowBaseline, null);
        _class_private_field_set(this, _suppressHoverSubMenuToggle, false);
        _class_private_field_set(this, _suppressHoverSubMenuToggleFrameId, null);
        _class_private_field_set(this, _subMenuSwitchTimer, null);
        _class_private_field_set(this, _delayedOpenSubMenu, null);
        _class_private_field_set(this, _detachScrollListeners, []);
        this.hot = hotInstance;
        this.options = {
            parent: null,
            name: null,
            className: '',
            keepInViewport: true,
            scrollInViewport: false,
            standalone: false,
            minWidth: MIN_WIDTH,
            container: this.hot.rootPortalElement,
            ...options
        };
        this.container = this.createContainer(this.options.name);
        this.positioner = new _positioner.Positioner(this.options.keepInViewport, this.options.scrollInViewport);
        this.parentMenu = this.options.parent || null;
        this.eventManager = new _eventManager.default(this);
        this.registerEvents();
        if (this.isSubMenu()) {
            this.addLocalHook('afterSelectionChange', (...args)=>this.parentMenu.runLocalHooks('afterSelectionChange', ...args));
        }
        _class_private_field_set(this, _onAfterSetTheme, (themeName, firstRun)=>{
            if (this.options.container !== this.hot.rootPortalElement) {
                const menuContainer = this.options.container;
                (0, _element.removeClass)(menuContainer, /ht-theme-.*/g);
                (0, _element.addClass)(menuContainer, themeName);
            }
            if (!firstRun) {
                this.close();
            }
        });
        this.hot.addHook('afterSetTheme', _class_private_field_get(this, _onAfterSetTheme));
    }
}
function registerScrollListeners() {
    _class_private_method_get(this, _clearScrollListeners, clearScrollListeners).call(this);
    let frame = this.hot.rootWindow;
    while(frame){
        _class_private_field_get(this, _detachScrollListeners).push(this.eventManager.addEventListener(frame.document, 'scroll', (event)=>this.onDocumentScroll(event), {
            capture: true,
            passive: true
        }));
        frame = (0, _element.getParentWindow)(frame);
    }
}
function clearScrollListeners() {
    _class_private_field_get(this, _detachScrollListeners).forEach((detach)=>detach());
    _class_private_field_get(this, _detachScrollListeners).length = 0;
}
function getSourceDataAtRow(row) {
    const data = this.hotMenu?.getSourceDataAtRow(row);
    return data ? data : null;
}
function open() {
    this.runLocalHooks('beforeOpen');
    _class_private_field_set(this, _delayedOpenSubMenu, (0, _function.debounce)((...args)=>this.openSubMenu(args[0]), SUB_MENU_HOVER_DELAY));
    const minWidthOfMenu = Number(this.options.minWidth) || MIN_WIDTH;
    let noItemsDefined = false;
    let filteredItems = (0, _array.arrayFilter)(this.menuItems, (item)=>{
        if (item.key === _predefinedItems.NO_ITEMS) {
            noItemsDefined = true;
        }
        return (0, _utils.isItemHidden)(item, this.hot);
    });
    if (filteredItems.length < 1 && !noItemsDefined) {
        filteredItems.push((0, _predefinedItems.predefinedItems)()[_predefinedItems.NO_ITEMS]);
    } else if (filteredItems.length === 0) {
        return;
    }
    // Filtering the items ran application code too - each item's `hidden()` - and it can destroy this
    // menu, by switching the plugin off, replacing its settings, or destroying the grid. Checked
    // before the settings below are built, because building them reads the host grid, which throws
    // once that grid is gone. Nothing has been acquired yet, so there is nothing to release either.
    if (_class_private_field_get(this, _isDestroyed)) {
        return;
    }
    filteredItems = (0, _utils.filterSeparators)(filteredItems);
    let shouldAutoCloseMenu = false;
    const settings = {
        data: filteredItems,
        colHeaders: false,
        autoColumnSize: true,
        autoWrapRow: false,
        modifyColWidth (width) {
            if ((0, _mixed.isDefined)(width) && width < minWidthOfMenu) {
                return minWidthOfMenu;
            }
            return width;
        },
        autoRowSize: false,
        readOnly: true,
        editor: false,
        copyPaste: false,
        hiddenRows: true,
        maxCols: 1,
        columns: [
            {
                data: 'name',
                renderer: (0, _menuItemRenderer.createMenuItemRenderer)(this.hot)
            }
        ],
        renderAllRows: true,
        fragmentSelection: false,
        outsideClickDeselects: false,
        disableVisualSelection: 'area',
        layoutDirection: this.hot.isRtl() ? 'rtl' : 'ltr',
        ariaTags: false,
        themeName: this.hot.getCurrentThemeName(),
        // A `uiContainer` can put the menu in another document; inject there exactly when the host injected.
        injectCoreCss: this.hot.stylesHandler.isCoreCssInjectionEnabled(),
        modifyRowHeight: (rowHeight, visualRowIndex)=>{
            const item = _class_private_method_get(this, _getSourceDataAtRow, getSourceDataAtRow).call(this, visualRowIndex);
            return item && item.name === _predefinedItems.SEPARATOR ? 1 : rowHeight;
        },
        beforeRefreshDimensions: ()=>false,
        beforeOnCellMouseOver: (event, coords)=>{
            // See the matching guard in `afterOnCellMouseOver` below — keeps the keyboard
            // (PageUp/PageDown) page-cursor base row from silently drifting to whatever row
            // the spurious hover lands on.
            if (_class_private_field_get(this, _suppressHoverSubMenuToggle)) {
                return;
            }
            _class_private_field_get(this, _navigator1).setPageCursorAt(coords.row);
        },
        afterOnCellMouseOver: (event, coords)=>{
            // Dropped, not deferred: a genuine hover that lands on a new row while this
            // window is armed gets no submenu toggle at all — the user has to cross another
            // row boundary (a fresh `mouseover`) for the hover to register. Rare in practice
            // (the window is 2 frames) and preferable to replaying a possibly-stale coords.row
            // once the window closes.
            if (_class_private_field_get(this, _suppressHoverSubMenuToggle)) {
                return;
            }
            if (this.isAllSubMenusClosed()) {
                // The two timers are alternatives, never both in flight: a switch left armed by an
                // earlier hover would fire after this open and replace the sub-menu the pointer is
                // resting on.
                _class_private_method_get(this, _clearSubMenuSwitchTimer, clearSubMenuSwitchTimer).call(this);
                _class_private_field_get(this, _delayedOpenSubMenu).call(this, coords.row);
                return;
            }
            // Back on the row whose sub-menu is open — drop any pending switch. Without this the
            // hover would close and immediately recreate the sub-menu the pointer is already heading
            // for, which reads as a flash.
            // Asked of the sub-menu itself rather than of a remembered row index: `hotSubMenus` keeps
            // its entry after Escape or ArrowLeft (those call `close()` on the sub-menu, not
            // `closeSubMenu()` here), so a remembered index would still name this row and the early
            // return would leave the anchor permanently unresponsive to the mouse. `isOpened()` is
            // false there, so the hover falls through to the switch below, which reopens it.
            if (_class_private_method_get(this, _isSubMenuOpenAtRow, isSubMenuOpenAtRow).call(this, coords.row)) {
                _class_private_method_get(this, _clearSubMenuSwitchTimer, clearSubMenuSwitchTimer).call(this);
                return;
            }
            _class_private_method_get(this, _scheduleSubMenuSwitch, scheduleSubMenuSwitch).call(this, coords.row);
        },
        afterOnCellContextMenu: (event)=>{
            event.preventDefault();
            // On the Windows platform, the "contextmenu" is triggered after the "mouseup" so that's
            // why the closing menu is here. (#6507#issuecomment-582392301).
            if ((0, _browser.isWindowsOS)() && shouldAutoCloseMenu && this.hasSelectedItem()) {
                this.close(true);
            }
        },
        afterSelection: (row, column, row2, column2, preventScrolling)=>{
            // do not scroll the viewport when mouse clicks on partially visible menu item
            if (this.hotMenu.view.isMouseDown()) {
                preventScrolling.value = true;
            }
            this.runLocalHooks('afterSelectionChange', this.getSelectedItem());
        },
        beforeOnCellMouseUp: (event)=>{
            if (this.hasSelectedItem()) {
                shouldAutoCloseMenu = !this.isCommandPassive(this.getSelectedItem());
                if (shouldAutoCloseMenu) {
                    _class_private_method_get(this, _endTapBeforeCommand, endTapBeforeCommand).call(this, event);
                }
                this.executeCommand(event);
            }
        },
        afterOnCellMouseUp: (event)=>{
            // If the code runs on the other platform than Windows, the "mouseup" is triggered
            // after the "contextmenu". So then "mouseup" closes the menu. Otherwise, the closing
            // menu responsibility is forwarded to "afterOnCellContextMenu" callback (#6507#issuecomment-582392301).
            if ((!(0, _browser.isWindowsOS)() || !(0, _event.isRightClick)(event)) && shouldAutoCloseMenu && this.hasSelectedItem()) {
                // The timeout is necessary only for mobile devices. For desktop, the click event that is fired
                // right after the mouseup event gets the event element target the same as the mouseup event.
                // For mobile devices, the click event is triggered with native delay (~300ms), so when the mouseup
                // event hides the tapped element, the click event grabs the element below. As a result, the filter
                // by condition menu is closed and immediately open on tapping the "None" item.
                if ((0, _browser.isMobileOrIpadOS)()) {
                    this.hot._registerTimeout(()=>this.close(true), 325);
                } else {
                    this.close(true);
                }
            }
        },
        afterUnlisten: ()=>{
            // Restore menu focus, fix for `this.instance.unlisten();` call in the tableView.js@260 file.
            // This prevents losing table responsiveness for keyboard events when filter select menu is closed (#6497).
            if (!this.hasSelectedItem() && this.isOpened()) {
                this.hotMenu.listen();
            }
        }
    };
    // Everything this menu takes hold of is acquired from here on, and `#rollbackFailedOpen()`
    // releases all of it on a throw: the HOST grid's `outsideClickDeselects`, the visible container,
    // the document scroll listeners and the menu grid. Acquiring anything above this line leaks it
    // instead, because `close()` bails unless the menu is open. Painting the items runs application
    // code again - `name()`, `disabled()`, `checked()` and `ariaLabel()` - and the menu still cannot
    // be stranded "open" (DEV-41): that is set only at the commit point below.
    try {
        this.origOutsideClickDeselects = this.hot.getSettings().outsideClickDeselects;
        this.hot.getSettings().outsideClickDeselects = false;
        // Shown only once the item list is settled. Above this line the menu can still bail - the
        // empty-items return, or a throw from an item's own `hidden()` callback inside the filter -
        // and either used to leave an empty, themed box sitting over the page. It still has to happen
        // before `hotMenu.init()` below, because `updateMenuDimensions()` measures the rendered rows
        // and a `display: none` container measures as zero.
        this.container.removeAttribute('style');
        this.container.style.display = 'block';
        // Registered per-open (and after the empty-items early return, which would leak
        // them) so that scroll listeners fire in menu open order — a menu anchored inside
        // another menu then always repositions AFTER its anchor was moved.
        _class_private_method_get(this, _registerScrollListeners, registerScrollListeners).call(this);
        this.hotMenu = new this.hot.constructor(this.container, settings);
        this.hotMenu.addHook('afterInit', ()=>this.onAfterInit());
        this.hotMenu.init();
        _class_private_field_set(this, _navigator1, (0, _navigator.createMenuNavigator)(this.hotMenu));
        _class_private_field_set(this, _shortcutsCtrl, (0, _shortcuts.createKeyboardShortcutsCtrl)(this));
        _class_private_field_get(this, _shortcutsCtrl).listen();
    } catch (error) {
        _class_private_method_get(this, _rollbackFailedOpen, rollbackFailedOpen).call(this);
        // The menu is consistent again, but the caller's own bug still has to reach them.
        throw error;
    }
    // Painting the grid above ran application code once more, and it can destroy this menu the same
    // way. Committing now would leave a menu that reports itself open, holds the keyboard and keeps
    // the host grid's `outsideClickDeselects` switched off, with nothing left that could close it.
    if (_class_private_field_get(this, _isDestroyed)) {
        _class_private_method_get(this, _rollbackFailedOpen, rollbackFailedOpen).call(this);
        return;
    }
    // The commit point. From here the menu grid, the navigator and the keyboard controller all
    // exist - exactly what `isOpened()` promises its callers.
    _class_private_field_set(this, _lifecycle, 'opened');
    this.focus();
    if (this.isSubMenu()) {
        this.addLocalHook('afterOpen', ()=>this.parentMenu.runLocalHooks('afterSubmenuOpen', this));
    }
    this.runLocalHooks('afterOpen', this);
}
function rollbackFailedOpen() {
    const menuGrid = this.hotMenu;
    // First, and it must stay throw-free: the menu is back to `closed` before anything else is
    // tried, and a throw here would skip the release below and escape as the caller's error.
    _class_private_method_get(this, _resetToClosed, resetToClosed).call(this);
    try {
        menuGrid?.destroy();
        this.runLocalHooks('afterClose');
    } catch  {
    // Dropped on purpose. `open()` rethrows the error that started this rollback, and that one is
    // the application's own bug. A second failure here - a grid that cannot tear down after a
    // failed init, or a throwing `after*Hide` listener - would replace it, and the real cause
    // would never reach the caller or Sentry.
    }
}
function resetToClosed() {
    this.hotMenu = null;
    _class_private_field_set(this, _lifecycle, 'closed');
    this.container.style.display = 'none';
    // Emptied rather than assumed empty. A teardown that threw before `hotMenu.destroy()` leaves
    // the old grid's DOM behind, and the next open would build a second grid on top of it.
    (0, _element.empty)(this.container);
    _class_private_field_set(this, _anchorRectProvider, null);
    _class_private_field_set(this, _lastPosition, null);
    _class_private_field_set(this, _cappedHolderHeight, null);
    _class_private_field_set(this, _scrollFollowBaseline, null);
    _class_private_method_get(this, _clearScrollListeners, clearScrollListeners).call(this);
    if (_class_private_field_get(this, _suppressHoverSubMenuToggleFrameId) !== null) {
        this.hot.rootWindow.cancelAnimationFrame(_class_private_field_get(this, _suppressHoverSubMenuToggleFrameId));
        _class_private_field_set(this, _suppressHoverSubMenuToggleFrameId, null);
    }
    _class_private_field_set(this, _suppressHoverSubMenuToggle, false);
    // A timer that outlives the menu would call `openSubMenu` on a destroyed `hotMenu`.
    _class_private_method_get(this, _clearHoverSubMenuTimers, clearHoverSubMenuTimers).call(this);
    // Skipped once the host is gone: its methods throw by then, and there is no setting left to
    // restore. Without the guard this reset throws on the way out of a failed open, and that error
    // replaces the application's own - the one `open()` exists to rethrow. `destroy()` guards the
    // host the same way.
    if (!this.hot.isDestroyed) {
        this.hot.getSettings().outsideClickDeselects = this.origOutsideClickDeselects;
    }
}
function returnToParentMenu() {
    if (!this.isSubMenu()) {
        return;
    }
    if (this.hot.getSettings().ariaTags) {
        const selection = this.parentMenu.hotMenu.getSelectedActive();
        if (selection) {
            const cell = this.parentMenu.hotMenu.getCell(selection[0], 0);
            if (cell) {
                (0, _element.setAttribute)(cell, [
                    (0, _a11y.A11Y_EXPANDED)(false)
                ]);
            }
        }
    }
    this.parentMenu.hotMenu.listen();
}
function scheduleSubMenuSwitch(row) {
    // Both timers, for the same reason the open path clears the switch: they are alternatives.
    _class_private_method_get(this, _clearHoverSubMenuTimers, clearHoverSubMenuTimers).call(this);
    // `_registerTimeout` so the handle is cleared if the grid is destroyed with the menu open.
    // It is the convention here, and the cost is known: a fired handle leaves `hot.timeouts`, but a
    // canceled one stays, so hovering across menu rows adds one each time. They are integers on an
    // array freed with the instance. The alternative (a generation token and a timer that fires and
    // no-ops) trades that for more state and a callback that still runs.
    _class_private_field_set(this, _subMenuSwitchTimer, this.hot._registerTimeout(()=>{
        _class_private_field_set(this, _subMenuSwitchTimer, null);
        this.openSubMenu(row);
    }, SUB_MENU_HOVER_DELAY));
}
function isSubMenuOpenAtRow(row) {
    const key = _class_private_method_get(this, _getSourceDataAtRow, getSourceDataAtRow).call(this, row)?.key;
    return !!key && !!this.hotSubMenus[key]?.isOpened();
}
function clearSubMenuSwitchTimer() {
    if (_class_private_field_get(this, _subMenuSwitchTimer) !== null) {
        clearTimeout(_class_private_field_get(this, _subMenuSwitchTimer));
        _class_private_field_set(this, _subMenuSwitchTimer, null);
    }
}
function clearHoverSubMenuTimers() {
    _class_private_method_get(this, _clearSubMenuSwitchTimer, clearSubMenuSwitchTimer).call(this);
    _class_private_field_get(this, _delayedOpenSubMenu)?.cancel();
}
function endTapBeforeCommand(event) {
    if (event.type !== 'touchend' || !(0, _event.hasTouchList)(event) || !event.cancelable) {
        return;
    }
    if ((0, _element.isHTMLElement)(event.target) && event.target.closest(TAP_ACTIVATED_CONTROLS) !== null) {
        return;
    }
    event.preventDefault();
}
function captureScrollFollowBaseline() {
    var _this, _this1, _ref;
    const menuRect = this.container.getBoundingClientRect();
    const anchorRect = ((_this = _class_private_field_get(_ref = _this1 = this, _anchorRectProvider)) === null || _this === void 0 ? void 0 : _this.call(_this1)) ?? this.hot.rootElement.getBoundingClientRect();
    _class_private_field_set(this, _scrollFollowBaseline, {
        offsetLeft: menuRect.left - anchorRect.left,
        offsetTop: menuRect.top - anchorRect.top
    });
}
function placeAgain({ coords, anchorRectProvider, anchorRect }) {
    const currentRect = anchorRectProvider?.() ?? null;
    if (currentRect === null || anchorRect === null || coords instanceof Event) {
        this.setPosition(coords, anchorRectProvider ?? undefined);
        return;
    }
    const literal = coords;
    this.setPosition({
        top: Number.parseFloat(String(literal.top)) + currentRect.top - anchorRect.top,
        left: Number.parseFloat(String(literal.left)) + currentRect.left - anchorRect.left,
        height: literal.height,
        width: literal.width
    }, anchorRectProvider ?? undefined);
}
function capHeightToViewport(contentHeight) {
    // A desktop browser reveals the rest of a tall menu by scrolling the window, and the keyboard shortcuts of
    // the menu rely on it. A touch device is where that scroll fails, so it gets the cap. A menu the positioner
    // does not keep in the viewport is placed where its anchor puts it, so a viewport-sized cap would still leave
    // its end outside: such a menu is capped only when it also asks to be moved into the viewport
    // (`scrollInViewport`, the Filters condition list), on a desktop browser as well.
    const capped = this.options.scrollInViewport || (0, _browser.isMobileOrIpadOS)() && this.options.keepInViewport;
    if (!capped) {
        return null;
    }
    const { holder } = this.hotMenu.view._wt.wtTable;
    const holderStyle = holder.style;
    const viewportHeight = this.container.ownerDocument.documentElement.clientHeight;
    // The border and the vertical padding of the menu box around the holder are measured, so that every theme's
    // tokens count. The holder's own height is subtracted, not the content's: a stylesheet can cap a holder below its content
    // (the sheets bar menu has a `max-height`), and the content height would then read as negative chrome. It is
    // the holder's USED `height` (what `style.height` takes), not its `offsetHeight`: the sheets bar menu gives
    // the content-box holder block padding, which sits outside `style.height` and so belongs to the chrome.
    const holderHeight = Number.parseFloat(this.container.ownerDocument.defaultView.getComputedStyle(holder).height);
    const chromeHeight = this.container.offsetHeight - holderHeight;
    const maxHolderHeight = viewportHeight - chromeHeight;
    // A viewport that reports no height (a hidden frame) has no room to measure against, and a holder with no
    // used height (`auto` while it is not rendered) has no chrome to measure.
    if (viewportHeight <= 0 || !Number.isFinite(maxHolderHeight) || maxHolderHeight <= 0 || contentHeight <= maxHolderHeight) {
        return null;
    }
    holderStyle.height = `${maxHolderHeight}px`;
    holderStyle.overflowY = 'auto';
    holderStyle.overflowX = 'hidden';
    // The end of the menu's scroll range must not hand the swipe on to the page, which would move the
    // open menu away from its anchor.
    holderStyle.overscrollBehavior = 'contain';
    // A scrollbar that takes room from the content must not clip the items' right edge.
    holderStyle.width = `${parseInt(holderStyle.width, 10) + (holder.offsetWidth - holder.clientWidth)}px`;
    return maxHolderHeight;
}
function followAnchor(scrolledElement) {
    let anchorRect;
    if (_class_private_field_get(this, _anchorRectProvider)) {
        anchorRect = _class_private_field_get(this, _anchorRectProvider).call(this);
    } else if (scrolledElement === this.hot.rootElement || (0, _element.isChildOf)(scrolledElement, this.hot.rootElement)) {
        this.close(true);
        return;
    } else {
        anchorRect = this.hot.rootElement.getBoundingClientRect();
    }
    if (anchorRect === null) {
        this.close(true);
        return;
    }
    const { offsetLeft, offsetTop } = _class_private_field_get(this, _scrollFollowBaseline);
    const menuRect = this.container.getBoundingClientRect();
    const correctionLeft = anchorRect.left + offsetLeft - menuRect.left;
    const correctionTop = anchorRect.top + offsetTop - menuRect.top;
    if (correctionLeft === 0 && correctionTop === 0) {
        return;
    }
    this.container.style.left = `${(Number.parseFloat(this.container.style.left) || 0) + correctionLeft}px`;
    this.container.style.top = `${(Number.parseFloat(this.container.style.top) || 0) + correctionTop}px`;
    _class_private_method_get(this, _armHoverSuppression, armHoverSuppression).call(this);
}
function armHoverSuppression() {
    _class_private_field_set(this, _suppressHoverSubMenuToggle, true);
    if (_class_private_field_get(this, _suppressHoverSubMenuToggleFrameId) !== null) {
        this.hot.rootWindow.cancelAnimationFrame(_class_private_field_get(this, _suppressHoverSubMenuToggleFrameId));
    }
    _class_private_field_set(this, _suppressHoverSubMenuToggleFrameId, this.hot.rootWindow.requestAnimationFrame(()=>{
        _class_private_field_set(this, _suppressHoverSubMenuToggleFrameId, this.hot.rootWindow.requestAnimationFrame(()=>{
            _class_private_field_set(this, _suppressHoverSubMenuToggle, false);
            _class_private_field_set(this, _suppressHoverSubMenuToggleFrameId, null);
        }));
    }));
}
(0, _object.mixin)(Menu, _localHooks.default);
