import type { HotInstance } from './types';
import type { SettingsUpdate } from '../settings';
/**
 * The two root size options, which are also the inline style properties they write.
 */
export type RootSizeAxis = 'height' | 'width';
/**
 * What `applyRootSize()` reports back to `updateSettings`.
 */
export interface RootSizeResult {
    /**
     * `true` when the element that scrolls the grid may have changed, so the engine must re-resolve
     * its scrollable elements.
     */
    scrollOwnerChanged: boolean;
    /**
     * The axes whose value was unreadable and ignored. `updateSettings` keeps the previous value in the
     * stored settings for them, so `getSettings()` and a later re-apply read a size the grid used.
     */
    ignoredAxes: RootSizeAxis[];
}
/**
 * Applies the `height` and `width` options to the grid's root element, and re-writes its overflow when
 * either one, or `preventOverflow`, is in the payload. This is the only writer of the root's inline
 * `height`, `width`, and `overflow*`.
 *
 * @param {HotInstance} instance The grid instance.
 * @param {Partial<GridSettings>} settings The `updateSettings` payload.
 * @param {boolean} init `true` on the first call, when the initial inline style is captured.
 * @returns {RootSizeResult}
 */
export declare function applyRootSize(instance: HotInstance, settings: SettingsUpdate, init: boolean): RootSizeResult;
/**
 * Re-applies a pixel `height` after an edge slot changed its height, so the reservation follows the
 * slot: a bar that mounts after init, wraps after a locale switch, or grows a scrollbar. Any other
 * height reserves nothing, so it is not re-applied. The pass goes through `applyRootSize()`, so
 * `beforeHeightChange` runs again and the overflow is re-written - a no-op for a sized height.
 *
 * @param {HotInstance} instance The grid instance.
 * @param {*} height The current `height` setting.
 */
export declare function reapplyPixelRootHeight(instance: HotInstance, height: unknown): void;
