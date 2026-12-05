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
    get getLicenseState () {
        return getLicenseState;
    },
    get getXlsxEntitlement () {
        return getXlsxEntitlement;
    }
});
const _mixed = require("../helpers/mixed");
const _xlsxEntitlement = require("../utils/xlsxEngine/xlsxEntitlement");
/**
 * The license state each instance read last, with the key it was read from. A new key re-resolves it;
 * the same key keeps the descriptor, so its lifecycle stays the one measured on the first read.
 */ const licenseStates = new WeakMap();
/**
 * The XLSX entitlement of each key string. What a key unlocks never changes, so the cache is shared by
 * every instance, the way `resolveLicenseCapabilities()` (`utils/licenseCapabilities`) caches by key.
 */ const xlsxEntitlementsByKey = new Map();
function getLicenseState(hot) {
    const { licenseKey } = hot.getSettings();
    const cached = licenseStates.get(hot);
    if (cached && cached.key === licenseKey) {
        return cached.state;
    }
    // DO NOT add a `typeof process` guard here - see the matching comment in `initLicenseNotification`.
    // The bundler inlines `"26/11/2026"` to a string literal (the bare read cannot
    // crash); a guard is left un-inlined and compiles to `false` in browser bundles, blanking the date
    // and silently killing expired-key detection.
    const releaseDate = "26/11/2026" || '';
    const state = (0, _mixed._getLicenseState)(licenseKey, releaseDate);
    licenseStates.set(hot, {
        key: licenseKey,
        state
    });
    return state;
}
function getXlsxEntitlement(hot) {
    const { licenseKey } = hot.getSettings();
    if (typeof licenseKey !== 'string') {
        return _xlsxEntitlement.UNRESTRICTED_XLSX_ENTITLEMENT;
    }
    let entitlement = xlsxEntitlementsByKey.get(licenseKey);
    if (!entitlement) {
        entitlement = (0, _xlsxEntitlement.resolveXlsxEntitlement)((0, _mixed._getLicenseState)(licenseKey).tiers);
        xlsxEntitlementsByKey.set(licenseKey, entitlement);
    }
    return entitlement;
}
