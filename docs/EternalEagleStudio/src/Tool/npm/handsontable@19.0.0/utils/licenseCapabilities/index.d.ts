import type { HotInstance } from '../../core/types';
import type { PluginLicense } from './types';
export type { PluginLicense, PluginLicenseGate } from './types';
/**
 * What a license key unlocks: `'all'`, or the set of plugin tokens its tiers grant.
 */
export type LicenseCapabilities = 'all' | ReadonlySet<string>;
/**
 * A feature the license key turned off, as the message names it.
 */
export interface MissingCapability {
    capability: string;
    name: string;
}
/**
 * Tells whether a plugin class's static `LICENSE` has the shape the generator writes. A plugin from outside
 * Handsontable may declare a static of that name for its own purposes, and it is then never checked.
 *
 * @param {*} value The static `LICENSE` of a plugin class.
 * @returns {boolean}
 */
export declare function isPluginLicense(value: unknown): value is PluginLicense;
/**
 * Returns what the license key of a grid unlocks. The key is read from the grid's settings each time,
 * because plugins are enabled before the license notification reads it at init, and a later
 * `updateSettings()` can pass another key.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {LicenseCapabilities}
 */
export declare function resolveLicenseCapabilities(hot: HotInstance): LicenseCapabilities;
/**
 * Tells whether the license key of a grid unlocks a token. A nested grid (a menu, the Filters value
 * list, a grid inside a cell) is never checked: its parent was.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {string} token The token, for example `'feat:filters'`.
 * @returns {boolean}
 */
export declare function hasLicenseCapability(hot: HotInstance, token: string): boolean;
/**
 * Records that the license key of a grid left a feature out. The console message and the bar are
 * written later, once for every feature a pass turned off (`flushMissingCapabilities` in
 * `utils/licenseNotification.ts`).
 *
 * @param {HotInstance} hot The root Handsontable instance.
 * @param {PluginLicense} license The license of the feature.
 * @param {Function} [isStillMissing] For a plugin the key keeps off at enable: answers whether its option
 * still asks for it, so the feature leaves the list once the option is off.
 * @returns {boolean} `true` when the feature was not reported for this key before.
 */
export declare function reportMissingCapability(hot: HotInstance, license: PluginLicense, isStillMissing?: (() => boolean) | null): boolean;
/**
 * Drops the features whose plugin is no longer asked for: a plugin the key keeps off stays in the list
 * only while its option is on. A feature refused on a call stays.
 *
 * @param {HotInstance} hot The root Handsontable instance.
 */
export declare function pruneMissingCapabilities(hot: HotInstance): void;
/**
 * Tells whether a feature was reported missing for the license key the grid holds now. A key passed
 * later through `updateSettings()` starts a new list, so the features an earlier key left out no longer
 * count once the key changed.
 *
 * @param {HotInstance} hot The root Handsontable instance.
 * @returns {boolean}
 */
export declare function hasMissingCapabilities(hot: HotInstance): boolean;
/**
 * Drops what a grid's earlier key left out, once a key that leaves nothing out took its message away, so a
 * later restricting key reports its features again.
 *
 * @param {HotInstance} hot The root Handsontable instance.
 */
export declare function forgetMissingCapabilities(hot: HotInstance): void;
/**
 * Returns the features the license key of a grid left out, sorted by name, when the list changed since
 * the last call, and whether a feature was added to it (a list that only got shorter names nothing new).
 * Returns `null` when the list is the one the last call returned.
 *
 * @param {HotInstance} hot The root Handsontable instance.
 * @returns {{key: string, features: MissingCapability[], added: boolean} | null}
 */
export declare function takeChangedMissingCapabilities(hot: HotInstance): {
    key: string;
    features: MissingCapability[];
    added: boolean;
} | null;
