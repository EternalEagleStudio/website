import type { HotInstance } from '../core/types';
/**
 * Returns the cell a <kbd>Tab</kbd> back into the grid lands on.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {object|undefined} The cell's `row` and `col`, or `undefined` when there is none.
 */
export declare function getTabReentryCoords(hot: HotInstance): Record<string, number> | undefined;
/**
 * Sets the cell a <kbd>Tab</kbd> back into the grid lands on.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {object|undefined} coords The cell's `row` and `col`, or `undefined` to forget it.
 */
export declare function setTabReentryCoords(hot: HotInstance, coords: Record<string, number> | undefined): void;
/**
 * Tells whether the grid's current lack of a selection comes from a <kbd>Tab</kbd> out of the grid.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @returns {boolean} `true` when a <kbd>Tab</kbd> out of the grid removed the selection last.
 */
export declare function wasLeftByTab(hot: HotInstance): boolean;
/**
 * Records what removed the grid's selection, or that a selection exists again.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {boolean} leftByTab `true` when a <kbd>Tab</kbd> out of the grid removed it.
 */
export declare function setLeftByTab(hot: HotInstance, leftByTab: boolean): void;
