import type { HotInstance } from '../../core/types';
import type { CellChange } from '../../settings';
/**
 * Runs an editor save and marks every change set it made that waits for its validators as an editor save's
 * set. The mark is taken at the save, so it does not depend on which editor instance is active later.
 *
 * @param {HotInstance} hot The grid.
 * @param {Function} save Saves the editor value.
 * @returns {Array[]} The change sets the save made that wait for their validators.
 */
export declare function markEditorSaveChangeSets(hot: HotInstance, save: () => void): CellChange[][];
/**
 * Returns the change sets made by an editor save that still wait for their validators: core has neither
 * written nor dropped them yet.
 *
 * @param {HotInstance} hot The grid.
 * @returns {Array[]}
 */
export declare function getWaitingEditorSaveChangeSets(hot: HotInstance): CellChange[][];
