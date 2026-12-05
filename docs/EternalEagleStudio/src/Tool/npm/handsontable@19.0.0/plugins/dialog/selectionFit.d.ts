import type { ImportedSelectionState, SelectionState } from '../../selection/types';
/**
 * Returns the part of a stashed selection the grid can still show: the layers that lie within the current row and
 * column counts, with whole-row and whole-column extents fitted to the new size. Nothing past the end of the data
 * survives, so restoring the result never selects cells of data the selection was not made on. Every layer-indexed
 * list is re-indexed to the layers that survive, and the active layer falls back to the last surviving one when
 * its own layer was dropped.
 *
 * @param {SelectionState} state The stashed selection.
 * @param {number} rowCount The number of rows the grid has now.
 * @param {number} columnCount The number of columns the grid has now.
 * @returns {ImportedSelectionState|null} The selection to restore, `null` when no layer survives.
 */
export declare function fitSelectionToGrid(state: SelectionState, rowCount: number, columnCount: number): ImportedSelectionState | null;
