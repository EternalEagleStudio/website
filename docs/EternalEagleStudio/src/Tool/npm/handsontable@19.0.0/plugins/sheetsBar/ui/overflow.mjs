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
import { addClass, removeClass, setAttribute } from '../../../helpers/dom/element.mjs';
import { A11Y_DISABLED } from '../../../helpers/a11y.mjs';
/**
 * Slack, in pixels, allowed at either end before an arrow counts as having run out of strip.
 * Scroll offsets and element widths are both fractional, so an exact comparison would leave an
 * arrow enabled at a position it cannot move away from.
 *
 * @type {number}
 */ const SCROLL_END_TOLERANCE = 1;
/**
 * The class an arrow wears when it has run out of strip in its direction. It is the source of
 * truth for the disabled state — `aria-disabled` only mirrors it, and only while the `ariaTags`
 * setting keeps ARIA on — so `isArrowEnabled()` and the bar's focus walk read this class.
 *
 * @type {string}
 */ export const DISABLED_CLASS = 'ht-sheets-bar__button--disabled';
/**
 * The class the bar wears once the strip has scrolled away from its start. The stylesheet
 * draws a divider between the fixed controls and the tabs sliding under them, the way Google
 * Sheets marks the same state. It lives on the bar, not the strip: painted on the scroll
 * container itself, the tabs' opaque backgrounds cover it.
 *
 * @type {string}
 */ export const SCROLLED_CLASS = 'ht-sheets-bar--strip-scrolled';
/**
 * The class the bar wears while tabs still continue past the strip's end. The stylesheet keys
 * the paging cluster's divider off it, so the rule fades once the strip is scrolled all the
 * way — a divider next to nothing would claim there is more to scroll to.
 *
 * @type {string}
 */ export const MORE_END_CLASS = 'ht-sheets-bar--strip-more-end';
var _strip = /*#__PURE__*/ new WeakMap(), _pagingSection = /*#__PURE__*/ new WeakMap(), _pagePrev = /*#__PURE__*/ new WeakMap(), _pageNext = /*#__PURE__*/ new WeakMap(), _pagingEnabled = /*#__PURE__*/ new WeakMap(), _isRtl = /*#__PURE__*/ new WeakMap(), _ariaTags = /*#__PURE__*/ new WeakMap(), _onResize = /*#__PURE__*/ new WeakMap(), /**
   * Observes strip size changes.
   */ _resizeObserver = /*#__PURE__*/ new WeakMap(), /**
   * The pending animation frame deferring a resize-driven refresh, so it can be canceled on
   * teardown.
   */ _refreshFrame = /*#__PURE__*/ new WeakMap(), /**
   * Adds or removes a class from the current state.
   */ _toggleClass = /*#__PURE__*/ new WeakSet(), /**
   * Marks an arrow as spent or live. The mark is `aria-disabled` rather than `disabled`: a
   * keyboard user pressing an arrow until the end has the focus on it at that moment, and a
   * disabled element drops the focus onto the document body.
   *
   * @param {HTMLButtonElement} arrow The arrow.
   * @param {boolean} enabled Whether it still has strip to scroll.
   */ _setArrowEnabled = /*#__PURE__*/ new WeakSet(), /**
   * Re-evaluates the arrows whenever the strip moves — by an arrow, a drag at the edge, or a
   * newly activated sheet being scrolled into view.
   */ _onScroll = /*#__PURE__*/ new WeakMap(), /**
   * Scrolls the strip by one viewport step in the given direction (mirrored in RTL).
   */ _scrollByStep = /*#__PURE__*/ new WeakSet();
/**
 * Watches the tab strip for horizontal overflow and drives the paging arrows.
 * The strip itself scrolls with a hidden scrollbar; the arrows appear only while
 * `scrollWidth > clientWidth` and the `paging` setting is enabled, and each one is disabled
 * once the strip has no more room to give in its direction.
 */ export class OverflowController {
    /**
   * Whether an arrow has strip left to scroll.
   *
   * @param {HTMLButtonElement} arrow The arrow to test.
   * @returns {boolean} `true` when a press would move the strip.
   */ isArrowEnabled(arrow) {
        return !arrow.classList.contains(DISABLED_CLASS);
    }
    /**
   * Starts observing the strip for size and content changes. The observer's refresh is
   * deferred to the next animation frame: `refresh()` toggles the paging section, which
   * changes the observed strip's own width in the same flex row — a synchronous write to
   * observed geometry from inside the observer's callback (the same reason
   * StretchColumns defers its ResizeObserver work).
   */ attach() {
        _class_private_field_set(this, _resizeObserver, new ResizeObserver(()=>{
            const view = _class_private_field_get(this, _strip).ownerDocument.defaultView;
            if (_class_private_field_get(this, _refreshFrame) !== null || !view) {
                return;
            }
            _class_private_field_set(this, _refreshFrame, view.requestAnimationFrame(()=>{
                _class_private_field_set(this, _refreshFrame, null);
                this.refresh();
                _class_private_field_get(this, _onResize).call(this);
            }));
        }));
        _class_private_field_get(this, _resizeObserver).observe(_class_private_field_get(this, _strip));
        _class_private_field_get(this, _strip).addEventListener('scroll', _class_private_field_get(this, _onScroll));
        this.refresh();
    }
    /**
   * Recomputes arrow visibility from the current overflow state, and whether each arrow still
   * has strip left to scroll.
   *
   * Overflow is measured against the width the strip would have with the paging section
   * hidden. The arrows take their room from the strip itself, so measuring the shrunken strip
   * would keep them shown once tabs fit again without them — a state they could never leave.
   */ refresh() {
        const pagingWidth = _class_private_field_get(this, _pagingSection).hidden ? 0 : _class_private_field_get(this, _pagingSection).offsetWidth;
        const overflows = _class_private_field_get(this, _strip).scrollWidth > _class_private_field_get(this, _strip).clientWidth + pagingWidth;
        _class_private_field_get(this, _pagingSection).hidden = !(_class_private_field_get(this, _pagingEnabled) && overflows);
        // Distance traveled from the first tab. Under RTL the strip scrolls into negative
        // `scrollLeft`, so the magnitude is what both ends have in common.
        const travelled = Math.abs(_class_private_field_get(this, _strip).scrollLeft);
        const total = _class_private_field_get(this, _strip).scrollWidth - _class_private_field_get(this, _strip).clientWidth;
        const barElement = _class_private_field_get(this, _strip).closest('.ht-sheets-bar');
        if (barElement) {
            _class_private_method_get(this, _toggleClass, toggleClass).call(this, barElement, SCROLLED_CLASS, travelled > SCROLL_END_TOLERANCE);
            _class_private_method_get(this, _toggleClass, toggleClass).call(this, barElement, MORE_END_CLASS, overflows && travelled < total - SCROLL_END_TOLERANCE);
        }
        _class_private_method_get(this, _setArrowEnabled, setArrowEnabled).call(this, _class_private_field_get(this, _pagePrev), travelled > SCROLL_END_TOLERANCE);
        _class_private_method_get(this, _setArrowEnabled, setArrowEnabled).call(this, _class_private_field_get(this, _pageNext), travelled < total - SCROLL_END_TOLERANCE);
    }
    /**
   * Stops observing.
   */ destroy() {
        if (_class_private_field_get(this, _refreshFrame) !== null) {
            _class_private_field_get(this, _strip).ownerDocument.defaultView?.cancelAnimationFrame(_class_private_field_get(this, _refreshFrame));
            _class_private_field_set(this, _refreshFrame, null);
        }
        _class_private_field_get(this, _resizeObserver)?.disconnect();
        _class_private_field_set(this, _resizeObserver, null);
        _class_private_field_get(this, _strip).removeEventListener('scroll', _class_private_field_get(this, _onScroll));
    }
    /**
   * Wires the controller to the strip and arrow elements.
   */ constructor({ strip, pagingSection, pagePrev, pageNext, pagingEnabled, isRtl, ariaTags, onResize = ()=>{} }){
        _class_private_method_init(this, _toggleClass);
        _class_private_method_init(this, _setArrowEnabled);
        _class_private_method_init(this, _scrollByStep);
        /**
   * The scrollable tab strip element.
   */ _class_private_field_init(this, _strip, {
            writable: true,
            value: void 0
        });
        /**
   * The paging arrows section.
   */ _class_private_field_init(this, _pagingSection, {
            writable: true,
            value: void 0
        });
        /**
   * The arrow that scrolls the strip back toward its first tab.
   */ _class_private_field_init(this, _pagePrev, {
            writable: true,
            value: void 0
        });
        /**
   * The arrow that scrolls the strip on toward its last tab.
   */ _class_private_field_init(this, _pageNext, {
            writable: true,
            value: void 0
        });
        /**
   * Whether paging arrows are allowed at all.
   */ _class_private_field_init(this, _pagingEnabled, {
            writable: true,
            value: void 0
        });
        /**
   * RTL flag — flips the scroll delta sign.
   */ _class_private_field_init(this, _isRtl, {
            writable: true,
            value: void 0
        });
        /**
   * Whether ARIA attributes may be written at all — the grid's `ariaTags` setting.
   */ _class_private_field_init(this, _ariaTags, {
            writable: true,
            value: void 0
        });
        /**
   * Runs after a resize-driven refresh, once the arrows have taken or given back their room.
   */ _class_private_field_init(this, _onResize, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _resizeObserver, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _refreshFrame, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _onScroll, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _resizeObserver, null);
        _class_private_field_set(this, _refreshFrame, null);
        _class_private_field_set(this, _onScroll, ()=>{
            this.refresh();
        });
        _class_private_field_set(this, _onResize, onResize);
        _class_private_field_set(this, _strip, strip);
        _class_private_field_set(this, _pagingSection, pagingSection);
        _class_private_field_set(this, _pagePrev, pagePrev);
        _class_private_field_set(this, _pageNext, pageNext);
        _class_private_field_set(this, _pagingEnabled, pagingEnabled);
        _class_private_field_set(this, _isRtl, isRtl);
        _class_private_field_set(this, _ariaTags, ariaTags);
        pagePrev.addEventListener('click', ()=>_class_private_method_get(this, _scrollByStep, scrollByStep).call(this, -1));
        pageNext.addEventListener('click', ()=>_class_private_method_get(this, _scrollByStep, scrollByStep).call(this, 1));
    }
}
function toggleClass(element, className, on) {
    if (on) {
        addClass(element, className);
    } else {
        removeClass(element, className);
    }
}
function setArrowEnabled(arrow, enabled) {
    if (_class_private_field_get(this, _ariaTags)) {
        setAttribute(arrow, [
            A11Y_DISABLED(!enabled)
        ]);
    }
    if (enabled) {
        removeClass(arrow, DISABLED_CLASS);
    } else {
        addClass(arrow, DISABLED_CLASS);
    }
}
function scrollByStep(direction) {
    if (!this.isArrowEnabled(direction < 0 ? _class_private_field_get(this, _pagePrev) : _class_private_field_get(this, _pageNext))) {
        return;
    }
    const delta = direction * _class_private_field_get(this, _strip).clientWidth * (_class_private_field_get(this, _isRtl) ? -1 : 1);
    _class_private_field_get(this, _strip).scrollLeft += delta;
}
