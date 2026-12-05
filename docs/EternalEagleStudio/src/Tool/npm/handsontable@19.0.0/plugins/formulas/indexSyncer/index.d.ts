import AxisSyncer from './axisSyncer';
import type { IndexMapper } from '../../../translations';
import type { HyperFormulaEngine } from '../engine/types';
type OwnEngineWrite = <T>(engine: HyperFormulaEngine, fn: () => T) => T;
/**
 * @private
 * @class IndexSyncer
 * @description
 *
 * Indexes synchronizer responsible for providing logic for syncing actions done on indexes for HOT to actions performed
 * on HF's.
 *
 */
declare class IndexSyncer {
    #private;
    /**
     * Initializes the index syncer by creating row and column axis syncers and storing the deferred action callback.
     */
    constructor(rowIndexMapper: IndexMapper, columnIndexMapper: IndexMapper, postponeAction: Function, ownEngineWrite: OwnEngineWrite, isOrderSorted?: () => boolean, onOrderSent?: () => void);
    /**
     * Gets index synchronizer for a particular axis.
     *
     * @param {'row'|'column'} indexType Type of indexes.
     * @returns {AxisSyncer}
     */
    getForAxis(indexType: string): AxisSyncer;
    /**
     * Gets HyperFormula's sheet id.
     *
     * @returns {number|null}
     */
    getSheetId(): number | null;
    /**
     * Gets engine instance that will be used for handled instance of Handsontable.
     *
     * @type {HyperFormula|null}
     */
    getEngine(): HyperFormulaEngine | null;
    /**
     * Gets method which will postpone execution of some action (needed when synchronization endpoint isn't setup yet).
     *
     * @returns {Function}
     */
    getPostponeAction(): Function;
    /**
     * Gets the function that runs a write to the engine as the grid's own: the other grids on the engine
     * paint once when it ends, this one is left to the caller.
     *
     * @returns {Function}
     */
    getOwnEngineWrite(): OwnEngineWrite;
    /**
     * Tells whether the grid's row order is a sort's (ColumnSorting or MultiColumnSorting), which reaches the
     * engine as one order, never as moves.
     *
     * @returns {boolean}
     */
    isOrderSorted(): boolean;
    /**
     * Reports that an axis sent one order to the engine (a sort, a cleared sort, `setIndexesSequence()`, an
     * order the move guards or the cost choice sent as one). Such an order keeps each moved formula's relative
     * offsets, so the engine's formula text no longer follows the data.
     */
    onOrderSent(): void;
    /**
     * Reports that an axis took a sequence no engine call followed (a reset of the grid's order). The engine
     * still holds the order it had, so whoever skips writing the data again has to write it.
     */
    onOrderReset(): void;
    /**
     * Holds or releases the order changes of both axes (see `AxisSyncer#setOrderHeld()`). The column axis
     * is released even when sending the row order throws: left held, no column order change would reach
     * the engine until the plugin is turned off and on again.
     *
     * @param {boolean} held Whether the order is held.
     * @param {boolean} [syncOnRelease=true] Whether ending the hold sends the grid's current order.
     */
    setOrderHeld(held: boolean, syncOnRelease?: boolean): void;
    /**
     * Setups a synchronization endpoint.
     *
     * @param {HyperFormula|null} engine The HF's engine instance which will be synced.
     * @param {string|null} sheetId HyperFormula's sheet name.
     * @param {boolean} [syncOrder=true] Whether to send the grid's current order to the engine (see
     * `AxisSyncer#init()`).
     */
    setupSyncEndpoint(engine: HyperFormulaEngine | null, sheetId: number | null, syncOrder?: boolean): void;
}
export default IndexSyncer;
