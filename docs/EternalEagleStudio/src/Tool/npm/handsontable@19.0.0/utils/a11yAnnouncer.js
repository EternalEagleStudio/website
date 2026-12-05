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
    get announce () {
        return announce;
    },
    get install () {
        return install;
    },
    get uninstall () {
        return uninstall;
    }
});
/**
 * The module provides functionality to announce custom messages to assistive technologies.
 */ let announcerElement = null;
let politeAnnouncerElement = null;
const installedPortals = [];
/**
 * Creates a visually hidden live region.
 *
 * @param {Document} document The document to create the element in.
 * @param {AnnouncementPoliteness} politeness The value of the `aria-live` attribute.
 * @returns {HTMLElement}
 */ function createLiveRegion(document, politeness) {
    const element = document.createElement('div');
    element.setAttribute('role', 'status');
    element.setAttribute('aria-live', politeness);
    element.setAttribute('aria-atomic', 'true');
    const style = element.style;
    style.position = 'absolute';
    style.width = '1px';
    style.height = '1px';
    style.margin = '-1px';
    style.overflow = 'hidden';
    style.clipPath = 'rect(0 0 0 0)';
    style.whiteSpace = 'nowrap';
    return element;
}
function install(rootPortalElement) {
    const document = rootPortalElement.ownerDocument;
    if (!announcerElement) {
        announcerElement = createLiveRegion(document, 'assertive');
        politeAnnouncerElement = createLiveRegion(document, 'polite');
        rootPortalElement.append(announcerElement, politeAnnouncerElement);
    }
    installedPortals.push(rootPortalElement);
}
function uninstall(rootPortalElement) {
    if (installedPortals.length === 0) {
        return;
    }
    const index = rootPortalElement ? installedPortals.lastIndexOf(rootPortalElement) : installedPortals.length - 1;
    if (index === -1) {
        return;
    }
    installedPortals.splice(index, 1);
    if (installedPortals.length === 0) {
        announcerElement.remove();
        announcerElement = null;
        politeAnnouncerElement.remove();
        politeAnnouncerElement = null;
        return;
    }
    const currentPortal = announcerElement.parentElement;
    if (!currentPortal || !installedPortals.includes(currentPortal)) {
        installedPortals[0].append(announcerElement, politeAnnouncerElement);
    }
}
function announce(message, politeness = 'assertive') {
    const liveRegion = politeness === 'polite' ? politeAnnouncerElement : announcerElement;
    if (!liveRegion) {
        return;
    }
    // The value needs to be cleared first to ensure that screen readers announce the new message.
    liveRegion.textContent = '';
    setTimeout(()=>{
        if (liveRegion === announcerElement || liveRegion === politeAnnouncerElement) {
            liveRegion.textContent = message;
        }
    }, 100);
}
