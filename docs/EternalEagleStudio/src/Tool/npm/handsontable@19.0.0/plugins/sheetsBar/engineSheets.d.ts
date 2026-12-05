/**
 * The part of a HyperFormula instance the sheets bar reads to build tabs from its sheets.
 */
export interface EngineSheetsSource {
    getSheetNames: () => string[];
    getSheetId: (name: string) => number | undefined;
    getSheetSerialized: (sheetId: number) => unknown[][];
}
/**
 * A tab built from an engine sheet, or from the grid's `data` bound to an engine sheet.
 */
export interface EngineSheetEntry {
    name: string;
    data: unknown[] | undefined;
    settings: {
        formulas: Record<string, unknown>;
    };
}
/**
 * What the build makes of an engine: the tabs in the engine's order, the position of the opening tab, the
 * `sheetName` the grid-level `formulas` asks for when the engine has no such sheet and no `data` was given,
 * and the `sheetName` it asks for when that sheet is bound to another grid (each `null` otherwise).
 */
export interface EngineWorkbookPlan {
    entries: EngineSheetEntry[];
    openingIndex: number;
    missingSheetName: string | null;
    boundElsewhereSheetName: string | null;
}
/**
 * The inputs of `planEngineWorkbook()`.
 */
export interface EngineWorkbookInput {
    engine: EngineSheetsSource;
    formulas: Record<string, unknown>;
    data: unknown;
    activeSheet: unknown;
    defaultName: string;
    excludedNames?: string[];
}
/**
 * Whether two sheet names name one sheet to the engine, which compares them without regard to case
 * through a plain `toLowerCase()`. A locale-aware lower case follows the host: on a Turkish host `ITEMS`
 * becomes `ıtems`, so a rename of the engine sheet `items` left `=ITEMS!A1` behind in the host's data.
 *
 * @param {string} first A sheet name.
 * @param {string} second A sheet name.
 * @returns {boolean}
 */
export declare function isSameSheetName(first: string, second: string): boolean;
/**
 * Returns `requested`, or `requested (n)` with the lowest `n` from 2 up, whichever `isTaken` answers
 * `false` for.
 *
 * @param {string} requested The name asked for.
 * @param {Function} isTaken Whether a name is taken.
 * @returns {string}
 */
export declare function freeNumberedSheetName(requested: string, isTaken: (name: string) => boolean): string;
/**
 * Plans the tabs of a `sheetsBar: true` workbook whose grid-level `formulas.engine` is a HyperFormula
 * instance holding sheets: one tab per engine sheet, in the engine's order, named and bound after it. The
 * `excludedNames` sheets (bound to other grids) are left out. Tabs are never reordered.
 *
 * With the grid's `data` an array, it becomes one more tab (the data tab), bound to `formulas.sheetName`
 * (an existing engine sheet is then not listed again, its content is replaced by the data on load) or,
 * without one, to a new engine sheet named after the tab (`defaultName`, made free), added last; the data tab
 * opens. Without `data`, the opening tab is the `sheetName` sheet when the engine has it, else the
 * `activeSheet` position, else the first one. A `sheetName` that names an excluded sheet gets no tab, with or
 * without `data`: the first tab opens and the name is reported as bound elsewhere.
 *
 * @param {object} input The engine, the grid-level `formulas` object, `data`, `activeSheet`, the default tab
 * name, and the engine sheet names to leave out.
 * @returns {object}
 */
export declare function planEngineWorkbook(input: EngineWorkbookInput): EngineWorkbookPlan;
