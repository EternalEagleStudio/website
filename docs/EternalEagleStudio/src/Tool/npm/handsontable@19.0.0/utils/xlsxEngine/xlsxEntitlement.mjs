import { XLSX_CAPABILITY_IDS, XLSX_FLAG_BY_ID, XLSX_TIERS_BY_ID } from './licenseCapabilities.mjs';
/**
 * The entitlement of a license that does not gate the XLSX engine: every flag is on and nothing is
 * missing.
 */ export const UNRESTRICTED_XLSX_ENTITLEMENT = Object.freeze({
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
/**
 * Resolves what the license unlocks of the XLSX engine from the tiers the key names, as
 * `_getLicenseState` (`helpers/mixed.ts`) reads them. A key that names no tier (`tiers` is `null`) - a
 * legacy, missing or invalid key, a key that does not grant Handsontable, and every key issued before
 * tiers existed - resolves to the unrestricted entitlement. A key that names tiers unlocks a feature
 * only when the feature's tier list contains one of them; any feature id or flag beside the tiers is
 * ignored.
 *
 * @param {string[]|null} [tiers] The tiers the key names, or `null` (or `undefined`) when it names none.
 * @param {object} [tiersById] The tiers that unlock each feature.
 * @returns {XlsxEntitlement}
 */ export function resolveXlsxEntitlement(tiers, tiersById = XLSX_TIERS_BY_ID) {
    if (tiers === null || tiers === undefined) {
        return UNRESTRICTED_XLSX_ENTITLEMENT;
    }
    const flags = {};
    const missing = [];
    XLSX_CAPABILITY_IDS.forEach((id)=>{
        const granted = (tiersById[id] ?? []).some((tier)=>tiers.includes(tier));
        flags[XLSX_FLAG_BY_ID[id]] = granted;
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
/**
 * Narrows the missing tokens to the ones a plugin gates, so each plugin warns and reports only
 * about what it does. Returns the entitlement itself when nothing is left out.
 *
 * @param {XlsxEntitlement} entitlement What the license unlocks.
 * @param {string[]} capabilityIds The tokens the plugin gates.
 * @returns {XlsxEntitlement}
 */ export function scopeXlsxEntitlement(entitlement, capabilityIds) {
    const missing = entitlement.missing.filter((id)=>capabilityIds.includes(id));
    if (missing.length === entitlement.missing.length) {
        return entitlement;
    }
    return Object.freeze({
        ...entitlement,
        missing: Object.freeze(missing)
    });
}
/**
 * Builds the console warning that names the features a license does not unlock.
 *
 * @param {'import'|'export'} operation The operation that skipped the features.
 * @param {string[]} missing The ids of the tokens the license does not grant.
 * @returns {string}
 */ export function formatMissingCapabilitiesWarning(operation, missing) {
    return `The xlsx ${operation} skipped features your license does not unlock: ${missing.join(', ')}.`;
}
