import type { HotInstance } from '../../core/types';
import type { CellChange, ColumnDataGetterSetterFunction } from '../../settings';
import type { JournalOp } from '../../dataMap/dataJournal';
import type { StepRecord } from './entry';
import type { RestoreDirection } from './restore';
/**
 * One cell a restore wrote, addressed in the grid the restore leaves behind.
 */
export interface RestoredCell {
    physicalRow: number;
    prop: string | number | ColumnDataGetterSetterFunction;
    oldValue: unknown;
    newValue: unknown;
}
/**
 * Maps an index to the grid a restore leaves behind. A journal entry addresses rows and columns as
 * they were when it was recorded, and the row and column changes recorded around it move them: an undo
 * leaves the grid as it was before the step, a redo as it was after it.
 *
 * @param {JournalOp[]} journal The step journal.
 * @param {number} opIndex The position of the entry in the journal.
 * @param {number} index The index, as the entry recorded it.
 * @param {string} axis `row` or `column`.
 * @param {RestoreDirection} direction The replay direction.
 * @returns {number|null} The index, or `null` when the row or column does not exist in that grid.
 */
export declare function toFinalIndex(journal: JournalOp[], opIndex: number, index: number, axis: 'row' | 'column', direction: RestoreDirection): number | null;
/**
 * Returns the cells a restore wrote, in the order it wrote them, addressed in the grid it left
 * behind: the recorded cell changes, and for an undo, the content of the rows and columns a removal
 * took away.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {StepRecord} record The restored step.
 * @param {RestoreDirection} direction The replay direction.
 * @returns {RestoredCell[]}
 */
export declare function collectRestoredCells(hot: HotInstance, record: StepRecord, direction: RestoreDirection): RestoredCell[];
/**
 * Returns restored cells in the `afterChange` format – `[visualRow, prop, oldValue, newValue]`. A cell
 * with no visual row (trimmed) is left out, as it is for any write that bypasses the visual grid.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {RestoredCell[]} cells The restored cells.
 * @returns {Array}
 */
export declare function toCellChanges(hot: HotInstance, cells: RestoredCell[]): CellChange[];
/**
 * Returns the visual coordinates of the restored cells that are visible, each cell once.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {RestoredCell[]} cells The restored cells.
 * @returns {Array<Array<number>>}
 */
export declare function toVisibleCells(hot: HotInstance, cells: RestoredCell[]): Array<[number, number]>;
