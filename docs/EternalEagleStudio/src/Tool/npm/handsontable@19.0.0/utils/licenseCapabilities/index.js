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
    get forgetMissingCapabilities () {
        return forgetMissingCapabilities;
    },
    get hasLicenseCapability () {
        return hasLicenseCapability;
    },
    get hasMissingCapabilities () {
        return hasMissingCapabilities;
    },
    get isPluginLicense () {
        return isPluginLicense;
    },
    get pruneMissingCapabilities () {
        return pruneMissingCapabilities;
    },
    get reportMissingCapability () {
        return reportMissingCapability;
    },
    get resolveLicenseCapabilities () {
        return resolveLicenseCapabilities;
    },
    get takeChangedMissingCapabilities () {
        return takeChangedMissingCapabilities;
    }
});
const _mixed = require("../../helpers/mixed");
const _registry = require("../../plugins/registry");
const _rootInstance = require("../rootInstance");
const ALL = 'all';
/**
 * The resolved capabilities per key string, with the number of registered plugins they were resolved
 * against: the tiers of each plugin come from the registered plugin classes, so a plugin registered
 * later makes the entry stale.
 */ const resolvedByKey = new Map();
const missingByInstance = new WeakMap();
function isPluginLicense(value) {
    const license = value;
    return typeof license?.capability === 'string' && typeof license.name === 'string' && (license.gate === 'enable' || license.gate === 'call') && Array.isArray(license.tiers);
}
/**
 * Returns the tokens of the registered plugins whose `LICENSE.tiers` list one of the tiers a key names.
 *
 * @param {string[]} tiers The tiers the key names.
 * @returns {Set<string>}
 */ function resolveTiers(tiers) {
    const granted = new Set();
    (0, _registry.getPluginsNames)().forEach((pluginName)=>{
        const license = (0, _registry.getPlugin)(pluginName)?.LICENSE;
        if (isPluginLicense(license) && license.tiers.some((tier)=>tiers.includes(tier))) {
            granted.add(license.capability);
        }
    });
    return granted;
}
/**
 * Resolves what a license key unlocks. A key that names a tier (`tier:<name>`) unlocks the plugins whose
 * `LICENSE.tiers` list one of its tiers, whatever else it lists and whatever its flags. Every other key
 * (see `_getLicenseState`) unlocks everything.
 *
 * @param {string} key The license key.
 * @returns {LicenseCapabilities}
 */ function resolveKey(key) {
    const { tiers } = (0, _mixed._getLicenseState)(key);
    // A state without a `tiers` field names no tier, so it unlocks everything, as `null` does.
    return tiers === null || tiers === undefined ? ALL : resolveTiers(tiers);
}
function resolveLicenseCapabilities(hot) {
    const key = hot.getSettings().licenseKey;
    // Only a string can be an entitlement key; everything else is a missing or a legacy key.
    if (typeof key !== 'string') {
        return ALL;
    }
    const pluginCount = (0, _registry.countRegisteredPlugins)();
    const cached = resolvedByKey.get(key);
    if (cached && cached.pluginCount === pluginCount) {
        return cached.capabilities;
    }
    const capabilities = resolveKey(key);
    resolvedByKey.set(key, {
        pluginCount,
        capabilities
    });
    return capabilities;
}
function hasLicenseCapability(hot, token) {
    if (!(0, _rootInstance.isRootInstance)(hot)) {
        return true;
    }
    const capabilities = resolveLicenseCapabilities(hot);
    return capabilities === 'all' || capabilities.has(token);
}
function reportMissingCapability(hot, license, isStillMissing = null) {
    const key = hot.getSettings().licenseKey;
    const keyString = typeof key === 'string' ? key : '';
    let record = missingByInstance.get(hot);
    if (!record || record.key !== keyString) {
        record = {
            key: keyString,
            features: new Map(),
            written: new Set()
        };
        missingByInstance.set(hot, record);
    }
    if (record.features.has(license.capability)) {
        return false;
    }
    record.features.set(license.capability, {
        name: license.name,
        isStillMissing
    });
    return true;
}
function pruneMissingCapabilities(hot) {
    const record = missingByInstance.get(hot);
    record?.features.forEach(({ isStillMissing }, capability)=>{
        if (isStillMissing !== null && !isStillMissing()) {
            record.features.delete(capability);
        }
    });
}
function hasMissingCapabilities(hot) {
    const record = missingByInstance.get(hot);
    const key = hot.getSettings().licenseKey;
    return record !== undefined && record.key === (typeof key === 'string' ? key : '') && record.features.size > 0;
}
function forgetMissingCapabilities(hot) {
    missingByInstance.delete(hot);
}
function takeChangedMissingCapabilities(hot) {
    const record = missingByInstance.get(hot);
    if (!record) {
        return null;
    }
    const capabilities = [
        ...record.features.keys()
    ];
    const added = capabilities.some((capability)=>!record.written.has(capability));
    if (!added && capabilities.length === record.written.size) {
        return null;
    }
    record.written = new Set(capabilities);
    const features = [
        ...record.features.entries()
    ].map(([capability, { name }])=>({
            capability,
            name
        })).sort((a, b)=>a.name < b.name ? -1 : 1);
    return {
        key: record.key,
        features,
        added
    };
}
