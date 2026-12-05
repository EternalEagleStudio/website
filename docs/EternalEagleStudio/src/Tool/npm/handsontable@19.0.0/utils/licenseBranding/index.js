"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "initLicenseBranding", {
    enumerable: true,
    get: function() {
        return initLicenseBranding;
    }
});
const _license = require("../../core/license");
const _content = require("./content");
const _badge = require("./badge");
const _lockScreen = require("./lockScreen");
const _poweredByBar = require("./poweredByBar");
/**
 * Mounts the branding surface for one resolved license state:
 *   - a running or soft-stopped trial -> the corner "H." badge with its popover;
 *   - a hard-stopped trial, an unreadable key, or no key at all -> the Core-owned, non-dismissable
 *     lock screen (whichever states `LOCK_CONTENT` holds copy for - that table IS this routing).
 *
 * Every other state renders nothing here. The corner badge is reserved for a trial. The lock is
 * reserved for the three states a user cannot work through: the trial hard stop, and the two
 * install faults - a key that cannot be read and a key that was never set - which the specification
 * (S4.5) gives the same blocking shape as a lapsed trial. A hard-stopped SUBSCRIPTION is
 * deliberately not among them: it is developer-facing only (console error, nothing else), because
 * 18.1 never blocks a paying customer. An expired or valid legacy key, a running subscription and a
 * covered perpetual license render nothing here; their console message and any bottom bar come from
 * `initLicenseNotification`.
 *
 * A key carrying `no-ui-warns` renders no WARNING surface - no badge and no popover - which is what
 * keeps a licensed SaaS application from showing license copy to its own end users. It does NOT
 * suppress the lock screen: the flag covers UI *warnings* (S2.3), while the hard stop is the
 * *enforcement* of a license that has stopped. The lock is therefore routed BEFORE the channel gate
 * below.
 *
 * Scope of the change: only `trial_hard_stop` is affected. A lapsed SUBSCRIPTION (`usage_hard_stop`)
 * has no `LOCK_CONTENT` entry and blocks nothing by product decision, and `release_expired` never
 * blocks either - so what this fixed is external/SaaS TRIALS, which were the only externally-issued
 * keys that could ever have been blocked. `invalid` and `missing` describe keys whose flags could
 * not be read, and both resolve to open channels, so they reached the lock either way.
 *
 * This is a product decision recorded under DEV-2709, NOT a reading the specification states. S4.1
 * heads its behavior column "Behavior (unless `silent`)" over a hard-stop row that says
 * "Trial: block", which read literally puts the block inside the silenced set; S2.3's `trial` row
 * ("Trial messages + hard-stop block") separates the two. The split below is the answer to that
 * ambiguity and the specification still needs amending to match - do not revert this from S4.1 alone.
 *
 * @param {HotInstance} hotInstance The root Handsontable instance.
 * @param {ReturnType<typeof _getLicenseState>} descriptor The resolved license state descriptor.
 * @returns {void}
 */ function mountBrandingSurface(hotInstance, descriptor) {
    const { lifecycle, channels } = descriptor;
    const buildLockContent = _content.LOCK_CONTENT[lifecycle.state];
    if (buildLockContent) {
        (0, _lockScreen.mountLicenseLock)(hotInstance, buildLockContent(lifecycle));
        return;
    }
    if (!channels.ui) {
        return;
    }
    (0, _badge.mountLicenseBadge)(hotInstance, lifecycle);
}
/**
 * Tells whether a license shows the "Powered by Handsontable DataGrid" bar: only a key whose Handsontable
 * entry carries the `attribution-bar` flag. A trial is no exception - whoever issues the trial key decides,
 * per key, whether it carries the flag (DEV-3413).
 *
 * The bar is branding the licensee agreed to, not a license warning, so no channel closes it -
 * `no-ui-warns` included - and no option turns it off. Every other key (a trial, regular or sponsored key
 * without `attribution-bar`, a legacy key, the non-commercial key, a missing or unreadable key) shows none, and
 * neither does a grid on `*.handsontable.com`, which `_getLicenseState` resolves before this.
 *
 * @param {LicenseStateDescriptor} descriptor The resolved license state descriptor.
 * @returns {boolean}
 */ function showsPoweredByBar(descriptor) {
    return descriptor.attributionBar;
}
function initLicenseBranding(hotInstance) {
    const descriptor = (0, _license.getLicenseState)(hotInstance);
    if (showsPoweredByBar(descriptor)) {
        (0, _poweredByBar.mountPoweredByBar)(hotInstance);
    }
    mountBrandingSurface(hotInstance, descriptor);
}
