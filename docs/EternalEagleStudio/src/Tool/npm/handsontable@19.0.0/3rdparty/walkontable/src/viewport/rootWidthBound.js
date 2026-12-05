/**
 * How the grid's root element bounds the holder inside an ancestor that owns the horizontal axis,
 * when the host sized the grid as a plain block (`widthFollowsRoot`). Two widths are resolved here,
 * and they are kept apart on purpose.
 *
 * - The width the holder is USED at never passes the grid's own box: the holder carries
 *   `max-width: 100%` (`applyHolderWidthCap`), so `.ht_master` bounds it, and the columns follow
 *   through `boundWorkspaceWidth`. In a chain sized by its content, that percentage is cyclic, and
 *   the browser leaves it out of the chain's intrinsic width, so the cap never feeds back into the
 *   width it caps.
 * - The holder's PIXEL width is what the grid contributes to that intrinsic width. It decides how
 *   wide a chain sized by its content becomes, and whether a flex item or a grid track that does not
 *   shrink below its content is pushed past its share. `resolveHolderWidth` measures the room the
 *   element the root sits in has for it, instead of taking the owner's box.
 *
 * For a root instance, the element the root sits in is core's internal `.ht-grid-content`, and it
 * takes its width from the host's chain above `.ht-root-wrapper`. A chain "sized by its content"
 * below is that host chain: the grid mounted in an inline block, a float, or a flex item without
 * `flex-grow`.
 *
 * `MasterTable` sizes the holder with both, and `measureWorkspaceWidth` bounds the columns with the
 * first.
 */ "use strict";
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
    get applyHolderWidthCap () {
        return applyHolderWidthCap;
    },
    get boundWorkspaceWidth () {
        return boundWorkspaceWidth;
    },
    get measureAvailableWidths () {
        return measureAvailableWidths;
    },
    get resolveHolderWidth () {
        return resolveHolderWidth;
    }
});
/**
 * The style of the probe `measureAvailableWidths()` lays out in `.ht_master`: in the flow, so its
 * width counts, but with no height, so nothing below it moves, and with the font and wrapping pinned,
 * so a theme or a host rule cannot keep its words on one line.
 */ const PROBE_STYLE = [
    'display:block',
    'height:0',
    'margin:0',
    'padding:0',
    'border:0',
    'overflow:hidden',
    'visibility:hidden',
    'font:16px/1 sans-serif',
    'white-space:normal',
    'word-break:normal',
    'overflow-wrap:normal'
].join(';');
/**
 * The probe's text: short words, so its narrowest layout (a word per line) takes almost no width,
 * and many of them, so its widest layout (one line) is wider than any page.
 */ const PROBE_TEXT = 'x '.repeat(4096);
/**
 * One probe element per document, reused by every measurement.
 */ const probes = new WeakMap();
/**
 * Returns the document's probe element, creating it on the first call.
 *
 * @param {Document} rootDocument The document the grid is rendered in.
 * @returns {HTMLElement}
 */ function getProbe(rootDocument) {
    let probe = probes.get(rootDocument);
    if (!probe) {
        probe = rootDocument.createElement('div');
        probe.style.cssText = PROBE_STYLE;
        probe.textContent = PROBE_TEXT;
        probes.set(rootDocument, probe);
    }
    return probe;
}
/**
 * Reads an element's content-box width: its `clientWidth` without the inline padding.
 *
 * @param {GeometryReader} geometryReader The geometry reader.
 * @param {HTMLElement} element The element to measure.
 * @returns {number}
 */ function contentBoxWidth(geometryReader, element) {
    const style = geometryReader.getComputedStyle(element);
    const padding = (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
    return geometryReader.clientWidth(element) - padding;
}
function applyHolderWidthCap(holder, capped) {
    const maxWidth = capped ? '100%' : '';
    if (holder.style.maxWidth !== maxWidth) {
        holder.style.maxWidth = maxWidth;
    }
}
function boundWorkspaceWidth(geometryReader, wtRootElement, owner, root, width) {
    const gridWidth = geometryReader.clientWidth(wtRootElement);
    const container = root.parentElement;
    const spillsPastContainer = container !== null && gridWidth > contentBoxWidth(geometryReader, container);
    let bounded = width;
    if (!spillsPastContainer) {
        const ownerContent = contentBoxWidth(geometryReader, owner);
        if (ownerContent > 0) {
            bounded = Math.min(bounded, ownerContent);
        }
    }
    return gridWidth > 0 ? Math.min(bounded, gridWidth) : bounded;
}
function measureAvailableWidths(geometryReader, wtRootElement, holder, owner, container) {
    const probe = getProbe(wtRootElement.ownerDocument);
    const holderStyle = holder.style;
    const holderWidth = holderStyle.width;
    holderStyle.width = '0px';
    wtRootElement.appendChild(probe);
    try {
        return {
            container: contentBoxWidth(geometryReader, container),
            ownerContent: contentBoxWidth(geometryReader, owner),
            ownerBox: Math.min(geometryReader.offsetWidth(owner), geometryReader.scrollWidth(owner))
        };
    } finally{
        probe.remove();
        holderStyle.width = holderWidth;
    }
}
function resolveHolderWidth(geometryReader, wtRootElement, holder, owner, root) {
    const container = root.parentElement;
    if (container === null) {
        return null;
    }
    const rootWidth = geometryReader.clientWidth(root);
    const available = measureAvailableWidths(geometryReader, wtRootElement, holder, owner, container);
    if (rootWidth > available.container) {
        return Math.floor(Math.min(available.ownerBox, rootWidth));
    }
    return Math.floor(Math.min(available.ownerContent, available.container));
}
