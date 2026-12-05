import type { HyperFormulaEngine } from './types';
/**
 * One recalculation that ended a suspension of the engine while a hold was open: the change list the
 * engine reported, and the cells the held writes before it set themselves (the Core validates those).
 */
export interface HeldRecalculation {
    readonly dependents: unknown[];
    readonly changed: unknown[];
}
/**
 * A grid that holds an engine: it holds it while its execution is suspended.
 */
export interface EvaluationHolder {
    readonly isDestroyed?: boolean;
    isExecutionSuspended(): boolean;
}
/**
 * Adds a grid whose execution is suspended to the hold of its engine. Nothing reaches the engine yet: it
 * is suspended at the first plugin write (`beginHeldEngineWrite()`). A hold left to end at the host's
 * resume is held again, so its end is left to the release of this grid.
 *
 * @param {object} engine The engine.
 * @param {object} holder The grid.
 */
export declare function joinEvaluationHold(engine: HyperFormulaEngine, holder: EvaluationHolder): void;
/**
 * Removes a grid from the hold of its engine.
 *
 * @param {object} engine The engine.
 * @param {object} holder The grid.
 * @returns {boolean} `true` when the grid was the last holder, so the caller flushes and settles the hold.
 */
export declare function leaveEvaluationHold(engine: HyperFormulaEngine, holder: EvaluationHolder): boolean;
/**
 * Takes out of the hold of an engine the grids whose execution is no longer suspended. Such a grid's
 * release did not run: an `afterResumeExecution` listener that runs before the plugin's (a global one) threw.
 *
 * @param {object} engine The engine.
 * @returns {boolean} `true` when a grid was taken out and none holds the engine anymore, so the caller
 *   flushes and settles the hold.
 */
export declare function leaveResumedHolders(engine: HyperFormulaEngine): boolean;
/**
 * Ends the hold of an engine that no grid holds anymore, once the engine is resumed: at once, or, when the
 * host still holds it suspended, at the host's resume. A hold re-entered from the plugin's own resume is
 * left to the release that made it.
 *
 * @param {object} engine The engine.
 * @param {Function} onSettled Validates the recalculations of the hold.
 */
export declare function settleEvaluationHold(engine: HyperFormulaEngine, onSettled: (recalculations: HeldRecalculation[]) => void): void;
/**
 * @param {object} engine The engine.
 * @param {object} holder The grid.
 * @returns {boolean} `true` when the grid holds the engine.
 */
export declare function isEvaluationHolder(engine: HyperFormulaEngine, holder: EvaluationHolder): boolean;
/**
 * @param {object|null} engine The engine.
 * @returns {boolean} `true` when the engine is suspended by the plugin and holds writes not recalculated yet.
 */
export declare function isEvaluationHeld(engine: HyperFormulaEngine | null | undefined): boolean;
/**
 * Prepares a plugin write to the engine. When grids hold the engine and it is not suspended, the plugin
 * suspends it now, so the write and the ones after it are recalculated together. A write of another kind
 * than the held ones recalculates those first (`flushHeldWritesOfOtherKind()`).
 *
 * @param {object} engine The engine.
 * @param {boolean} [movesCells=false] Whether the write removes cells (a row or column removal).
 * @returns {boolean} `true` when the write runs inside a suspension the plugin owns.
 */
export declare function beginHeldEngineWrite(engine: HyperFormulaEngine, movesCells?: boolean): boolean;
/**
 * Prepares a plugin write that replaces a sheet's content. It never suspends the engine, but it joins a
 * suspension that is open, as a write that moves cells: held cell writes are recalculated first.
 *
 * @param {object|null} engine The engine.
 */
export declare function beginHeldSheetWrite(engine: HyperFormulaEngine | null | undefined): void;
/**
 * The options of `runEngineBatch()`.
 */
interface EngineBatchOptions {
    /**
     * Whether to join a suspension the host owns.
     */
    joinsAnySuspension?: boolean;
    /**
     * Whether the write moves cells (see `beginHeldEngineWrite()`).
     */
    movesCells?: boolean;
}
/**
 * Runs a plugin write that is one `engine.batch()` today. Inside a suspension the plugin owns, or one it
 * starts now (`beginHeldEngineWrite()`), the write joins it and returns no change: the dependents come from
 * the recalculation that ends it. Otherwise it is `engine.batch(fn)`, as before, so a suspension the host
 * owns is ended by it, as before. With `joinsAnySuspension`, a host's suspension is joined too: that site
 * already joined one, because a nested `engine.batch()` ends it.
 *
 * @param {object} engine The engine.
 * @param {Function} fn The writes.
 * @param {object} [options] The options.
 * @param {boolean} [options.joinsAnySuspension=false] Whether to join a suspension the host owns.
 * @param {boolean} [options.movesCells=false] Whether the write moves cells.
 * @returns {Array} The engine's change list, empty when the write joined a suspension.
 */
export declare function runEngineBatch(engine: HyperFormulaEngine, fn: () => void, { joinsAnySuspension, movesCells }?: EngineBatchOptions): unknown[];
/**
 * Resumes an engine the plugin suspended, inside a plugin write scope: every grid the recalculation names
 * paints once, when the scope ends. A suspension the plugin does not own is left alone.
 *
 * @param {object|null} engine The engine.
 */
export declare function flushEvaluationHold(engine: HyperFormulaEngine | null | undefined): void;
/**
 * Flushes the engine for a write that needs its change list right away (an undo or a redo), and takes
 * the recalculations of that flush out of the hold, so the release does not validate them again.
 *
 * @param {object} engine The engine.
 * @returns {object|null} The dependents and the written cells of the flush, or `null` when nothing was held.
 */
export declare function flushEvaluationHoldNow(engine: HyperFormulaEngine): HeldRecalculation | null;
/**
 * Takes every recalculation recorded so far out of the hold of an engine, for a caller that validates them
 * now: a structure change is about to move the cells their addresses name. A hold whose own resume is on
 * the stack keeps them for the release that made it.
 *
 * @param {object|null} engine The engine.
 * @returns {Array} The recalculations, empty when there is none.
 */
export declare function takeHeldRecalculations(engine: HyperFormulaEngine | null | undefined): HeldRecalculation[];
/**
 * Records the cells a held write set. The Core validates them itself, so the recalculation that ends the
 * suspension leaves them out of its dependents.
 *
 * @param {object|null} engine The engine.
 * @param {Array} changedCells The cells the write set (`{ address }`).
 * @returns {boolean} `false` when the write was not held, and the caller validates its dependents now.
 */
export declare function recordHeldWrite(engine: HyperFormulaEngine | null | undefined, changedCells: unknown[]): boolean;
/**
 * Defers an engine read a held write makes (the engine refuses value reads while suspended) to the moment
 * the engine resumes.
 *
 * @param {object|null} engine The engine.
 * @param {Function} read The read.
 * @returns {boolean} `false` when nothing is held, and the caller reads now.
 */
export declare function runAfterEvaluationFlush(engine: HyperFormulaEngine | null | undefined, read: () => void): boolean;
/**
 * Lists the dependents a hold's recalculations owe a validation, each cell once: the cells of every
 * recalculation that ended held cell writes, except the cells those writes set (the Core validates them).
 * A recalculation with no held cell write (a load, a row insert, a host's own batch) validates nothing, as
 * those writes did not before.
 *
 * @param {Array} recalculations The recalculations.
 * @returns {Array} The engine changes to validate.
 */
export declare function collectHeldDependents(recalculations: HeldRecalculation[]): unknown[];
export {};
