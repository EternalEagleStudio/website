/**
 * The prefix of a tier token in a license key: `tier:<name>` names a license tier, and a key that names
 * one unlocks every feature whose tiers list it.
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
    get TIER_PREFIX () {
        return TIER_PREFIX;
    },
    get getKeyTiers () {
        return getKeyTiers;
    }
});
const TIER_PREFIX = 'tier:';
function getKeyTiers(capabilities) {
    const tiers = [];
    capabilities.forEach((token)=>{
        if (token.startsWith(TIER_PREFIX) && token.length > TIER_PREFIX.length) {
            tiers.push(token.slice(TIER_PREFIX.length));
        }
    });
    return tiers.length > 0 ? tiers : null;
}
