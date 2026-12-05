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
    get resolveAutoLinkSettings () {
        return resolveAutoLinkSettings;
    },
    get resolveAutoLinkSettingsCached () {
        return resolveAutoLinkSettingsCached;
    }
});
const _cellLinks = require("../../utils/cellLinks");
function resolveAutoLinkSettings(base, override) {
    return {
        target: override.target === '_self' || override.target === '_blank' ? override.target : base.target,
        schemes: (0, _cellLinks.normalizeSchemesWithFallback)(override.schemes, base.schemes),
        inline: typeof override.inline === 'boolean' ? override.inline : base.inline,
        strict: typeof override.strict === 'boolean' ? override.strict : base.strict,
        classNames: typeof override.className === 'string' ? override.className.split(/\s+/).filter((name)=>name !== '') : base.classNames
    };
}
function resolveAutoLinkSettingsCached(cache, base, override) {
    let resolved = cache.get(override);
    if (resolved === undefined) {
        resolved = resolveAutoLinkSettings(base, override);
        cache.set(override, resolved);
    }
    return resolved;
}
