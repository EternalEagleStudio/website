import type { HotInstance } from '../../core/types';
/**
 * The class of the "Powered by" bar. The license warning bar (`licenseNotification.ts`) is inserted in
 * front of an element with this class, so the branding stays last in the bottom slot.
 */
export declare const POWERED_BY_CLASS = "ht-license-powered-by";
/**
 * Mounts the "Powered by Handsontable DataGrid" bar as the last element of the bottom slot, and
 * registers a focus scope so Tab and Shift+Tab move between the grid and its link.
 *
 * Like the license warning bar, it is a foreign node of the slot, NOT registered with the
 * `LayoutManager`: registering it would let the `layout` setting reorder or remove it, and the bar
 * cannot be turned off through configuration. It carries the shared slot-item class and refreshes the
 * slot-filled state by hand, as the layout module documents foreign nodes do. The scope is never
 * unregistered: the bar lives for the whole instance, and `getFocusScopeManager().destroy()` cleans it
 * up on `hot.destroy()`.
 *
 * @param {HotInstance} hotInstance The root Handsontable instance.
 * @returns {void}
 */
export declare function mountPoweredByBar(hotInstance: HotInstance): void;
