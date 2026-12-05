"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get BAND_SWALLOWED_EVENTS () {
        return BAND_SWALLOWED_EVENTS;
    },
    get applyOverlayScrollbarClearance () {
        return applyOverlayScrollbarClearance;
    },
    get axisScrollbarClearance () {
        return axisScrollbarClearance;
    },
    get canGrabScrollbar () {
        return canGrabScrollbar;
    },
    get clearanceClipPath () {
        return clearanceClipPath;
    },
    get holderOwnsAxisScrollbar () {
        return holderOwnsAxisScrollbar;
    },
    get isPointInScrollbarBand () {
        return isPointInScrollbarBand;
    },
    get overlayExtentBesideScrollbar () {
        return overlayExtentBesideScrollbar;
    },
    get reservedScrollbarSpace () {
        return reservedScrollbarSpace;
    },
    get scrollbarAxisThickness () {
        return scrollbarAxisThickness;
    },
    get syncScrollbarTrackBands () {
        return syncScrollbarTrackBands;
    }
});
const _element = require("../../../../helpers/dom/element");
const _constants = require("./constants");
const BAND_SWALLOWED_EVENTS = [
    'pointerdown',
    'mousedown',
    'click',
    'dblclick',
    'contextmenu'
];
function isPointInScrollbarBand(scrollportRect, bottom, inlineEnd, rtl, clientX, clientY) {
    const inside = clientX >= scrollportRect.left && clientX <= scrollportRect.right && clientY >= scrollportRect.top && clientY <= scrollportRect.bottom;
    if (!inside) {
        return false;
    }
    if (bottom > 0 && clientY >= scrollportRect.bottom - bottom) {
        return true;
    }
    if (inlineEnd > 0) {
        return rtl ? clientX <= scrollportRect.left + inlineEnd : clientX >= scrollportRect.right - inlineEnd;
    }
    return false;
}
/**
 * Cached media queries, one per window. `matchMedia` allocates a new list object per call, and this is
 * asked on every draw; a `MediaQueryList` keeps its `matches` current on its own, so caching it costs
 * nothing in freshness - a mouse plugged into a tablet flips the answer without any listener here.
 */ const finePointerQueries = new WeakMap();
function canGrabScrollbar(rootWindow) {
    if (!rootWindow || typeof rootWindow.matchMedia !== 'function') {
        return true;
    }
    let query = finePointerQueries.get(rootWindow);
    if (!query) {
        query = rootWindow.matchMedia('(any-pointer: fine)');
        finePointerQueries.set(rootWindow, query);
    }
    return query.matches;
}
function holderOwnsAxisScrollbar(axisOwnedByWindow, rootWindow) {
    return !axisOwnedByWindow && canGrabScrollbar(rootWindow);
}
function axisScrollbarClearance(geometryReader, holder, scrollbarWidth, axisScrolls, axis) {
    // Both cheap: a boolean, and a value `getScrollbarWidth` caches after its first call. A nonzero
    // width means a space-taking scrollbar, which the browser has already reserved room for.
    if (!axisScrolls || scrollbarWidth !== 0) {
        return 0;
    }
    // Only now the DOM. The probe above describes the ENGINE; this describes THIS scroller, and where
    // the two disagree the strip would land beside a scrollbar that already has a gutter - two
    // scrollbars in one grid (#10370).
    if (reservedScrollbarSpace(geometryReader, holder, axis) > 0) {
        return 0;
    }
    return _constants.OVERLAY_SCROLLBAR_CLEARANCE;
}
function overlayExtentBesideScrollbar(workspaceExtent, masterClientExtent, probedScrollbarWidth, holderGutter = 0) {
    if (masterClientExtent > 0 && (probedScrollbarWidth === 0 || holderGutter > 0)) {
        return masterClientExtent;
    }
    // Clamped: a narrow workspace can otherwise subtract its way past zero, and a negative extent is
    // never a meaningful answer.
    return Math.max(0, workspaceExtent - probedScrollbarWidth);
}
function reservedScrollbarSpace(geometryReader, holder, axis) {
    if (!holder) {
        return 0;
    }
    // A vertical scrollbar eats width, a horizontal one eats height.
    const gutter = axis === 'vertical' ? geometryReader.offsetWidth(holder) - geometryReader.clientWidth(holder) : geometryReader.offsetHeight(holder) - geometryReader.clientHeight(holder);
    return Math.max(0, gutter);
}
function scrollbarAxisThickness(geometryReader, holder, axis, probe) {
    const gutter = holder ? reservedScrollbarSpace(geometryReader, holder, axis) : 0;
    return gutter > 0 ? gutter : probe;
}
function clearanceClipPath(strips, open = {
    bottom: true,
    inlineEnd: true
}) {
    const bottom = strips.bottom ?? 0;
    const inlineEnd = strips.inlineEnd ?? 0;
    if (bottom <= 0 && inlineEnd <= 0) {
        return '';
    }
    // Per axis: a browser shows only the scrollbar for the axis being scrolled, so clipping the other
    // edge would carve out a band with nothing drawn in it.
    const openBottom = open.bottom ? bottom : 0;
    const openInlineEnd = open.inlineEnd ? inlineEnd : 0;
    // No band open: no clip at all, rather than a zero-sided `inset(0px)`. The two are equivalent only
    // for the overlays that already carry `overflow: hidden` - and the two CORNER clones do not (see the
    // rule list in `styles/base/_base.scss`), so on a corner the zero-sided form is a live clip to the
    // border box that nothing else imposes. Anything a corner cell paints past its own edge - the
    // autofill handle's overhang, the header highlight's `-1px` inset - is cut off by it, on every draw
    // of a floating-scrollbar grid, whether or not a scrollbar is showing.
    if (openBottom <= 0 && openInlineEnd <= 0) {
        return '';
    }
    const right = strips.rtl ? 0 : openInlineEnd;
    const left = strips.rtl ? openInlineEnd : 0;
    return `inset(0px ${right}px ${openBottom}px ${left}px)`;
}
function syncScrollbarTrackBands(masterHolder, bands, open) {
    const { scrollportWidth, scrollportHeight } = bands;
    // Only the axis being scrolled gets a track, so the other edge stays ordinary grid.
    const bottom = open.bottom ? bands.bottom : 0;
    const inlineEnd = open.inlineEnd ? bands.inlineEnd : 0;
    const wanted = [];
    if (bottom > 0 && scrollportWidth > 0) {
        wanted.push({
            edge: 'bottom',
            blockStart: Math.max(0, scrollportHeight - bottom),
            inlineStart: 0,
            blockSize: bottom,
            inlineSize: scrollportWidth
        });
    }
    if (inlineEnd > 0 && scrollportHeight > 0) {
        wanted.push({
            edge: 'inline-end',
            blockStart: 0,
            // Logical, so RTL puts the band on the other side without a branch here.
            inlineStart: Math.max(0, scrollportWidth - inlineEnd),
            blockSize: scrollportHeight,
            inlineSize: inlineEnd
        });
    }
    if (!wanted.length) {
        // Nothing to draw: either this is not the overlay-scrollbar regime at all (classic scrollbars, or
        // neither axis scrolls), or it is and every band is closed.
        //
        // A closed band is dropped outright rather than faded, because the clone's clip reopens on the same
        // signal: a band still fading behind an unclipped clone is drawn only over the master's segment of
        // the strip, and holding the clip closed to cover the fade instead shows the master's cell where
        // the frozen content belongs, so a column header looks cut short. Going in the same frame is the
        // only state that shows neither.
        removeFillers(masterHolder);
        return;
    }
    renderFillers(ensureFillerHost(masterHolder), wanted);
}
/**
 * Finds a holder's own filler host, looking at its direct children only.
 *
 * A subtree search reaches into nested grids. A grid rendered inside a cell - a `HotTable` in a custom
 * renderer - puts its whole DOM, holder included, inside the outer grid's master holder, so
 * `querySelector` from the outer holder finds the INNER grid's host first. The outer grid would then
 * delete the inner grid's bands as if they were its own, or adopt its host and size outer-scrollport
 * fillers into a small nested grid.
 *
 * The host is always inserted as a direct child of the holder it belongs to, so this cannot miss its
 * own and cannot reach anyone else's.
 *
 * @param {HTMLElement} masterHolder The master overlay's holder.
 * @returns {HTMLElement | null}
 */ function findFillerHost(masterHolder) {
    const { children } = masterHolder;
    for(let i = 0; i < children.length; i += 1){
        const child = children[i];
        if ((0, _element.hasClass)(child, _constants.OVERLAY_SCROLLBAR_FILLER_HOST_CLASS)) {
            return child;
        }
    }
    return null;
}
/**
 * Returns the master holder's filler host, creating it on first use.
 *
 * @param {HTMLElement} masterHolder The master overlay's holder.
 * @returns {HTMLElement}
 */ function ensureFillerHost(masterHolder) {
    const existing = findFillerHost(masterHolder);
    if (existing) {
        return existing;
    }
    const host = masterHolder.ownerDocument.createElement('div');
    host.className = _constants.OVERLAY_SCROLLBAR_FILLER_HOST_CLASS;
    // First child, so the sticky box can stay pinned to the scrollport on both axes.
    masterHolder.insertBefore(host, masterHolder.firstChild);
    return host;
}
/**
 * Draws the grid's scrollbar bands, one per edge, replacing whatever was drawn before.
 *
 * @param {HTMLElement} host The filler host inside the master holder.
 * @param {FillerRect[]} rects The rectangles to cover.
 */ function renderFillers(host, rects) {
    host.querySelectorAll(`.${_constants.OVERLAY_SCROLLBAR_FILLER_CLASS}`).forEach((node)=>{
        if (!rects.some((rect)=>node.getAttribute('data-ht-clearance-edge') === rect.edge)) {
            node.remove();
        }
    });
    rects.forEach((rect)=>{
        let filler = host.querySelector(`[data-ht-clearance-edge="${rect.edge}"]`);
        if (!filler) {
            filler = host.ownerDocument.createElement('div');
            filler.className = _constants.OVERLAY_SCROLLBAR_FILLER_CLASS;
            filler.setAttribute('data-ht-clearance-edge', rect.edge);
            host.appendChild(filler);
        }
        // Logical offsets, so the fillers follow the grid's direction without a separate RTL branch.
        filler.style.insetBlockStart = `${rect.blockStart}px`;
        filler.style.insetInlineStart = `${rect.inlineStart}px`;
        filler.style.blockSize = `${rect.blockSize}px`;
        filler.style.inlineSize = `${rect.inlineSize}px`;
    });
}
/**
 * Removes this holder's own band host, if it has one.
 *
 * @param {HTMLElement} masterHolder The master overlay's holder.
 */ function removeFillers(masterHolder) {
    findFillerHost(masterHolder)?.remove();
}
/**
 * The last `clip-path` written to each overlay root, so a redundant write can be skipped without
 * reading the element back - see `applyOverlayScrollbarClearance`.
 */ const lastClipPaths = new WeakMap();
function applyOverlayScrollbarClearance(overlayRoot, strips, open = {
    bottom: true,
    inlineEnd: true
}) {
    // Clip rather than resize: no measured box changes, so nothing the viewport reads moves. Written
    // only when it actually differs - this runs on every draw and on every scrollbar fade, and a
    // redundant style write is still a style write.
    //
    // Compared against what was last written rather than against the element, because the browser does
    // not hand back what it was given: `inset(0px 0px 12px 0px)` reads as `inset(0px 0px 12px)`
    // (measured, and Chromium and Firefox agree). Since one of left/right is always 0, that shorthand
    // collapse fires for every overlay that publishes only a bottom strip - so reading the element back
    // made the guard always false and rewrote the property on every draw.
    const clipPath = clearanceClipPath(strips, open);
    if (lastClipPaths.get(overlayRoot) !== clipPath) {
        lastClipPaths.set(overlayRoot, clipPath);
        overlayRoot.style.clipPath = clipPath;
    }
}
