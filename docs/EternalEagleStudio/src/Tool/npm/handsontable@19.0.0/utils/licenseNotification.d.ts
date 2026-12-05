import type { PluginLicense } from './licenseCapabilities';
import type { HotInstance } from '../core/types';
export declare const LICENSE_INFO_CLASS = "hot-display-license-info";
/**
 * The class of the bar block that names the features the license key left out. It sits inside the one
 * license bar of the grid, next to any lifecycle message.
 */
export declare const MISSING_FEATURES_CLASS = "hot-display-license-info_missing-features";
/**
 * Mounts a license bar as the last element of the bottom slot and registers a focus scope so
 * keyboard navigation (Tab/Shift+Tab) includes its links. Two callers: the built-in notification below
 * (an expired key, a past maintenance date, and a soft-stopped trial), and the missing-features message
 * when no lifecycle message holds the bar (`showMissingFeaturesInBar`).
 *
 * The bar is intentionally a foreign node, NOT registered with the LayoutManager: registering it would
 * expose it to the user's `layout` setting (reorder/remove) and to `DomSlot.clear()`, but a license
 * notice must always sit last and must not be user-removable. It carries the slot-item class and
 * refreshes the slot-filled state by hand, exactly as the layout module documents foreign nodes do.
 *
 * At most one license bar exists per grid - a key is in exactly one lifecycle state, and the
 * missing-features message joins a bar that already exists instead of mounting a second one - so the
 * single `licenseNotification` scope is never contended.
 *
 * @param {HotInstance} hotInstance The root Handsontable instance.
 * @param {HTMLElement} barElement The license bar element to mount into the bottom slot.
 * @returns {void}
 */
export declare function mountBottomLicenseBar(hotInstance: HotInstance, barElement: HTMLElement): void;
/**
 * Initializes the built-in license notification: injects the product info message as the last
 * element of the bottom slot when the license is invalid, expired, or missing, and registers
 * a focus scope so keyboard navigation (Tab/Shift+Tab) includes the notification links.
 * Only runs for the root Handsontable instance. It is not a layout-slot contributor, so it cannot
 * be reordered, removed, or disabled by the user.
 *
 * @param {HotInstance} hotInstance The root Handsontable instance.
 * @returns {void}
 */
export declare function initLicenseNotification(hotInstance: HotInstance): void;
/**
 * Writes the features the license key of a root grid keeps off, when the list changed since the last call:
 * the text in the license bar, and one console error when a feature was added. The console message prints
 * once per key and set of features on the page. `no-console-warns` and `no-ui-warns` close the two
 * surfaces; the features stay off either way. Does nothing before the grid's `init` hook: the write made
 * there names everything reported until then.
 *
 * @param {HotInstance} hotInstance The root Handsontable instance.
 */
export declare function flushMissingCapabilities(hotInstance: HotInstance): void;
/**
 * Checks the license token of a plugin that is on in every grid (`gate: 'call'`) before one of its public
 * methods does any work. A call the key does not cover writes the message and throws it.
 *
 * @param {HotInstance} hotInstance The Handsontable instance.
 * @param {PluginLicense} [license] The plugin's license (its static `LICENSE`).
 */
export declare function assertLicensedCall(hotInstance: HotInstance, license: PluginLicense | undefined): void;
/**
 * Tells whether a plugin that is on in every grid (`gate: 'call'`) may act for a feature that is asked for
 * while the grid renders, where a throw would break the render (the CheckboxHeader header checkbox). A
 * feature the key does not cover is reported, and the message is written in a microtask, after the render.
 *
 * @param {HotInstance} hotInstance The Handsontable instance.
 * @param {PluginLicense} [license] The plugin's license (its static `LICENSE`).
 * @returns {boolean} `true` if the key covers the feature.
 */
export declare function isLicensedUse(hotInstance: HotInstance, license: PluginLicense | undefined): boolean;
