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
    get UNRESTRICTED_XLSX_ENTITLEMENT () {
        return UNRESTRICTED_XLSX_ENTITLEMENT;
    },
    get formatMissingCapabilitiesWarning () {
        return formatMissingCapabilitiesWarning;
    },
    get resolveXlsxEntitlement () {
        return resolveXlsxEntitlement;
    },
    get scopeXlsxEntitlement () {
        return scopeXlsxEntitlement;
    }
});
const _licenseCapabilities = require("./licenseCapabilities");
const UNRESTRICTED_XLSX_ENTITLEMENT = Object.freeze({
    import: true,
    export: true,
    formulas: true,
    layout: true,
    numberFormats: true,
    comments: true,
    importReport: true,
    styles: true,
    conditionalFormatting: true,
    dataValidation: true,
    protection: true,
    missing: Object.freeze([])
});
function resolveXlsxEntitlement(tiers, tiersById = _licenseCapabilities.XLSX_TIERS_BY_ID) {
    if (tiers === null || tiers === undefined) {
        return UNRESTRICTED_XLSX_ENTITLEMENT;
    }
    const flags = {};
    const missing = [];
    _licenseCapabilities.XLSX_CAPABILITY_IDS.forEach((id)=>{
        const granted = (tiersById[id] ?? []).some((tier)=>tiers.includes(tier));
        flags[_licenseCapabilities.XLSX_FLAG_BY_ID[id]] = granted;
        if (!granted) {
            missing.push(id);
        }
    });
    return Object.freeze({
        ...flags,
        importReport: true,
        missing: Object.freeze(missing)
    });
}
function scopeXlsxEntitlement(entitlement, capabilityIds) {
    const missing = entitlement.missing.filter((id)=>capabilityIds.includes(id));
    if (missing.length === entitlement.missing.length) {
        return entitlement;
    }
    return Object.freeze({
        ...entitlement,
        missing: Object.freeze(missing)
    });
}
function formatMissingCapabilitiesWarning(operation, missing) {
    return `The xlsx ${operation} skipped features your license does not unlock: ${missing.join(', ')}.`;
}
