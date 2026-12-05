import type { HotInstance } from '../../core/types';
import type { OperationTransaction } from '../../core/operationScope';
import type { JournalOp } from '../../dataMap/dataJournal';
import type { GridStateSnapshot } from './snapshot/gridState';
/**
 * The selection a step restores, in the `getSelected()` format.
 */
export type SelectionSnapshot = number[][] | undefined;
/**
 * What UndoRedo keeps for one recorded step, besides the public fields of the step itself.
 */
export interface StepRecord {
    /**
     * The structure epoch the step was recorded in. A step from an older epoch describes a dataset
     * that is gone, so it is never restored.
     */
    epoch: number;
    /**
     * The grid state before the step.
     */
    before: GridStateSnapshot;
    /**
     * The grid state after the step.
     */
    after: GridStateSnapshot;
    /**
     * The data and cell meta changes the step made, in order.
     */
    journal: JournalOp[];
    /**
     * The selection an undo and a redo of the step put back.
     */
    selection: StepSelection;
}
/**
 * A selection an undo or a redo puts back: cell ranges in the `getSelected()` format, or a span of
 * whole rows or columns.
 */
export type StepSelectionTarget = {
    readonly kind: 'cells';
    readonly ranges: number[][];
} | {
    readonly kind: 'rows';
    readonly from: number;
    readonly to: number;
} | {
    readonly kind: 'columns';
    readonly from: number;
    readonly to: number;
};
/**
 * The selections a step puts back. `null` leaves the selection as it is.
 */
export interface StepSelection {
    readonly undo: StepSelectionTarget | null;
    readonly redo: StepSelectionTarget | null;
}
/**
 * The public shape of one undo step: what the undo hooks receive and what the stacks hold.
 */
export interface UndoRedoStep {
    actionType: string;
    source?: string;
    operations?: string[];
    sources?: Array<string | undefined>;
    [key: string]: unknown;
}
/**
 * Builds the public undo step for a settled transaction. Its `actionType` is the name of the
 * transaction's outermost operation – the names the replaced action classes used (`change`,
 * `remove_row`, `col_sort`, ...) for the operations they covered. The fields beyond that are the
 * ones those actions exposed and hooks have been reading, derived from the journal or attached by the
 * operation itself; the snapshots and the journal are deliberately not on it, because hooks receive
 * the step as it is.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {OperationTransaction} transaction The settled transaction.
 * @param {GridStateSnapshot} before The grid state before the step.
 * @param {Array} selectionAtOpen The selection when the step started.
 * @returns {object} The step and the selections its undo and redo put back.
 */
export declare function createStep(hot: HotInstance, transaction: OperationTransaction, before: GridStateSnapshot, selectionAtOpen: SelectionSnapshot): {
    step: UndoRedoStep;
    selection: StepSelection;
};
