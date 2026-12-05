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
    get LINK_CLASS_NAME () {
        return LINK_CLASS_NAME;
    },
    get LINK_SCHEME_CLASS_NAME () {
        return LINK_SCHEME_CLASS_NAME;
    },
    get createLinkElement () {
        return createLinkElement;
    },
    get hideSchemePrefix () {
        return hideSchemePrefix;
    },
    get unwrapLinks () {
        return unwrapLinks;
    },
    get wrapCellContent () {
        return wrapCellContent;
    }
});
const _element = require("../../helpers/dom/element");
const LINK_CLASS_NAME = 'ht-link';
const LINK_SCHEME_CLASS_NAME = 'ht-link-scheme';
// Matched against the anchor's own rendered text, case-insensitively: the scheme itself is decided
// by `link.protocol`, so these only confirm the visible text actually starts with it.
const MAILTO_PREFIX_PATTERN = /^mailto:/i;
const TEL_PREFIX_PATTERN = /^tel:/i;
function createLinkElement(doc, { href, target, classNames = [] }) {
    const link = doc.createElement('a');
    link.className = [
        LINK_CLASS_NAME,
        ...classNames.map((name)=>name.trim()).filter((name)=>name !== '')
    ].join(' ');
    link.href = href;
    link.target = target;
    link.rel = 'noopener noreferrer';
    link.tabIndex = -1;
    return link;
}
function wrapCellContent(TD, link) {
    const contentRoot = (0, _element.getCellContentRoot)(TD);
    // The nodes are moved, never re-serialized, so a renderer's elements survive inside the anchor.
    while(contentRoot.firstChild){
        link.appendChild(contentRoot.firstChild);
    }
    contentRoot.appendChild(link);
}
function hideSchemePrefix(link) {
    let pattern;
    if (link.protocol === 'mailto:') {
        pattern = MAILTO_PREFIX_PATTERN;
    } else if (link.protocol === 'tel:') {
        pattern = TEL_PREFIX_PATTERN;
    } else {
        return false;
    }
    const doc = link.ownerDocument;
    const walker = doc.createTreeWalker(link, NodeFilter.SHOW_TEXT);
    let textNode = null;
    let node = walker.nextNode();
    while(node !== null){
        if (/\S/.test(node.data)) {
            textNode = node;
            break;
        }
        node = walker.nextNode();
    }
    if (textNode === null || !pattern.test(textNode.data.trimStart())) {
        return false;
    }
    const lead = textNode.data.length - textNode.data.trimStart().length;
    const schemeNode = lead > 0 ? textNode.splitText(lead) : textNode;
    schemeNode.splitText(link.protocol.length);
    const scheme = doc.createElement('span');
    scheme.className = LINK_SCHEME_CLASS_NAME;
    schemeNode.parentNode?.insertBefore(scheme, schemeNode);
    scheme.appendChild(schemeNode);
    return true;
}
/**
 * Moves an anchor's content up into the anchor's own parent and drops the anchor.
 *
 * The insertion goes through `link.parentNode` rather than the cell: a renderer that leaves the
 * previous DOM in place can wrap an existing anchor, leaving it as `TD > div > a` instead of a direct
 * child. Inserting relative to the cell would then throw `NotFoundError` and, because this runs
 * inside `afterRenderer`, take the whole draw down with it.
 *
 * @param {Element} link The anchor to unwrap.
 * @returns {ParentNode|null} The parent that received the content.
 */ function unwrapLink(link) {
    const { parentNode } = link;
    while(link.firstChild){
        parentNode?.insertBefore(link.firstChild, link);
    }
    link.remove();
    return parentNode;
}
function unwrapLinks(root, selector) {
    // A cell rendered as plain text has no element children at all, which is the overwhelmingly
    // common case and the one that must not pay for a selector query on every render pass.
    if (root.firstElementChild === null) {
        return 0;
    }
    const touchedParents = new Set();
    let removed = 0;
    for (const link of Array.from(root.querySelectorAll(selector))){
        // Defensive only: every anchor in the snapshot is expected to still be inside `root`, since an
        // unwrap only ever reparents a node, never detaches it. `root.contains()` rather than the DOM's
        // own `isConnected` - the latter answers "attached to a Document", which is false for a detached
        // `TD` under test and would make this branch true for anchors this function is meant to reach.
        // Guards against a future change to `unwrapLink` (or a selector matching something outside
        // `root`'s own subtree) silently operating on a node that has left `root`'s tree.
        if (!root.contains(link)) {
            continue;
        }
        const parent = unwrapLink(link);
        if (parent !== null) {
            touchedParents.add(parent);
        }
        removed += 1;
    }
    touchedParents.forEach((parent)=>parent.normalize());
    return removed;
}
