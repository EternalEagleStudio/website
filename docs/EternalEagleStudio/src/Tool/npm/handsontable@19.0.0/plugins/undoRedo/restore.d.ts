import type { HotInstance } from '../../core/types';
import type { JournalOp } from '../../dataMap/dataJournal';
import type { GridStateTracker } from './snapshot/gridState';
import type { StepRecord } from './entry';
/**
 * Which way a step is replayed.
 */
export type RestoreDirection = 'undo' | 'redo';
/**
 * Tells whether a journal entry adds or removes rows or columns.
 *
 * @param {JournalOp} op The journal entry.
 * @returns {boolean}
 */
export declare function isStructural(op: JournalOp): boolean;
/**
 * Restores a recorded step, in this order:
 *
 * 1. When the journal adds or removes rows or columns, the row and column order is reset to the
 *    physical order, so a visual index names the physical row or column of the same number while
 *    the journal is replayed. The maps are put back in step 5.
 * 2. For a plugin that reshapes the source array itself (NestedRows), the rows its shape adds or
 *    removes are asked about through `beforeCreateRow` and `beforeRemoveRow` – they do not go
 *    through `alter()`, which would ask. Then the shape is put back from the snapshot.
 * 3. The journal, backwards for an undo, forwards for a redo. With a restored shape, a row entry
 *    moves the cell meta rows only: the shape already holds the rows' data. A cell write is then
 *    mapped to the restored shape's rows.
 * 4. With a restored shape, `afterCreateRow` and `afterRemoveRow` report its rows.
 * 5. The index maps, the plugin states and the settings the step changed, from the snapshot. What the
 *    step left alone keeps its current state, so a change made outside any step since (a trim a
 *    settings update applied) survives the undo. After a step that inserts or removes rows or columns
 *    every map snapshot has another length, so the trims and hides the step left alone are read
 *    before step 1 and put back last, moved through the step's changes (`readKeptFlags()`).
 *
 * Everything runs inside one suspended render and index-cache batch. When a listener vetoes a row or
 * column change, the replay is reverted and the grid is put back as it was.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {GridStateTracker} tracker The grid state tracker.
 * @param {StepRecord} record The step to restore.
 * @param {RestoreDirection} direction The replay direction.
 * @returns {boolean} `false` when the replay was vetoed and nothing changed.
 */
export declare function restoreStep(hot: HotInstance, tracker: GridStateTracker, record: StepRecord, direction: RestoreDirection): boolean;
