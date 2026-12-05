import type { HotInstance } from '../../core/types';
import type { StepRecord } from './entry';
/**
 * Tells whether a physical column shows another field than it did when the steps were recorded, or
 * does not exist anymore.
 */
export type ColumnChangeTest = (physicalColumn: number) => boolean;
/**
 * Tells whether a recorded step addresses a column that changed – so restoring it after a `columns`
 * settings update would put a value, a cell meta key, or a column state on another field's column.
 * A cell write is recorded by prop and addresses no column. A column insert or removal addresses the
 * whole axis, and so does a part of the state that cannot be read per column.
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {StepRecord} record The step.
 * @param {Function} isChanged The column test.
 * @returns {boolean}
 */
export declare function addressesChangedColumn(hot: HotInstance, record: StepRecord, isChanged: ColumnChangeTest): boolean;
