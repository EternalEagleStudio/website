import type { HyperFormulaEngine } from '../engine/types';
interface AxisIndexMapper {
    getVisualFromPhysicalIndex(physicalIndex: number): number | null;
    getIndexesSequence(): number[];
    getNotTrimmedIndexes(): number[];
    getNumberOfIndexes(): number;
    addLocalHook(key: string, callback: Function): unknown;
}
/**
 * What an axis syncer knows about the engine's order: the physical indexes the engine holds, in its
 * own order, the grid's sequence at the moment the engine's sheet was found empty, the held
 * indexes whose line was only added to carry an order (`paddedElements`), and how far the orders the
 * engine was handed moved each line (`orderShifts`, `[physicalIndex, shift]` pairs, see
 * `AxisSyncer#getOrderShift()`).
 */
export interface EngineOrder {
    sequence: number[];
    fillSequence: number[] | null;
    paddedElements: number[];
    orderShifts?: Array<[number, number]>;
    orderBase?: number[] | null;
    orderPoint?: number[] | null;
}
interface ParentIndexSyncer {
    getEngine(): HyperFormulaEngine | null;
    getSheetId(): number | null;
    getPostponeAction(callback?: Function): Function;
    getOwnEngineWrite(): <T>(engine: HyperFormulaEngine, fn: () => T) => T;
    isOrderSorted?(): boolean;
    onOrderSent?(): void;
    onOrderReset?(): void;
}
/**
 * @private
 * @class IndexSyncer
 * @description
 *
 * Indexes synchronizer responsible for providing logic for particular axis. It respects an idea to represent trimmed
 * elements in HF's engine to perform formulas calculations on them. It also provides method for translation from visual
 * row/column indexes to HF's row/column indexes.
 */
declare class AxisSyncer {
    #private;
    /**
     * Initializes the axis syncer for the given axis with the corresponding index mapper and parent index syncer references.
     */
    constructor(axis: string, indexMapper: AxisIndexMapper, indexSyncer: ParentIndexSyncer);
    /**
     * Keeps the grid's order changes from the engine, or sends the grid's current order once the hold
     * ends. While the order is held, the engine keeps the order it holds, and every translation reads
     * that order, so a cell read in between still finds its own value. A caller that changes the grid's
     * order several times on the way to a known end order holds it around the changes: each order the
     * engine is handed moves formula cells (references shift with them, `#REF!` past the first row), so
     * the intermediate orders would leave their mark even when the end order is the one the engine already
     * holds.
     *
     * @param {boolean} held Whether the order is held.
     * @param {boolean} [syncOnRelease=true] Whether ending the hold sends the grid's current order.
     */
    setOrderHeld(held: boolean, syncOnRelease?: boolean): void;
    /**
     * Marks the engine order adopted in the current hold (`adoptEngineOrder()`) as one the hold's release sends the
     * grid's order to as moves. The caller has loaded a sheet the engine kept as the grid left it, without writing
     * it, so every reference in it, in other sheets and in named expressions follows the moves that order was reached
     * by; the grid's order on the return (the move plugins' arrays applied again) is reached from it by moves too. One
     * order between them kept each moved formula's relative offsets: a reference across the moved lines turned into
     * `#REF!` or read another line. An order qualifies when moves alone reached it from the engine's physical order
     * (no order shifts, no order base), or from the last order it took as one order (`#orderPoint`) when the grid's
     * order at the release is that point again (`#isAtOrderPoint()`): the difference is then the moves undone. A sort
     * or a sequence set on the visit before that the grid does not return to, or one set in the hold, still sends one
     * order, as such a reset reaches the engine on a grid that stays on the sheet.
     */
    releaseAdoptedOrderAsMoves(): void;
    /**
     * Tells whether the engine holds its elements in physical order: no order reached it since it was fed
     * its content, or the orders it got cancel out.
     *
     * @returns {boolean}
     */
    isEngineOrderPhysical(): boolean;
    /**
     * Tells whether the engine holds its lines in the grid's current order, as far as the syncer knows: the
     * order is not held, and the lines the engine holds, followed by the ones it gains, are the grid's sequence.
     * A grid whose order changed without reaching the engine (a data load reset it) answers `false`.
     *
     * @returns {boolean}
     */
    holdsGridOrder(): boolean;
    /**
     * Sets removed HF indexes (it should be done right before performing move on HOT).
     *
     * The indexes are translated physically. A removal can include trimmed rows – NestedRows removes every
     * descendant of a removed or detached parent, including one trimmed by another plugin – and the engine holds
     * trimmed rows too. A trimmed row has no visual index, so a visual translation would report it as `-1`.
     *
     * @param {Array<number>} removedIndexes List of removed physical indexes.
     * @returns {Array<number>} List of removed HF indexes.
     */
    setRemovedHfIndexes(removedIndexes: number[]): number[];
    /**
     * Gets removed HF indexes (right before performing removal on HOT).
     *
     * @returns {Array<number>} List of removed HF indexes.
     */
    getRemovedHfIndexes(): number[];
    /**
     * Returns what the syncer knows about the engine's order on this axis, for UndoRedo to put back
     * with `adoptEngineOrder()`.
     *
     * @returns {object}
     */
    getEngineOrder(): EngineOrder;
    /**
     * Returns how far the orders the engine was handed moved a line since its order was last physical. The
     * engine moves formulas keeping their relative offsets on such an order (a sort, an order a hold sends
     * when it ends), so a formula the engine holds reads its relative references this many lines away from
     * where the data has it. A move, an insert, and a removal keep every reference on its cell and add
     * nothing. `0` while the engine's order is physical, where the engine's text is the data's.
     *
     * @param {number} physicalIndex The line's physical index.
     * @returns {number}
     */
    getOrderShift(physicalIndex: number): number;
    /**
     * Takes over an engine order `getEngineOrder()` returned: the caller has just loaded a sheet that already
     * holds its content in that order. The order was recorded earlier, so the grid can have left it since (a
     * reorder made after the recorded step). Unless the order is held, the engine then follows the grid's
     * current order, as it would have had the reorder come after the load.
     *
     * @param {object} order The order to take over.
     */
    adoptEngineOrder(order: EngineOrder): void;
    /**
     * Checks whether HyperFormula's index order still matches Handsontable's physical order.
     *
     * A move or a sort reorders the engine's rows/columns (`syncMoves` calls `engine.moveRows`), while
     * the source data keeps its own physical order. From that point the formulas the engine holds are
     * written in a different reference frame than the ones stored in the source data, and the two must
     * not be copied across.
     *
     * @returns {boolean}
     */
    isHfOrderPhysical(): boolean;
    /**
     * Gets corresponding HyperFormula index for particular visual index. It's respecting the idea that HF's engine
     * is fed also with trimmed indexes (business requirements for formula result calculation also for trimmed elements).
     *
     * @param {number} visualIndex Visual index.
     * @returns {number}
     */
    getHfIndexFromVisualIndex(visualIndex: number): number;
    /**
     * Gets the corresponding HyperFormula index for a physical index. Unlike
     * {@link getHfIndexFromVisualIndex} this one also answers for trimmed elements: the engine is fed
     * trimmed rows too, so a physical index that points at one of them still has an HF index, while it
     * has no visual index to translate through. Returns -1 when the physical index is outside the
     * dataset.
     *
     * @param {number} physicalIndex Physical index.
     * @returns {number}
     */
    getHfIndexFromPhysicalIndex(physicalIndex: number): number;
    /**
     * Gets the corresponding physical index for a HyperFormula index. Unlike
     * {@link getVisualIndexFromHfIndex} this one also answers for trimmed elements: the engine is fed
     * trimmed rows too, so an index read back out of the engine has no visual counterpart whenever it
     * points at one of them. Returns -1 when the HF index is outside the dataset, which happens
     * because the engine extends its own sheet dimensions to calculate values.
     *
     * @param {number} hfIndex HyperFormula index.
     * @returns {number}
     */
    getPhysicalIndexFromHfIndex(hfIndex: number): number;
    /**
     * Gets corresponding visual index for a HyperFormula index. Inverse of {@link getHfIndexFromVisualIndex}.
     * Returns -1 when the HF index points to a trimmed element (not visible to the user).
     *
     * @param {number} hfIndex HyperFormula index.
     * @returns {number}
     */
    getVisualIndexFromHfIndex(hfIndex: number): number;
    /**
     * Synchronizes moves done on HOT to HF engine (based on previously calculated positions).
     *
     * @private
     * @param {Array<{from: number, to: number}>} moves Calculated HF's move positions.
     */
    syncMoves(moves: Array<{
        from: number;
        to: number;
    }>): void;
    /**
     * Stores information about performed HOT moves for purpose of calculating where to move HF elements.
     *
     * @param {Array<number>} movedVisualIndexes Sequence of moved visual indexes for certain axis.
     * @param {number} visualFinalIndex Final visual place where to move HOT indexes.
     * @param {boolean} movePossible Indicates if it's possible to move HOT indexes to the desired position.
     */
    storeMovesInformation(movedVisualIndexes: number[], visualFinalIndex: number, movePossible: boolean): void;
    /**
     * Calculating where to move HF elements and performing already calculated moves. While an engine order
     * taken over in the hold is held, a move is an order change like a sort: nothing is sent, and the release
     * sends the order the grid ends on. Without one, the move reaches the engine as it does outside the hold,
     * so a sheet loaded in the hold calculates as a plain grid loading it does. A move sent then was computed against the engine's held order, not the grid's, and asked the engine
     * for a target position it does not have.
     *
     * @param {boolean} movePossible Indicates if it was possible to move HOT indexes to the desired position.
     * @param {boolean} orderChanged Indicates if order of HOT indexes was changed by move.
     */
    calculateAndSyncMoves(movePossible: boolean, orderChanged: boolean): void;
    /**
     * Removes the rows or columns at the end of the engine's sheet that nothing needs, down to `minSize`.
     * Replacing a sheet's content never shrinks it, so the line an insert added stays behind when an undo
     * restores the sheet without it, and every insert and undo would add one more. The floor is the size the
     * sheet had in the state that is restored, so only what the step added is taken away.
     *
     * @param {number} minSize The size along this axis the sheet keeps at least.
     */
    trimUnusedTail(minSize: number): void;
    /**
     * Gets callback for hook triggered after performing change of indexes order.
     *
     * @returns {Function}
     */
    getIndexesChangeSyncMethod(): (source: string) => void;
    /**
     * Initialize the AxisSyncer.
     *
     * @param {boolean} [syncOrder=true] Whether to send the grid's current order to the engine. `false` when
     * the grid is about to load the sheet's data, which resets its order: whatever order the grid then takes
     * reaches the engine through the sequence and move hooks.
     */
    init(syncOrder?: boolean): void;
}
export default AxisSyncer;
