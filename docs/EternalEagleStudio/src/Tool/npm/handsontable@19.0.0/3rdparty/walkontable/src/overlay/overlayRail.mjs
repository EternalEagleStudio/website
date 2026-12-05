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
import { getDeepActiveElement, getShadowHostChain, isHTMLElement } from '../../../../helpers/dom/element.mjs';
import { OVERLAY_RAIL_CLASS_NAME } from './constants.mjs';
/**
 * Whether a rail already carries the offset of the axis an overlay names.
 *
 * An overlay that names NO axis gets `false`: the question is about one axis, and there is none to
 * answer for, so the caller keeps the whole offset rather than the answer for some other axis. The
 * corners are that case – their clone travels both axes, and a rail may hold either one.
 *
 * @param {OverlayRail | null} rail The overlay's rail, if it has one.
 * @param {'inline' | 'block' | null} axis The axis the overlay follows.
 * @returns {boolean}
 */ export function railCarriesAxis(rail, axis) {
    if (rail === null || axis === null) {
        return false;
    }
    return axis === 'inline' ? rail.pinsInline() : rail.pinsBlock();
}
var _clone = /*#__PURE__*/ new WeakMap(), _rootDocument = /*#__PURE__*/ new WeakMap(), /**
   * The rail element, while the clone is pinned.
   *
   * @type {HTMLElement | null}
   */ _rail = /*#__PURE__*/ new WeakMap(), /**
   * Whether the clone travels the inline axis inside the rail.
   *
   * @type {boolean}
   */ _pinsInline = /*#__PURE__*/ new WeakMap(), /**
   * Whether the clone travels the block axis inside the rail.
   *
   * @type {boolean}
   */ _pinsBlock = /*#__PURE__*/ new WeakMap(), /**
   * Decides where the clone STANDS inside the rail, which is where a sticky inset engages from.
   *
   * A sticky box only shifts from where it would otherwise stand, and inside the rail that is the
   * rail's top-start corner. An inset on the far side engages only once the clone's own place is
   * that far side, so the rail pushes it there: a `bottom` inset needs the clone at the rail's BOTTOM
   * (`margin-top: auto` in a column flex box), an inline-end inset needs it at the rail's inline END
   * (an auto margin on the clone's physical start side). `flex-start` keeps the clone at its own
   * size: a stretched clone would take the rail's full table width or height. A clone that stands at
   * the top-start corner needs none of it, so the rail goes back into ordinary flow.
   *
   * @param {CSSStyleDeclaration} railStyle The rail's style.
   * @param {CSSStyleDeclaration} cloneStyle The clone's style.
   * @param {object} where Where the clone stands.
   * @param {boolean} where.atBottom Whether the clone stands at the rail's bottom.
   * @param {boolean} where.atInlineEnd Whether the clone stands at the rail's inline end.
   * @param {'left' | 'right'} where.start The physical side of the inline start.
   */ _applyFlow = /*#__PURE__*/ new WeakSet(), /**
   * Creates the rail in the clone's slot and moves the clone into it.
   *
   * @returns {HTMLElement} The rail element.
   */ _createRail = /*#__PURE__*/ new WeakSet(), /**
   * Moves the clone into or out of the rail, keeping the focus on an element inside it. The move
   * detaches the clone for a moment, and an engine that blurs a detached element at once would drop
   * the focus to the body – the focus manager focuses the topmost copy of a cell, which for a
   * frozen-column, header or corner cell is in this clone. Only while the document has the focus, as
   * in `render/rows.ts`.
   *
   * @param {Function} move The DOM move.
   */ _moveClone = /*#__PURE__*/ new WeakSet();
/**
 * Keeps an overlay clone at the viewport's edge with CSS while the WINDOW scrolls the grid
 * (DEV-127 for the inline axis, DEV-126 for the block axis).
 *
 * The browser scrolls the page on its compositor, without waiting for JavaScript. A clone moved
 * from a `scroll` listener – a transform or an inset written after the event – is therefore painted
 * one step behind the page: on about every other frame of a wheel scroll the row headers were torn
 * away from the edge, or the column headers were missing altogether, in every engine.
 * `position: sticky` is resolved by the browser on the scroll's own frame, so a sticky clone cannot
 * fall behind.
 *
 * A sticky box only travels inside its parent's box, and every ancestor of the clones is as large as
 * the viewport, not as the table. Pinned where it stands, a clone would stop after one viewport
 * width or height. So the clone is moved into a "rail": an absolutely positioned box that spans the
 * table on each axis the clone travels, holding only that clone, at the clone's old slot among the
 * master's siblings. A rail takes no pointer events; the clone inside it takes its own again.
 *
 * Two consequences for readers of a clone's position, both measured on Chromium, Firefox and WebKit:
 * - a sticky shift IS part of the layout, so `offsetLeft`/`offsetTop` and the `offset()` helper see
 *   it, where they never saw the transform. A reader that walks that chain and then adds the overlay
 *   offset on top counts the scroll twice – see `Overlay#getOverlayTransformOffset`;
 * - the clone is no longer a sibling of the master while pinned, so a stylesheet rule that reaches the
 *   clones through `.ht_master ~` must also reach them through the rail.
 */ export class OverlayRail {
    /**
   * Whether the clone currently sits in this rail.
   *
   * @returns {boolean}
   */ isPinned() {
        return _class_private_field_get(this, _rail) !== null;
    }
    /**
   * Whether the browser, not the scroll listener, holds the clone on the inline axis.
   *
   * @returns {boolean}
   */ pinsInline() {
        return _class_private_field_get(this, _pinsInline);
    }
    /**
   * Whether the browser, not the scroll listener, holds the clone on the block axis.
   *
   * @returns {boolean}
   */ pinsBlock() {
        return _class_private_field_get(this, _pinsBlock);
    }
    /**
   * Puts the clone in its rail, or updates the rail of a clone already in one.
   *
   * @param {RailPlacement} placement What the rail spans and which axes the clone travels.
   */ pin(placement) {
        const { isRtl, width, height, inline, block, inlineEdge = 'start' } = placement;
        if (!inline && !block.pinned) {
            // Nothing to hold the clone with; it belongs back where the clone factory put it.
            this.release();
            return;
        }
        const clone = _class_private_field_get(this, _clone);
        let rail = _class_private_field_get(this, _rail);
        if (rail === null) {
            if (!clone.parentNode) {
                return;
            }
            rail = _class_private_method_get(this, _createRail, createRail).call(this);
        }
        const [start, end] = isRtl ? [
            'right',
            'left'
        ] : [
            'left',
            'right'
        ];
        const railStyle = rail.style;
        const cloneStyle = clone.style;
        const atInlineEnd = inlineEdge === 'end';
        railStyle.width = `${width}px`;
        railStyle[start] = '0';
        railStyle[end] = '';
        // An inset on the axis the clone travels is its sticky constraint; on the other axis it would be
        // one too, so the rail carries that axis's place itself.
        cloneStyle[start] = inline && !atInlineEnd ? '0' : '';
        cloneStyle[end] = inline && atInlineEnd ? '0' : '';
        cloneStyle.top = '';
        cloneStyle.bottom = '';
        if (block.pinned) {
            railStyle.top = '0';
            railStyle.bottom = '';
            railStyle.height = `${height}px`;
            cloneStyle[block.edge] = '0';
        } else if (block.edge === 'top') {
            railStyle.top = '0';
            railStyle.bottom = '';
            railStyle.height = '0';
        } else {
            // The rail has no height, so its bottom edge is also the line the clone's top hangs from.
            railStyle.top = '';
            railStyle.bottom = `${block.offset + block.height}px`;
            railStyle.height = '0';
        }
        _class_private_method_get(this, _applyFlow, applyFlow).call(this, railStyle, cloneStyle, {
            atBottom: block.pinned && block.edge === 'bottom',
            atInlineEnd,
            start
        });
        _class_private_field_set(this, _pinsInline, inline);
        _class_private_field_set(this, _pinsBlock, block.pinned);
    }
    /**
   * Puts the clone back where the rail stands, positioned as the clone factory created it.
   */ release() {
        const rail = _class_private_field_get(this, _rail);
        if (rail === null) {
            return;
        }
        const cloneStyle = _class_private_field_get(this, _clone).style;
        _class_private_method_get(this, _moveClone, moveClone).call(this, ()=>rail.replaceWith(_class_private_field_get(this, _clone)));
        _class_private_field_set(this, _rail, null);
        _class_private_field_set(this, _pinsInline, false);
        _class_private_field_set(this, _pinsBlock, false);
        cloneStyle.position = 'absolute';
        cloneStyle.top = '0';
        // The clone factory leaves the bottom edge to the content, and a released clone gets its `top`
        // back: an absolutely positioned box carrying BOTH insets is stretched to its container instead
        // of shrinking to its table, so a bottom overlay that stops rendering would still measure the
        // whole grid (`core/batch.spec.js` catches it). The bottom overlays write their own inset again
        // on the next draw that needs one.
        cloneStyle.bottom = '';
        cloneStyle.pointerEvents = '';
        cloneStyle.marginTop = '';
        cloneStyle.removeProperty('margin-left');
        cloneStyle.removeProperty('margin-right');
    }
    /**
   * @param {HTMLElement} clone The clone root element.
   * @param {Document} rootDocument The document the grid lives in.
   */ constructor(clone, rootDocument){
        _class_private_method_init(this, _applyFlow);
        _class_private_method_init(this, _createRail);
        _class_private_method_init(this, _moveClone);
        /**
   * The clone root element this rail pins.
   *
   * @type {HTMLElement}
   */ _class_private_field_init(this, _clone, {
            writable: true,
            value: void 0
        });
        /**
   * The document the rail is created in.
   *
   * @type {Document}
   */ _class_private_field_init(this, _rootDocument, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _rail, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pinsInline, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _pinsBlock, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _rail, null);
        _class_private_field_set(this, _pinsInline, false);
        _class_private_field_set(this, _pinsBlock, false);
        _class_private_field_set(this, _clone, clone);
        _class_private_field_set(this, _rootDocument, rootDocument);
    }
}
function applyFlow(railStyle, cloneStyle, { atBottom, atInlineEnd, start }) {
    const flows = atBottom || atInlineEnd;
    railStyle.display = flows ? 'flex' : '';
    railStyle.flexDirection = atBottom ? 'column' : '';
    railStyle.alignItems = flows ? 'flex-start' : '';
    cloneStyle.marginTop = atBottom ? 'auto' : '';
    cloneStyle.removeProperty('margin-left');
    cloneStyle.removeProperty('margin-right');
    if (atInlineEnd) {
        cloneStyle[start === 'left' ? 'marginLeft' : 'marginRight'] = 'auto';
    }
}
function createRail() {
    const clone = _class_private_field_get(this, _clone);
    const rail = _class_private_field_get(this, _rootDocument).createElement('div');
    rail.className = OVERLAY_RAIL_CLASS_NAME;
    rail.style.position = 'absolute';
    rail.style.height = '0';
    // A rail that spans the table covers the cells under the clone; it must not take their clicks,
    // and the clone must keep taking its own.
    rail.style.pointerEvents = 'none';
    clone.before(rail);
    _class_private_method_get(this, _moveClone, moveClone).call(this, ()=>rail.appendChild(clone));
    clone.style.position = 'sticky';
    clone.style.pointerEvents = 'auto';
    _class_private_field_set(this, _rail, rail);
    return rail;
}
function moveClone(move) {
    const clone = _class_private_field_get(this, _clone);
    const rootDocument = _class_private_field_get(this, _rootDocument);
    const focused = rootDocument.hasFocus() ? getDeepActiveElement(rootDocument) : null;
    const focusedInClone = isHTMLElement(focused) && (clone.contains(focused) || getShadowHostChain(focused).some((host)=>clone.contains(host))) ? focused : null;
    move();
    if (focusedInClone !== null && getDeepActiveElement(rootDocument) !== focusedInClone) {
        focusedInClone.focus({
            preventScroll: true
        });
    }
}
