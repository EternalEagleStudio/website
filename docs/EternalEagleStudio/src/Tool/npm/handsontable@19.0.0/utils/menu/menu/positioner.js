"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "Positioner", {
    enumerable: true,
    get: function() {
        return Positioner;
    }
});
const _cursor = require("./cursor");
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
var /**
   * The menu container element the positioning will be applied to.
   *
   * @type {HTMLElement}
   */ _container = /*#__PURE__*/ new WeakMap(), /**
   * For positioning the submenu, the parent element is used to calculate offsets to ensure that submenu
   * is positioned right next to the parent menu.
   *
   * @type {HTMLElement}
   */ _parentContainer = /*#__PURE__*/ new WeakMap(), /**
   * The instance of the Cursor class.
   *
   * @type {Cursor}
   */ _cursor1 = /*#__PURE__*/ new WeakMap(), /**
   * Enabling the option allows changing the position calculation so that the menus (or submenus)
   * are always placed within the visible viewport of the browser.
   *
   * @type {boolean}
   */ _keepInViewport = /*#__PURE__*/ new WeakMap(), /**
   * Keeps only the vertical edges of the menu inside the viewport: the menu opens below and on the right of the
   * cursor as it does without `keepInViewport`, and is then moved up when its bottom would lie below the viewport.
   * It never flips the menu above the cursor or to the other side of it. It is for a menu that opens under its own
   * anchor, the Filters condition list, where a flip would put the list beside its select instead of over it.
   *
   * @type {boolean}
   */ _keepVerticallyInViewport = /*#__PURE__*/ new WeakMap(), /**
   * Allows apply the position offset for directions.
   *
   * @type {{above: number, below: number, left: number, right: number}}
   */ _offset = /*#__PURE__*/ new WeakMap(), /**
   * Moves the menu back inside the viewport when the side it was placed on leaves it. The side is
   * chosen from the room on one side of the cursor, so a menu that fits on neither side of it ends
   * up past the viewport's edge. The check runs on the position written to `style.left`, which is in
   * page coordinates, so the viewport's edges are the window's scroll offset and that offset plus the
   * viewport's width. A menu wider than the viewport keeps the edge the window can not scroll to: the
   * left edge in an LTR document and the right edge in an RTL one. The document's direction decides
   * that, not the menu's, because the document is what scrolls.
   */ _clampHorizontally = /*#__PURE__*/ new WeakSet(), /**
   * Moves the menu back inside the viewport when its bottom edge lies below it: a menu that fits neither
   * below nor above the cursor, which `updatePosition()` answers by placing it below anyway, or a menu placed
   * below the cursor by the vertical-only mode. The check runs on
   * the position written to `style.top`, which is in page coordinates, so the viewport's edges are the
   * window's scroll offset and that offset plus the viewport's height without a horizontal scrollbar
   * (`clientHeight`, as the horizontal clamp reads `clientWidth`). A menu taller than the viewport keeps
   * its top edge visible.
   */ _clampVertically = /*#__PURE__*/ new WeakSet();
class Positioner {
    /**
   * Sets offset position for specified directions (`above`, `below`, `left` or `right`).
   *
   * @param {'above' | 'below' | 'left' | 'right'} direction A direction name.
   * @param {number} [offset=0] Offset value.
   * @returns {Positioner}
   */ setOffset(direction, offset = 0) {
        _class_private_field_get(this, _offset)[direction] = offset;
        return this;
    }
    /**
   * Sets the menu element to work with. The element can be owned by the main menu or the submenu.
   *
   * @param {HTMLElement} container The menu container element.
   * @returns {Positioner}
   */ setElement(container) {
        _class_private_field_set(this, _container, container);
        return this;
    }
    /**
   * Sets the parent menu element to work with.
   *
   * @param {HTMLElement} container The parent menu container element.
   * @returns {Positioner}
   */ setParentElement(container) {
        _class_private_field_set(this, _parentContainer, container);
        return this;
    }
    /**
   * Updates the menu position.
   *
   * @param {object|MouseEvent} coords The literal object with `top`, `left`, `width` and `height` props or a
   * mouse event object.
   */ updatePosition(coords) {
        _class_private_field_set(this, _cursor1, new _cursor.Cursor(coords, _class_private_field_get(this, _container).ownerDocument.defaultView));
        if (_class_private_field_get(this, _keepInViewport)) {
            if (_class_private_field_get(this, _cursor1).fitsBelow(_class_private_field_get(this, _container))) {
                this.setPositionBelowCursor();
            } else if (_class_private_field_get(this, _cursor1).fitsAbove(_class_private_field_get(this, _container))) {
                this.setPositionAboveCursor();
            } else {
                this.setPositionBelowCursor();
            }
            _class_private_method_get(this, _clampVertically, clampVertically).call(this);
            this.updateHorizontalPosition();
        } else {
            this.setPositionBelowCursor();
            this.setPositionOnRightOfCursor();
            if (_class_private_field_get(this, _keepVerticallyInViewport)) {
                _class_private_method_get(this, _clampVertically, clampVertically).call(this);
            }
        }
    }
    /**
   * Updates the menu horizontal position.
   */ updateHorizontalPosition() {
        if (_class_private_field_get(this, _container).dir === 'rtl') {
            if (_class_private_field_get(this, _cursor1).fitsOnLeft(_class_private_field_get(this, _container))) {
                this.setPositionOnLeftOfCursor();
            } else {
                this.setPositionOnRightOfCursor();
            }
        } else if (_class_private_field_get(this, _cursor1).fitsOnRight(_class_private_field_get(this, _container))) {
            this.setPositionOnRightOfCursor();
        } else {
            this.setPositionOnLeftOfCursor();
        }
        _class_private_method_get(this, _clampHorizontally, clampHorizontally).call(this);
    }
    /**
   * Sets the menu position above the cursor object.
   */ setPositionAboveCursor() {
        let top = _class_private_field_get(this, _offset).above + _class_private_field_get(this, _cursor1).top - _class_private_field_get(this, _container).offsetHeight;
        if (_class_private_field_get(this, _parentContainer)) {
            const rootWindow = _class_private_field_get(this, _parentContainer).ownerDocument.defaultView;
            const style = rootWindow.getComputedStyle(_class_private_field_get(this, _parentContainer).querySelector('.ht_master'));
            const paddingTop = Number.parseInt(style.paddingTop, 10);
            const borderTop = Number.parseInt(style.borderTop, 10);
            top = _class_private_field_get(this, _cursor1).top + _class_private_field_get(this, _cursor1).cellHeight - _class_private_field_get(this, _container).scrollHeight + paddingTop + borderTop;
        }
        _class_private_field_get(this, _container).style.top = `${top}px`;
    }
    /**
   * Sets the menu position below the cursor object.
   */ setPositionBelowCursor() {
        let top = _class_private_field_get(this, _offset).below + _class_private_field_get(this, _cursor1).top + 1;
        if (_class_private_field_get(this, _parentContainer)) {
            const rootWindow = _class_private_field_get(this, _parentContainer).ownerDocument.defaultView;
            const style = rootWindow.getComputedStyle(_class_private_field_get(this, _parentContainer).querySelector('.ht_master'));
            const paddingTop = Number.parseInt(style.paddingTop, 10);
            const borderTop = Number.parseInt(style.borderTop, 10);
            top = _class_private_field_get(this, _cursor1).top - paddingTop - borderTop;
        }
        _class_private_field_get(this, _container).style.top = `${top}px`;
    }
    /**
   * Sets the menu position on the right of the cursor object.
   */ setPositionOnRightOfCursor() {
        let left = _class_private_field_get(this, _cursor1).left;
        if (_class_private_field_get(this, _parentContainer)) {
            const rootWindow = _class_private_field_get(this, _parentContainer).ownerDocument.defaultView;
            const borderRightWidth = Number.parseInt(rootWindow.getComputedStyle(_class_private_field_get(this, _parentContainer).querySelector('.htCore')).borderRightWidth, 10);
            left += _class_private_field_get(this, _cursor1).cellWidth + borderRightWidth;
        } else {
            left += _class_private_field_get(this, _offset).right;
        }
        _class_private_field_get(this, _container).style.left = `${left}px`;
    }
    /**
   * Sets the menu position on the left of the cursor object.
   */ setPositionOnLeftOfCursor() {
        let left = _class_private_field_get(this, _offset).left + _class_private_field_get(this, _cursor1).left - _class_private_field_get(this, _container).offsetWidth;
        if (_class_private_field_get(this, _parentContainer)) {
            const rootWindow = _class_private_field_get(this, _parentContainer).ownerDocument.defaultView;
            const borderLeftWidth = Number.parseInt(rootWindow.getComputedStyle(_class_private_field_get(this, _parentContainer).querySelector('.htCore')).borderLeftWidth, 10);
            left -= borderLeftWidth;
        }
        _class_private_field_get(this, _container).style.left = `${left}px`;
    }
    /**
   * Initializes the positioner with a flag indicating whether the menu should be kept within the viewport boundaries,
   * and one that keeps its vertical edges alone inside them.
   *
   * @param {boolean} keepInViewport Whether the menu is kept inside the viewport on both axes, flipped above or beside
   * its point when it does not fit.
   * @param {boolean} [keepVerticallyInViewport=false] Whether only the vertical edges are kept inside the viewport.
   */ constructor(keepInViewport, keepVerticallyInViewport = false){
        _class_private_method_init(this, _clampHorizontally);
        _class_private_method_init(this, _clampVertically);
        _class_private_field_init(this, _container, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _parentContainer, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cursor1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _keepInViewport, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _keepVerticallyInViewport, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _offset, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _container, null);
        _class_private_field_set(this, _parentContainer, null);
        _class_private_field_set(this, _cursor1, null);
        _class_private_field_set(this, _keepInViewport, false);
        _class_private_field_set(this, _keepVerticallyInViewport, false);
        _class_private_field_set(this, _offset, {
            above: 0,
            below: 0,
            left: 0,
            right: 0
        });
        _class_private_field_set(this, _keepInViewport, keepInViewport);
        _class_private_field_set(this, _keepVerticallyInViewport, keepVerticallyInViewport);
    }
}
function clampHorizontally() {
    const container = _class_private_field_get(this, _container);
    const { scrollLeft, rootWindow } = _class_private_field_get(this, _cursor1);
    const { documentElement } = rootWindow.document;
    const minLeft = scrollLeft;
    const maxLeft = scrollLeft + documentElement.clientWidth - container.offsetWidth;
    const left = Number.parseFloat(container.style.left);
    const isDocumentRtl = rootWindow.getComputedStyle(documentElement).direction === 'rtl';
    const clampedLeft = clampIntoRange(left, minLeft, maxLeft, !isDocumentRtl);
    if (clampedLeft !== left) {
        container.style.left = `${clampedLeft}px`;
    }
}
function clampVertically() {
    const container = _class_private_field_get(this, _container);
    const { scrollTop, rootWindow } = _class_private_field_get(this, _cursor1);
    const minTop = scrollTop;
    const maxTop = scrollTop + rootWindow.document.documentElement.clientHeight - container.offsetHeight;
    const top = Number.parseFloat(container.style.top);
    const clampedTop = clampIntoRange(top, minTop, maxTop, true);
    if (clampedTop !== top) {
        container.style.top = `${clampedTop}px`;
    }
}
/**
 * Limits a position to the range a menu may start in. A range whose maximum is below its minimum is
 * a menu larger than the viewport: the bound listed last wins, so `preferMin` keeps the menu's
 * leading edge at the minimum, and its absence keeps the menu's trailing edge at the maximum.
 *
 * @param {number} value The position to limit.
 * @param {number} min The lowest position that keeps the menu's start edge in the viewport.
 * @param {number} max The highest position that keeps the menu's end edge in the viewport.
 * @param {boolean} preferMin Whether the minimum wins when the range is empty.
 * @returns {number} The position inside the range, or the preferred bound when there is none.
 */ function clampIntoRange(value, min, max, preferMin) {
    return preferMin ? Math.max(min, Math.min(value, max)) : Math.min(max, Math.max(value, min));
}
