/**
 * The XLSX feature ids the license gates read. The features themselves (names, descriptions, plugins,
 * requirements, tiers) are declared in `features.json` next to this file, the feature manifest's
 * source. The id lists, the flag each id drives, and the tiers of each id are generated from it into
 * `licenseCapabilities.generated.ts` (`npm run generate:feature-manifest`); this module re-exports
 * them. It imports nothing but that module, so any other module can depend on it.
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
    get EXPORT_FILE_CAPABILITY_IDS () {
        return _licenseCapabilitiesgenerated.EXPORT_FILE_CAPABILITY_IDS;
    },
    get IMPORT_FILE_CAPABILITY_IDS () {
        return _licenseCapabilitiesgenerated.IMPORT_FILE_CAPABILITY_IDS;
    },
    get XLSX_CAPABILITY_IDS () {
        return _licenseCapabilitiesgenerated.XLSX_CAPABILITY_IDS;
    },
    get XLSX_FLAG_BY_ID () {
        return _licenseCapabilitiesgenerated.XLSX_FLAG_BY_ID;
    },
    get XLSX_TIERS_BY_ID () {
        return _licenseCapabilitiesgenerated.XLSX_TIERS_BY_ID;
    }
});
const _licenseCapabilitiesgenerated = require("./licenseCapabilities.generated");
