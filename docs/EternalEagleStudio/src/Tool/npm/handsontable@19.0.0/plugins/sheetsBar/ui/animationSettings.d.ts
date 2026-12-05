import type { TabStripMotion } from './tabStrip';
/**
 * The object form of the sheets bar's `animation` setting: one flag per motion of the tab strip.
 * A key left out keeps its motion on.
 */
export interface SheetsBarAnimationSettings {
    /**
     * The active tab marker's slide on a sheet switch.
     */
    switch?: boolean;
    /**
     * A new tab's entrance slide (a sheet added or duplicated).
     */
    add?: boolean;
    /**
     * A removed tab's exit and the slide of the tabs that close the gap it leaves.
     */
    remove?: boolean;
    /**
     * The slide of the tabs to their new places after a sheet moved from the tab menu or the API.
     */
    move?: boolean;
}
/**
 * One motion of the tab strip the `animation` setting can turn off.
 */
export type SheetsBarMotion = keyof SheetsBarAnimationSettings;
/**
 * The `animation` setting resolved to one flag per motion.
 */
export type ResolvedSheetsBarAnimation = Record<SheetsBarMotion, boolean>;
/**
 * Tells whether a value is a valid `animation` setting: a boolean, or a plain object whose own
 * keys name motions and hold booleans.
 */
export declare function isValidAnimationSetting(value: unknown): boolean;
/**
 * Resolves an `animation` setting to one flag per motion. `false` turns every motion off, an
 * object turns off the motions it sets to `false`, and anything else keeps every motion on.
 */
export declare function resolveAnimationSetting(value: unknown): ResolvedSheetsBarAnimation;
/**
 * Keeps only the parts of a motion handed over between two tab strips whose key is still on: the
 * marker slide (`switch`), the tab entrances (`add`), the leaving copies (`remove`), and the tab
 * slide (the motion that started it, `remove` or `move`; a slide of unknown origin is kept). A
 * part that is dropped is never resumed, so the rebuilt strip shows its end state at once.
 */
export declare function keepAnimatedMotion(motion: TabStripMotion, animation: ResolvedSheetsBarAnimation, slideMotion: SheetsBarMotion | null): TabStripMotion;
