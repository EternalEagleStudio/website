"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "TabStrip", {
    enumerable: true,
    get: function() {
        return TabStrip;
    }
});
const _object = require("../../../helpers/object");
const _localHooks = /*#__PURE__*/ _interop_require_default(require("../../../mixins/localHooks"));
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../../../i18n/constants"));
const _element = require("../../../helpers/dom/element");
const _a11y = require("../../../helpers/a11y");
const _event = require("../../../helpers/dom/event");
const _inputOrigin = require("../../../helpers/dom/inputOrigin");
const _tabDrag = require("./tabDrag");
const _sheetModel = require("../sheetModel");
const _switchTiming = require("./switchTiming");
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
 * The `syncIcon()` slot class of the icon inside a tab's menu chevron.
 *
 * @type {string}
 */ const CHEVRON_ICON_SLOT_CLASS = 'ht-sheets-bar__tab-chevron-icon';
/**
 * The class of the temporary element that slides the active tab marker to a new tab.
 *
 * @type {string}
 */ const INDICATOR_CLASS = 'ht-sheets-bar__tab-indicator';
/**
 * The class the strip wears while the marker slides. It hands the active styling to the
 * sliding element for that time.
 *
 * @type {string}
 */ const INDICATOR_MOVING_CLASS = 'ht-sheets-bar__tabs--indicator-moving';
/**
 * The class of a tab the sliding marker passes over. Only those tabs let the marker show
 * through their own background.
 *
 * @type {string}
 */ const INDICATOR_PATH_CLASS = 'ht-sheets-bar__tab--indicator-path';
/**
 * The class a newly created tab wears while it slides into the strip.
 *
 * @type {string}
 */ const ENTERING_CLASS = 'ht-sheets-bar__tab--entering';
/**
 * The class the strip wears while its tabs slide from their old places to new ones after a
 * sheet moved. It switches the tabs' `transform` transition to the slide's easing.
 *
 * @type {string}
 */ const SLIDING_CLASS = 'ht-sheets-bar__tabs--sliding';
/**
 * The class the moved tab wears while the tabs slide, so it passes over the tabs it trades
 * places with rather than under them.
 *
 * @type {string}
 */ const SLIDE_LEAD_CLASS = 'ht-sheets-bar__tab--slide-lead';
/**
 * The custom property, written on the strip, that carries the slide's duration to the tabs'
 * `transform` transition.
 *
 * @type {string}
 */ const SLIDE_DURATION_PROPERTY = '--ht-private-tab-slide-duration';
/**
 * The class of the copy of a removed tab that fades out of the strip after the tab is gone.
 *
 * @type {string}
 */ const GHOST_CLASS = 'ht-sheets-bar__tab-ghost';
var _host = /*#__PURE__*/ new WeakMap(), _translate = /*#__PURE__*/ new WeakMap(), _ariaTags = /*#__PURE__*/ new WeakMap(), _isRtl = /*#__PURE__*/ new WeakMap(), _syncIcon = /*#__PURE__*/ new WeakMap(), _drag = /*#__PURE__*/ new WeakMap(), /**
   * The sheet the strip last scrolled into view. Repaints that leave the active sheet alone —
   * a rename, a paging click, an overflow refresh — must not pull the strip back to it.
   */ _revealedId = /*#__PURE__*/ new WeakMap(), /**
   * Ends the rename in progress without committing it, or `null` when none is in progress. A
   * repaint that drops the renamed sheet would otherwise take the input away silently. The `silent`
   * flag skips the `tabRenameCancel` dispatch for the cancel `render()` itself performs — the
   * hook's handler repaints the strip, and re-entering `render()` from inside a render pass
   * leaves the outer pass restoring focus and scroll against tabs the inner pass has replaced.
   */ _cancelRename = /*#__PURE__*/ new WeakMap(), /**
   * The sheet whose tab holds an open rename input, or `null`.
   */ _renamingId = /*#__PURE__*/ new WeakMap(), /**
   * The strip's `scrollLeft` right after the last reveal of the active tab, or `null` before the
   * first one. While the strip still sits there, the user has not paged it since, so a layout
   * change may repeat the reveal (`settleReveal()`).
   */ _revealedScrollLeft = /*#__PURE__*/ new WeakMap(), /**
   * The sheet whose tab holds the strip's one Tab stop while the focus moves along the strip, or
   * `null` when the active tab holds it. The arrow keys move the stop with the focus; once the
   * focus leaves the strip, the stop goes back to the active tab.
   */ _rovingId = /*#__PURE__*/ new WeakMap(), _labelIdPrefix = /*#__PURE__*/ new WeakMap(), _committedLabel = /*#__PURE__*/ new WeakMap(), _sheets = /*#__PURE__*/ new WeakMap(), _rootWindow = /*#__PURE__*/ new WeakMap(), /**
   * The element that slides the active tab marker, or `null` when no slide is running.
   */ _indicator = /*#__PURE__*/ new WeakMap(), /**
   * The handle of the timeout that ends the running slide, or `null` when none is pending.
   */ _indicatorTimeout = /*#__PURE__*/ new WeakMap(), /**
   * The span of the strip the running slide covers, from its start box to its end box, or
   * `null` when no slide is running.
   */ _indicatorPath = /*#__PURE__*/ new WeakMap(), /**
   * The end of the running slide on the strip window's `performance` clock, in milliseconds.
   */ _indicatorEndsAt = /*#__PURE__*/ new WeakMap(), _entering = /*#__PURE__*/ new WeakMap(), /**
   * The running slide of the tabs to new places, or `null` when none runs.
   */ _slide = /*#__PURE__*/ new WeakMap(), /**
   * The handle of the timeout that ends the running slide of the tabs, or `null` when none is
   * pending.
   */ _slideTimeout = /*#__PURE__*/ new WeakMap(), /**
   * The slide duration the strip carries while no slide runs, or `null` for none. The tabs a drag
   * pushes aside read it, so `0ms` makes that displacement instant.
   */ _restingSlideDuration = /*#__PURE__*/ new WeakMap(), /**
   * The copies of removed tabs still leaving the strip. A repaint removes every node it does not
   * keep as a tab, so the entry is what puts each copy back at the point its exit reached.
   */ _leaving = /*#__PURE__*/ new WeakMap(), /**
   * Puts the kept and new tabs in the given order. A tab holding an open rename is never moved:
   * moving a node takes the focus off the input inside it, which left the rename open and unfocused,
   * or committed it from a `blur` in the middle of this pass. Its neighbors are moved around it
   * instead, as the drag does with the tab it holds.
   *
   * @param {HTMLElement[]} tabs The tabs in their new order, already the only tabs in the host.
   */ _placeTabs = /*#__PURE__*/ new WeakSet(), /**
   * Records a leaving copy, puts it into the strip, and schedules its removal `remainingMs` from
   * now.
   */ _trackLeaving = /*#__PURE__*/ new WeakSet(), /**
   * Puts a leaving copy into the strip under the tabs and the marker, at the point its exit has
   * reached, through a negative `animation-delay`.
   */ _placeLeaving = /*#__PURE__*/ new WeakSet(), /**
   * Writes the resting slide duration onto the strip, or takes the property off when there is
   * none.
   */ _applyRestingSlideDuration = /*#__PURE__*/ new WeakSet(), /**
   * Forgets the running slide of the tabs, cancels its timeout, and takes its styles off the
   * strip and the lead mark off the tabs, leaving their transforms untouched. A slide that goes
   * on marks its lead again; one that stops here, because no tab is left to shift, must not leave
   * a tab raised above its neighbors. Returns the slide it forgot, with every tab's position read
   * from the screen first, or `null` when none runs.
   */ _takeSlide = /*#__PURE__*/ new WeakSet(), /**
   * Puts every tab whose recorded position differs from its place back at that position, then
   * releases it into a `transform` transition of `durationMs` to its place, and schedules the end
   * of the slide. Starts nothing when no time is left or no tab moved.
   */ _startSlide = /*#__PURE__*/ new WeakSet(), /**
   * Records when the running slide ends and schedules its removal for that point.
   */ _scheduleIndicatorEnd = /*#__PURE__*/ new WeakSet(), /**
   * Puts the marker element at `from` and starts its transition to the active tab's current box
   * over `durationMs`. Creates the element when no slide runs, and puts it back after a repaint
   * that cleared the strip. Ends the slide when no tab is active or no time is left.
   */ _runIndicator = /*#__PURE__*/ new WeakSet(), /**
   * Records a tab entrance, replacing any the tab had, and schedules its end `remainingMs` from
   * now.
   */ _trackEntrance = /*#__PURE__*/ new WeakSet(), /**
   * Ends one tab's entrance: forgets it, cancels its timeout, and takes the sliding styles off
   * the tab.
   */ _endEntrance = /*#__PURE__*/ new WeakSet(), /**
   * Puts a freshly built tab at the point its entrance has reached, through a negative
   * `animation-delay`, or ends the entrance when its time is up.
   */ _applyEntrance = /*#__PURE__*/ new WeakSet(), /**
   * Reads the strip window's `performance` clock, in milliseconds.
   */ _now = /*#__PURE__*/ new WeakSet(), /**
   * Returns the active tab's layout box inside the strip, or `null` when no tab is active.
   */ _activeTabBox = /*#__PURE__*/ new WeakSet(), /**
   * Marks the tabs the running slide passes over, and unmarks the rest. The span the marked tabs
   * cover goes onto the strip, which paints the inactive tab surface there, under the marker.
   * With no slide running, every tab is unmarked.
   */ _markIndicatorPath = /*#__PURE__*/ new WeakSet(), /**
   * Writes a box onto the marker element through the custom properties its styles read.
   */ _writeIndicatorBox = /*#__PURE__*/ new WeakSet(), /**
   * Builds the `id` of a tab's label.
   *
   * @param {number} sheetId The sheet the tab represents.
   * @returns {string} The id.
   */ _labelId = /*#__PURE__*/ new WeakSet(), /**
   * Whether a tab holds the strip's one Tab stop: the tab the arrow keys last moved the focus
   * to, while the focus is in the strip, and the active tab otherwise.
   *
   * @param {object} sheet The sheet the tab represents.
   * @returns {boolean} `true` for the tab that takes the focus on Tab.
   */ _holdsTabStop = /*#__PURE__*/ new WeakSet(), /**
   * Gives the strip's Tab stop to one tab and takes it from the others.
   *
   * @param {number|null} id The sheet whose tab takes the stop, or `null` for the active tab.
   */ _moveTabStop = /*#__PURE__*/ new WeakSet(), /**
   * Builds one tab: the control, its label, and its menu trigger.
   *
   * The whole tab is the control: its label and its menu trigger are decoration inside it
   * rather than controls of their own, which is what lets the two activations mean different
   * things. The strip is one stop in the tab order (a roving tab stop, `#holdsTabStop()`), and
   * the arrow, Home and End keys move along it, so a strip of thirty sheets does not cost thirty
   * presses on the way past.
   *
   * @param {object} sheet The sheet the tab represents.
   * @returns {HTMLElement} The tab element.
   */ _buildTab = /*#__PURE__*/ new WeakSet(), /**
   * Whether a tab from the previous paint can show a sheet again. A tab that still holds the
   * input of a rename that ended has no label any more, so it is built anew.
   *
   * @param {HTMLElement} tab The tab from the previous paint.
   * @param {object} sheet The sheet it showed.
   * @returns {boolean} `true` when the tab can be updated in place.
   */ _canReuseTab = /*#__PURE__*/ new WeakSet(), /**
   * Updates a tab from the previous paint in place to show a sheet: its active state, its Tab
   * stop, its ARIA and its label. The tab under an open rename keeps its input, and its ARIA
   * stays as the rename set it. The motion a tab is in (an entrance, a slide, the marker's path)
   * is left as it is: it runs on, on the same element, with no restart.
   *
   * @param {HTMLElement} tab The tab from the previous paint.
   * @param {object} sheet The sheet the tab represents.
   * @returns {HTMLElement} The same tab.
   */ _updateTab = /*#__PURE__*/ new WeakSet(), /**
   * Opens a sheet's menu, moving to that sheet first when it is not the active one.
   *
   * The anchor is looked up after the move rather than captured before it: activating a sheet
   * repaints the strip, so the element the gesture started on is no longer in the document.
   *
   * @param {object} sheet The sheet whose menu to open.
   * @param {boolean} fromKeyboard Whether the request came from the keyboard, which decides
   *   whether the menu preselects its first item.
   */ _openMenuFor = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether an event landed on a tab's menu trigger.
   *
   * @param {Event} event The event to test.
   * @returns {boolean} `true` when the trigger owns it.
   */ _isWithinChevron = /*#__PURE__*/ new WeakSet(), /**
   * Records which tab inside the strip holds the focus, so a repaint can hand it back.
   *
   * A repaint removes the tab of a sheet that is gone and builds the tab of a sheet that is new,
   * which drops the focus to the document body when it sat on a removed tab — the user would
   * otherwise lose their place in the tab order. Focus outside the strip is left alone: a
   * repaint must never pull it in.
   *
   * @returns {object|null} The sheet id and the tab's position, or `null`.
   */ _capturedFocus = /*#__PURE__*/ new WeakSet(), /**
   * Puts the focus back on the tab that held it, when a repaint built that tab again (a rename that
   * ended) — or, when that sheet is gone, on the
   * tab that took its place, and on the last tab when it was the last one. The focus must land
   * somewhere in the strip either way; the document body is not a place to leave a user.
   *
   * @param {object|null} focused What `#capturedFocus()` recorded.
   */ _restoreFocus = /*#__PURE__*/ new WeakSet(), /**
   * Scrolls the strip just far enough to bring the active tab fully into view.
   *
   * Every route to a new active sheet — the add button, either menu, the API — ends in a
   * repaint, so doing it here covers them all. Only a repaint that changed which sheet is
   * active scrolls, or paging the strip by hand would be undone by the next render. The scroll
   * is applied to the strip itself rather than through `scrollIntoView()`, which would also
   * scroll the page the grid sits on. The tab is measured by its layout box, which leaves out
   * the transform of an entrance or a drag in flight, in the coordinates `scrollLeft` uses under
   * both directions.
   *
   * @param {number} activeId The active sheet's id, or `-1` when there is none.
   */ _revealActiveTab = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the strip still sits where the last reveal left it. Tabs that shrank leave a
   * shorter scroll range, and the browser then clamps `scrollLeft` to its new end, which is not a
   * page the user made, so the reveal's offset is compared after the same clamp. The range runs to
   * negative values under RTL.
   *
   * @param {number} revealed The `scrollLeft` the reveal left.
   * @returns {boolean} `true` when the user has not paged the strip since.
   */ _sitsWhereRevealLeftIt = /*#__PURE__*/ new WeakSet(), /**
   * Scrolls the strip just far enough to bring a tab fully into view, flush with the edge it comes
   * in at. The tab is measured by its fractional box less its in-flight translation (an entrance, a
   * slide, or a drag), relative to the strip's visible part. `offsetLeft` and `offsetWidth` are
   * rounded to whole pixels, so a tab of fractional width could end up to a pixel past the edge,
   * which is exactly where its focus ring is drawn (an inset outline), and the controls or the
   * paging arrows cut the ring. The strip is scrolled by the difference, which reads the same under
   * both directions, and the offset is rounded away from the tab (down at the start, up at the end):
   * the browser snaps `scrollLeft` to whole pixels, which put the tab a fraction past the edge again.
   */ _scrollIntoStrip = /*#__PURE__*/ new WeakSet(), /**
   * Sizes the rename input to the name the tab will show once the edit commits, plus the room the
   * label's neighbors take then, so the tab keeps the width it has after the commit whatever the
   * commit decides.
   *
   * The name is measured on a mirror element that sits inside the same tab and therefore
   * inherits the input's typography, so the width follows the rendered text rather than a
   * character count — proportional fonts make those two disagree. A draft the commit refuses (a
   * blank one, a name another sheet has) is measured as the saved name, because the tab goes back
   * to it: sized to the draft, the tab changed width between the press on another tab and its
   * release, and the browser sent the `click` to the strip. A refused draft wider than the saved
   * name scrolls inside the input. The input has no CSS `min-width`, which held a short name wider
   * than its committed tab; its `max-width` stays in CSS.
   *
   * @param {number} id The sheet being renamed.
   * @param {HTMLInputElement} input The rename input being edited.
   * @param {HTMLElement} mirror The hidden element the value is measured on.
   * @param {string} savedText The name the tab showed when the edit started.
   * @param {number} reserve The room the gap and the chevron take after the edit, in pixels.
   */ _syncRenameWidth = /*#__PURE__*/ new WeakSet(), /**
   * Measures an element's content box, which is what a `width` set on an `input` addresses —
   * the base styles normalize inputs to `content-box`, so its border box carries the padding
   * and border on top of whatever width was assigned.
   *
   * @param {HTMLElement} element The element to measure.
   * @returns {number} The content-box width in pixels.
   */ _contentWidthOf = /*#__PURE__*/ new WeakSet(), /**
   * Returns the tabs in strip order.
   *
   * @returns {HTMLElement[]} The tab elements.
   */ _tabs = /*#__PURE__*/ new WeakSet(), /**
   * Writes ARIA attributes when the grid emits them.
   *
   * @param {HTMLElement} element The element to decorate.
   * @param {Array} attributes `[name, value]` pairs.
   */ _setAria = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether an event comes from the inline-rename input, which owns its own text
   * interactions and must keep them.
   *
   * @param {Event} event The event to classify.
   * @returns {boolean} `true` when the event originates inside the rename input.
   */ _isWithinRenameInput = /*#__PURE__*/ new WeakSet(), /**
   * Adds or removes the listeners the strip host carries for every tab inside it. They are added once, when
   * the strip is built, and not to each tab on every repaint: a listener is bound to the context of the call
   * that adds it (Angular's zone, for one), and a repaint the host's own code triggers would otherwise bind
   * the tabs' listeners to that code's context.
   *
   * @param {boolean} listen `true` to add the listeners, `false` to remove them.
   */ _listenToTabs = /*#__PURE__*/ new WeakSet(), /**
   * Gives the Tab stop to the tab that took the focus, so <kbd>Shift</kbd>+<kbd>Tab</kbd> back into
   * the strip returns to it.
   *
   * @param {FocusEvent} event The `focusin` event.
   */ _onTabFocusIn = /*#__PURE__*/ new WeakMap(), /**
   * Gives the Tab stop back to the active tab once the focus leaves the strip.
   *
   * @param {FocusEvent} event The `focusout` event.
   */ _onTabFocusOut = /*#__PURE__*/ new WeakMap(), /**
   * Returns the tab an event landed in, and the sheet it shows.
   *
   * @param {Event} event The event.
   * @returns {object|null} The tab and its sheet, or `null` outside a tab.
   */ _tabOfEvent = /*#__PURE__*/ new WeakSet(), /**
   * Switches to the clicked tab's sheet, or opens the active sheet's menu from its chevron.
   *
   * @param {Event} event The `click` event.
   */ _onTabClick = /*#__PURE__*/ new WeakMap(), /**
   * Starts renaming the double-clicked tab's sheet.
   *
   * @param {Event} event The `dblclick` event.
   */ _onTabDoubleClick = /*#__PURE__*/ new WeakMap(), /**
   * Starts a drag of the pressed tab.
   *
   * @param {Event} event The `pointerdown` event.
   */ _onTabPointerDown = /*#__PURE__*/ new WeakMap(), /**
   * Opens the sheet menu of the tab the context menu was raised on.
   *
   * Right-clicking a tab opens the same menu, which is what a spreadsheet user expects.
   * On another sheet it moves there first — the menu acts on a sheet, so it has to be the
   * sheet in front of you. The rename input keeps the browser's own menu; that one is for
   * editing text, not for the sheet. The keyboard raises the same event — Shift+F10, the
   * Menu key — and only then does the menu open with an item preselected. `button` alone
   * cannot tell those apart: a touch long-press and a macOS Ctrl+click both report
   * `button: 0`, so the keyboard is recognized by no button being held, no pointer
   * having gone down on the tab, and no touch origin reported by the browser
   * (`sourceCapabilities.firesTouchEvents`): a repaint can end the press a long-press began
   * before the browser raises its `contextmenu`. The long-press half is pinned by
   * `tests/e2e/sheets-bar-touch-menus.spec.ts`, which holds the finger with `page.clock`, and the
   * touch-raised `contextmenu` after a repaint by a unit test in `__tests__/sheetsBar.unit.js`; a
   * genuine macOS Ctrl+click cannot be synthesized from Playwright, so that half rides on the same
   * flag untested.
   *
   * @param {Event} event The `contextmenu` event.
   */ _onTabContextMenu = /*#__PURE__*/ new WeakMap();
class TabStrip {
    /**
   * Brings the tabs in step with the sheet descriptors. A tab whose sheet is still in the strip
   * is kept and updated in place; only the tabs of new sheets are built, and a kept tab is moved
   * only when its place changed. A press that has not become a drag (a touch press timing its hold
   * included) survives a repaint that keeps its tab where it was, and is canceled otherwise; a drag
   * in progress is always canceled, because its tabs are out of their places. An open rename
   * survives too: its tab is never moved, the others move around it, and it is canceled, silently,
   * only when its sheet is gone. Sheet names render via `textContent` only (XSS-safe).
   *
   * @param {object[]} sheets The sheets in tab order.
   */ render(sheets) {
        var _this, _this1, _ref;
        if (_class_private_field_get(this, _drag).isDragging()) {
            _class_private_field_get(this, _drag).abort();
        }
        if (_class_private_field_get(this, _renamingId) !== null && !sheets.some((sheet)=>sheet.id === _class_private_field_get(this, _renamingId))) {
            (_this = _class_private_field_get(_ref = _this1 = this, _cancelRename)) === null || _this === void 0 ? void 0 : _this.call(_this1, true);
        }
        const focused = _class_private_method_get(this, _capturedFocus, capturedFocus).call(this);
        const indicatorBox = _class_private_field_get(this, _indicator) === null ? null : this.captureActiveTabBox();
        const slide = _class_private_method_get(this, _takeSlide, takeSlide).call(this);
        const previous = new Map(_class_private_method_get(this, _tabs, tabs).call(this).map((tab)=>[
                Number(tab.dataset.sheetId),
                tab
            ]));
        _class_private_field_get(this, _sheets).clear();
        sheets.forEach((sheet)=>_class_private_field_get(this, _sheets).set(sheet.id, sheet));
        const tabs1 = sheets.map((sheet)=>{
            const kept = previous.get(sheet.id);
            return kept !== undefined && _class_private_method_get(this, _canReuseTab, canReuseTab).call(this, kept, sheet) ? _class_private_method_get(this, _updateTab, updateTab).call(this, kept, sheet) : _class_private_method_get(this, _buildTab, buildTab).call(this, sheet);
        });
        const keep = new Set(tabs1);
        const held = _class_private_field_get(this, _drag).heldTab();
        if (held !== null && tabs1.indexOf(held) !== _class_private_method_get(this, _tabs, tabs).call(this).indexOf(held)) {
            _class_private_field_get(this, _drag).abort();
        }
        Array.from(_class_private_field_get(this, _host).childNodes).forEach((node)=>{
            if (!keep.has(node)) {
                node.parentNode?.removeChild(node);
            }
        });
        _class_private_method_get(this, _placeTabs, placeTabs).call(this, tabs1);
        if (slide !== null) {
            _class_private_method_get(this, _startSlide, startSlide).call(this, slide.from, slide.endsAt - _class_private_method_get(this, _now, now).call(this), slide.leadId);
        }
        if (indicatorBox !== null) {
            _class_private_method_get(this, _runIndicator, runIndicator).call(this, indicatorBox, _class_private_field_get(this, _indicatorEndsAt) - _class_private_method_get(this, _now, now).call(this));
        }
        _class_private_field_get(this, _leaving).forEach((entry)=>_class_private_method_get(this, _placeLeaving, placeLeaving).call(this, entry));
        _class_private_method_get(this, _restoreFocus, restoreFocus).call(this, focused);
        _class_private_method_get(this, _revealActiveTab, revealActiveTab).call(this, sheets.find((sheet)=>sheet.isActive)?.id ?? -1);
    }
    /**
   * Returns the box the active tab marker occupies now: the sliding marker's on-screen position
   * while a slide runs, otherwise the active tab's layout box. `offsetLeft` and `offsetWidth`
   * ignore transforms, so a drag FLIP in flight cannot skew the reading.
   */ captureActiveTabBox() {
        if (_class_private_field_get(this, _indicator) !== null) {
            const hostRect = _class_private_field_get(this, _host).getBoundingClientRect();
            const rect = _class_private_field_get(this, _indicator).getBoundingClientRect();
            return {
                left: rect.left - hostRect.left - _class_private_field_get(this, _host).clientLeft + _class_private_field_get(this, _host).scrollLeft,
                width: rect.width
            };
        }
        return _class_private_method_get(this, _activeTabBox, activeTabBox).call(this);
    }
    /**
   * Slides the active tab marker from a box to the active tab. The element starts at `from`,
   * then transitions to the active tab over `durationMs`, and is removed after that time, when
   * the active tab's own styling takes over.
   */ slideIndicator(from, durationMs) {
        this.finishIndicator();
        if (durationMs <= 0 || _class_private_method_get(this, _activeTabBox, activeTabBox).call(this) === null) {
            return;
        }
        _class_private_method_get(this, _scheduleIndicatorEnd, scheduleIndicatorEnd).call(this, durationMs);
        _class_private_method_get(this, _runIndicator, runIndicator).call(this, from, durationMs);
    }
    /**
   * Hands the running marker slide and tab entrances over to a strip that replaces this one, and
   * forgets them here without ending them. The marker element goes with this strip's tabs.
   */ releaseMotion() {
        const box = _class_private_field_get(this, _indicator) === null ? null : this.captureActiveTabBox();
        const entering = Array.from(_class_private_field_get(this, _entering), ([id, { start, duration }])=>({
                id,
                start,
                duration
            }));
        const slide = _class_private_method_get(this, _takeSlide, takeSlide).call(this);
        const leaving = _class_private_field_get(this, _leaving).map(({ element, start, duration })=>({
                element,
                start,
                duration
            }));
        _class_private_field_get(this, _entering).forEach((entry)=>_class_private_field_get(this, _rootWindow).clearTimeout(entry.timeout));
        _class_private_field_get(this, _entering).clear();
        _class_private_field_get(this, _leaving).forEach((entry)=>_class_private_field_get(this, _rootWindow).clearTimeout(entry.timeout));
        _class_private_field_set(this, _leaving, []);
        this.finishIndicator();
        return {
            indicator: box === null ? null : {
                box,
                endsAt: _class_private_field_get(this, _indicatorEndsAt)
            },
            entering,
            slide,
            leaving
        };
    }
    /**
   * Continues the motion another strip handed over through `releaseMotion()`: the marker slides
   * on from where it was on screen to the active tab in the time its slide had left, and every
   * tab still sliding in resumes at the point its entrance reached. Called once the tabs are
   * rendered.
   */ resumeMotion(motion) {
        const now1 = _class_private_method_get(this, _now, now).call(this);
        motion.entering.forEach(({ id, start, duration })=>{
            if ((0, _switchTiming.entranceElapsedMs)(start, now1, duration) === null) {
                return;
            }
            _class_private_method_get(this, _trackEntrance, trackEntrance).call(this, id, start, duration, start + duration - now1);
            const tab = this.getTab(id);
            if (tab !== null) {
                _class_private_method_get(this, _applyEntrance, applyEntrance).call(this, tab, id);
            }
        });
        if (motion.indicator !== null) {
            this.slideIndicator(motion.indicator.box, motion.indicator.endsAt - now1);
        }
        if (motion.slide !== null) {
            _class_private_method_get(this, _startSlide, startSlide).call(this, motion.slide.from, motion.slide.endsAt - now1, motion.slide.leadId);
        }
        motion.leaving.forEach(({ element, start, duration })=>{
            if ((0, _switchTiming.entranceElapsedMs)(start, now1, duration) !== null) {
                _class_private_method_get(this, _trackLeaving, trackLeaving).call(this, element, start, duration, start + duration - now1);
            }
        });
    }
    /**
   * Builds a copy of a sheet's tab as it stands now, at its layout box, for `slideTabOut()` to
   * fade out once the tab is gone. The copy is decoration: hidden from assistive technology,
   * inert, and out of every tab query. Answers `null` when the sheet has no tab.
   */ captureLeavingTab(id) {
        const tab = this.getTab(id);
        if (tab === null) {
            return null;
        }
        const ghost = _class_private_field_get(this, _host).ownerDocument.createElement('div');
        ghost.className = GHOST_CLASS;
        ghost.inert = true;
        _class_private_method_get(this, _setAria, setAria).call(this, ghost, [
            [
                'aria-hidden',
                'true'
            ]
        ]);
        ghost.style.setProperty('--ht-private-tab-ghost-x', `${tab.offsetLeft}px`);
        ghost.style.setProperty('--ht-private-tab-ghost-width', `${tab.offsetWidth}px`);
        Array.from(tab.querySelectorAll('.ht-sheets-bar__tab-label, .ht-sheets-bar__tab-chevron')).forEach((part)=>ghost.appendChild(part.cloneNode(true)));
        return ghost;
    }
    /**
   * Fades a copy `captureLeavingTab()` built out of the strip, toward the inline start, over
   * `durationMs`, and removes it after that time. A zero duration places nothing.
   */ slideTabOut(ghost, durationMs) {
        if (durationMs <= 0) {
            return;
        }
        _class_private_method_get(this, _trackLeaving, trackLeaving).call(this, ghost, _class_private_method_get(this, _now, now).call(this), durationMs, durationMs);
    }
    /**
   * Removes every copy of a removed tab still leaving the strip at once. A no-op when none is.
   */ finishLeaving() {
        _class_private_field_get(this, _leaving).forEach((entry)=>{
            _class_private_field_get(this, _rootWindow).clearTimeout(entry.timeout);
            entry.element.remove();
        });
        _class_private_field_set(this, _leaving, []);
    }
    /**
   * Returns where every tab stands now, by sheet id: its layout left edge, plus the part of a
   * running slide it has not travelled yet. `offsetLeft` ignores transforms, so an entrance or a
   * drag in flight cannot skew the reading.
   */ captureTabPositions() {
        const positions = new Map();
        const isSliding = _class_private_field_get(this, _slide) !== null;
        _class_private_method_get(this, _tabs, tabs).call(this).forEach((tab)=>{
            positions.set(Number(tab.dataset.sheetId), tab.offsetLeft + (isSliding ? (0, _tabDrag.translationOf)(tab) : 0));
        });
        return positions;
    }
    /**
   * Slides every tab from the position `captureTabPositions()` recorded before a repaint to its
   * place now, over `durationMs`. The tab of `leadId` passes over the tabs it trades places with,
   * and an active tab carries its own marker along. A zero duration slides nothing.
   */ slideTabs(from, durationMs, leadId = -1) {
        this.finishSlide();
        if (durationMs <= 0) {
            return;
        }
        this.finishEntrances();
        _class_private_method_get(this, _startSlide, startSlide).call(this, from, durationMs, leadId);
    }
    /**
   * Sets whether the tabs a drag pushes aside slide to their new places, the way a move slides
   * them. When off, the drag displacement is instant. A running move slide keeps its own
   * duration until it ends.
   */ setDragSlide(enabled) {
        _class_private_field_set(this, _restingSlideDuration, enabled ? null : '0ms');
        if (_class_private_field_get(this, _slide) === null) {
            _class_private_method_get(this, _applyRestingSlideDuration, applyRestingSlideDuration).call(this);
        }
    }
    /**
   * Ends the running slide of the tabs at once, leaving each tab in its place. A no-op when no
   * slide runs.
   */ finishSlide() {
        if (_class_private_method_get(this, _takeSlide, takeSlide).call(this) === null) {
            return;
        }
        const tabs1 = _class_private_method_get(this, _tabs, tabs).call(this);
        tabs1.forEach((tab)=>{
            tab.style.transition = 'none';
        });
        _class_private_field_get(this, _host).getBoundingClientRect();
        tabs1.forEach((tab)=>{
            tab.style.removeProperty('transition');
        });
    }
    /**
   * Ends the running slide at once: the marker element goes, and the active tab shows its own
   * styling again. A no-op when no slide runs.
   */ finishIndicator() {
        if (_class_private_field_get(this, _indicatorTimeout) !== null) {
            _class_private_field_get(this, _rootWindow).clearTimeout(_class_private_field_get(this, _indicatorTimeout));
            _class_private_field_set(this, _indicatorTimeout, null);
        }
        if (_class_private_field_get(this, _indicator) !== null) {
            _class_private_field_get(this, _indicator).remove();
            _class_private_field_set(this, _indicator, null);
            _class_private_field_set(this, _indicatorPath, null);
            _class_private_method_get(this, _markIndicatorPath, markIndicatorPath).call(this);
            (0, _element.removeClass)(_class_private_field_get(this, _host), INDICATOR_MOVING_CLASS);
        }
    }
    /**
   * Slides the tab of a newly created sheet into the strip over `durationMs`. A repaint within
   * that time keeps the tab sliding; a tab built again (a rename that ended) resumes the slide at
   * the point it has reached. A zero duration marks nothing.
   */ markEntering(id, durationMs) {
        if (durationMs <= 0) {
            return;
        }
        _class_private_method_get(this, _trackEntrance, trackEntrance).call(this, id, _class_private_method_get(this, _now, now).call(this), durationMs, durationMs);
    }
    /**
   * Ends every running tab entrance at once, leaving each tab in its resting place. A no-op when
   * no tab is sliding in.
   */ finishEntrances() {
        Array.from(_class_private_field_get(this, _entering).keys()).forEach((id)=>_class_private_method_get(this, _endEntrance, endEntrance).call(this, id));
    }
    /**
   * Returns the `id` of the active tab's label, which names the grid while the sheet is shown.
   *
   * @returns {string|null} The id, or `null` when no tab is active.
   */ getActiveLabelId() {
        const active = [
            ..._class_private_field_get(this, _sheets).values()
        ].find((sheet)=>sheet.isActive);
        return active === undefined ? null : _class_private_method_get(this, _labelId, labelId).call(this, active.id);
    }
    /**
   * Returns the element that holds the active tab's label `id`: the label, or, while the tab is
   * renamed, the hidden span that keeps the saved name (`startRename()`).
   *
   * @returns {HTMLElement|null} The element, or `null` when no tab is active or its tab holds none.
   */ getActiveLabelElement() {
        const active = [
            ..._class_private_field_get(this, _sheets).values()
        ].find((sheet)=>sheet.isActive);
        if (active === undefined) {
            return null;
        }
        const labelId1 = _class_private_method_get(this, _labelId, labelId).call(this, active.id);
        const holder = Array.from(this.getTab(active.id)?.children ?? []).find((child)=>child.id === labelId1);
        return (0, _element.isHTMLElement)(holder) ? holder : null;
    }
    /**
   * Runs the activation of the tab that holds the focus: on an inactive sheet it moves there,
   * on the active one it opens the sheet's menu. Bound to <kbd>Enter</kbd> and <kbd>Space</kbd>
   * by the plugin, so a tab answers the keys its `button` role promises.
   *
   * @returns {boolean} `true` when a tab held the focus and was activated.
   */ activateFocusedTab() {
        const tab = this.getFocusedTab();
        if (!tab) {
            return false;
        }
        const isActive = tab.classList.contains('ht-sheets-bar__tab--active');
        const sheet = {
            id: Number(tab.dataset.sheetId),
            name: '',
            isActive
        };
        if (isActive) {
            _class_private_method_get(this, _openMenuFor, openMenuFor).call(this, sheet, true);
        } else {
            this.runLocalHooks('tabClick', sheet.id);
        }
        return true;
    }
    /**
   * Moves the focus along the strip from the tab that holds it. Bound to the arrow, Home and
   * End keys by the plugin. The arrows follow the reading direction: under RTL the next tab is
   * the one to the left. The strip reveals the tab itself, before the focus moves: the browser's focus
   * scroll leaves a tab that is partly in view where it is, and the bar's own reveal, which runs on the
   * focus, must measure the tab where the strip put it.
   *
   * @param {number|'first'|'last'} step `1` or `-1` for the neighbouring tab in reading order,
   *   or an end of the strip.
   * @returns {boolean} `true` when a tab held the focus and the focus moved.
   */ focusRelativeTab(step) {
        const tabs1 = _class_private_method_get(this, _tabs, tabs).call(this);
        const current = this.getFocusedTab();
        if (!current || tabs1.length === 0) {
            return false;
        }
        let index = tabs1.indexOf(current);
        if (step === 'first') {
            index = 0;
        } else if (step === 'last') {
            index = tabs1.length - 1;
        } else {
            index = Math.min(Math.max(index + step, 0), tabs1.length - 1);
        }
        _class_private_method_get(this, _scrollIntoStrip, scrollIntoStrip).call(this, tabs1[index]);
        tabs1[index].focus({
            preventScroll: true
        });
        return true;
    }
    /**
   * Returns the arrow step that reads as "forward" for the given key name, mirroring the
   * horizontal arrows under RTL.
   *
   * @param {string} key The key name, `ArrowLeft` or `ArrowRight`.
   * @returns {1|-1} The step along the strip's DOM order.
   */ arrowStep(key) {
        const forward = key === 'ArrowRight';
        return forward !== _class_private_field_get(this, _isRtl) ? 1 : -1;
    }
    /**
   * Returns the tab that holds the focus, or `null` when the focus is elsewhere or inside the
   * rename input, which owns its own keys.
   *
   * @returns {HTMLElement|null} The focused tab.
   */ getFocusedTab() {
        const active = (0, _element.getDeepActiveElement)(_class_private_field_get(this, _host).ownerDocument);
        if (!(0, _element.isHTMLElement)(active) || !active.classList.contains('ht-sheets-bar__tab')) {
            return null;
        }
        return active;
    }
    /**
   * Brings every tab's chevron icon in step with the theme after a theme change, in place. Unlike
   * `render()`, which aborts a drag in progress, it touches nothing but the icons: `afterSetTheme`
   * also fires for a color-scheme or density switch, which must not cost the user what they were
   * typing. `syncIcon()` leaves an icon whose mapping did not move untouched.
   */ refreshIcons() {
        _class_private_field_get(this, _host).querySelectorAll('.ht-sheets-bar__tab-chevron').forEach((chevron)=>{
            _class_private_field_get(this, _syncIcon).call(this, chevron, CHEVRON_ICON_SLOT_CLASS, 'selectArrow');
        });
    }
    /**
   * Whether a tab drag is in progress.
   *
   * @returns {boolean} `true` mid-gesture.
   */ isDragging() {
        return _class_private_field_get(this, _drag).isDragging();
    }
    /**
   * Puts the strip back the way it was before the drag in progress, if any.
   */ abortDrag() {
        _class_private_field_get(this, _drag).abort();
    }
    /**
   * Repeats the last reveal of the active tab after the strip's layout changed under it: the
   * paging arrows took or gave back their room, the strip was resized, or the theme changed the
   * size of the tabs (the bar is built before the grid's theme is applied, so the first reveal
   * measures unthemed tabs). The reveal is repeated only while the strip still sits where that
   * reveal left it, so a strip the user paged by hand stays put.
   */ settleReveal() {
        if (_class_private_field_get(this, _revealedScrollLeft) === null || !_class_private_method_get(this, _sitsWhereRevealLeftIt, sitsWhereRevealLeftIt).call(this, _class_private_field_get(this, _revealedScrollLeft))) {
            return;
        }
        const tab = _class_private_field_get(this, _host).querySelector('.ht-sheets-bar__tab--active');
        if ((0, _element.isHTMLElement)(tab)) {
            _class_private_method_get(this, _scrollIntoStrip, scrollIntoStrip).call(this, tab);
            _class_private_field_set(this, _revealedScrollLeft, _class_private_field_get(this, _host).scrollLeft);
        }
    }
    /**
   * Brings the active tab into view when no reveal has been measured for it yet. A strip with
   * no width (a grid built or switched inside a hidden container, or the first paint before
   * the bar is laid out) cannot be scrolled, so the reveal waits for the strip to get a size;
   * the plugin calls this when the strip is resized.
   */ revealPendingActiveTab() {
        const active = [
            ..._class_private_field_get(this, _sheets).values()
        ].find((sheet)=>sheet.isActive);
        _class_private_method_get(this, _revealActiveTab, revealActiveTab).call(this, active?.id ?? -1);
    }
    /**
   * Scrolls the strip just far enough to bring a sheet's tab fully into view, measured by its
   * layout box, so a tab still sliding to its place is revealed at that place.
   */ revealTab(id) {
        const tab = this.getTab(id);
        if (tab !== null) {
            _class_private_method_get(this, _scrollIntoStrip, scrollIntoStrip).call(this, tab);
        }
    }
    /**
   * Swaps a tab label for a rename input. Enter/blur commit, Escape cancels; the
   * commit is reported through the `tabRenameCommit` local hook. Keyboard-driven
   * endings (Enter/Escape) request a focus restore on the rebuilt tab label, while a
   * blur-driven commit keeps the focus where the user just moved it.
   */ startRename(id) {
        const tab = this.getTab(id);
        const label = tab?.querySelector('.ht-sheets-bar__tab-label');
        if (!tab || !label) {
            return;
        }
        this.finishIndicator();
        this.finishSlide();
        this.finishLeaving();
        const input = _class_private_field_get(this, _host).ownerDocument.createElement('input');
        const mirror = _class_private_field_get(this, _host).ownerDocument.createElement('span');
        const tabWidthBeforeEdit = tab.getBoundingClientRect().width;
        const labelWidthBeforeEdit = label.getBoundingClientRect().width;
        const savedText = label.textContent ?? '';
        let finished = false;
        let reserve = 0;
        const finish = (commit, restoreFocus, silent = false)=>{
            if (finished) {
                return;
            }
            finished = true;
            _class_private_field_set(this, _cancelRename, null);
            _class_private_field_set(this, _renamingId, null);
            mirror.remove();
            (0, _element.removeClass)(tab, 'ht-sheets-bar__tab--renaming');
            if (commit) {
                this.runLocalHooks('tabRenameCommit', id, input.value, restoreFocus);
            } else if (!silent) {
                this.runLocalHooks('tabRenameCancel', id, restoreFocus);
            }
        };
        _class_private_field_set(this, _cancelRename, (silent = false)=>finish(false, false, silent));
        _class_private_field_set(this, _renamingId, id);
        input.className = 'ht-sheets-bar__tab-rename';
        input.value = label.textContent ?? '';
        input.dir = 'auto';
        input.setAttribute('data-hot-input', '');
        (0, _element.setAttribute)(input, [
            (0, _a11y.A11Y_LABEL)(_class_private_field_get(this, _translate).call(this, _constants.SHEETS_BAR_RENAME_SHEET))
        ]);
        input.addEventListener('keydown', (event)=>{
            // Mid-composition, Enter and Escape belong to the IME: they confirm or discard the
            // candidate, not the name. The browser reports either as an unfinished character.
            if (event.isComposing || event.keyCode === 229) {
                return;
            }
            if (event.key !== 'Enter' && event.key !== 'Escape') {
                return;
            }
            // Ending the edit hands the focus back to the tab while this keystroke is still on its way
            // to the document, where the bar's shortcuts would read the same Enter as an activation of
            // the tab it just landed on. The input owns its keys; nothing above it gets them.
            event.stopPropagation();
            (0, _event.stopImmediatePropagation)(event);
            finish(event.key === 'Enter', true);
        });
        // The limit is counted the way the model counts it — in characters a reader sees, so an
        // emoji costs one — rather than through the input's own `maxlength`, which counts UTF-16
        // units and would stop an emoji-heavy name at half the length the API accepts.
        const applyLengthCap = ()=>{
            const limited = (0, _sheetModel.truncateSheetName)(input.value);
            if (limited !== input.value) {
                input.value = limited;
            }
            _class_private_method_get(this, _syncRenameWidth, syncRenameWidth).call(this, id, input, mirror, savedText, reserve);
        };
        input.addEventListener('blur', ()=>finish(true, false));
        input.addEventListener('input', (event)=>{
            // Mid-composition the value belongs to the IME: writing `input.value` here cancels the
            // session, committing or dropping the candidate instead of leaving it in the composition
            // window. The cap waits for `compositionend`; only the width tracks the interim text.
            if (event.isComposing) {
                _class_private_method_get(this, _syncRenameWidth, syncRenameWidth).call(this, id, input, mirror, savedText, reserve);
                return;
            }
            applyLengthCap();
        });
        input.addEventListener('compositionend', applyLengthCap);
        mirror.className = 'ht-sheets-bar__tab-rename-mirror';
        mirror.setAttribute('aria-hidden', 'true');
        // The grid's `aria-labelledby` points at this span while the edit is open. When the rebuilt
        // tab's label takes the `id` back, the plugin writes the attribute again (`#syncGridName()`),
        // or Firefox keeps the name it read from this span.
        const savedName = _class_private_field_get(this, _host).ownerDocument.createElement('span');
        savedName.hidden = true;
        savedName.textContent = label.textContent;
        if (label.id !== '') {
            savedName.id = label.id;
        }
        // The renaming class hides the menu chevron for the duration of the edit: the tab is a
        // text field at that point, and the trigger would open a menu acting on a name the user
        // is still typing. The button role goes with it — a button's children are presentational
        // to assistive technology, which would take the input out of the accessibility tree.
        (0, _element.addClass)(tab, 'ht-sheets-bar__tab--renaming');
        (0, _element.removeAttribute)(tab, [
            'role',
            'aria-haspopup',
            'aria-expanded'
        ]);
        label.replaceWith(input);
        tab.appendChild(mirror);
        tab.appendChild(savedName);
        _class_private_method_get(this, _syncRenameWidth, syncRenameWidth).call(this, id, input, mirror, savedText, 0);
        // Entering the edit hides the gap and the chevron next to the label. The room they take is
        // handed to the input for the whole edit, on top of the text it holds, so the tab is as wide
        // as it will be once the name is committed and the chevron is back, and the double-click
        // does not make it narrower. The commit runs on the blur of a press on another tab; a tab
        // that changed width there moved the pressed tab away from the pointer before the release,
        // and the browser sent the `click` to the strip instead of the tab, so the sheet did not
        // switch. The room is the tab's width around its label before the edit, less its width
        // around the input's content now (the paddings both have). The input has no CSS minimum, so a
        // one-character name keeps its committed width too.
        const editChrome = tab.getBoundingClientRect().width - _class_private_method_get(this, _contentWidthOf, contentWidthOf).call(this, input);
        reserve = Math.max(0, tabWidthBeforeEdit - labelWidthBeforeEdit - editChrome);
        _class_private_method_get(this, _syncRenameWidth, syncRenameWidth).call(this, id, input, mirror, savedText, reserve);
        // The rename always starts from something the user just clicked, so the field is on
        // screen already; letting focus scroll to it only jerks the page under them.
        input.focus({
            preventScroll: true
        });
        input.select();
    }
    /**
   * Moves the browser focus onto a tab, when it still exists. The tab is the control, so this
   * is where every focus restore lands.
   *
   * @param {number} id The sheet whose tab to focus.
   */ focusTab(id) {
        this.getTab(id)?.focus();
    }
    /**
   * Returns a sheet's tab as it stands now.
   *
   * @param {number} id The sheet's id.
   * @returns {HTMLElement|null} The tab, or `null` when the sheet has none.
   */ getTab(id) {
        const tab = _class_private_field_get(this, _host).querySelector(`[data-sheet-id="${id}"]`);
        return (0, _element.isHTMLElement)(tab) ? tab : null;
    }
    /**
   * Clears the strip contents and local hooks.
   */ destroy() {
        this.finishIndicator();
        this.finishEntrances();
        this.finishSlide();
        this.finishLeaving();
        _class_private_field_get(this, _drag).destroy();
        this.clearLocalHooks();
        _class_private_method_get(this, _listenToTabs, listenToTabs).call(this, false);
        _class_private_field_get(this, _host).textContent = '';
        _class_private_field_get(this, _sheets).clear();
    }
    /**
   * Binds the strip to its host element.
   */ constructor(options){
        _class_private_method_init(this, _placeTabs);
        _class_private_method_init(this, _trackLeaving);
        _class_private_method_init(this, _placeLeaving);
        _class_private_method_init(this, _applyRestingSlideDuration);
        _class_private_method_init(this, _takeSlide);
        _class_private_method_init(this, _startSlide);
        _class_private_method_init(this, _scheduleIndicatorEnd);
        _class_private_method_init(this, _runIndicator);
        _class_private_method_init(this, _trackEntrance);
        _class_private_method_init(this, _endEntrance);
        _class_private_method_init(this, _applyEntrance);
        _class_private_method_init(this, _now);
        _class_private_method_init(this, _activeTabBox);
        _class_private_method_init(this, _markIndicatorPath);
        _class_private_method_init(this, _writeIndicatorBox);
        _class_private_method_init(this, _labelId);
        _class_private_method_init(this, _holdsTabStop);
        _class_private_method_init(this, _moveTabStop);
        _class_private_method_init(this, _buildTab);
        _class_private_method_init(this, _canReuseTab);
        _class_private_method_init(this, _updateTab);
        _class_private_method_init(this, _openMenuFor);
        _class_private_method_init(this, _isWithinChevron);
        _class_private_method_init(this, _capturedFocus);
        _class_private_method_init(this, _restoreFocus);
        _class_private_method_init(this, _revealActiveTab);
        _class_private_method_init(this, _sitsWhereRevealLeftIt);
        _class_private_method_init(this, _scrollIntoStrip);
        _class_private_method_init(this, _syncRenameWidth);
        _class_private_method_init(this, _contentWidthOf);
        _class_private_method_init(this, _tabs);
        _class_private_method_init(this, _setAria);
        _class_private_method_init(this, _isWithinRenameInput);
        _class_private_method_init(this, _listenToTabs);
        _class_private_method_init(this, _tabOfEvent);
        /**
   * The strip host element (owned by SheetsBarUI).
   */ _class_private_field_init(this, _host, {
            writable: true,
            value: void 0
        });
        /**
   * Phrase translation callback.
   */ _class_private_field_init(this, _translate, {
            writable: true,
            value: void 0
        });
        /**
   * Whether ARIA attributes are emitted.
   */ _class_private_field_init(this, _ariaTags, {
            writable: true,
            value: void 0
        });
        /**
   * Whether the strip runs right-to-left.
   */ _class_private_field_init(this, _isRtl, {
            writable: true,
            value: void 0
        });
        /**
   * Keeps one icon slot of a container in step with the theme (`syncIcon()` bound to the grid).
   * Injected so the strip stays decoupled from the theme engine.
   *
   * @type {Function}
   */ _class_private_field_init(this, _syncIcon, {
            writable: true,
            value: void 0
        });
        /**
   * Drags tabs along the strip and reports where they land.
   */ _class_private_field_init(this, _drag, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _revealedId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cancelRename, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _renamingId, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _revealedScrollLeft, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rovingId, {
            writable: true,
            value: void 0
        });
        /**
   * Starts the `id` of each tab label (`TabStripOptions.labelIdPrefix`).
   */ _class_private_field_init(this, _labelIdPrefix, {
            writable: true,
            value: void 0
        });
        /**
   * The name a tab shows once its rename commits a draft (`TabStripOptions.committedLabel`), or `null` to
   * take a non-blank draft as accepted.
   */ _class_private_field_init(this, _committedLabel, {
            writable: true,
            value: void 0
        });
        /**
   * The sheets the tabs show, by id, as the last `render()` received them.
   */ _class_private_field_init(this, _sheets, {
            writable: true,
            value: void 0
        });
        /**
   * The grid's window, which runs the timeouts that end the strip's motion.
   */ _class_private_field_init(this, _rootWindow, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _indicator, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _indicatorTimeout, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _indicatorPath, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _indicatorEndsAt, {
            writable: true,
            value: void 0
        });
        /**
   * The tabs sliding into the strip, by sheet id. A repaint keeps a tab and its slide; the entry is
   * what lets a tab built again (a rename that ended) or handed to a rebuilt strip continue the slide
   * instead of restarting it.
   */ _class_private_field_init(this, _entering, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _slide, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _slideTimeout, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _restingSlideDuration, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _leaving, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTabFocusIn, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTabFocusOut, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTabClick, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTabDoubleClick, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTabPointerDown, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onTabContextMenu, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _revealedId, -1);
        _class_private_field_set(this, _cancelRename, null);
        _class_private_field_set(this, _renamingId, null);
        _class_private_field_set(this, _revealedScrollLeft, null);
        _class_private_field_set(this, _rovingId, null);
        _class_private_field_set(this, _sheets, new Map());
        _class_private_field_set(this, _indicator, null);
        _class_private_field_set(this, _indicatorTimeout, null);
        _class_private_field_set(this, _indicatorPath, null);
        _class_private_field_set(this, _indicatorEndsAt, 0);
        _class_private_field_set(this, _entering, new Map());
        _class_private_field_set(this, _slide, null);
        _class_private_field_set(this, _slideTimeout, null);
        _class_private_field_set(this, _restingSlideDuration, null);
        _class_private_field_set(this, _leaving, []);
        _class_private_field_set(this, _onTabFocusIn, (event)=>{
            const target = _class_private_method_get(this, _tabOfEvent, tabOfEvent).call(this, event);
            if (target !== null && target.sheet.id !== _class_private_field_get(this, _rovingId)) {
                _class_private_method_get(this, _moveTabStop, moveTabStop).call(this, target.sheet.id);
            }
        });
        _class_private_field_set(this, _onTabFocusOut, (event)=>{
            const next = event.relatedTarget;
            if (_class_private_field_get(this, _rovingId) !== null && !((0, _element.isHTMLElement)(next) && _class_private_field_get(this, _host).contains(next))) {
                _class_private_method_get(this, _moveTabStop, moveTabStop).call(this, null);
            }
        });
        _class_private_field_set(this, _onTabClick, (event)=>{
            const target = _class_private_method_get(this, _tabOfEvent, tabOfEvent).call(this, event);
            if (target === null || _class_private_method_get(this, _isWithinRenameInput, isWithinRenameInput).call(this, event)) {
                return;
            }
            // The trigger is on every tab, but it only opens a menu for the sheet you are already
            // on. On any other tab the first click means "come here", and the second — now on the
            // active tab — opens the menu. A menu acts on a sheet, so it waits until that sheet is
            // the one in front of you.
            if (target.sheet.isActive && _class_private_method_get(this, _isWithinChevron, isWithinChevron).call(this, event)) {
                _class_private_method_get(this, _openMenuFor, openMenuFor).call(this, target.sheet, false);
                return;
            }
            this.runLocalHooks('tabClick', target.sheet.id);
        });
        _class_private_field_set(this, _onTabDoubleClick, (event)=>{
            const target = _class_private_method_get(this, _tabOfEvent, tabOfEvent).call(this, event);
            if (target !== null && !_class_private_method_get(this, _isWithinRenameInput, isWithinRenameInput).call(this, event) && !_class_private_method_get(this, _isWithinChevron, isWithinChevron).call(this, event)) {
                this.startRename(target.sheet.id);
            }
        });
        _class_private_field_set(this, _onTabPointerDown, (event)=>{
            const target = _class_private_method_get(this, _tabOfEvent, tabOfEvent).call(this, event);
            if (target === null) {
                return;
            }
            if (event.button === 0 && !_class_private_method_get(this, _isWithinRenameInput, isWithinRenameInput).call(this, event)) {
                if (_class_private_field_get(this, _cancelRename)) {
                    target.tab.focus({
                        preventScroll: true
                    });
                }
                _class_private_field_get(this, _drag).start(event, target.tab, target.sheet.id);
            }
        });
        _class_private_field_set(this, _onTabContextMenu, (event)=>{
            const target = _class_private_method_get(this, _tabOfEvent, tabOfEvent).call(this, event);
            if (target === null || _class_private_method_get(this, _isWithinRenameInput, isWithinRenameInput).call(this, event)) {
                return;
            }
            if (_class_private_field_get(this, _drag).isTouchPressing()) {
                event.preventDefault();
                return;
            }
            const fromKeyboard = event.button === 0 && event.buttons === 0 && !_class_private_field_get(this, _drag).isPressing() && (0, _inputOrigin.getMouseEventTouchOrigin)(event) !== true;
            event.preventDefault();
            event.stopPropagation();
            _class_private_method_get(this, _openMenuFor, openMenuFor).call(this, target.sheet, fromKeyboard);
        });
        _class_private_field_set(this, _host, options.host);
        _class_private_field_set(this, _translate, options.translate);
        _class_private_field_set(this, _ariaTags, options.ariaTags);
        _class_private_field_set(this, _isRtl, options.isRtl);
        _class_private_field_set(this, _syncIcon, options.syncIcon);
        _class_private_field_set(this, _rootWindow, options.rootWindow);
        _class_private_field_set(this, _labelIdPrefix, options.labelIdPrefix);
        _class_private_field_set(this, _committedLabel, options.committedLabel ?? null);
        _class_private_field_set(this, _drag, new _tabDrag.TabDrag({
            host: options.host,
            dragRoot: options.dragRoot,
            eventManager: options.eventManager,
            onDragStart: ()=>{
                this.finishIndicator();
                this.finishEntrances();
                this.finishSlide();
                this.finishLeaving();
            },
            timers: options.rootWindow,
            onHoldRelease: (id)=>{
                const sheet = _class_private_field_get(this, _sheets).get(id);
                if (sheet !== undefined) {
                    _class_private_method_get(this, _openMenuFor, openMenuFor).call(this, sheet, false);
                }
            }
        }, (id, toIndex)=>this.runLocalHooks('tabDragCommit', id, toIndex)));
        _class_private_method_get(this, _listenToTabs, listenToTabs).call(this, true);
    }
}
function placeTabs(tabs) {
    const pinnedIndex = tabs.findIndex((tab)=>Number(tab.dataset.sheetId) === _class_private_field_get(this, _renamingId));
    if (pinnedIndex === -1) {
        tabs.forEach((tab, index)=>{
            const current = _class_private_field_get(this, _host).children[index] ?? null;
            if (current !== tab) {
                _class_private_field_get(this, _host).insertBefore(tab, current);
            }
        });
        return;
    }
    const pinned = tabs[pinnedIndex];
    let following = pinned;
    tabs.slice(0, pinnedIndex).reverse().forEach((tab)=>{
        if (tab.nextSibling !== following) {
            _class_private_field_get(this, _host).insertBefore(tab, following);
        }
        following = tab;
    });
    let previous = pinned;
    tabs.slice(pinnedIndex + 1).forEach((tab)=>{
        if (previous.nextSibling !== tab) {
            _class_private_field_get(this, _host).insertBefore(tab, previous.nextSibling);
        }
        previous = tab;
    });
}
function trackLeaving(element, start, duration, remainingMs) {
    const entry = {
        element,
        start,
        duration,
        timeout: _class_private_field_get(this, _rootWindow).setTimeout(()=>{
            _class_private_field_set(this, _leaving, _class_private_field_get(this, _leaving).filter((leaving)=>leaving !== entry));
            element.remove();
        }, remainingMs)
    };
    _class_private_field_get(this, _leaving).push(entry);
    _class_private_method_get(this, _placeLeaving, placeLeaving).call(this, entry);
}
function placeLeaving(entry) {
    entry.element.style.animationDelay = `${-Math.max(_class_private_method_get(this, _now, now).call(this) - entry.start, 0)}ms`;
    _class_private_field_get(this, _host).insertBefore(entry.element, _class_private_field_get(this, _host).firstChild);
}
function applyRestingSlideDuration() {
    if (_class_private_field_get(this, _restingSlideDuration) === null) {
        _class_private_field_get(this, _host).style.removeProperty(SLIDE_DURATION_PROPERTY);
    } else {
        _class_private_field_get(this, _host).style.setProperty(SLIDE_DURATION_PROPERTY, _class_private_field_get(this, _restingSlideDuration));
    }
}
function takeSlide() {
    if (_class_private_field_get(this, _slide) === null) {
        return null;
    }
    const slide = {
        ..._class_private_field_get(this, _slide),
        from: this.captureTabPositions()
    };
    if (_class_private_field_get(this, _slideTimeout) !== null) {
        _class_private_field_get(this, _rootWindow).clearTimeout(_class_private_field_get(this, _slideTimeout));
        _class_private_field_set(this, _slideTimeout, null);
    }
    _class_private_field_set(this, _slide, null);
    (0, _element.removeClass)(_class_private_field_get(this, _host), SLIDING_CLASS);
    _class_private_method_get(this, _tabs, tabs).call(this).forEach((tab)=>(0, _element.removeClass)(tab, SLIDE_LEAD_CLASS));
    _class_private_method_get(this, _applyRestingSlideDuration, applyRestingSlideDuration).call(this);
    return slide;
}
function startSlide(from, durationMs, leadId) {
    if (durationMs <= 0) {
        return;
    }
    const shifted = _class_private_method_get(this, _tabs, tabs).call(this).map((tab)=>{
        const left = from.get(Number(tab.dataset.sheetId));
        return {
            tab,
            delta: left === undefined ? 0 : left - tab.offsetLeft
        };
    }).filter(({ delta })=>Math.abs(delta) >= 0.5);
    if (shifted.length === 0) {
        return;
    }
    (0, _element.addClass)(_class_private_field_get(this, _host), SLIDING_CLASS);
    _class_private_field_get(this, _host).style.setProperty(SLIDE_DURATION_PROPERTY, `${durationMs}ms`);
    shifted.forEach(({ tab, delta })=>{
        tab.style.transition = 'none';
        tab.style.transform = `translateX(${delta}px)`;
        tab.classList.toggle(SLIDE_LEAD_CLASS, Number(tab.dataset.sheetId) === leadId);
    });
    _class_private_field_get(this, _host).getBoundingClientRect();
    shifted.forEach(({ tab })=>{
        tab.style.removeProperty('transition');
        tab.style.removeProperty('transform');
    });
    _class_private_field_set(this, _slide, {
        from,
        endsAt: _class_private_method_get(this, _now, now).call(this) + durationMs,
        leadId
    });
    _class_private_field_set(this, _slideTimeout, _class_private_field_get(this, _rootWindow).setTimeout(()=>{
        _class_private_field_set(this, _slideTimeout, null);
        this.finishSlide();
    }, durationMs));
}
function scheduleIndicatorEnd(durationMs) {
    _class_private_field_set(this, _indicatorEndsAt, _class_private_method_get(this, _now, now).call(this) + durationMs);
    _class_private_field_set(this, _indicatorTimeout, _class_private_field_get(this, _rootWindow).setTimeout(()=>{
        _class_private_field_set(this, _indicatorTimeout, null);
        this.finishIndicator();
    }, durationMs));
}
function runIndicator(from, durationMs) {
    const target = _class_private_method_get(this, _activeTabBox, activeTabBox).call(this);
    if (target === null || durationMs <= 0) {
        this.finishIndicator();
        return;
    }
    const indicator = _class_private_field_get(this, _indicator) ?? _class_private_field_get(this, _host).ownerDocument.createElement('div');
    indicator.className = INDICATOR_CLASS;
    _class_private_method_get(this, _setAria, setAria).call(this, indicator, [
        [
            'aria-hidden',
            'true'
        ]
    ]);
    indicator.style.transitionProperty = 'none';
    _class_private_method_get(this, _writeIndicatorBox, writeIndicatorBox).call(this, indicator, from);
    (0, _element.addClass)(_class_private_field_get(this, _host), INDICATOR_MOVING_CLASS);
    _class_private_field_get(this, _host).insertBefore(indicator, _class_private_field_get(this, _host).firstChild);
    _class_private_field_set(this, _indicator, indicator);
    _class_private_field_set(this, _indicatorPath, {
        start: Math.min(from.left, target.left),
        end: Math.max(from.left + from.width, target.left + target.width)
    });
    _class_private_method_get(this, _markIndicatorPath, markIndicatorPath).call(this);
    indicator.getBoundingClientRect();
    indicator.style.removeProperty('transition-property');
    indicator.style.transitionDuration = `${durationMs}ms`;
    _class_private_method_get(this, _writeIndicatorBox, writeIndicatorBox).call(this, indicator, target);
}
function trackEntrance(id, start, duration, remainingMs) {
    _class_private_method_get(this, _endEntrance, endEntrance).call(this, id);
    const timeout = _class_private_field_get(this, _rootWindow).setTimeout(()=>_class_private_method_get(this, _endEntrance, endEntrance).call(this, id), remainingMs);
    _class_private_field_get(this, _entering).set(id, {
        start,
        duration,
        timeout
    });
}
function endEntrance(id) {
    const entry = _class_private_field_get(this, _entering).get(id);
    if (entry === undefined) {
        return;
    }
    _class_private_field_get(this, _rootWindow).clearTimeout(entry.timeout);
    _class_private_field_get(this, _entering).delete(id);
    const tab = this.getTab(id);
    if (tab !== null) {
        (0, _element.removeClass)(tab, ENTERING_CLASS);
        tab.style.removeProperty('animation-delay');
    }
}
function applyEntrance(tab, id) {
    const entry = _class_private_field_get(this, _entering).get(id);
    if (entry === undefined) {
        return;
    }
    const elapsed = (0, _switchTiming.entranceElapsedMs)(entry.start, _class_private_method_get(this, _now, now).call(this), entry.duration);
    if (elapsed === null) {
        _class_private_method_get(this, _endEntrance, endEntrance).call(this, id);
        return;
    }
    (0, _element.addClass)(tab, ENTERING_CLASS);
    tab.style.animationDelay = `${-elapsed}ms`;
}
function now() {
    return _class_private_field_get(this, _host).ownerDocument.defaultView?.performance.now() ?? 0;
}
function activeTabBox() {
    const tab = _class_private_field_get(this, _host).querySelector('.ht-sheets-bar__tab--active');
    if (!(0, _element.isHTMLElement)(tab)) {
        return null;
    }
    return {
        left: tab.offsetLeft,
        width: tab.offsetWidth
    };
}
function markIndicatorPath() {
    const path = _class_private_field_get(this, _indicatorPath);
    let start = Infinity;
    let end = -Infinity;
    _class_private_method_get(this, _tabs, tabs).call(this).forEach((tab)=>{
        const left = tab.offsetLeft;
        const right = left + tab.offsetWidth;
        if (path !== null && left < path.end && right > path.start) {
            (0, _element.addClass)(tab, INDICATOR_PATH_CLASS);
            start = Math.min(start, left);
            end = Math.max(end, right);
        } else {
            (0, _element.removeClass)(tab, INDICATOR_PATH_CLASS);
        }
    });
    if (end > start) {
        _class_private_field_get(this, _host).style.setProperty('--ht-private-tab-indicator-path-x', `${start}px`);
        _class_private_field_get(this, _host).style.setProperty('--ht-private-tab-indicator-path-width', `${end - start}px`);
    } else {
        _class_private_field_get(this, _host).style.removeProperty('--ht-private-tab-indicator-path-x');
        _class_private_field_get(this, _host).style.removeProperty('--ht-private-tab-indicator-path-width');
    }
}
function writeIndicatorBox(indicator, box) {
    indicator.style.setProperty('--ht-private-tab-indicator-x', `${box.left}px`);
    indicator.style.setProperty('--ht-private-tab-indicator-width', `${box.width}px`);
}
function labelId(sheetId) {
    return `${_class_private_field_get(this, _labelIdPrefix)}-${sheetId}`;
}
function holdsTabStop(sheet) {
    if (_class_private_field_get(this, _rovingId) !== null && _class_private_field_get(this, _sheets).has(_class_private_field_get(this, _rovingId))) {
        return sheet.id === _class_private_field_get(this, _rovingId);
    }
    return sheet.isActive;
}
function moveTabStop(id) {
    _class_private_field_set(this, _rovingId, id);
    _class_private_method_get(this, _tabs, tabs).call(this).forEach((tab)=>{
        const sheet = _class_private_field_get(this, _sheets).get(Number(tab.dataset.sheetId));
        tab.tabIndex = sheet !== undefined && _class_private_method_get(this, _holdsTabStop, holdsTabStop).call(this, sheet) ? 0 : -1;
    });
}
function buildTab(sheet) {
    const tab = _class_private_field_get(this, _host).ownerDocument.createElement('div');
    const label = _class_private_field_get(this, _host).ownerDocument.createElement('span');
    const chevron = _class_private_field_get(this, _host).ownerDocument.createElement('span');
    tab.className = `ht-sheets-bar__tab${sheet.isActive ? ' ht-sheets-bar__tab--active' : ''}`;
    tab.dataset.sheetId = String(sheet.id);
    tab.tabIndex = _class_private_method_get(this, _holdsTabStop, holdsTabStop).call(this, sheet) ? 0 : -1;
    // Only the active tab advertises the popup: on any other tab an activation moves to that
    // sheet, and a "menu button" that navigates instead would promise the wrong thing.
    _class_private_method_get(this, _setAria, setAria).call(this, tab, [
        [
            'role',
            'button'
        ],
        ...sheet.isActive ? [
            [
                'aria-current',
                'true'
            ],
            [
                'aria-haspopup',
                'menu'
            ],
            [
                'aria-expanded',
                'false'
            ]
        ] : []
    ]);
    label.className = 'ht-sheets-bar__tab-label';
    label.id = _class_private_method_get(this, _labelId, labelId).call(this, sheet.id);
    label.textContent = sheet.name;
    // The menus ellipsize long names and the strip can scroll a tab half out of view, so the
    // full name stays reachable on hover.
    label.title = sheet.name;
    label.dir = 'auto';
    chevron.className = 'ht-sheets-bar__tab-chevron';
    _class_private_field_get(this, _syncIcon).call(this, chevron, CHEVRON_ICON_SLOT_CLASS, 'selectArrow');
    // Pointer-only: the keyboard route to the same menu is the second activation of the tab,
    // so the glyph is decoration to a screen reader rather than a control it should offer.
    // The tab around it is what advertises the popup and takes the focus back.
    _class_private_method_get(this, _setAria, setAria).call(this, chevron, [
        [
            'aria-hidden',
            'true'
        ]
    ]);
    tab.appendChild(label);
    tab.appendChild(chevron);
    _class_private_method_get(this, _applyEntrance, applyEntrance).call(this, tab, sheet.id);
    return tab;
}
function canReuseTab(tab, sheet) {
    return sheet.id === _class_private_field_get(this, _renamingId) || tab.querySelector('.ht-sheets-bar__tab-label') !== null;
}
function updateTab(tab, sheet) {
    const isRenaming = sheet.id === _class_private_field_get(this, _renamingId);
    tab.classList.toggle('ht-sheets-bar__tab--active', sheet.isActive);
    tab.classList.toggle('ht-sheets-bar__tab--renaming', isRenaming);
    tab.tabIndex = _class_private_method_get(this, _holdsTabStop, holdsTabStop).call(this, sheet) ? 0 : -1;
    if (!isRenaming) {
        const label = tab.querySelector('.ht-sheets-bar__tab-label');
        (0, _element.removeAttribute)(tab, [
            'aria-current',
            'aria-haspopup',
            'aria-expanded'
        ]);
        _class_private_method_get(this, _setAria, setAria).call(this, tab, [
            [
                'role',
                'button'
            ],
            ...sheet.isActive ? [
                [
                    'aria-current',
                    'true'
                ],
                [
                    'aria-haspopup',
                    'menu'
                ],
                [
                    'aria-expanded',
                    'false'
                ]
            ] : []
        ]);
        label.textContent = sheet.name;
        label.title = sheet.name;
    }
    return tab;
}
function openMenuFor(sheet, fromKeyboard) {
    if (!sheet.isActive) {
        this.runLocalHooks('tabClick', sheet.id);
    }
    const tab = this.getTab(sheet.id);
    // A refused switch leaves another sheet in front of the user, and the menu would act on the
    // sheet they cannot see.
    if (!tab?.classList.contains('ht-sheets-bar__tab--active')) {
        return;
    }
    const chevron = tab?.querySelector('.ht-sheets-bar__tab-chevron');
    // The tab is the control the menu belongs to — it is what takes the focus back and what
    // carries `aria-expanded` — while the menu lines up under the trigger glyph inside it.
    if (tab && (0, _element.isHTMLElement)(chevron)) {
        this.runLocalHooks('tabMenuClick', sheet.id, tab, fromKeyboard, chevron);
    }
}
function isWithinChevron(event) {
    const target = event.target;
    return (0, _element.isHTMLElement)(target) && target.closest('.ht-sheets-bar__tab-chevron') !== null;
}
function capturedFocus() {
    const active = (0, _element.getDeepActiveElement)(_class_private_field_get(this, _host).ownerDocument);
    if (!(0, _element.isHTMLElement)(active) || !_class_private_field_get(this, _host).contains(active)) {
        return null;
    }
    const tab = active.closest('[data-sheet-id]');
    if (!(0, _element.isHTMLElement)(tab) || tab.dataset.sheetId === undefined) {
        return null;
    }
    return {
        sheetId: tab.dataset.sheetId,
        index: _class_private_method_get(this, _tabs, tabs).call(this).indexOf(tab)
    };
}
function restoreFocus(focused) {
    const active = (0, _element.getDeepActiveElement)(_class_private_field_get(this, _host).ownerDocument);
    if (focused === null || (0, _element.isHTMLElement)(active) && _class_private_field_get(this, _host).contains(active)) {
        return;
    }
    const tabs1 = _class_private_method_get(this, _tabs, tabs).call(this);
    const tab = _class_private_field_get(this, _host).querySelector(`[data-sheet-id="${focused.sheetId}"]`);
    const target = (0, _element.isHTMLElement)(tab) ? tab : tabs1[Math.min(focused.index, tabs1.length - 1)];
    target?.focus();
}
function revealActiveTab(activeId) {
    if (activeId === _class_private_field_get(this, _revealedId)) {
        return;
    }
    const tab = _class_private_field_get(this, _host).querySelector('.ht-sheets-bar__tab--active');
    if (activeId !== -1 && (!(0, _element.isHTMLElement)(tab) || _class_private_field_get(this, _host).clientWidth === 0)) {
        return;
    }
    _class_private_field_set(this, _revealedId, activeId);
    if ((0, _element.isHTMLElement)(tab)) {
        _class_private_method_get(this, _scrollIntoStrip, scrollIntoStrip).call(this, tab);
        _class_private_field_set(this, _revealedScrollLeft, _class_private_field_get(this, _host).scrollLeft);
    }
}
function sitsWhereRevealLeftIt(revealed) {
    const range = Math.max(0, _class_private_field_get(this, _host).scrollWidth - _class_private_field_get(this, _host).clientWidth);
    const expected = Math.max(-range, Math.min(revealed, range));
    return Math.abs(_class_private_field_get(this, _host).scrollLeft - expected) < 1;
}
function scrollIntoStrip(tab) {
    const host = _class_private_field_get(this, _host);
    const visibleWidth = host.clientWidth;
    const tabBox = tab.getBoundingClientRect();
    const start = tabBox.left - (0, _tabDrag.translationOf)(tab) - host.getBoundingClientRect().left - host.clientLeft;
    const end = start + tabBox.width;
    if (start < 0) {
        host.scrollLeft = Math.floor(host.scrollLeft + start);
    } else if (end > visibleWidth) {
        host.scrollLeft = Math.ceil(host.scrollLeft + end - visibleWidth);
    }
}
function syncRenameWidth(id, input, mirror, savedText, reserve) {
    if (_class_private_field_get(this, _committedLabel) !== null) {
        mirror.textContent = _class_private_field_get(this, _committedLabel).call(this, id, input.value);
    } else {
        mirror.textContent = input.value.trim() === '' ? savedText : input.value;
    }
    input.style.width = `${mirror.getBoundingClientRect().width + reserve}px`;
}
function contentWidthOf(element) {
    const view = element.ownerDocument.defaultView;
    const borderBox = element.getBoundingClientRect().width;
    if (!view) {
        return borderBox;
    }
    const styles = view.getComputedStyle(element);
    const edges = [
        'paddingLeft',
        'paddingRight',
        'borderLeftWidth',
        'borderRightWidth'
    ];
    return edges.reduce((width, edge)=>width - (parseFloat(styles[edge]) || 0), borderBox);
}
function tabs() {
    return Array.from(_class_private_field_get(this, _host).querySelectorAll('.ht-sheets-bar__tab')).filter(_element.isHTMLElement);
}
function setAria(element, attributes) {
    if (_class_private_field_get(this, _ariaTags)) {
        (0, _element.setAttribute)(element, attributes);
    }
}
function isWithinRenameInput(event) {
    return (0, _element.isHTMLElement)(event.target) && event.target.closest('.ht-sheets-bar__tab-rename') !== null;
}
function listenToTabs(listen) {
    const host = _class_private_field_get(this, _host);
    const toggle = (type, listener)=>{
        if (listen) {
            host.addEventListener(type, listener);
        } else {
            host.removeEventListener(type, listener);
        }
    };
    toggle('click', _class_private_field_get(this, _onTabClick));
    toggle('dblclick', _class_private_field_get(this, _onTabDoubleClick));
    toggle('pointerdown', _class_private_field_get(this, _onTabPointerDown));
    toggle('contextmenu', _class_private_field_get(this, _onTabContextMenu));
    toggle('focusin', _class_private_field_get(this, _onTabFocusIn));
    toggle('focusout', _class_private_field_get(this, _onTabFocusOut));
}
function tabOfEvent(event) {
    const target = event.target;
    const tab = (0, _element.isHTMLElement)(target) ? target.closest('.ht-sheets-bar__tab') : null;
    if (!(0, _element.isHTMLElement)(tab) || tab.parentElement !== _class_private_field_get(this, _host)) {
        return null;
    }
    const sheet = _class_private_field_get(this, _sheets).get(Number(tab.dataset.sheetId));
    return sheet ? {
        tab,
        sheet
    } : null;
}
(0, _object.mixin)(TabStrip, _localHooks.default);
