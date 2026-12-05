import type { LicenseStateDescriptor } from '../helpers/mixed';
import type { XlsxEntitlement } from '../utils/xlsxEngine/xlsxEntitlement';
import type { HotInstance } from './types';
/**
 * Returns the license state of an instance, read from its CURRENT `licenseKey` setting, so a key passed
 * through `updateSettings({ licenseKey })` applies to the next call. The descriptor is kept while the
 * key stays the same. The branding UI and the console message read it once, at initialization.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {LicenseStateDescriptor}
 */
export declare function getLicenseState(hot: HotInstance): LicenseStateDescriptor;
/**
 * Returns what the license of an instance unlocks of the XLSX engine, read from its CURRENT
 * `licenseKey` setting and cached by key string. A key that is not a string (missing, or a legacy
 * value of another type) unlocks everything, as it does for the plugin tokens.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {XlsxEntitlement}
 */
export declare function getXlsxEntitlement(hot: HotInstance): XlsxEntitlement;
