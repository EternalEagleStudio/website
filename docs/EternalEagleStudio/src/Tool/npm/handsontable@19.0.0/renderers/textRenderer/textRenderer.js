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
    get RENDERER_TYPE () {
        return RENDERER_TYPE;
    },
    get textRenderer () {
        return textRenderer;
    }
});
const _element = require("../../helpers/dom/element");
const _mixed = require("../../helpers/mixed");
const _linkElement = require("../../utils/cellLinks/linkElement");
const _textTruncation = require("../baseRenderer/textTruncation");
const RENDERER_TYPE = 'text';
/**
 * Returns the direct child of a node that is the clamp wrapper, or `null` when there is none.
 *
 * @param {Node} parent The node whose children are searched.
 * @returns {HTMLElement | null}
 */ function findWrapperChild(parent) {
    for(let child = parent.firstChild; child; child = child.nextSibling){
        if (child.nodeType === Node.ELEMENT_NODE && (0, _element.isHTMLElement)(child) && (0, _element.hasClass)(child, _textTruncation.LINE_CLAMP_WRAPPER_CLASS_NAME)) {
            return child;
        }
    }
    return null;
}
/**
 * Returns the clamp wrapper of the cell, or `null` when the cell doesn't hold one. The wrapper is a direct
 * child of the cell, or sits inside a link: the whole-cell link modes (`autoLink` with `inline: false`,
 * the Formulas `HYPERLINK` function) move every child of the cell into an anchor, so the wrapper can follow
 * other nodes there (the autocomplete arrow). Looking inside the anchor keeps the wrapper from being rebuilt
 * on every draw. Only the anchors those two features build (`a.ht-link`) count: an anchor a custom renderer
 * drew is not ours to keep, and a recycled cell must not carry it over to a row that has no link.
 *
 * @param {HTMLTableCellElement} TD The rendered cell element.
 * @returns {HTMLElement | null}
 */ function findLineClampWrapper(TD) {
    // This runs for every text cell on every draw, and a plain cell holds a single text node. The
    // `nodeType` compare is an integer check, so that cell leaves before any element guard runs.
    for(let child = TD.firstChild; child; child = child.nextSibling){
        if (child.nodeType === Node.ELEMENT_NODE && (0, _element.isHTMLElement)(child)) {
            if ((0, _element.hasClass)(child, _textTruncation.LINE_CLAMP_WRAPPER_CLASS_NAME)) {
                return child;
            }
            const inner = child.localName === 'a' && (0, _element.hasClass)(child, _linkElement.LINK_CLASS_NAME) ? findWrapperChild(child) : null;
            if (inner) {
                return inner;
            }
        }
    }
    return null;
}
/**
 * Writes the text into the cell's clamp wrapper. The wrapper is created once and kept across draws, so a
 * redraw only replaces the text node. Anything that sits beside the wrapper is removed, so the markup a
 * decorating renderer added after the previous draw (the autocomplete arrow) is rebuilt together with the
 * text. A wrapper inside a link keeps its place, and the link keeps the cell.
 *
 * @param {HTMLTableCellElement} TD The rendered cell element.
 * @param {string} text The text to write.
 * @param {number} lines The number of lines to clamp the text to.
 */ function writeClampedText(TD, text, lines) {
    let wrapper = findLineClampWrapper(TD);
    if (wrapper) {
        const parent = wrapper.parentNode;
        while(wrapper.previousSibling){
            parent.removeChild(wrapper.previousSibling);
        }
        while(wrapper.nextSibling){
            parent.removeChild(wrapper.nextSibling);
        }
    } else {
        (0, _element.empty)(TD);
        wrapper = TD.ownerDocument.createElement('div');
        (0, _element.addClass)(wrapper, _textTruncation.LINE_CLAMP_WRAPPER_CLASS_NAME);
        TD.appendChild(wrapper);
    }
    (0, _element.addClass)(TD, _textTruncation.TEXT_LINE_CLAMP_CLASS_NAME);
    wrapper.style.setProperty(_textTruncation.LINE_CLAMP_CSS_VARIABLE, String(lines));
    (0, _element.fastInnerText)(wrapper, text);
}
function textRenderer(hotInstance, TD, row, col, prop, value, cellProperties) {
    let escaped = value;
    if ((0, _mixed.isEmpty)(escaped) && cellProperties.placeholder) {
        escaped = cellProperties.placeholder;
    }
    const escapedStr = (0, _mixed.stringify)(escaped);
    let finalStr = escapedStr;
    if (cellProperties.trimWhitespace) {
        finalStr = escapedStr.trim();
    }
    const truncation = (0, _textTruncation.getTextTruncation)(cellProperties);
    if (truncation.mode === 'clamp') {
        writeClampedText(TD, finalStr, truncation.lines);
        return;
    }
    if (findLineClampWrapper(TD)) {
        // The cell was clamped before. Drop the wrapper so the text sits in the cell again.
        (0, _element.empty)(TD);
    }
    // this is faster than innerHTML.
    (0, _element.fastInnerText)(TD, finalStr);
}
textRenderer.RENDERER_TYPE = RENDERER_TYPE;
