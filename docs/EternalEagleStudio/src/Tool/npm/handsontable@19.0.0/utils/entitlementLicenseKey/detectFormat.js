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
    get detectLicenseKeyFormat () {
        return detectLicenseKeyFormat;
    },
    get isEntitlementKey () {
        return isEntitlementKey;
    }
});
/**
 * The classic 25-character key, once its dashes are stripped.
 *
 * @type {RegExp}
 */ const LEGACY_KEY = /^[0-9a-fA-F]{25}$/;
function detectLicenseKeyFormat(licenseKey) {
    if (typeof licenseKey !== 'string') {
        return 'unknown';
    }
    const key = licenseKey.trim();
    // The bracketed block closes an entitlement key. Its presence is what
    // separates the new format from everything else, so it is checked before the
    // shape-based ones.
    const blockStart = key.lastIndexOf('[');
    if (blockStart !== -1 && key.indexOf(']', blockStart) !== -1) {
        return 'entitlement';
    }
    if (LEGACY_KEY.test(key.replace(/-/g, ''))) {
        return 'legacy';
    }
    return 'unknown';
}
function isEntitlementKey(licenseKey) {
    return detectLicenseKeyFormat(licenseKey) === 'entitlement';
}
