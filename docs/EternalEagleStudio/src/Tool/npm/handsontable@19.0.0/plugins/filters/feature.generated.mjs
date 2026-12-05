// Generated from `feature.json` by `npm run generate:feature-manifest`. Do not edit it by hand.
// The modules the Filters plugin needs registered, in the `PLUGIN_DEPS` format (`type:Name`).
export const PLUGIN_DEPS = [
    'plugin:DropdownMenu',
    'plugin:HiddenRows',
    'cell-type:checkbox'
];
// The license token of the Filters plugin, its display name, where it is checked (`gate`), and the
// license tiers that include it (`tiers`).
export const LICENSE = Object.freeze({
    capability: 'feat:filters',
    name: 'Filters',
    gate: 'enable',
    tiers: Object.freeze([
        'professional'
    ])
});
