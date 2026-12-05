import { BasePlugin, type PluginRestoreContext } from '../base';
import { type LinkScheme, type LinkTarget } from '../../utils/cellLinks';
import IndexSyncer from './indexSyncer';
import type AxisSyncer from './indexSyncer/axisSyncer';
import type { EngineOrder } from './indexSyncer/axisSyncer';
import type { HyperFormulaEngine, FormulasCellAddress, FormulasCellRange } from './engine/types';
/**
 * The object form of the `formulas.hyperlinks` setting.
 */
export interface FormulasHyperlinkSettings {
    target?: LinkTarget;
    schemes?: LinkScheme[];
}
/**
 * The order an engine holds one of its sheets in, as `exportEngineOrder()` reports it while the sheet
 * is bound, for `runWithEngineOrderHeld()` to take over when the sheet is bound again. `content` is the
 * engine sheet's content in that order, for a sheet the next binding does not find in the engine (an
 * engine built from the `HyperFormula` class is destroyed when the plugin is disabled).
 */
export interface FormulasEngineSheetOrder {
    readonly engine: HyperFormulaEngine;
    readonly sheetId: number;
    readonly rowOrder: EngineOrder;
    readonly columnOrder: EngineOrder;
    readonly content?: unknown[][];
}
export declare const PLUGIN_KEY = "formulas";
export declare const SETTING_KEYS: string[];
export declare const PLUGIN_PRIORITY = 260;
/**
 * This plugin allows you to perform Excel-like calculations in your business applications. It does it by an
 * integration with our other product, [HyperFormula](https://github.com/handsontable/hyperformula/), which is a
 * powerful calculation engine with an extensive number of features.
 *
 * To test out HyperFormula, see [this guide](@/guides/formulas/formula-calculation/formula-calculation.md#available-functions).
 *
 * With the `batchEvaluation` setting of the [`formulas`](@/api/options.md#formulas) option set to `true`, the
 * writes the grid makes while its execution is suspended are recalculated by HyperFormula once, when the
 * execution resumes, instead of once per write. {@link Core#batch} is the way to get that saving, because it
 * suspends rendering too.
 *
 * A read of a formula cell through the grid recalculates first, so reads stay fresh, and so does every
 * render. For that reason {@link Core#batchExecution}, or a {@link Core#suspendExecution} and
 * {@link Core#resumeExecution} pair, saves nothing when each write renders.
 *
 * After a write and until the next grid read or the resume, a direct HyperFormula read
 * (`engine.getCellValue()`) throws "Computations are suspended". That includes a grid that shares the engine
 * and did not opt in.
 *
 * @plugin Formulas
 * @class Formulas
 */
export declare class Formulas extends BasePlugin {
    #private;
    /**
     * Returns the plugin key used to identify this plugin in Handsontable settings.
     */
    static get PLUGIN_KEY(): string;
    /**
     * Returns the priority order used to determine the order in which plugins are initialized.
     */
    static get PLUGIN_PRIORITY(): number;
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Returns the list of settings keys observed by the plugin for configuration changes.
     */
    static get SETTING_KEYS(): string[];
    /**
     * Static register used to set up one global HyperFormula instance.
     * TODO: currently used in tests, might be removed later.
     *
     * @private
     * @type {object}
     */
    staticRegister: {
        register: (name: string, item: unknown) => void;
        getItem: (name: string) => unknown;
        hasItem: (name: string) => boolean;
        getNames: () => string[];
        getValues: () => unknown[];
        clear: () => void;
    };
    /**
     * The engine instance that will be used for this instance of Handsontable.
     *
     * @type {HyperFormula|null}
     */
    engine: HyperFormulaEngine | null;
    /**
     * HyperFormula's sheet id.
     *
     * @type {number|null}
     */
    sheetId: number | null;
    /**
     * HyperFormula's sheet name.
     *
     * @type {string|null}
     */
    sheetName: string | null;
    /**
     * Index synchronizer responsible for manipulating with some general options related to indexes synchronization.
     *
     * @type {IndexSyncer|null}
     */
    indexSyncer: IndexSyncer | null;
    /**
     * Index synchronizer responsible for syncing the order of HOT and HF's data for the axis of the rows.
     *
     * @type {AxisSyncer|null}
     */
    rowAxisSyncer: AxisSyncer | null;
    /**
     * Index synchronizer responsible for syncing the order of HOT and HF's data for the axis of the columns.
     *
     * @type {AxisSyncer|null}
     */
    columnAxisSyncer: AxisSyncer | null;
    /**
     * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
     * hook and if it returns `true` then the {@link Formulas#enablePlugin} method is called.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Deprecated. The `Alt`+`Enter` shortcut that opens a cell's link is a core grid shortcut now,
     * registered for every grid, so the plugin has nothing to register. This method is a no-op.
     *
     * @deprecated Since 19.0.0. The `Alt`+`Enter` shortcut that opens a cell's link is a core grid
     * shortcut now, registered for every grid, so the plugin has nothing to register. The method does
     * nothing and will be removed in 20.0.0.
     */
    registerShortcuts(): void;
    /**
     * Deprecated. The `Alt`+`Enter` shortcut that opens a cell's link is a core grid shortcut now,
     * registered for every grid, so the plugin has nothing to unregister. This method is a no-op.
     *
     * @deprecated Since 19.0.0. The `Alt`+`Enter` shortcut that opens a cell's link is a core grid
     * shortcut now, registered for every grid, so the plugin has nothing to unregister. The method does
     * nothing and will be removed in 20.0.0.
     */
    unregisterShortcuts(): void;
    /**
     * Triggered on `updateSettings`.
     *
     * @private
     * @param {object} newSettings New set of settings passed to the `updateSettings` method.
     */
    updatePlugin(newSettings: Record<string, unknown>): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
    /**
     * Add a sheet to the shared HyperFormula instance.
     *
     * @param {string|null} [sheetName] The new sheet name. If not provided (or a null is passed), will be
     * auto-generated by HyperFormula.
     * @param {Array} [sheetData] Data passed to the shared HyperFormula instance. Has to be declared as an array of
     * arrays - array of objects is not supported in this scenario.
     * @returns {boolean|string} `false` if the data format is unusable or it is impossible to add a new sheet to the
     * engine, the created sheet name otherwise. When a grid that repaints because of the new sheet throws, the
     * sheet is already added and the error is rethrown once every grid has repainted.
     */
    addSheet(sheetName?: string | null, sheetData?: unknown[][]): string | boolean;
    /**
     * Switch the sheet used as data in the Handsontable instance (it loads the data from the shared HyperFormula
     * instance).
     *
     * The engine's serialized content keeps the escape apostrophe that dates and preserved text values
     * were written with, so it is unescaped before the load – otherwise the apostrophe becomes part of
     * the grid's data.
     *
     * The unescaping has to run BEFORE `loadData`, because afterwards the apostrophe is already part
     * of the grid's data, past every reader that could tell it apart from a user's own leading
     * apostrophe.
     *
     * The two cases are unescaped differently. A RELOAD of the sheet this grid is already synced to
     * (what `#onAfterCellMetaReset` performs on the empty-data branch) is confirmed against the
     * grid's own source data – see `#unescapeAgainstSourceData` – so it survives the escaping
     * configuration being turned off between the write and the reload.
     *
     * A switch to a genuinely DIFFERENT sheet has no such reference: the grid's data belongs to the
     * sheet being left. It is confirmed against the cell meta instead, with an accepted limitation –
     * that sheet's layout has no relation to this grid's index maps, so a physically-keyed meta layer
     * (the `cell` array, or a column-level one under a non-identity column map) can be matched
     * against the wrong cell. Only the global settings layer is layout-independent and always matches.
     *
     * @param {string} sheetName Sheet name used in the shared HyperFormula instance.
     */
    switchSheet(sheetName: string): void;
    /**
     * Returns the order the engine holds the bound sheet in, when it is not the physical order on either
     * axis (a sort or a move reached the engine), or `null`. A caller that loads the sheet's data again
     * later and puts the same row and column order back on the grid passes it to
     * {@link Formulas#runWithEngineOrderHeld}, which then takes the engine sheet over instead of writing
     * the data into it. With `withContent`, the order also carries the engine sheet's content, which a
     * later binding to another engine sheet writes before it takes the order over.
     *
     * @private
     * @param {boolean} [withContent] Whether to include the engine sheet's content.
     * @returns {object|null}
     */
    exportEngineOrder(withContent?: boolean): FormulasEngineSheetOrder | null;
    /**
     * Runs an operation that replaces the grid's data and puts a row and column order back on it: the
     * SheetsBar plugin, on a sheet switch. While it runs, the grid's order changes do not reach the engine,
     * so the sheet the grid leaves keeps the order the user left it in, and the order changes on the way to
     * the arriving sheet's order (a sort cleared and applied again) leave no mark in the engine. When it
     * ends, the grid's order is sent once.
     *
     * The engine moves formula cells on every order it is handed, so the sheet's formula text in the
     * engine depends on how the order was reached, and loading the sheet's data and sorting it again gives
     * other formulas than the ones the user saw. With `adopt` given (what {@link Formulas#exportEngineOrder}
     * reported when the sheet was left), a load that binds that sheet takes the engine sheet over instead:
     * it writes nothing, and the order the engine holds becomes the stored one, which the grid's order
     * ends on. Only the first such load takes it over: a later load in the same operation brings other data.
     * When `adopt` carries the engine sheet's content, the first load takes it over whatever engine sheet it
     * binds: it writes that content instead of the loaded data, so a sheet whose engine was destroyed or
     * whose engine sheet was replaced comes back with the formulas the user left.
     *
     * A move made in the operation is held like a sort. Rows or columns inserted or removed in it are not
     * supported: the engine changes positionally through the held order, which the stored order then no
     * longer describes.
     *
     * @private
     * @param {Function} run The operation.
     * @param {object|null} [adopt] The engine order of the sheet a load in the operation takes over.
     */
    runWithEngineOrderHeld(run: () => void, adopt?: FormulasEngineSheetOrder | null): void;
    /**
     * Get the cell type under specified visual coordinates.
     *
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @param {number} [sheet] The target sheet id, defaults to the current sheet.
     * @returns {string} Possible values: 'FORMULA' | 'VALUE' | 'ARRAYFORMULA' | 'EMPTY'.
     */
    getCellType(row: number, column: number, sheet?: number | null): unknown;
    /**
     * Returns `true` if under specified visual coordinates is formula.
     *
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @param {number} [sheet] The target sheet id, defaults to the current sheet.
     * @returns {boolean}
     */
    isFormulaCellType(row: number, column: number, sheet?: number | null): boolean;
    /**
     * Makes every formula cell display its formula text (for example `=SUM(A1:A2)`) instead of its
     * calculated value, until {@link Formulas#hideFormulas} is called. Copying a formula cell in this
     * mode copies its formula text, matching what is on screen. Toggled by default with
     * `Ctrl`+`` ` ``. Does nothing while the plugin is disabled.
     */
    showFormulas(): void;
    /**
     * Reverts {@link Formulas#showFormulas}: formula cells display their calculated value again. Does
     * nothing while the plugin is disabled.
     */
    hideFormulas(): void;
    /**
     * Returns `true` when formula cells are currently displaying their formula text instead of their
     * calculated value (see {@link Formulas#showFormulas}).
     *
     * @returns {boolean}
     */
    isShowingFormulas(): boolean;
    /**
     * Returns the cells and cell ranges that depend on the provided cell or range (its out-neighbors in
     * HyperFormula's dependency graph). These are the cells whose formulas reference the given address.
     *
     * The `address` argument and the returned coordinates are in HyperFormula's index space, the same space
     * as `hot.getPlugin('formulas').engine`. HyperFormula indexes match Handsontable visual indexes only
     * when no rows or columns are trimmed, hidden, moved, or sorted. Named-expression references are returned
     * with a `sheet` id of `-1`. The result may include ranges that contain the given address, not only
     * single cells.
     *
     * @param {object} address The cell address `{ sheet, row, col }` or range `{ start, end }`, in HyperFormula's index space.
     * @returns {Array} An array of cell addresses and/or ranges in HyperFormula's index space.
     * @throws {Error} When `address` is neither an address nor a range, names a sheet id that does not exist, or is a range whose `start` and `end` are on different sheets.
     */
    getCellDependents(address: FormulasCellAddress | FormulasCellRange): (FormulasCellAddress | FormulasCellRange)[];
    /**
     * Returns the cells and cell ranges that the provided cell or range depends on (its in-neighbors in
     * HyperFormula's dependency graph). These are the cells and ranges the given cell's formula reads.
     *
     * The `address` argument and the returned coordinates are in HyperFormula's index space, the same space
     * as `hot.getPlugin('formulas').engine`. HyperFormula indexes match Handsontable visual indexes only
     * when no rows or columns are trimmed, hidden, moved, or sorted. Named-expression references are returned
     * with a `sheet` id of `-1`. The result may include ranges contained in the given cell or range, not
     * only single cells.
     *
     * @param {object} address The cell address `{ sheet, row, col }` or range `{ start, end }`, in HyperFormula's index space.
     * @returns {Array} An array of cell addresses and/or ranges in HyperFormula's index space.
     * @throws {Error} When `address` is neither an address nor a range, names a sheet id that does not exist, or is a range whose `start` and `end` are on different sheets.
     */
    getCellPrecedents(address: FormulasCellAddress | FormulasCellRange): (FormulasCellAddress | FormulasCellRange)[];
    /**
     * Runs `fn` as a plugin write to `engine`: every grid on the engine whose sheet the engine's events
     * name is painted once, when the outermost write ends.
     *
     * The engine is an argument because a caller can write it before this instance is bound to it.
     *
     * @private
     * @param {object} engine The engine `fn` writes.
     * @param {Function} fn The mutation.
     * @returns {*} What `fn` returns.
     */
    runEngineWrite<T>(engine: object, fn: () => T): T;
    /**
     * Recalculates the writes a grid holds on `engine` (the `batchEvaluation` setting), so the engine can be
     * read. Another plugin that reads the engine directly calls it first: HyperFormula refuses value reads
     * while its evaluation is suspended. Does nothing when nothing is held.
     *
     * The engine is an argument because a caller can read an engine this instance is not bound to.
     *
     * @private
     * @param {object|null} [engine] The engine to read, this instance's engine by default.
     */
    flushEngineEvaluation(engine?: HyperFormulaEngine | null): void;
    /**
     * Tells whether this instance's engine holds writes that are not recalculated yet (the `batchEvaluation`
     * setting), so a read of a formula cell would recalculate them. Another plugin that wants to avoid that read
     * until the writes end asks first.
     *
     * @private
     * @returns {boolean}
     */
    isEngineHeld(): boolean;
    /**
     * Returns the names of the sheets of `engine` that Handsontable instances other than this one are bound to.
     *
     * The engine is an argument because a caller can ask before this instance is bound to it.
     *
     * @private
     * @param {object} engine The engine.
     * @returns {string[]}
     */
    getSheetNamesBoundElsewhere(engine: HyperFormulaEngine): string[];
    /**
     * Validates dependent cells based on the cells that are modified by the change. Called inside the
     * operation of the change, so `validateCell()` holds that undo step until the validators answer, and
     * what a dependent's validator or `afterValidate` listener writes joins it. The deferred apply calls
     * `#validateDependentCellsUnrecorded()` instead.
     *
     * @private
     * @param {object[]} dependentCells The values and location of applied changes within HF engine.
     * @param {object[]} [changedCells] The values and location of applied changes by developer (through API or UI).
     */
    validateDependentCells(dependentCells: unknown[], changedCells?: unknown[]): void;
    /**
     * Registers a listener called right before the engine is detached from this grid: when the plugin is
     * disabled (a settings update that turns it off or replaces the engine) and when the grid is
     * destroyed. The engine is still usable inside the listener. When this grid was the last user of an
     * engine the plugin built itself, the engine is destroyed right after, so anything subscribed to its
     * events must unsubscribe here. The FormulaBuilder plugin tears its builder down this way.
     *
     * @private
     * @param {Function} listener The listener.
     * @returns {Function} Removes the listener.
     */
    addEngineDetachListener(listener: () => void): () => void;
    /**
     * Returns the state UndoRedo records for this plugin. When it did not change since the previous
     * capture, the previous state itself is returned.
     *
     * @private
     * @param {*} previous The value the previous capture returned.
     * @returns {object|undefined}
     */
    captureState(previous: unknown): unknown;
    /**
     * Brings the engine in line with the grid an undo or a redo restored. The source data is already
     * restored by then. When the rows or columns differ from the ones the engine holds, the sheet is
     * reloaded from the source data; otherwise the cells the restore wrote are written into the engine.
     *
     * The formulas the step's engine calls rewrote in other sheets and named expressions are then put
     * back (`#restorePeerRewrites()`): reloading this grid's own sheet never adjusts them.
     *
     * @private
     * @param {*} state The recorded state.
     * @param {object} [context] The step being restored.
     */
    restoreState(state: unknown, context?: PluginRestoreContext): void;
    /**
     * A step whose two sides share the structure version and the stale flag restores the cells it wrote
     * by prop and never reads a recorded sheet, so it names no column, whatever order the grid is in.
     * A step that reloads the sheet, or restores a serialized one, restores a column layout, so it cannot
     * be kept across a `columns` settings update.
     *
     * @private
     * @param {*} state The state on one side of a step.
     * @param {*} other The state on the other side.
     * @returns {number[]|null}
     */
    getStateColumns(state: unknown, other: unknown): readonly number[] | null;
    /**
     * Sync a change from the change-related hooks with the engine.
     *
     * @private
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @param {Handsontable.CellValue} newValue New value.
     * @returns {Array} Array of changes exported from the engine.
     */
    syncChangeWithEngine(row: number, column: number, newValue: unknown): unknown[] | undefined;
    /**
     * Executes the HyperFormula move or copy operation prepared in `beforeMoveCells`. Called by
     * the MoveCells plugin BEFORE any grid mutation (cell meta, selection, undo history),
     * so a failed engine operation aborts the whole `moveCells` operation atomically instead of
     * leaving the grid state recording a move whose data write never happened.
     *
     * For a MOVE, calls `engine.moveCells`, which physically relocates cell content and adjusts
     * all dependent formula references (Excel-style). For a COPY, calls `engine.copy` followed
     * by `engine.paste`, which duplicates the content with adjusted relative references. Note:
     * `engine.copy` reads cell values and must NOT be wrapped in `engine.batch` because batch
     * suspends evaluation, causing `copy` to throw `EvaluationSuspendedError`.
     *
     * Undo and redo never run a move again – they restore the recorded cells, which reach the engine
     * through `restoreState()` – so this method runs for a user's move only.
     *
     * This is the second half of a two-phase protocol with the MoveCells plugin: `beforeMoveCells`
     * prepares `#pendingMoveCells`, and this method commits it. It is internal despite being reachable
     * through `getPlugin('formulas')` — not part of the public API.
     *
     * @private
     * @returns {boolean} `true` when the engine operation succeeded (or was intentionally
     *   skipped); `false` when there is no prepared operation or the engine rejected it.
     */
    commitPendingMoveCells(): boolean;
}
