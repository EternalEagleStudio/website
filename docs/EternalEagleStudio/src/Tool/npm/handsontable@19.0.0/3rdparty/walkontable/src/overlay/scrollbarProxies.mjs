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
import { SCROLLBAR_CORNER_CLASS, SCROLLBAR_FRAME_CLASS, SCROLLBAR_PROXY_CLASS, SCROLLBAR_PROXY_FILLER_CLASS } from './constants.mjs';
/**
 * Places the scrollbar of each axis along the part of the holder's edge that scrolls.
 *
 * An axis gets a proxy only when the holder owns it, reserves a classic gutter for it (an overlay
 * scrollbar takes no space and keeps the clearance band of `scrollbarClearance.ts`), and a header or a
 * frozen band takes part of the edge. The proxy fills that part of the gutter, the fillers fill the rest,
 * so the holder's own scrollbar is covered along the whole edge. The gutter corner is covered apart, by
 * `resolveScrollbarCorner`.
 *
 * @param {ScrollbarProxyInput} input The measurements.
 * @returns {ScrollbarProxyLayout}
 */ export function resolveScrollbarProxyLayout(input) {
    const { holder, rtl, insets } = input;
    const verticalGutter = holder.boxWidth - holder.viewWidth;
    const horizontalGutter = holder.boxHeight - holder.viewHeight;
    // A vertical scrollbar drawn on the left pushes the client box right by its width.
    const viewLeft = holder.x + holder.viewX;
    const viewTop = holder.y;
    let vertical = null;
    let horizontal = null;
    if (input.ownsVertical && verticalGutter > 0 && (insets.top > 0 || insets.bottom > 0)) {
        const start = Math.min(insets.top, holder.viewHeight);
        const end = Math.max(start, holder.viewHeight - insets.bottom);
        const left = holder.viewX > 0 ? holder.x : viewLeft + holder.viewWidth;
        if (end > start) {
            vertical = {
                proxy: {
                    left,
                    top: viewTop + start,
                    width: verticalGutter,
                    height: end - start
                },
                spacer: end - start + Math.max(0, holder.contentHeight - holder.viewHeight),
                fillers: [
                    {
                        left,
                        top: viewTop,
                        width: verticalGutter,
                        height: start
                    },
                    {
                        left,
                        top: viewTop + end,
                        width: verticalGutter,
                        height: holder.viewHeight - end
                    }
                ].filter((box)=>box.height > 0)
            };
        }
    }
    if (input.ownsHorizontal && horizontalGutter > 0 && (insets.start > 0 || insets.end > 0)) {
        const leftInset = rtl ? insets.end : insets.start;
        const rightInset = rtl ? insets.start : insets.end;
        const start = Math.min(leftInset, holder.viewWidth);
        const end = Math.max(start, holder.viewWidth - rightInset);
        const top = viewTop + holder.viewHeight;
        if (end > start) {
            horizontal = {
                proxy: {
                    left: viewLeft + start,
                    top,
                    width: end - start,
                    height: horizontalGutter
                },
                spacer: end - start + Math.max(0, holder.contentWidth - holder.viewWidth),
                fillers: [
                    {
                        left: viewLeft,
                        top,
                        width: start,
                        height: horizontalGutter
                    },
                    {
                        left: viewLeft + end,
                        top,
                        width: holder.viewWidth - end,
                        height: horizontalGutter
                    }
                ].filter((box)=>box.width > 0)
            };
        }
    }
    return {
        vertical,
        horizontal
    };
}
/**
 * The area the grid's frame is redrawn over: the gutters of the holder's classic scrollbars, as a
 * `clip-path` polygon in the holder's own box. The browser paints a scroll container's scrollbars above
 * its own `box-shadow`, so the frame the theme draws as an inset shadow on the holder is hidden along
 * the bottom edge and the vertical scrollbar's side wherever a classic scrollbar runs. `null` when the
 * holder reserves no gutter.
 *
 * @param {ScrollbarProxyInput['holder']} holder The measured holder.
 * @returns {string | null}
 */ export function resolveScrollbarFrameClip(holder) {
    const { boxWidth: w, boxHeight: h, viewHeight: vb } = holder;
    const verticalGutter = w - holder.viewWidth;
    if (verticalGutter <= 0 && h - vb <= 0) {
        return null;
    }
    // The vertical gutter, the full height, joined with the horizontal gutter, the full width.
    const points = holder.viewX > 0 ? [
        [
            0,
            0
        ],
        [
            verticalGutter,
            0
        ],
        [
            verticalGutter,
            vb
        ],
        [
            w,
            vb
        ],
        [
            w,
            h
        ],
        [
            0,
            h
        ]
    ] : [
        [
            w - verticalGutter,
            0
        ],
        [
            w,
            0
        ],
        [
            w,
            h
        ],
        [
            0,
            h
        ],
        [
            0,
            vb
        ],
        [
            w - verticalGutter,
            vb
        ]
    ];
    return `polygon(${points.map(([x, y])=>`${x}px ${y}px`).join(', ')})`;
}
/**
 * The square where the two gutters meet, or `null` unless the holder reserves both. The holder paints
 * that corner itself, and Safari paints it white once `scrollbar-color` applies (it then ignores
 * `::-webkit-scrollbar-corner`), so it is covered in the track color like the rest of the gutters.
 *
 * @param {ScrollbarProxyInput['holder']} holder The measured holder.
 * @returns {ProxyBox | null}
 */ export function resolveScrollbarCorner(holder) {
    const verticalGutter = holder.boxWidth - holder.viewWidth;
    const horizontalGutter = holder.boxHeight - holder.viewHeight;
    if (verticalGutter <= 0 || horizontalGutter <= 0) {
        return null;
    }
    return {
        left: holder.viewX > 0 ? holder.x : holder.x + holder.viewX + holder.viewWidth,
        top: holder.y + holder.viewHeight,
        width: verticalGutter,
        height: horizontalGutter
    };
}
/**
 * Which corners of the holder's border box a box shares. A piece placed there takes the holder's
 * rounding on that corner, as the holder's own scrollbar is clipped to it, so no square corner sticks
 * out past the rounded frame.
 *
 * @param {ProxyBox} box The box.
 * @param {ScrollbarProxyInput['holder']} holder The measured holder.
 * @returns {{ topLeft: boolean, topRight: boolean, bottomRight: boolean, bottomLeft: boolean }}
 */ export function resolveOuterCorners(box, holder) {
    const left = Math.abs(box.left - holder.x) < 1;
    const right = Math.abs(box.left + box.width - (holder.x + holder.boxWidth)) < 1;
    const top = Math.abs(box.top - holder.y) < 1;
    const bottom = Math.abs(box.top + box.height - (holder.y + holder.boxHeight)) < 1;
    return {
        topLeft: top && left,
        topRight: top && right,
        bottomRight: bottom && right,
        bottomLeft: bottom && left
    };
}
/**
 * The proxy's `scrollbar-color`: the holder's thumb on a transparent track, so the proxy's own
 * background shows the track. Firefox draws a classic track it colors itself with a line and a shadow
 * along its content side, which the fillers beside the proxy do not have. A value that is not two
 * colors (`auto`) is kept as it is.
 *
 * @param {string} holderScrollbarColor The holder's computed `scrollbar-color`.
 * @returns {string}
 */ export function resolveProxyScrollbarColor(holderScrollbarColor) {
    let depth = 0;
    for(let index = 0; index < holderScrollbarColor.length; index++){
        const char = holderScrollbarColor[index];
        if (char === '(') {
            depth += 1;
        } else if (char === ')') {
            depth -= 1;
        } else if (char === ' ' && depth === 0) {
            return `${holderScrollbarColor.slice(0, index)} transparent`;
        }
    }
    return holderScrollbarColor;
}
/**
 * Assembles the ScrollbarProxies dependencies from the engine composition context. The candidates and
 * the insets come from the owning Overlays instance, which knows its overlays.
 *
 * @param {EngineContext} ctx The engine composition context.
 * @param {Function} getCandidates Returns which axes could take a proxy, without a DOM read.
 * @param {Function} getInsets Returns the non-scrolling bands along each edge (reads the DOM).
 * @returns {object} The ScrollbarProxies dependency set.
 */ export function createScrollbarProxiesDeps(ctx, getCandidates, getInsets) {
    return {
        rootDocument: ctx.rootDocument,
        geometryReader: ctx.geometryReader,
        wtSettings: ctx.wtSettings,
        eventManager: ctx.makeEventManager(),
        getWtTable: ctx.getWtTable,
        getCandidates,
        getInsets
    };
}
const OFFSET_PROPERTY = {
    vertical: 'scrollTop',
    horizontal: 'scrollLeft'
};
var _deps = /*#__PURE__*/ new WeakMap(), /**
   * The elements of each axis, created the first time the axis needs them.
   */ _elements = /*#__PURE__*/ new WeakMap(), /**
   * The offset last copied into each proxy, as the proxy reported it after the write.
   */ _copied = /*#__PURE__*/ new WeakMap(), /**
   * The offset last copied from each proxy into the holder, as the holder reported it after the write.
   * A holder scroll event that reads this offset is that copy's own echo.
   */ _written = /*#__PURE__*/ new WeakMap(), /**
   * Whether the pointer is down on each proxy. While it is, nothing but the user moves that proxy.
   */ _dragging = /*#__PURE__*/ new WeakMap(), /**
   * The grid's frame, redrawn above the gutters, created the first time a gutter needs it.
   */ _frame = /*#__PURE__*/ new WeakMap(), /**
   * The square where the two gutters meet, created the first time both gutters exist.
   */ _corner = /*#__PURE__*/ new WeakMap(), /**
   * Whether anything has been created yet.
   *
   * @returns {boolean}
   */ _hasElements = /*#__PURE__*/ new WeakSet(), /**
   * Covers the square where the two gutters meet, or hides the cover.
   *
   * @param {ProxyBox | null} box The corner, from `resolveScrollbarCorner`.
   * @param {HTMLElement} holder The master holder.
   * @param {ScrollbarProxyInput['holder']} measured The measured holder.
   * @param {CSSStyleDeclaration} holderStyle The holder's computed style.
   */ _applyCorner = /*#__PURE__*/ new WeakSet(), /**
   * Redraws the grid's frame over the gutters, or hides it. It takes the holder's box and corner radius;
   * its inset `box-shadow` comes from the stylesheet rules that frame the holder, because core turns
   * those on (the root's `htHasScroll*` classes) only after the draw this runs in. It is clipped to the
   * gutters, so the cells keep the holder's frame (painted under them) and a selection outline on the
   * grid's edge is never covered, and it takes no pointer events, so the scrollbars under it stay usable.
   *
   * @param {string | null} clip The gutter area, from `resolveScrollbarFrameClip`.
   * @param {ScrollbarProxyInput['holder']} measured The measured holder.
   * @param {CSSStyleDeclaration} holderStyle The holder's computed style.
   * @param {ParentNode} parent The holder's parent, the master overlay.
   */ _applyFrame = /*#__PURE__*/ new WeakSet(), /**
   * Writes one axis's layout to the DOM, or hides the axis.
   *
   * @param {Axis} axis The axis.
   * @param {AxisProxyLayout | null} layout The axis layout.
   * @param {HTMLElement} holder The master holder.
   * @param {ScrollbarProxyInput['holder']} measured The measured holder.
   * @param {CSSStyleDeclaration} holderStyle The holder's computed style.
   */ _apply = /*#__PURE__*/ new WeakSet(), /**
   * Creates one axis's proxy and its two fillers, next to the holder.
   *
   * @param {Axis} axis The axis.
   * @param {HTMLElement} holder The master holder.
   * @returns {AxisElements}
   */ _create = /*#__PURE__*/ new WeakSet(), /**
   * Copies the holder's offset into the proxy and records what the proxy took.
   *
   * Two cases write nothing, and both are what keeps a dragged thumb steady. While the pointer is down on
   * the proxy, the user owns its offset: the browser moves a dragged thumb ahead of the page's script, so
   * a write here - even of a value the proxy held a frame ago - pulls the thumb back under the pointer,
   * and the next pointer move pushes it forward again (measured in Firefox: a 528px jump mid-drag). And a
   * holder offset equal to the one copied in from the proxy is that copy's own echo, which can arrive
   * after the proxy has already moved on.
   *
   * @param {Axis} axis The axis.
   * @param {HTMLElement} holder The master holder.
   * @param {boolean} [resync=false] Copy even an echo, after a layout that may have clamped the proxy.
   */ _copyToProxy = /*#__PURE__*/ new WeakSet(), /**
   * Ends a drag of either proxy's thumb, and brings the proxy in line with the holder once, in case the
   * grid moved it during the drag (a resize, a scroll the engine made). A last thumb move whose scroll
   * event has not been dispatched yet is the user's, so it goes to the holder first.
   *
   * @param {HTMLElement} holder The master holder.
   */ _endDrag = /*#__PURE__*/ new WeakSet(), /**
   * Copies a user scroll of the proxy into the holder. An offset that matches the last one copied into
   * the proxy is that copy's own scroll event, not the user's.
   *
   * @param {Axis} axis The axis.
   */ _copyToHolder = /*#__PURE__*/ new WeakSet();
/**
 * Shows the grid's classic scrollbars along the scrolling part of each edge only.
 *
 * The master holder keeps scrolling the grid and keeps its gutters, so no size the viewport is computed
 * from changes. An empty scroll container per axis sits in that gutter, next to the holder, with a spacer
 * that gives it the holder's scroll range; its native scrollbar is what the user sees and drags. The two
 * offsets are copied both ways. A proxy offset is compared with the last one copied INTO it, never with
 * the holder's: while the proxy's range lags the holder's (rows added before the next layout), a write
 * the browser clamped would otherwise read as a user scroll and pull the grid back.
 *
 * @class ScrollbarProxies
 */ export class ScrollbarProxies {
    /**
   * Measures the grid and places (or hides) the proxies and the frame. Call it after a draw that may
   * have changed a size: a full draw, or a resize of the overlays.
   */ update() {
        const { geometryReader, wtSettings } = _class_private_field_get(this, _deps);
        const holder = _class_private_field_get(this, _deps).getWtTable().holder;
        const parent = holder.parentNode;
        const candidates = _class_private_field_get(this, _deps).getCandidates();
        // A grid the window scrolls on both axes costs no DOM read.
        if (!parent || !candidates.framed && !_class_private_method_get(this, _hasElements, hasElements).call(this)) {
            return;
        }
        const boxWidth = geometryReader.offsetWidth(holder);
        const boxHeight = geometryReader.offsetHeight(holder);
        const viewWidth = geometryReader.clientWidth(holder);
        const viewHeight = geometryReader.clientHeight(holder);
        const hasGutter = boxWidth > viewWidth || boxHeight > viewHeight;
        // Overlay scrollbars reserve no gutter: with nothing shown yet, there is nothing to place or hide.
        if (!hasGutter && !_class_private_method_get(this, _hasElements, hasElements).call(this)) {
            return;
        }
        const measured = {
            x: geometryReader.offsetLeft(holder),
            y: geometryReader.offsetTop(holder),
            boxWidth,
            boxHeight,
            viewX: geometryReader.clientLeft(holder),
            viewWidth,
            viewHeight,
            contentWidth: geometryReader.scrollWidth(holder),
            contentHeight: geometryReader.scrollHeight(holder)
        };
        const rtl = wtSettings.getSetting('rtlMode');
        // No gutter, no proxy: the insets are read only when a classic scrollbar could move.
        const layout = resolveScrollbarProxyLayout({
            holder: measured,
            rtl,
            insets: hasGutter && (candidates.vertical || candidates.horizontal) ? _class_private_field_get(this, _deps).getInsets() : {
                top: 0,
                bottom: 0,
                start: 0,
                end: 0
            },
            ownsVertical: candidates.vertical,
            ownsHorizontal: candidates.horizontal
        });
        const holderStyle = geometryReader.getComputedStyle(holder);
        _class_private_method_get(this, _apply, apply).call(this, 'vertical', layout.vertical, holder, measured, holderStyle);
        _class_private_method_get(this, _apply, apply).call(this, 'horizontal', layout.horizontal, holder, measured, holderStyle);
        _class_private_method_get(this, _applyCorner, applyCorner).call(this, candidates.framed ? resolveScrollbarCorner(measured) : null, holder, measured, holderStyle);
        const frameClip = candidates.framed ? resolveScrollbarFrameClip(measured) : null;
        _class_private_method_get(this, _applyFrame, applyFrame).call(this, frameClip, measured, holderStyle, parent);
    }
    /**
   * Whether the element is one of the proxies, so a press on it can count as a scrollbar press.
   *
   * @param {EventTarget | null} element The element to test.
   * @returns {boolean}
   */ isProxy(element) {
        return element !== null && (element === _class_private_field_get(this, _elements).vertical?.proxy || element === _class_private_field_get(this, _elements).horizontal?.proxy);
    }
    /**
   * Removes the elements and the listeners.
   */ destroy() {
        // The engine's modules share one listener context: remove this module's listeners only.
        _class_private_field_get(this, _deps).eventManager.destroyWithOwnEventsOnly();
        [
            'vertical',
            'horizontal'
        ].forEach((axis)=>{
            const elements = _class_private_field_get(this, _elements)[axis];
            if (elements) {
                elements.proxy.remove();
                elements.fillers.forEach((filler)=>filler.remove());
                _class_private_field_get(this, _elements)[axis] = null;
            }
        });
        _class_private_field_get(this, _corner)?.remove();
        _class_private_field_set(this, _corner, null);
        _class_private_field_get(this, _frame)?.remove();
        _class_private_field_set(this, _frame, null);
    }
    /**
   * @param {ScrollbarProxiesDeps} deps The dependency set.
   */ constructor(deps){
        _class_private_method_init(this, _hasElements);
        _class_private_method_init(this, _applyCorner);
        _class_private_method_init(this, _applyFrame);
        _class_private_method_init(this, _apply);
        _class_private_method_init(this, _create);
        _class_private_method_init(this, _copyToProxy);
        _class_private_method_init(this, _endDrag);
        _class_private_method_init(this, _copyToHolder);
        /**
   * The ScrollbarProxies dependencies.
   *
   * @type {ScrollbarProxiesDeps}
   */ _class_private_field_init(this, _deps, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _elements, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _copied, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _written, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _dragging, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _frame, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _corner, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _elements, {
            vertical: null,
            horizontal: null
        });
        _class_private_field_set(this, _copied, {
            vertical: NaN,
            horizontal: NaN
        });
        _class_private_field_set(this, _written, {
            vertical: NaN,
            horizontal: NaN
        });
        _class_private_field_set(this, _dragging, {
            vertical: false,
            horizontal: false
        });
        _class_private_field_set(this, _frame, null);
        _class_private_field_set(this, _corner, null);
        _class_private_field_set(this, _deps, deps);
        const holder = deps.getWtTable().holder;
        const endDrag1 = ()=>_class_private_method_get(this, _endDrag, endDrag).call(this, holder);
        // Registered before the engine's own scroll listener (Overlays builds this module first), so the copy
        // runs while the layout is still clean, ahead of the draw that the engine's listener starts.
        deps.eventManager.addEventListener(holder, 'scroll', ()=>{
            _class_private_method_get(this, _copyToProxy, copyToProxy).call(this, 'vertical', holder);
            _class_private_method_get(this, _copyToProxy, copyToProxy).call(this, 'horizontal', holder);
        }, {
            passive: true
        });
        // A drag of a proxy's thumb can end anywhere on the page.
        [
            'pointerup',
            'pointercancel',
            'mouseup'
        ].forEach((eventName)=>{
            deps.eventManager.addEventListener(deps.rootDocument, eventName, endDrag1, {
                passive: true
            });
        });
    }
}
function hasElements() {
    return _class_private_field_get(this, _elements).vertical !== null || _class_private_field_get(this, _elements).horizontal !== null || _class_private_field_get(this, _corner) !== null || _class_private_field_get(this, _frame) !== null;
}
function applyCorner(box, holder, measured, holderStyle) {
    if (box === null) {
        if (_class_private_field_get(this, _corner)) {
            setDisplay(_class_private_field_get(this, _corner), false);
        }
        return;
    }
    if (!_class_private_field_get(this, _corner)) {
        _class_private_field_set(this, _corner, _class_private_field_get(this, _deps).rootDocument.createElement('div'));
        _class_private_field_get(this, _corner).className = SCROLLBAR_CORNER_CLASS;
        _class_private_field_get(this, _corner).setAttribute('aria-hidden', 'true');
        holder.after(_class_private_field_get(this, _corner));
    }
    placeBox(_class_private_field_get(this, _corner), box);
    roundOuterCorners(_class_private_field_get(this, _corner), box, measured, holderStyle);
    setDisplay(_class_private_field_get(this, _corner), true);
}
function applyFrame(clip, measured, holderStyle, parent) {
    if (clip === null) {
        if (_class_private_field_get(this, _frame)) {
            setDisplay(_class_private_field_get(this, _frame), false);
        }
        return;
    }
    if (!_class_private_field_get(this, _frame)) {
        _class_private_field_set(this, _frame, _class_private_field_get(this, _deps).rootDocument.createElement('div'));
        _class_private_field_get(this, _frame).className = SCROLLBAR_FRAME_CLASS;
        _class_private_field_get(this, _frame).setAttribute('aria-hidden', 'true');
        // Last in the master overlay, so it paints above the proxies and the fillers.
        parent.appendChild(_class_private_field_get(this, _frame));
    }
    placeBox(_class_private_field_get(this, _frame), {
        left: measured.x,
        top: measured.y,
        width: measured.boxWidth,
        height: measured.boxHeight
    });
    setStyle(_class_private_field_get(this, _frame), 'borderRadius', holderStyle.borderRadius);
    setStyle(_class_private_field_get(this, _frame), 'clipPath', clip);
    setDisplay(_class_private_field_get(this, _frame), true);
}
function apply(axis, layout, holder, measured, holderStyle) {
    if (layout === null) {
        const elements = _class_private_field_get(this, _elements)[axis];
        if (elements) {
            setDisplay(elements.proxy, false);
            elements.fillers.forEach((filler)=>setDisplay(filler, false));
        }
        return;
    }
    const elements = _class_private_field_get(this, _elements)[axis] ?? _class_private_method_get(this, _create, create).call(this, axis, holder);
    placeBox(elements.proxy, layout.proxy);
    roundOuterCorners(elements.proxy, layout.proxy, measured, holderStyle);
    setDisplay(elements.proxy, true);
    if (axis === 'vertical') {
        setStyle(elements.spacer, 'height', `${layout.spacer}px`);
    } else {
        setStyle(elements.spacer, 'width', `${layout.spacer}px`);
    }
    // The holder's computed scrollbar style, so a host rule on `.wtHolder` (a thinner bar, another thumb
    // color) shapes the proxy too and its bar keeps filling the gutter it sits in. The track is left to
    // the proxy's background, like the fillers'.
    setStyle(elements.proxy, 'scrollbarWidth', holderStyle.scrollbarWidth);
    if (typeof holderStyle.scrollbarColor === 'string') {
        setStyle(elements.proxy, 'scrollbarColor', resolveProxyScrollbarColor(holderStyle.scrollbarColor));
    }
    elements.fillers.forEach((filler, index)=>{
        const box = layout.fillers[index];
        if (box) {
            placeBox(filler, box);
            roundOuterCorners(filler, box, measured, holderStyle);
        }
        setDisplay(filler, box !== undefined);
    });
    // The spacer may have changed the proxy's range, which clamps its offset.
    _class_private_method_get(this, _copyToProxy, copyToProxy).call(this, axis, holder, true);
}
function create(axis, holder) {
    const { rootDocument, eventManager } = _class_private_field_get(this, _deps);
    const proxy = rootDocument.createElement('div');
    const spacer = rootDocument.createElement('div');
    const fillers = [
        rootDocument.createElement('div'),
        rootDocument.createElement('div')
    ];
    proxy.className = `${SCROLLBAR_PROXY_CLASS} ${SCROLLBAR_PROXY_CLASS}-${axis}`;
    // An empty scroll container is a tab stop in Chrome 127+, and it has nothing to announce.
    proxy.setAttribute('tabindex', '-1');
    proxy.setAttribute('aria-hidden', 'true');
    proxy.appendChild(spacer);
    fillers.forEach((filler)=>{
        filler.className = SCROLLBAR_PROXY_FILLER_CLASS;
        filler.setAttribute('aria-hidden', 'true');
    });
    holder.after(proxy, ...fillers);
    eventManager.addEventListener(proxy, 'scroll', ()=>_class_private_method_get(this, _copyToHolder, copyToHolder).call(this, axis), {
        passive: true
    });
    eventManager.addEventListener(proxy, 'pointerdown', (event)=>{
        // Only the primary button drags a thumb. Another button's release can be taken by a native
        // menu, and a drag flag left set would stop the proxy from following the grid.
        if (event.button === 0) {
            _class_private_field_get(this, _dragging)[axis] = true;
        }
    }, {
        passive: true
    });
    const elements = {
        proxy,
        spacer,
        fillers
    };
    _class_private_field_get(this, _elements)[axis] = elements;
    return elements;
}
function copyToProxy(axis, holder, resync = false) {
    const elements = _class_private_field_get(this, _elements)[axis];
    if (!elements || elements.proxy.style.display === 'none' || _class_private_field_get(this, _dragging)[axis]) {
        return;
    }
    const property = OFFSET_PROPERTY[axis];
    const isEcho = !resync && Math.abs(holder[property] - _class_private_field_get(this, _written)[axis]) < 1;
    // A write has one echo. Once it arrived, or the holder moved on, a later scroll back to the same
    // offset is a real one and must reach the proxy.
    _class_private_field_get(this, _written)[axis] = NaN;
    if (isEcho) {
        return;
    }
    if (Math.abs(elements.proxy[property] - holder[property]) >= 1) {
        elements.proxy[property] = holder[property];
    }
    _class_private_field_get(this, _copied)[axis] = elements.proxy[property];
}
function endDrag(holder) {
    [
        'vertical',
        'horizontal'
    ].forEach((axis)=>{
        if (_class_private_field_get(this, _dragging)[axis]) {
            _class_private_field_get(this, _dragging)[axis] = false;
            _class_private_method_get(this, _copyToHolder, copyToHolder).call(this, axis);
            _class_private_method_get(this, _copyToProxy, copyToProxy).call(this, axis, holder, true);
        }
    });
}
function copyToHolder(axis) {
    const elements = _class_private_field_get(this, _elements)[axis];
    if (!elements) {
        return;
    }
    const property = OFFSET_PROPERTY[axis];
    const offset = elements.proxy[property];
    if (Math.abs(offset - _class_private_field_get(this, _copied)[axis]) < 1) {
        return;
    }
    const holder = _class_private_field_get(this, _deps).getWtTable().holder;
    _class_private_field_get(this, _copied)[axis] = offset;
    holder[property] = offset;
    _class_private_field_get(this, _written)[axis] = holder[property];
}
/**
 * Writes an inline style only when it changes, so a steady grid writes nothing.
 *
 * @param {HTMLElement} element The element.
 * @param {string} property The style property (camel case).
 * @param {string} value The value.
 */ function setStyle(element, property, value) {
    if (element.style[property] !== value) {
        element.style[property] = value;
    }
}
/**
 * Positions an element on a box.
 *
 * @param {HTMLElement} element The element.
 * @param {ProxyBox} box The box.
 */ function placeBox(element, box) {
    const { style } = element;
    const values = {
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`
    };
    Object.keys(values).forEach((key)=>{
        if (style[key] !== values[key]) {
            style[key] = values[key];
        }
    });
}
/**
 * Gives an element the holder's rounding on each outer corner of the holder its box shares, and none
 * elsewhere.
 *
 * @param {HTMLElement} element The element.
 * @param {ProxyBox} box The element's box.
 * @param {ScrollbarProxyInput['holder']} holder The measured holder.
 * @param {CSSStyleDeclaration} holderStyle The holder's computed style.
 */ function roundOuterCorners(element, box, holder, holderStyle) {
    const corners = resolveOuterCorners(box, holder);
    setStyle(element, 'borderTopLeftRadius', corners.topLeft ? holderStyle.borderTopLeftRadius : '');
    setStyle(element, 'borderTopRightRadius', corners.topRight ? holderStyle.borderTopRightRadius : '');
    setStyle(element, 'borderBottomRightRadius', corners.bottomRight ? holderStyle.borderBottomRightRadius : '');
    setStyle(element, 'borderBottomLeftRadius', corners.bottomLeft ? holderStyle.borderBottomLeftRadius : '');
}
/**
 * Shows or hides an element.
 *
 * @param {HTMLElement} element The element.
 * @param {boolean} visible Whether to show it.
 */ function setDisplay(element, visible) {
    const value = visible ? '' : 'none';
    if (element.style.display !== value) {
        element.style.display = value;
    }
}
