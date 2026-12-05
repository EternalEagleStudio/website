import type { HotInstance } from '../../../core/types';
/**
 * Converts a CSS `<time>` value (`0.15s`, `150ms`) to milliseconds. Empty or unreadable input
 * answers `0`.
 */
export declare function parseCssTime(value: string): number;
/**
 * The time the active tab marker takes to slide to the new tab.
 */
export declare function pillDurationMs(transitionMs: number): number;
/**
 * The time the tabs take to slide from their old places to their new ones after a sheet moves.
 */
export declare function tabSlideDurationMs(transitionMs: number): number;
/**
 * How far a tab's entrance has run, in milliseconds, or `null` once it is over. A clock that
 * reads earlier than the start counts as no time elapsed.
 */
export declare function entranceElapsedMs(startMs: number, nowMs: number, durationMs: number): number | null;
/**
 * Returns the transition the tab strip's motion runs with, in milliseconds, or `0` when the tabs
 * do not animate: the grid is not rendered, the user prefers reduced motion, or the theme
 * declares no transition. The reduced-motion check runs first, so motion that cannot run reads
 * no computed style.
 */
export declare function resolveSwitchTransition(hot: HotInstance): number;
