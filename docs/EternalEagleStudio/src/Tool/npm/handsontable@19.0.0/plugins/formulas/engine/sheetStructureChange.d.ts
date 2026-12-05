import type { HyperFormulaEngine, HyperFormulaClass } from './types';
/**
 * Checks whether a HyperFormula version recalculates references to a sheet that is added or removed
 * after the formula was written. An unknown or unreadable version answers `false`, and so does a
 * prerelease of the first fixed version.
 *
 * @param {unknown} version The `version` static of the engine class.
 * @returns {boolean}
 */
export declare function recalculatesSheetReferences(version: unknown): boolean;
/**
 * Writes every formula and named expression that calls `SHEET` or `SHEETS` into the engine again, so
 * that it is recalculated against the current list of sheets.
 *
 * The writes run with the evaluation suspended, and the engine's own undo stack is cleared before it
 * resumes, as the rebuild this replaces did, so an `engine.undo()` right after a sheet change does not
 * land on these writes. Inside a batch the host started, the writes join that batch and nothing is
 * cleared. Inside a suspension a grid holds (`formulas.batchEvaluation`), the writes join it and the stack
 * is cleared at once. Only a failing read or write is caught: the `valuesUpdated` emit that the resume makes
 * runs outside it, so an error from a hook listening to it reaches the caller.
 *
 * @param {Function} engineClass The engine class.
 * @param {object} engine The engine instance.
 */
export declare function recalculateSheetListFormulas(engineClass: HyperFormulaClass, engine: HyperFormulaEngine): void;
