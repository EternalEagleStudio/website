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
    get AUTO_LINK_CLASS_NAME () {
        return AUTO_LINK_CLASS_NAME;
    },
    get linkifyCell () {
        return linkifyCell;
    },
    get unlinkifyCell () {
        return unlinkifyCell;
    }
});
const _cellLinks = require("../../utils/cellLinks");
const AUTO_LINK_CLASS_NAME = 'ht-auto-link';
// Text inside these elements is never linked: an anchor inside an anchor is invalid HTML, and a
// link inside a form control or button would hijack the control. `label` is here for the same
// reason as `button`: the checkbox renderer puts the `<input>` INSIDE the `<label>`, so the label's
// caption text is a sibling of the input, not its descendant - without `label` in this list,
// `closest()` on that text node's parent would not stop before reaching the cell, and the caption
// would be wrapped in an anchor that hijacks a click on it.
const SKIPPED_ANCESTORS = 'a, button, input, select, textarea, label';
const OWN_LINK_SELECTOR = `a.${AUTO_LINK_CLASS_NAME}`;
const OWN_SCHEME_SELECTOR = `${OWN_LINK_SELECTOR} .${_cellLinks.LINK_SCHEME_CLASS_NAME}`;
function unlinkifyCell(root) {
    // Spans first: unwrapping a scheme span merges its text back into the surrounding text node, so
    // the anchor unwrap that follows leaves one plain text node and the next `linkifyCell` pass can
    // tokenize the full `mailto:`/`tel:` prefix again instead of finding a stray span-less fragment.
    (0, _cellLinks.unwrapLinks)(root, OWN_SCHEME_SELECTOR);
    return (0, _cellLinks.unwrapLinks)(root, OWN_LINK_SELECTOR);
}
/**
 * Collects the text nodes under a cell that may be linked, skipping text inside interactive
 * elements. Collecting first and mutating afterwards keeps the walk stable.
 *
 * @param {HTMLTableCellElement} TD The cell.
 * @returns {Text[]} The candidate text nodes, in document order.
 */ function collectTextNodes(TD) {
    const doc = TD.ownerDocument;
    const walker = doc.createTreeWalker(TD, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node = walker.nextNode();
    while(node !== null){
        const parent = node.parentElement;
        const blocker = parent?.closest(SKIPPED_ANCESTORS) ?? null;
        if (blocker === null || !TD.contains(blocker)) {
            nodes.push(node);
        }
        node = walker.nextNode();
    }
    return nodes;
}
/**
 * Wraps every URL inside one text node in its own anchor. Tokens are applied last to first so the
 * offsets of the earlier ones stay valid while the node is split.
 *
 * @param {Text} textNode The text node.
 * @param {LinkifyOptions} options The pass options.
 */ function linkifyTextNode(textNode, options) {
    const tokens = (0, _cellLinks.findLinkTokens)(textNode.data, options.baseUrl, options.schemes, options.strict);
    const doc = textNode.ownerDocument;
    for(let index = tokens.length - 1; index >= 0; index--){
        const { start, end, href } = tokens[index];
        // `splitText(end)` leaves the tail in a new node; `splitText(start)` then isolates the URL.
        textNode.splitText(end);
        const urlNode = textNode.splitText(start);
        const link = (0, _cellLinks.createLinkElement)(doc, {
            href,
            target: options.target,
            classNames: [
                AUTO_LINK_CLASS_NAME,
                ...options.classNames
            ]
        });
        urlNode.parentNode?.insertBefore(link, urlNode);
        link.appendChild(urlNode);
        (0, _cellLinks.hideSchemePrefix)(link);
    }
}
/**
 * Wraps the whole cell content in one anchor when the trimmed rendered text is exactly one URL.
 *
 * @param {HTMLTableCellElement} TD The cell.
 * @param {string} text The cell's rendered text.
 * @param {LinkifyOptions} options The pass options.
 */ function linkifyWholeCell(TD, text, options) {
    const trimmed = text.trim();
    const tokens = (0, _cellLinks.findLinkTokens)(trimmed, options.baseUrl, options.schemes, options.strict);
    if (tokens.length !== 1 || tokens[0].start !== 0 || tokens[0].end !== trimmed.length) {
        return;
    }
    // A checkbox whose label is the URL is the case this guards: the trimmed text is exactly one URL,
    // but wrapping the whole cell would move the interactive element inside the anchor and hijack it.
    if (TD.querySelector(SKIPPED_ANCESTORS) !== null) {
        return;
    }
    const link = (0, _cellLinks.createLinkElement)(TD.ownerDocument, {
        href: tokens[0].href,
        target: options.target,
        classNames: [
            AUTO_LINK_CLASS_NAME,
            ...options.classNames
        ]
    });
    // Wraps the cell's content root, not `TD` itself: an exact-height row keeps its content inside the
    // engine's `.htCellClip` wrapper, and appending the anchor to `TD` directly would rebuild that
    // wrapper on every render pass.
    (0, _cellLinks.wrapCellContent)(TD, link);
    (0, _cellLinks.hideSchemePrefix)(link);
}
function linkifyCell(TD, options) {
    // Walkontable recycles TD elements and a renderer may keep its previous DOM, so the pass starts
    // from a clean cell and rebuilds every anchor from the text that is actually rendered now.
    unlinkifyCell(TD);
    const text = TD.textContent ?? '';
    // Every allowed scheme contains a colon, so a strict pass never needs to look past that. A
    // non-strict pass also links a bare domain (needs a `.`) or a bare email address (needs an `@`),
    // so it only skips a cell holding none of the three - still the overwhelming majority of cells.
    if (options.strict ? text.indexOf(':') === -1 : text.indexOf(':') === -1 && text.indexOf('.') === -1 && text.indexOf('@') === -1) {
        return;
    }
    if (TD.querySelector('a') !== null) {
        return;
    }
    if (options.inline) {
        collectTextNodes(TD).forEach((textNode)=>linkifyTextNode(textNode, options));
    } else {
        linkifyWholeCell(TD, text, options);
    }
}
