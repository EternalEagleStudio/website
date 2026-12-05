import type { HotInstance } from '../../core/types';
import type { IconKey } from '../types';
/**
 * Per-icon options for `createIcon`/`syncIcon`.
 */
export interface IconOptions {
    /**
     * Mirrors the glyph under `[dir="rtl"]` (directional arrows).
     */
    flipInRtl?: boolean;
    /**
     * Extra site-specific classes, e.g. a slot marker for `syncIcon`.
     */
    className?: string;
}
type IconHost = Pick<HotInstance, 'rootDocument' | 'themeManager'>;
/**
 * Makes a nested Handsontable instance draw its icons with another instance's theme mapping.
 * The source's `themeManager` is read on every call, so a later theme switch on the source is
 * followed. The nested instance's own `themeManager` still wins when it has one.
 *
 * @param {object} hot The nested instance.
 * @param {object} source The instance whose theme the nested one follows (usually the root).
 */
export declare function linkIconSource(hot: object, source: Pick<HotInstance, 'themeManager'>): void;
/**
 * `syncIcon()` bound to one Handsontable instance. Injected into a plugin's UI classes, so they
 * keep their icon slots in step with the theme without depending on the theme engine.
 */
export type IconSlotSync = (container: HTMLElement, slotClass: string, name: IconKey | null, options?: IconOptions) => HTMLElement | null;
/**
 * Creates the `<i>` element for an icon slot. Delegates to the instance's `ThemeManager` so
 * class-list and renderer icons apply; falls back to plain glyph classes when the instance
 * has no theme manager (`useTheme(null)`).
 *
 * @param {object} hot The Handsontable instance (needs `rootDocument` and `themeManager`).
 * @param {string} name The icon slot name.
 * @param {object} [options] See `IconOptions`.
 * @returns {HTMLElement}
 */
export declare function createIcon(hot: IconHost, name: IconKey, options?: IconOptions): HTMLElement;
/**
 * Keeps exactly one icon in a slot of a container that is re-rendered by hooks: creates the
 * element when missing, keeps it when the name is unchanged, replaces it when the name
 * changed, removes it when `name` is `null`.
 *
 * @param {object} hot The Handsontable instance.
 * @param {HTMLElement} container The element that owns the slot.
 * @param {string} slotClass A class unique to the slot inside the container.
 * @param {string|null} name The icon to show, or `null` to clear the slot.
 * @param {object} [options] See `IconOptions`.
 * @returns {HTMLElement|null} The icon element, or `null` when the slot is empty.
 */
export declare function syncIcon(hot: IconHost, container: HTMLElement, slotClass: string, name: IconKey | null, options?: IconOptions): HTMLElement | null;
/**
 * Returns a `syncIcon()` variant that remembers which containers it ever put an icon into, so a
 * call that clears a slot (`name` is `null`) on a container it never filled returns at once,
 * without a subtree query. Meant for a header hook that runs for every header on every draw and
 * clears its slot on most of them: the hidden-columns and hidden-rows carets (a default grid has
 * `indicators` off) and the sort arrow on unsorted columns.
 *
 * A container is only ever forgotten with the tracker itself, so an element that lost its icon
 * some other way still takes the query, which is safe.
 *
 * @returns {Function} A function with the `syncIcon()` signature.
 */
export declare function createTrackedIconSync(): typeof syncIcon;
export {};
