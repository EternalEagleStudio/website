/**
 * One A1-style reference found in a formula, in 1-based spreadsheet coordinates. `rowAbsolute` and
 * `colAbsolute` say whether the component carried a `$`. An open reference - one end of a
 * whole-column span such as `A:C`, or of a whole-row span such as `2:3` - carries `null` on the axis
 * it does not name.
 */
export interface FormulaReference {
    /**
     * The 1-based row the reference points at, or `null` for a whole-column reference.
     */
    row: number | null;
    /**
     * The 1-based column the reference points at, or `null` for a whole-row reference.
     */
    col: number | null;
    /**
     * Whether the row component was written as absolute (`A$1`).
     */
    rowAbsolute: boolean;
    /**
     * Whether the column component was written as absolute (`$A1`).
     */
    colAbsolute: boolean;
}
/**
 * Where a mapper moves a reference to, in 1-based spreadsheet coordinates.
 */
export interface MappedReference {
    /**
     * The 1-based row the reference is rewritten to; `null` keeps a whole-column reference open.
     */
    row: number | null;
    /**
     * The 1-based column the reference is rewritten to; `null` keeps a whole-row reference open.
     */
    col: number | null;
}
export declare const REFERENCE_REGEX: RegExp;
/**
 * What `mapFormulaReferences` rewrites besides the unqualified references it always maps.
 */
export interface MapFormulaReferencesOptions {
    /**
     * Whether a qualified reference (`Data!A2`, `'Sheet 1'!B2:C3`) is mapped too, its sheet name kept
     * as written. Off by default: a header band exists on one sheet only.
     */
    qualified?: boolean;
    /**
     * Decides, for each qualified reference, whether its sheet is renamed. It gets the sheet name as
     * the formula spells it, unquoted, and answers the name to write in its place - the reference
     * part is then mapped through the answer's own `map` (or the main one when it has none), and the
     * new name quoted when it has to be - or `null` to leave the reference to `qualified`. A
     * qualifier naming a sheet of another workbook (`[1]Data!A1`) is never offered.
     */
    requalify?: Requalify;
}
/**
 * The callback of `MapFormulaReferencesOptions#requalify`.
 */
export type Requalify = (sheetName: string) => {
    sheetName: string;
    map?: ReferenceMap;
} | null;
/**
 * Spells a sheet name as a formula qualifier, without its `!`: as it is when Excel reads it
 * unquoted, otherwise single-quoted with every apostrophe doubled (`'Q1 Sales'`, `'Bob''s'`).
 */
export declare function quoteSheetName(sheetName: string): string;
/**
 * The reference callback `mapFormulaReferences` takes.
 */
export type ReferenceMap = (reference: FormulaReference) => MappedReference | null;
/**
 * Rewrites every unqualified A1-style reference in a formula through `map`, leaving string
 * literals untouched, and qualified references (`Data!A2`, `'Sheet 1'!B2:C3`) too unless
 * `options.qualified` is set - then their reference part is mapped as well and the sheet name kept -
 * or `options.requalify` renames their sheet, which maps the reference part and writes the new name.
 * An open span's ends reach `map` with `null` on the open axis and keep it open however `map`
 * answers. Returns `null` when `map` rejects any reference, so a caller that cannot express a
 * reference in the target coordinate space can drop the whole formula rather than emit a wrong one.
 *
 * The formula is expected without its leading `=`.
 */
export declare function mapFormulaReferences(formula: string, map: ReferenceMap, options?: MapFormulaReferencesOptions): string | null;
/**
 * The sheets an imported formula is checked against by `rebaseImportedFormula`.
 */
export interface ImportedFormulaSheets {
    /**
     * The name of the sheet the formula sits on. A qualifier naming it (compared case-insensitively,
     * unquoted) is dropped and its reference shifted like an unqualified one, because the grid holds
     * this sheet under whatever name its Formulas engine gives it.
     */
    self: string;
    /**
     * The name a qualifier naming `self` is written as, quoted when it has to be, instead of being
     * dropped. A named expression needs it: HyperFormula reads an unqualified reference in one as
     * relative and refuses it, so a defined name over the imported sheet is qualified with the grid's
     * own sheet name. Absent means the qualifier is dropped.
     */
    selfAs?: string;
    /**
     * Whether the Formulas engine holds a sheet of this name (unquoted, as written).
     */
    isKnown: (name: string) => boolean;
}
/**
 * What `rebaseImportedFormula` answers.
 */
export interface ImportedFormula {
    /**
     * The formula in grid coordinates, or `null` when a reference cannot be expressed there.
     */
    formula: string | null;
    /**
     * Whether the formula names a sheet the engine does not hold, or one it cannot resolve at all: a
     * bare qualifier right after `]` (an external workbook, `[1]Sheet1!A1`) or after `:` (a 3D
     * range, `Sheet1:Sheet3!A1` or `Sheet1!A1:Rates!A3`; `Sheet1!A1:Sheet1!A3` is one sheet).
     */
    unknownSheet: boolean;
}
/**
 * The rows and columns of a sheet, which size a whole column or row on it.
 */
export interface SheetExtent {
    rows: number;
    cols: number;
}
/**
 * How many cells the references of a formula cover, summed: a cell counts 1 and a range its
 * rectangle, whether it is written `Data!$A$1:$B$2`, `A1:B2` or `Data!A1:Data!B2` (two references
 * joined by `:`). A whole column or row (`A:A`, `2:3`) counts what HyperFormula evaluates for it on
 * a sheet of `extent` (`openSpanCells`), so `$1:$1048576` on a 3x3 sheet counts 3,145,728 cells. A
 * string literal counts nothing. Linear: one walk of `REFERENCE_REGEX`.
 *
 * `extent` is one size for every sheet, or a function that sizes the sheet a span is on: it gets
 * the span's unquoted qualifier, or `null` for an unqualified span.
 *
 * The formula is expected without its leading `=`.
 *
 * @param {string} formula The formula.
 * @param {object|Function} extent The rows and columns of the sheet the engine holds, or a
 *   function answering them for a qualifier.
 * @returns {number}
 */
export declare function closedReferenceArea(formula: string, extent: SheetExtent | ((sheet: string | null) => SheetExtent)): number;
/**
 * Moves a formula read from a sheet into grid coordinates in ONE walk of `REFERENCE_REGEX`, which
 * the import charges once against `MAX_TRANSLATED_FORMULA_CHARS`:
 *
 * - every unqualified reference is shifted by `rowDelta` rows and `colDelta` columns, the way
 * `shiftFormulaReferences` does;
 * - a qualifier naming the formula's own sheet (`sheets.self`) is dropped (or written as
 * `sheets.selfAs`), and its reference is shifted like an unqualified one, because the band the shift
 * accounts for is on that sheet;
 * - a qualifier naming any other sheet is kept with its reference as written, and checked with
 * `sheets.isKnown`; a bare qualifier right after `]` or `:` is never a sheet the engine can resolve,
 * except one after `:` that repeats the qualifier of the reference before the colon
 * (`Sheet1!A1:Sheet1!A3`), which is judged like the first end.
 *
 * A formula with no `!` and a zero shift is returned as it is, without a walk.
 *
 * The formula is expected without its leading `=`.
 */
export declare function rebaseImportedFormula(formula: string, rowDelta: number, colDelta: number, sheets: ImportedFormulaSheets): ImportedFormula;
/**
 * Shifts every unqualified A1-style reference in a formula by `rowDelta` rows and `colDelta`
 * columns, keeping each `$` marker where it was written. Ranges are shifted at both ends, because
 * each end is a reference of its own; a whole-column span (`A:A`) moves on the column axis only and
 * a whole-row span (`2:2`) on the row axis only. A reference that names another sheet is left where
 * it is: the band this shift accounts for exists on this sheet only.
 *
 * An **absolute** component shifts like a relative one. This is a translation of the whole
 * coordinate space - a header band added by the export or removed by the import moves every cell
 * the formula could point at - and `$` pins a reference against copy and fill, not against the
 * sheet itself moving. `normalizeFormula` shifts `$A$1` to `$B$2` on the way out for the same
 * reason, and this is what shifts it back.
 *
 * Returns `null` when a shifted reference would land above row 1 or left of column A - it pointed
 * into a band that does not exist in the target coordinate space, so the formula cannot be
 * expressed there at all - or past the last row or column a sheet can hold.
 *
 * The formula is expected without its leading `=`.
 */
export declare function shiftFormulaReferences(formula: string, rowDelta: number, colDelta: number): string | null;
/**
 * Translates a shared formula from its master cell to a slave cell `rowDelta` rows and `colDelta`
 * columns away. Unlike `shiftFormulaReferences`, which moves a whole coordinate space and so
 * shifts `$` components too, a shared formula follows Excel's copy rule: a `$`-pinned component
 * stays where it is. The copy rule moves a QUALIFIED reference too - `=Data!B2` filled down reads
 * `=Data!B3`, in Excel and in ExcelJS's `slideFormula` - so unlike `shiftFormulaReferences` this
 * maps the reference part of `Data!B2` and `'My Rates'!A1` and keeps the sheet name. Returns `null`
 * when a shifted reference would fall off the sheet.
 */
export declare function translateSharedFormula(formula: string, rowDelta: number, colDelta: number): string | null;
