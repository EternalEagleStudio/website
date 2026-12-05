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
    get isAxisForcedByPreventOverflow () {
        return isAxisForcedByPreventOverflow;
    },
    get resolveAxisOwner () {
        return resolveAxisOwner;
    },
    get resolveWidthBoundingRoot () {
        return resolveWidthBoundingRoot;
    }
});
const _element = require("../../../../helpers/dom/element");
function isAxisForcedByPreventOverflow(axis, preventOverflow) {
    return preventOverflow === 'horizontal' && axis === 'x' || preventOverflow === 'vertical' && axis === 'y';
}
function resolveAxisOwner(wtRootElement, axis, preventOverflow) {
    const { parentElement } = wtRootElement;
    if (parentElement && isAxisForcedByPreventOverflow(axis, preventOverflow)) {
        return parentElement;
    }
    return (0, _element.getTrimmingContainer)(wtRootElement, axis);
}
function resolveWidthBoundingRoot(wtRootElement, ownerX, widthFollowsRoot) {
    const { parentElement } = wtRootElement;
    if (!widthFollowsRoot || !parentElement || !(0, _element.isHTMLElement)(ownerX) || ownerX === parentElement) {
        return null;
    }
    return parentElement;
}
