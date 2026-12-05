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
        return _linkElement.LINK_CLASS_NAME;
    },
    get LINK_SCHEMES () {
        return _resolveLinkUrl.LINK_SCHEMES;
    },
    get LINK_SCHEME_CLASS_NAME () {
        return _linkElement.LINK_SCHEME_CLASS_NAME;
    },
    get createLinkElement () {
        return _linkElement.createLinkElement;
    },
    get findLinkTokens () {
        return _findLinkTokens.findLinkTokens;
    },
    get hideSchemePrefix () {
        return _linkElement.hideSchemePrefix;
    },
    get normalizeSchemes () {
        return _resolveLinkUrl.normalizeSchemes;
    },
    get normalizeSchemesWithFallback () {
        return _resolveLinkUrl.normalizeSchemesWithFallback;
    },
    get resolveLinkUrl () {
        return _resolveLinkUrl.resolveLinkUrl;
    },
    get unwrapLinks () {
        return _linkElement.unwrapLinks;
    },
    get wrapCellContent () {
        return _linkElement.wrapCellContent;
    }
});
const _resolveLinkUrl = require("./resolveLinkUrl");
const _findLinkTokens = require("./findLinkTokens");
const _linkElement = require("./linkElement");
