/**
 * A URL scheme the grid may link a cell to.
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
    get LINK_SCHEMES () {
        return LINK_SCHEMES;
    },
    get normalizeSchemes () {
        return normalizeSchemes;
    },
    get normalizeSchemesWithFallback () {
        return normalizeSchemesWithFallback;
    },
    get resolveLinkUrl () {
        return resolveLinkUrl;
    }
});
const LINK_SCHEMES = [
    'http',
    'https',
    'mailto',
    'tel'
];
function normalizeSchemes(value) {
    if (!Array.isArray(value)) {
        return [
            ...LINK_SCHEMES
        ];
    }
    return LINK_SCHEMES.filter((scheme)=>value.includes(scheme));
}
function normalizeSchemesWithFallback(value, fallback) {
    if (!Array.isArray(value)) {
        return fallback;
    }
    if (value.length === 0) {
        return [];
    }
    const normalized = normalizeSchemes(value);
    return normalized.length === 0 ? fallback : normalized;
}
function resolveLinkUrl(rawUrl, baseUrl, schemes = LINK_SCHEMES) {
    if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
        return null;
    }
    let url;
    try {
        url = new URL(rawUrl, baseUrl);
    } catch (error) {
        return null;
    }
    const scheme = url.protocol.slice(0, -1);
    if (!LINK_SCHEMES.includes(scheme) || !schemes.includes(scheme)) {
        return null;
    }
    return url.href;
}
